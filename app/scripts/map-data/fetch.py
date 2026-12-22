"""从 Overture Maps 公开数据里裁出上海市中心，存成 shanghai.json（经纬度，WGS-84）。

用法：pip install pyarrow shapely requests && python3 fetch.py
数据：Overture Maps 的道路、水系、绿地，来源是 OpenStreetMap，按 ODbL 1.0 授权。
shanghai.json 是从它派生的数据，同样按 ODbL 1.0 授权；地图画面上必须保留“© OpenStreetMap contributors”。
"""
import concurrent.futures as cf
import io
import json
import math
import os
import re

import pyarrow as pa
import pyarrow.parquet as pq
import requests
import shapely
from shapely.geometry import LineString, MultiLineString, Polygon, box
from shapely.ops import linemerge, polygonize, unary_union

RELEASE = '2026-12-16.0'
BOX = (121.4175, 31.1845, 121.5145, 31.2505)  # 西、南、东、北
HOST = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
HERE = os.path.dirname(os.path.abspath(__file__))
KX, KY = 111320 * math.cos(math.radians(31.22)), 110574  # 每度多少米


class Remote(io.RawIOBase):
    """按需读远端文件的一小段，不用整个下载。"""

    def __init__(self, key, size):
        self.url, self.size, self.pos, self.http = HOST + key, size, 0, requests.Session()

    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.pos

    def seek(self, off, whence=0):
        self.pos = off + (0, self.pos, self.size)[whence]
        return self.pos

    def read(self, n=-1):
        n = self.size - self.pos if n < 0 else n
        if not n:
            return b''
        r = self.http.get(self.url, headers={'Range': f'bytes={self.pos}-{self.pos + n - 1}'}, timeout=60)
        r.raise_for_status()
        self.pos += len(r.content)
        return r.content

    def readinto(self, buf):
        data = self.read(len(buf))
        buf[:len(data)] = data
        return len(data)


def load(theme, kind):
    listing = requests.get(HOST, params={'list-type': 2, 'prefix': f'release/{RELEASE}/theme={theme}/type={kind}/'}, timeout=60).text
    files = re.findall(r'<Key>([^<]*)</Key>.*?<Size>(\d+)', listing)

    def one(file):
        f = pq.ParquetFile(Remote(file[0], int(file[1])))
        md = f.metadata
        cols = [md.schema.column(i).path for i in range(md.num_columns)]
        ix = {k: cols.index(f'bbox.{k}') for k in ('xmin', 'xmax', 'ymin', 'ymax')}
        hit = []
        for g in range(md.num_row_groups):
            s = {k: md.row_group(g).column(i).statistics for k, i in ix.items()}
            if s['xmin'].min <= BOX[2] and s['xmax'].max >= BOX[0] and s['ymin'].min <= BOX[3] and s['ymax'].max >= BOX[1]:
                hit.append(g)
        want = [c for c in ('geometry', 'names', 'class', 'subclass', 'subtype', 'road_flags') if c in f.schema_arrow.names]
        return f.read_row_groups(hit, columns=want).to_pylist() if hit else []

    view = box(*BOX).buffer(0.002)
    with cf.ThreadPoolExecutor(16) as ex:
        rows = [r for part in ex.map(one, files) for r in part]
    out = []
    for r in rows:
        g = shapely.from_wkb(r['geometry'])
        if g.intersects(view):
            out.append((g, (r['names'] or {}).get('primary') or '', r))
    print(kind, len(out))
    return out


# 米制平面：简化和量距离用
to_m = lambda g: shapely.transform(g, lambda p: (p - [BOX[0], BOX[1]]) * [KX, KY])
to_deg = lambda p: [round(p[0] / KX + BOX[0], 5), round(p[1] / KY + BOX[1], 5)]
parts = lambda g: [x for x in getattr(g, 'geoms', [g]) if not x.is_empty]


BLOCKS = []


def roads():
    view = to_m(box(*BOX).buffer(0.002))
    groups = {}
    for g, name, r in load('transportation', 'segment'):
        flags = {v for f in r.get('road_flags') or [] for v in f['values']}
        cls = r['class']
        if r['subtype'] != 'road' or 'is_tunnel' in flags or 'is_indoor' in flags or re.search('隧道|地道|出口|入口|环台|扶梯', name):
            continue
        spiral = '南浦大桥' in name or (r['subclass'] == 'link' and cls == 'trunk' and box(121.4915, 31.2065, 121.4990, 31.2125).contains(g.centroid))
        if r['subclass'] == 'link' and not spiral:
            continue
        if re.search('高架', name) or spiral or ('is_bridge' in flags and '卢浦大桥' in name):
            level = 'elevated'
        elif cls in ('trunk', 'primary'):
            level = 'primary'
        elif cls in ('secondary', 'tertiary'):
            level = cls
        elif cls in ('residential', 'unclassified', 'living_street', 'pedestrian') and name:
            level = 'small'
        else:
            continue
        groups.setdefault((level, name), []).append(to_m(g).intersection(view))
    out = []
    for (level, name), gs in groups.items():
        lines = [x for g in gs for x in parts(g) if x.geom_type == 'LineString']
        if not lines:
            continue
        merged = parts(linemerge(MultiLineString([x for x in parts(unary_union(lines))])))
        if level == 'small' and sum(x.length for x in merged) < 140:  # 弄堂里的短支路不画
            continue
        for x in merged:
            x = x.simplify(4)
            if x.length > 25:
                out.append([level, name, [to_deg(p) for p in x.coords]])
    # 街区：大路围出来的一块块地，画面上分深浅
    net = unary_union([LineString([((x - BOX[0]) * KX, (y - BOX[1]) * KY) for x, y in p]) for lv, _, p in out if lv != 'small'])
    for b in polygonize(net):
        if b.area > 12000:
            BLOCKS.append([to_deg(p) for p in b.simplify(6).exterior.coords[:-1]])
    order = ['small', 'tertiary', 'secondary', 'primary', 'elevated']
    return sorted(out, key=lambda r: (order.index(r[0]), r[1]))


def areas(kind, least, tol, soft, keep):
    view = to_m(box(*BOX).buffer(0.002))
    gs = []
    for g, name, r in load('base', kind):
        if g.geom_type in ('Polygon', 'MultiPolygon') and keep(name, r):
            gs.append(to_m(g).buffer(0).intersection(view))
    whole = unary_union(gs).buffer(soft).buffer(-soft * 1.35).buffer(soft * 0.35)  # 抹掉码头那种小锯齿
    out = []
    for x in parts(whole):
        if x.area < least:
            continue
        x = x.simplify(tol)
        rings = [x.exterior] + [h for h in x.interiors if Polygon(h).area > least]
        out.append([[to_deg(p) for p in h.coords[:-1]] for h in rings])
    return out


if __name__ == '__main__':
    data = {
        'source': f'Overture Maps {RELEASE}, © OpenStreetMap contributors, ODbL 1.0',
        'box': BOX,
        'roads': roads(),
        'blocks': BLOCKS,
        'water': areas('water', 2500, 9, 40, lambda n, r: r['subtype'] not in ('ocean', 'human_made') and r['class'] not in ('fountain',)),
        'parks': areas('land_use', 9000, 6, 8, lambda n, r: r['class'] in ('park', 'garden', 'grass', 'recreation_ground')),
    }
    with open(os.path.join(HERE, 'shanghai.json'), 'w') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print({k: len(v) for k, v in data.items() if isinstance(v, list)}, os.path.getsize(os.path.join(HERE, 'shanghai.json')))
