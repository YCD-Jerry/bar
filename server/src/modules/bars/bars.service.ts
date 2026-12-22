import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, MoreThan, Repository } from 'typeorm';
import { Bar, Party } from '../../entities';
import { publicParty } from '../../common/public-view';
import { PartyStatus } from '../../common/enums';
import { CreateBarDto, MapQueryDto } from './bars.dto';

@Injectable()
export class BarsService {
  constructor(
    @InjectRepository(Bar) private readonly bars: Repository<Bar>,
    @InjectRepository(Party) private readonly parties: Repository<Party>,
  ) {}

  list(district?: string) {
    return this.bars.find({ where: { partnered: true, ...(district ? { district } : {}) }, order: { id: 'ASC' } });
  }

  /** 上海酒鬼地图：返回视野内的点位 + 每家酒吧正在招募的局数量 */
  async map(q: MapQueryDto) {
    const where: Record<string, unknown> = { showOnMap: true };
    if (q.district) where.district = q.district;
    if (q.minLat != null && q.maxLat != null) where.lat = Between(q.minLat, q.maxLat);
    if (q.minLng != null && q.maxLng != null) where.lng = Between(q.minLng, q.maxLng);
    let bars = await this.bars.find({ where, take: 500 });
    if (q.tag) bars = bars.filter((b) => b.tags?.includes(q.tag!));
    if (!bars.length) return [];

    const open = await this.parties
      .createQueryBuilder('p')
      .select('p.barId', 'barId')
      .addSelect('COUNT(*)', 'cnt')
      .where('p.barId IN (:...ids)', { ids: bars.map((b) => b.id) })
      .andWhere('p.status IN (:...st)', { st: [PartyStatus.OPEN, PartyStatus.FULL] })
      .groupBy('p.barId')
      .getRawMany<{ barId: number; cnt: string }>();
    const cnt = new Map(open.map((r) => [Number(r.barId), Number(r.cnt)]));
    return bars.map((b) => ({ ...b, openParties: cnt.get(b.id) ?? 0 }));
  }

  async detail(id: number) {
    const bar = await this.bars.findOneBy({ id });
    if (!bar) throw new NotFoundException('酒吧不存在');
    const parties = await this.parties.find({
      where: { barId: id, status: In([PartyStatus.OPEN, PartyStatus.FULL]), startAt: MoreThan(new Date()) },
      order: { startAt: 'ASC' },
    });
    return { ...bar, parties: parties.map(publicParty) };
  }

  /** 后台：全部酒吧（含未入驻） */
  all() {
    return this.bars.find({ order: { id: 'DESC' } });
  }

  create(dto: CreateBarDto) {
    return this.bars.save(this.bars.create(dto));
  }

  async update(id: number, dto: Partial<CreateBarDto>) {
    await this.bars.update(id, dto);
    return this.bars.findOneByOrFail({ id });
  }
}
