// 选择题的题库。表情和国旗两边通用一份结构：q 是题面，a 是答案，group 用来挑像样的干扰项。
// 表情符号在这里是题目本身，不是界面装饰，所以放行（见 check-ui.mjs）。

const emoji = (list) => list.map(([q, a]) => ({ q, a }));
export const EMOJI_ZH = emoji([
  ['🖌️🐍➕🦶', '画蛇添足'], ['👉🐮🎹', '对牛弹琴'], ['🧍🌳⏳🐰', '守株待兔'], ['🕳️⬇️🐸', '井底之蛙'], ['🐯⬆️🐍⬇️', '虎头蛇尾'], ['🙉🏃🔔', '掩耳盗铃'],
  ['💧⬇️🗿⬆️', '水落石出'], ['🔥⬆️🛢️', '火上浇油'], ['1️⃣🗿2️⃣🐦', '一石二鸟'], ['🐑💨🔨🏠', '亡羊补牢'], ['🐟👁️📿', '鱼目混珠'], ['🌸☁️🍶🌏', '花天酒地'],
  ['💰👀🤩', '见钱眼开'], ['7️⃣⬆️8️⃣⬇️', '七上八下'], ['3️⃣❤️2️⃣💭', '三心二意'], ['☀️⏳❤️👶', '日久生情'], ['🧑⛰️🧑🌊', '人山人海'], ['🚗💧🐴🐲', '车水马龙'],
  ['😨🤏🐭', '胆小如鼠'], ['🐑➡️🐯👄', '羊入虎口'], ['🍺🧭🌬️', '喝西北风'], ['🍲💦🐔', '落汤鸡'], ['🍉👀👥', '吃瓜群众'], ['🌙🚗', '开夜车'],
  ['👋🐴🍑', '拍马屁'], ['🕊️👋', '放鸽子'], ['⚡💡🧍', '电灯泡'], ['🍳🦑', '炒鱿鱼'], ['🎒⚫🍳', '背黑锅'], ['✋🐟', '摸鱼'],
  ['💎👑👴5️⃣', '钻石王老五'], ['🚶🔙🚪', '走后门'], ['🌙🐱', '夜猫子'], ['🐔🛫🐶💃', '鸡飞狗跳'], ['❄️🎁🔥', '雪中送炭'], ['🐎🏃👀🌸', '走马观花'],
]);
export const EMOJI_EN = emoji([
  ['🐘🛋️🏠', 'The elephant in the room'], ['🍰👌', 'A piece of cake'], ['🔨🧊', 'Break the ice'], ['🌧️🐱🐶', 'Raining cats and dogs'], ['🛋️🥔', 'Couch potato'], ['🌙🦉', 'Night owl'],
  ['🎉🦁', 'Party animal'], ['⏰✈️', 'Time flies'], ['🥶🦶', 'Cold feet'], ['✋🐴', 'Hold your horses'], ['🦋🦋😳', 'Butterflies in my stomach'], ['🐱👅❓', 'Cat got your tongue'],
  ['🐷✈️', 'When pigs fly'], ['☕💦👂', 'Spill the tea'], ['🚶🥚🥚', 'Walking on eggshells'], ['💥🦵', 'Break a leg'], ['🐟🚫💧', 'Fish out of water'], ['💰🗣️', 'Money talks'],
  ['🐊😭', 'Crocodile tears'], ['❤️🥇', 'Heart of gold'], ['🍎👁️', 'Apple of my eye'], ['🔥🥔', 'Hot potato'], ['⬇️🌦️🤒', 'Under the weather'], ['📖🐛', 'Bookworm'],
  ['3️⃣🚲💑', 'Third wheel'], ['🍒🔝', 'Cherry on top'], ['❤️🙈', 'Love is blind'], ['😭🥛', 'Crying over spilled milk'], ['🌅🐦', 'Early bird'], ['💀🚪', 'Skeleton in the closet'],
  ['📄🐱', 'Copycat'], ['🐒💼', 'Monkey business'], ['☁️9️⃣😌', 'On cloud nine'], ['2️⃣🐦1️⃣🗿', 'Two birds, one stone'], ['⚫🐑', 'Black sheep'], ['🍬🦷', 'Sweet tooth'],
]);

