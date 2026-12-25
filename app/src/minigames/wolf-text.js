// 狼人杀的文案：身份、法官台词、发言提示、名词、专业模式的设置项。英文在 wolf-text.en.js，两边结构一样。

/** job 是这张牌要做什么，tip 是新手提示。 */
export const WOLF_ROLES = {
  wolf: { name: '狼人', job: '每晚和同伴一起，选一个人出局。', tip: '白天装成好人。别急着帮同伴说话，会一起露馅。' },
  king: { name: '狼王', job: '算狼人。被投出去或被枪带走时，能再带走一个人。', tip: '不怕被投。挑一个最像预言家的带走。' },
  white: { name: '白狼王', job: '算狼人。白天可以自爆，顺手带走一个人。', tip: '自爆后马上天黑，票数不利的时候最好用。' },
  villager: { name: '平民', job: '没有技能，靠听发言找狼人。', tip: '你的票就是武器。听谁前后说得不一样。' },
  seer: { name: '预言家', job: '每晚查一个人，知道是狼人还是好人。', tip: '查到狼人就说出来。小心，狼人也会冒充你。' },
  witch: { name: '女巫', job: '一瓶解药救人，一瓶毒药让人出局，各用一次。', tip: '第一晚大多会救人。毒药留到有把握再用。' },
  hunter: { name: '猎人', job: '出局的时候可以开一枪，带走一个人。', tip: '平时别说自己是猎人，没把握就不开枪。' },
  guard: { name: '守卫', job: '每晚守一个人，被狼人选中也没事。不能连着两晚守同一个人。', tip: '可以守自己。跳出来的预言家最需要你。' },
  idiot: { name: '白痴', job: '被投出去的时候翻牌留下，但从此没有票。', tip: '翻过牌就证明你是好人，放心大声说。' },
  knight: { name: '骑士', job: '白天可以找一个人决斗。他是狼人，他出局；不是，你出局。', tip: '一局只有一次，等你最怀疑的人说完再用。' },
};

/** 法官照着念。ask 是叫醒这个身份，end 是让他闭眼。 */
export const WOLF_SCRIPT = {
  dusk: '天黑请闭眼。',
  guard: { ask: '守卫请睁眼。今晚你要守谁？', end: '守卫请闭眼。' },
  wolf: { ask: '狼人请睁眼。今晚你们选谁？', end: '狼人请闭眼。' },
  witch: { ask: '女巫请睁眼。今晚他倒下了，要救吗？要用毒药吗？', end: '女巫请闭眼。' },
  seer: { ask: '预言家请睁眼。今晚你要查谁？', end: '预言家请闭眼。' },
  wake: '天亮了，大家请睁眼。',
};

/** 轮到自己不知道说什么时看。整桌都能看，所以不能按身份给。 */
export const WOLF_TALK = [
  '先说你是哪边的。狼人也会说自己是好人，所以要讲理由。',
  '说一个你怀疑的人，再说为什么。比如他一直没讲重点，或者票投得怪。',
  '说一个你相信的人，也说为什么。',
  '最后讲今天准备投谁。说错了没关系，不说话最像狼人。',
];

export const WOLF_WORDS = [
  { word: '查杀', mean: '预言家查出来是狼人的人。' },
  { word: '金水', mean: '预言家查出来是好人的人。' },
  { word: '银水', mean: '女巫救过的人，多半是好人。' },
  { word: '跳', mean: '公开说自己是什么身份。狼人冒充神职叫悍跳。' },
  { word: '神职', mean: '好人里有技能的身份，像预言家、女巫、猎人。' },
  { word: '刀', mean: '狼人夜里选一个人。选自己人叫自刀，谁都不选叫空刀。' },
  { word: '归票', mean: '说好大家一起投谁。' },
  { word: '平安夜', mean: '昨晚没有人倒下。' },
];

/** 专业模式里的现成板子。wolves 是普通狼人的人数，没写到的都是平民。 */
export const WOLF_PRESETS = [
  { count: 9, name: '预女猎', wolves: 3, roles: ['seer', 'witch', 'hunter'] },
  { count: 10, name: '预女猎白', wolves: 3, roles: ['seer', 'witch', 'hunter', 'idiot'] },
  { count: 12, name: '预女猎白', wolves: 4, roles: ['seer', 'witch', 'hunter', 'idiot'] },
  { count: 12, name: '狼王守卫', wolves: 3, roles: ['king', 'seer', 'witch', 'hunter', 'guard'] },
  { count: 12, name: '白狼王骑士', wolves: 3, roles: ['white', 'seer', 'witch', 'guard', 'knight'] },
];

/** 专业模式里的规则。needs 是要有这些身份才显示，每组里有一个就行。 */
export const WOLF_OPTIONS = [
  { key: 'side', name: '狼人怎么赢', needs: [], options: [
    { value: true, label: '屠边', note: '平民全出局，或者神职全出局，狼人就赢。' },
    { value: false, label: '屠城', note: '好人全部出局，狼人才赢。' },
  ] },
  { key: 'sheriff', name: '警长', needs: [], options: [
    { value: false, label: '不选', note: '大家的票一样重。' },
    { value: true, label: '选', note: '第一天先选警长。警长最后发言，一票算一票半。' },
  ] },
  { key: 'open', name: '出局亮身份', needs: [], options: [
    { value: false, label: '不亮', note: '出局的人别说自己是什么，结束才揭晓。' },
    { value: true, label: '亮', note: '一出局就公布身份，好人会轻松一些。' },
  ] },
  { key: 'words', name: '遗言', needs: [], options: [
    { value: 'first', label: '首夜和白天', note: '第一夜倒下的、白天被投的，都能说遗言。' },
    { value: 'day', label: '只有白天', note: '夜里倒下的没有遗言。' },
    { value: 'all', label: '都有', note: '不管什么时候出局，都能说。' },
    { value: 'none', label: '都没有', note: '出局就不能再说话。' },
  ] },
  { key: 'pk', name: '平票', needs: [], options: [
    { value: true, label: '再投一次', note: '平票的人各说一轮，其他人重新投。再平就没人出局。' },
    { value: false, label: '没人出局', note: '直接天黑。' },
  ] },
  { key: 'selfSave', name: '女巫自救', needs: [['witch']], options: [
    { value: 'first', label: '仅首夜', note: '第一夜倒下的是自己，可以救。' },
    { value: 'always', label: '可以', note: '哪一夜都能救自己。' },
    { value: 'never', label: '不行', note: '解药只能给别人。' },
  ] },
  { key: 'twoPotions', name: '一晚两瓶药', needs: [['witch']], options: [
    { value: false, label: '不行', note: '一晚最多用一瓶。' },
    { value: true, label: '可以', note: '同一晚可以又救又毒。' },
  ] },
  { key: 'doubleDies', name: '同守同救', needs: [['witch'], ['guard']], options: [
    { value: true, label: '还是出局', note: '守卫和解药用在同一个人身上，他照样倒下。' },
    { value: false, label: '没事', note: '守卫和解药用在同一个人身上，他平安。' },
  ] },
  { key: 'repeatGuard', name: '连着守同一人', needs: [['guard']], options: [
    { value: false, label: '不行', note: '昨晚守过的人，今晚不能再守。' },
    { value: true, label: '可以', note: '想守几晚守几晚。' },
  ] },
  { key: 'poisonedShot', name: '中毒还能开枪', needs: [['witch'], ['hunter', 'king']], options: [
    { value: false, label: '不行', note: '猎人和狼王被毒倒，就没有机会开枪。' },
    { value: true, label: '可以', note: '不管怎么出局，都能开枪。' },
  ] },
];