/** [国旗文件名（ISO 代码）, 中文, 英文]，按大洲分组。图在 minigames/static/flags，来自 flag-icons（MIT），加国家时把对应的 4x3 SVG 拷进来。 */
export const COUNTRIES = {
  asia: [['cn', '中国', 'China'], ['jp', '日本', 'Japan'], ['kr', '韩国', 'South Korea'], ['in', '印度', 'India'], ['id', '印度尼西亚', 'Indonesia'], ['th', '泰国', 'Thailand'], ['vn', '越南', 'Vietnam'], ['my', '马来西亚', 'Malaysia'], ['sg', '新加坡', 'Singapore'], ['ph', '菲律宾', 'Philippines'], ['la', '老挝', 'Laos'], ['mm', '缅甸', 'Myanmar'], ['bd', '孟加拉国', 'Bangladesh'], ['pk', '巴基斯坦', 'Pakistan'], ['mv', '马尔代夫', 'Maldives'], ['qa', '卡塔尔', 'Qatar'], ['ae', '阿联酋', 'United Arab Emirates'], ['tr', '土耳其', 'Turkey']],
  europe: [['fr', '法国', 'France'], ['de', '德国', 'Germany'], ['it', '意大利', 'Italy'], ['gb', '英国', 'United Kingdom'], ['nl', '荷兰', 'Netherlands'], ['be', '比利时', 'Belgium'], ['ch', '瑞士', 'Switzerland'], ['at', '奥地利', 'Austria'], ['se', '瑞典', 'Sweden'], ['no', '挪威', 'Norway'], ['dk', '丹麦', 'Denmark'], ['fi', '芬兰', 'Finland'], ['is', '冰岛', 'Iceland'], ['ie', '爱尔兰', 'Ireland'], ['pl', '波兰', 'Poland'], ['cz', '捷克', 'Czechia'], ['gr', '希腊', 'Greece'], ['hu', '匈牙利', 'Hungary'], ['bg', '保加利亚', 'Bulgaria'], ['ee', '爱沙尼亚', 'Estonia'], ['lt', '立陶宛', 'Lithuania']],
  americas: [['us', '美国', 'United States'], ['ca', '加拿大', 'Canada'], ['br', '巴西', 'Brazil'], ['ar', '阿根廷', 'Argentina'], ['cl', '智利', 'Chile'], ['co', '哥伦比亚', 'Colombia'], ['pe', '秘鲁', 'Peru'], ['cu', '古巴', 'Cuba'], ['jm', '牙买加', 'Jamaica'], ['pa', '巴拿马', 'Panama'], ['bs', '巴哈马', 'Bahamas'], ['tt', '特立尼达和多巴哥', 'Trinidad and Tobago']],
  africa: [['za', '南非', 'South Africa'], ['ng', '尼日利亚', 'Nigeria'], ['ma', '摩洛哥', 'Morocco'], ['ke', '肯尼亚', 'Kenya'], ['gh', '加纳', 'Ghana'], ['ci', '科特迪瓦', 'Ivory Coast'], ['sn', '塞内加尔', 'Senegal'], ['cm', '喀麦隆', 'Cameroon'], ['tn', '突尼斯', 'Tunisia'], ['dz', '阿尔及利亚', 'Algeria'], ['mg', '马达加斯加', 'Madagascar'], ['bw', '博茨瓦纳', 'Botswana']],
  oceania: [['au', '澳大利亚', 'Australia'], ['nz', '新西兰', 'New Zealand'], ['pw', '帕劳', 'Palau'], ['fm', '密克罗尼西亚', 'Micronesia'], ['to', '汤加', 'Tonga'], ['nr', '瑙鲁', 'Nauru']],
};
/** @param {1 | 2} name 1 是中文名，2 是英文名 */
export const flags = (name) => Object.entries(COUNTRIES).flatMap(([group, list]) => list.map((c) => ({ q: c[0], a: c[name], group })));
