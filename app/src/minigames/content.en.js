// 英文题库。不是中文题库的翻译：口令、词对和题目都换成英文里好玩、在上海也说得通的。
// 导出的名字和 content.js 一一对应，content-pick.js 按当前语言选一份。

import { flags } from './quiz-bank.js';

export * from './party.en.js';
export * from './wolf-text.en.js';
export { EMOJI_EN as EMOJI_BANK } from './quiz-bank.js';
export const FLAG_BANK = flags(2);

/** 抓手指：假口令要和真口令长得像、听着像，才骗得到人。 */
export const GRAB_SETS = [
  { trigger: 'Cheers', decoys: ['Chairs', 'Cheese', 'Cherry', 'Cheeks', 'Cheer'] },
  { trigger: 'Beer', decoys: ['Bear', 'Deer', 'Beard', 'Bee', 'Peer'] },
  { trigger: 'Shots', decoys: ['Shoes', 'Shorts', 'Shout', 'Shops', 'Spots'] },
  { trigger: 'Drink', decoys: ['Drunk', 'Brink', 'Think', 'Drip', 'Pink'] },
];
export const GRAB_FILLERS = [
  'Ice', 'Lemon', 'Booth', 'Music', 'Lights', 'Friday', 'Tonight', 'Weekend', 'Taxi', 'Metro',
  'Bund', 'Selfie', 'Queue', 'Dance', 'Tipsy', 'Noodles', 'Crayfish', 'Playlist', 'Karaoke', 'Hangover',
];

export const FUSE_TOPICS = [
  'Name a Shanghai metro station', 'Name a cocktail', 'Name a song about drinking', 'Name a beer brand',
  'Name a country that makes wine', 'Name a bar snack', 'Name a karaoke classic', 'Name an actor who has played a superhero',
  'Name a coffee order', 'Name a city in China', 'Name a fruit', 'Name something you do at 3 AM',
  'Name a movie with a one-word title', "Name an app you'd never delete", 'Name something you put in hotpot', 'Name an animal with four letters',
];

export const TD_LEVELS = [
  { id: 'ice', name: 'Icebreaker', hint: 'You just sat down. Start easy.' },
  { id: 'tipsy', name: 'Tipsy', hint: "You've warmed up. Time for real answers." },
  { id: 'wild', name: 'Wild', hint: "For old friends who've seen it all." },
];
export const TD_CARDS = {
  ice: {
    truth: [
      'Which app eats most of your screen time?',
      'What kept you up the last time you stayed up way too late?',
      "How old is your profile picture, and why's it still there?",
      "You don't have to be anywhere tomorrow. What are you doing?",
      "What's the worst drink you've ever finished?",
      'Who here made the best first impression on you?',
      "What's the one dish you can actually cook?",
      'What song have you had on repeat lately?',
    ],
    dare: [
      'Say "drinks are on me" in your best Shanghainese.',
      'Clink glasses with the person on your left and make a toast.',
      'Do an impression of someone at this table. Everyone guesses who.',
      'Show everyone the last photo you took.',
      'Describe the person on your right in three words. Nice ones.',
      'Close your eyes, spin around three times and walk back to your seat.',
      'Read any drink on the menu like a movie trailer voice-over.',
      'Hold eye contact with the person across from you for 10 seconds. First to laugh drinks.',
    ],
  },
  tipsy: {
    truth: [
      "What's the most impulsive thing you've ever done?",
      'What favor do you still owe someone?',
      'What made you cry last?',
      'Describe your type in three words.',
      'Which post of yours do you wish nobody had seen?',
      'Whose life here would you swap into for a day?',
      "What's the most ridiculous lie you've gotten away with?",
      "What's stressing you out the most right now?",
    ],
    dare: [
      'Text the fifth person in your contacts "you up?"',
      'Order your next drink in the most dramatic voice you have.',
      'Let the person on your right pick your WeChat name for the rest of the night.',
      'Sing one line of your go-to karaoke song. No backing track.',
      'Take a selfie with anyone at the table.',
      'Toast the person across from you with your cheesiest pickup line.',
      'Say one thing you like about every person here.',
      'Strike your best model pose and hold it for 5 seconds.',
    ],
  },
  wild: {
    truth: [
      "Who or what are you still not over?",
      "What do you most regret not saying?",
      'Have you ever had a crush on someone at this table? Yes or no is enough.',
      "What's the most embarrassing thing that's ever happened to you?",
      'If you could take back one decision, which one?',
      "What's the wildest thing you've done on a night you barely remember?",
      "What kind of secret is your biggest one? Just the category.",
      'What would you tell yourself from three years ago?',
    ],
    dare: [
      'Post something only this table can see. The table writes it.',
      'Call the last friend you texted and tell them you miss them.',
      'Let everyone scroll through your saved stickers for 30 seconds.',
      'Swap seats with the person on your left and take a sip for them.',
      'Toast the whole table, your way.',
      'Shout how tonight feels in three words or less.',
      'Let the table choose your wallpaper. It stays until tomorrow.',
      'Dance for 10 seconds. Right now.',
    ],
  },
};

export const SPY_PAIRS = [
  ['Beer', 'Cider'], ['Whiskey', 'Brandy'], ['Bar', 'Nightclub'], ['The Bund', 'Lujiazui'],
  ['Bubble tea', 'Coffee'], ['Hotpot', 'Barbecue'], ['Metro', 'Bus'], ['Crayfish', 'Crab'],
  ['WeChat', 'WhatsApp'], ['Dumplings', 'Wontons'], ['Lipstick', 'Lip balm'], ['Headphones', 'Speakers'],
  ['First love', 'Secret crush'], ['Overtime', 'All-nighter'], ['Taxi', 'DiDi'], ['Fries', 'Chips'],
  ['Gym', 'Yoga studio'], ['Concert', 'Music festival'], ['Lemon', 'Lime'], ['Glasses', 'Sunglasses'],
];

export const RULES = {
  grab: [
    'One person is the palm: hand out flat, facing down. Everyone else puts a fingertip up against it.',
    'Leave the phone in the middle of the table. Words pop up one after another.',
    'When the trigger word shows up, the palm grabs and the fingers run. Caught? Drink. Caught nobody? The palm drinks.',
    'Jump at a fake word and you drink too.',
  ],
  dice: [
    'Tap Shake to roll. The cup stays down. Hold Peek to lift it a crack, just for you.',
    "Liar's Dice: five dice each. Take turns bidding how many of a number are on the table. The next player raises or calls it. Ones are usually wild.",
    'High roll: just reveal and compare totals. Lowest drinks.',
  ],
  number: [
    "There's a bomb hidden somewhere in the range.",
    'Take turns guessing. Every guess shrinks the range.',
    "Hit the bomb and you drink. If there's only one number left, whoever's up is out of luck.",
  ],
  fuse: [
    'Light it, give one answer that fits the topic, then pass the phone right away.',
    'No repeats. Stuck for more than 5 seconds? You drink.',
    "Nobody knows how long the fuse is. Whoever's holding the phone when it blows drinks.",
  ],
  truth: [
    'Pick a level, then pick truth or dare.',
    "Don't want to? Take a sip and skip it. Nobody has to do anything.",
  ],
  wolf: [
    'Wolves are hiding among you. Every night they take someone out. Every day you talk it over and vote.',
    'Get every wolf out and the good side wins. Lose too many people first and the wolves win.',
    'Phone as host: at night the phone goes around once. Everyone taps something, so nobody can tell who has a power.',
    "Someone as host: they don't play. They read the lines on the screen and tap for everyone.",
    'First time? Set the number of players and go. Every card tells you what to do.',
    'Know your way around? Turn on pro mode to change roles, sheriff, last words and talk time.',
  ],
  spy: [
    'Set the number of players and pass the phone around. Everyone checks their own word and keeps it secret.',
    'Most people get the same word (civilians). A few get a similar one (spies). A blank gets nothing.',
    "Each round, everyone gives a one-line hint about their word. Then vote. Whoever gets the most votes is out and shows who they were.",
    'All spies and blanks out? Civilians win. If they ever match the civilians in number, the spies win. Losers drink.',
  ],
  cheers: [
    'You have 20 seconds. Tap each beer as it pops up on a coaster.',
    'Every beer is a point. Misses cost nothing.',
    'Log in and your score goes on the leaderboard.',
  ],
  likely: [
    'Flip a card and read it out: "Who\'s most likely to..."',
    'Tap "3, 2, 1, point". On zero, everyone points at someone. No take-backs.',
    'Most fingers drinks. If it\'s a tie, you all drink.',
  ],
  dare: [
    'Take turns. Read your card, then do it or drink.',
    'If you do it, you\'re safe and the next player\'s stake goes up by a sip, three at most.',
    'If you chicken out, you drink the stake and it drops back to one.',
    'Not okay with a card? Swap it. That doesn\'t count as chickening out.',
  ],
  garden: [
    'Clap along with the beat on screen. Everyone gets four beats.',
    'On your turn, name one thing that fits the category before your four beats are up.',
    'No repeats, no freezing. It keeps getting faster.',
    'When someone slips, tap "Busted". They take a sip.',
  ],
  riddle: [
    'One person reads, everyone else shouts out answers.',
    'First to get it picks who drinks. If your answer beats the one on the card, it counts.',
    'Nobody got it? Show the answer, and the whole table drinks.',
  ],
  emoji: [
    'A few emoji, one saying.',
    'Whoever\'s holding the phone has ten seconds to pick. Get it right and pass it on.',
    'Wrong or too slow? Take a sip.',
  ],
  flag: [
    'You get a flag, four countries and ten seconds.',
    'Get it right and pass the phone on. Wrong or too slow? Take a sip.',
    'The options are usually from the same continent, so look twice.',
  ],
  boss: [
    'Pair up and play rock paper scissors. The winner is the boss for this card. The loser follows.',
    'Do what the card says, then play again for the next one.',
    'Skip any card you don\'t like. No reason needed, and no penalty.',
    'If either of you says stop, you stop. Tap "Stop" to end the game.',
  ],
  wheel: [
    'The wheel picks the penalty. Tap to spin and do whatever it lands on.',
    'The bottle picks the person. Lay the phone flat in the middle of the table and see who it points at.',
  ],
  sign: [
    'Type something or pick a line, then hold it up.',
    'Turn your phone sideways and the words fill the screen. Tap anywhere to put it down.',
  ],
};

const low = (s) => String(s).toLowerCase();

/** 游戏页面上的字，键是中文原文，写法同 src/locale/en.ts。 */
export const EN_UI = {
  // 外壳
  怎么玩: 'How to play', 点一下继续: 'Tap to continue',
  // 抓手指
  看到这个词就抓: 'Grab when you see', '等「{w}」': 'Waiting for "{w}"', 停: 'Stop', '手放好，开始': 'Hands in, go', 被抓住的手指喝: 'Got caught? Drink.', '一个都没抓到，掌心喝': 'Caught nobody? The palm drinks.',
  // 骰盅
  颗骰子: 'dice', '{n} 点': 'Total {n}', 摇着呢: 'Shaking...', '按住「偷看」掀开一条缝，别让旁边人看见。': 'Hold Peek to lift the cup a crack. Watch your neighbors.', 偷看: 'Peek', 开盅: 'Reveal', 盖上: 'Cover', 摇: 'Shake',
  豹子: 'All the same!', 顺子: 'Straight', 对子: (v) => (v.n > 2 ? `${v.n} of a kind` : 'A pair'), 散点: 'Nothing special',
  // 数字炸弹
  '猜几？': 'Your guess?', 删: 'Del', 猜: 'Go', '到 {m}': '1–{m}', 重开: 'Restart', '只剩一个数了，轮到谁谁认命。': "One number left. Sorry, whoever's up.", '炸弹就在这 {n} 个数里。': "It's one of these {n} numbers.",
  '只能猜 {a} 到 {b} 之间的数。': 'Pick a number from {a} to {b}.', '炸了，这位喝': 'Boom. That one drinks.', '第 {n} 次就踩中': (v) => (v.n === 1 ? 'Hit on the very first guess' : `Hit on guess number ${v.n}`),
  // 定时炸弹
  说完马上传给下一位: 'Say it, pass it', '点燃后轮流说一个，说完就把手机传下去。': 'Light the fuse, say one, pass the phone. Keep it moving.', 换题: 'New topic', 快传: 'Pass it', 点燃: 'Light it', 炸了: 'Boom!', '手机在谁手里，谁喝': "Holding the phone? You drink.", 短引线: 'Short', 标准: 'Normal', 长引线: 'Long',
  // 真心话大冒险
  真心话: 'Truth', 大冒险: 'Dare', '不想来？喝一口跳过。': 'Not feeling it? Take a sip and skip.',
  // 谁是卧底
  '{n} 人': '{n}', '{n} 人局：{u} 个卧底，其余是平民。': (v) => `${v.n} players: ${v.u} ${v.u === 1 ? 'spy' : 'spies'}. Everyone else is a civilian.`,
  '{n} 人局：{u} 个卧底，{b} 个白板，其余是平民。': (v) => `${v.n} players: ${v.u} ${v.u === 1 ? 'spy' : 'spies'} and ${v.b} blank. Everyone else is a civilian.`,
  把手机给: 'Pass the phone to', '第 {n} 位。确认没人偷看再往下点。': "Player {n}. Make sure nobody's looking, then tap below.", '{m}的词': (v) => `${v.m}'s word`, 白板: 'Blank', 平民: 'Civilian', 卧底: 'Spy',
  '你没有词，听别人怎么说，混过去。': "You don't get a word. Listen to the others and bluff.", '记住它，别念出来。': "Remember it. Don't say it out loud.",
  '谁在演？': "Who's faking it?", '每人一句话描述自己的词，投完票点被投出去的人。': 'Everyone gives a one-line hint about their word. Vote, then tap whoever got voted out.',
  发词: 'Deal the words', '我是{m}，看词': "I'm {m}, show me", '记住了，开始': "Got it, let's play", '记住了，传下去': 'Got it, pass it on', 重新开局: 'New game',
  平民赢: 'Civilians win', 卧底赢: 'Spies win', '{m}是{r}': (v) => `${v.m} was a ${low(v.r)}`, '平民是「{a}」，卧底是「{b}」': 'Civilians had "{a}". Spies had "{b}".', 卧底和白板喝: 'Spies and blanks drink', 平民喝: 'Civilians drink',
  '冤枉{m}了，继续': '{m} was innocent. Keep going.', '{m}露馅了，继续': '{m} got caught. Keep going.',
  // 狼人杀
  '{n} 号': 'Player {n}', '、': ', ', '大家低头，把手机给': 'Eyes down. Pass the phone to', '确认没人偷看再往下点': "Make sure nobody's looking", '{n} 号的身份': 'Player {n}, you are', '你的同伴：{a}': 'Your pack: {a}', 都选完了: "That's everyone", '把手机放到桌子中间，大家抬头。': 'Put the phone in the middle. Heads up, everyone.',
  把手机给法官: 'Give the phone to the host', '接下来只有法官能看手机。大字照着念就行。': 'Only the host looks at the phone from here. Read the big lines out loud.', '第 {n} 夜，念出来': 'Night {n}. Read this out', 念出来: 'Read this out', 救了: 'Saved', 用解药: 'Save',
  先选警长: 'Elect a sheriff', '想当的举手，每人说几句，其他人投票。点选出来的那位。': 'Hands up if you want it. Say your piece, everyone else votes. Tap the winner.', '第 {n} 天，天亮了': 'Day {n}. The sun is up', '昨晚倒下的是 {a}': 'Last night we lost {a}', 昨晚是平安夜: 'A quiet night', '{a}是{r}': '{a}: {r}', '身份先保密，结束再揭晓。': 'Keep the role secret until the end.', '没有人倒下。': "Everyone's still here.",
  '{a}的警徽给谁？': 'Who gets the badge from {a}?', '{a}是{r}，带走谁？': '{a} is the {r}. Who goes down with them?', 最后说几句: 'Last words', '平票，再说一轮': 'Tied. One more round', '第 {n} 天，轮到': 'Day {n}. Now talking', 暂停: 'Paused', '下一位是 {a}': 'Up next: {a}', 换个方向: 'Go the other way', '不知道说什么？': 'Not sure what to say?', '三二一，一起指': '3, 2, 1, point', 好人赢: 'Good wins', 狼人赢: 'Wolves win',
  '直觉最准：{a}，夜里猜中 {h} 次狼人': (v) => `Best instincts: ${v.a}, right about a wolf ${v.h === 1 ? 'once' : `${v.h} times`}`, '谁自爆？自爆后马上天黑。': "Who's revealing? Night falls right after.", '只有狼人自己能点。自爆后马上天黑。': 'Wolves only, and only for yourself. Night falls right after.', '点对手。对手是狼人，对手出局，马上天黑；不是，骑士出局。': "Tap who you're challenging. If they're a wolf, they're out and night falls. If not, the Knight is out.", 自爆: 'Reveal', 决斗: 'Duel', 回到牌局: 'Back to the game',
  '今晚选谁出局？': 'Who goes tonight?', '今晚查谁？': 'Who do you check?', '今晚守谁？': 'Who do you guard?', '你最怀疑谁？': 'Who do you suspect?', 这局: 'This game', 可以这么说: 'Try this', 他们在说什么: 'What are they saying?', 所有人的身份: "Everyone's roles", 狼人自爆: 'A wolf reveals', 骑士决斗: "Knight's duel", '狼人是 {a}': 'The wolves: {a}', 输的那边喝一口: 'Losing side takes a sip', 翻牌了: 'Flipped!', '留在场上，但是没有票了': 'Stays in, but loses the vote',
  '{a}出局': "{a} is out", 没人出局: 'Nobody goes', 直接天黑: 'Straight to night', '{a}被带走': '{a} goes too', '他不是狼人，不能自爆': "That one's not a wolf", 现在不能决斗: 'No duel right now', '{a}自爆': '{a} is a wolf', '发言停下，马上天黑': 'No more talking. Night falls.', 找对了: 'Got one!', 找错了: 'Wrong one', '{a}是狼人，出局': '{a} was a wolf and is out', '{a}不是狼人，骑士出局': "{a} isn't a wolf. The Knight is out.",
  同伴: 'Your pack', 同伴选他: 'Pack pick', 今晚谁都没选: 'No one tonight', '狼人今晚选 {a}': "The pack picks {a}", '{a}是狼人': '{a} is a wolf', '{a}是好人': '{a} is good', '今晚守着 {a}': 'Guarding {a}', '你怀疑 {a}': 'You suspect {a}', '同伴选得不一样时，听多数的；一样多，听最后点的。': 'If the pack disagrees, most picks wins. If it ties, the last pick wins.', '就剩你一只狼了，稳住。': "You're the last wolf. Stay cool.", '记住了，白天要不要说，自己决定。': "Remember it. Whether you share it tomorrow is up to you.", '他今晚被狼人选中也没事。': "If the wolves come for them, they'll be fine.", '猜中了，收局的时候会夸你。': "Get it right and you'll get a shout-out at the end.",
  '他已经出局了，照样念，停三秒再往下。': 'This one is already out. Read it anyway, wait three seconds, move on.', '狼人是 {a}。他们指谁，你点谁。': 'The wolves are {a}. Tap whoever they point at.', '女巫是 {a}。要毒谁，点谁；不毒就不点。': 'The Witch is {a}. Tap who she poisons, or nobody.', '他是 {a}。他指谁，你点谁。': "That's {a}. Tap whoever they point at.", '解药用过了，别告诉她谁倒下。': "Her saving potion is gone. Don't show her who went down.", '今晚没人倒下。': 'Nobody went down tonight.', '倒下的是 {a}，指给她看。': '{a} went down. Point them out to her.', '倒下的是她自己，这次不能救。': "It's her, and she can't save herself.", 昨晚守过: 'Last night', 倒下了: 'Went down', '是狼人，大拇指朝下': 'A wolf. Thumbs down', '是好人，大拇指朝上': 'Good. Thumbs up',
  '警长的票算一票半。': "The sheriff's vote counts as one and a half.", '其他 {n} 个人投票，点票多的那位。': (v) => `The other ${v.n} vote. Tap whoever gets more.`, '{n} 个人投票，点票最多的。一样多就都点上。': '{n} votes. Tap whoever gets the most. If it ties, tap them all.', 翻过牌: 'Flipped',
  发牌: 'Deal', '我是{a}，看一眼': "I'm {a}, show me", '记住了，给法官': 'Got it, to the host', 记住了: 'Got it', 就选他: 'That one', '看完了，传下去': 'Done, pass it on', 看完了: 'Done', 天亮了: 'Sunrise', '我是法官，开始': "I'm the host, start", 下一步: 'Next', 公布昨晚: 'Break the news', 就是他: "That's the one", 继续: 'Continue', 带走他: 'Take them', 给他: 'Hand it over', 说完了: 'Done talking', '说完了，投票': 'Time to vote', '说完了，下一位': 'Done, next', 就他出局: 'Vote them out', '平票，没人出局': 'Tied, nobody goes', 原班人马再来: 'Play again', 不选: 'Skip', 没选出来: 'No sheriff', 不带人: 'Hold fire', 撕掉: 'Tear it up', 换人数: 'Change setup',
  撤回一步: 'Undo', 点错了就退回去: 'Tapped the wrong thing?', 只给法官看: 'Host only', 一局一次: 'Once a game', '查杀、金水、跳，都在这儿': 'Red check, claim, bandwagon...', 结束这局: 'End this game', 回到选人数: 'Back to setup', '结束这局？': 'End this game?', '这局不会留下来。': "You can't pick it up again later.", '第 {n} 天': 'Day {n}', '第 {n} 夜': 'Night {n}',
  '守卫守 {a}': 'Guard protected {a}', 狼人谁都没选: 'Wolves held back', '狼人选 {a}': 'Wolves picked {a}', '女巫救了 {a}': 'Witch saved {a}', '女巫毒了 {a}': 'Witch poisoned {a}', '预言家查 {a}，是狼人': 'Seer checked {a}: wolf', '预言家查 {a}，是好人': 'Seer checked {a}: good', '倒下的是 {a}': 'Lost {a}', 平安夜: 'Nobody went down', '{a}当警长': '{a} became sheriff', 没选出警长: 'No sheriff', '{a}被投出去': '{a} was voted out', '{a}翻牌，留在场上': '{a} flipped and stayed', '骑士找 {a} 决斗': 'Knight challenged {a}', '{a}带走 {b}': '{a} took {b} down', '{a}没带人': '{a} held fire', '警徽给了 {b}': 'Badge went to {b}', 警徽撕了: 'Badge torn up',
  上次那局还没打完: "Last game isn't over", 接着打: 'Resume', 有人当法官: 'Someone hosts', 手机当法官: 'Phone hosts', '另找一个人不上场，照着手机念就行。': "One extra person sits out and reads what's on the screen.", '天黑后手机传一圈，每人点一下就行。': 'At night the phone goes around. Everyone taps once.', 专业模式: 'Pro mode', '身份、警长、遗言、时间，都自己定': 'Roles, sheriff, last words, talk time', 身份: 'Roles', 剩下的都是平民: 'Everyone else', '女巫要先知道谁倒下，得有人当法官才能玩。': 'The Witch has to know who went down, so she needs a real host.', 每人发言: 'Talk time', '{n} 秒': '{n} sec', 不限时: 'No limit', 恢复推荐设置: 'Back to recommended',
  '手机当法官的时候不能有女巫。': "The Witch doesn't work with the phone as host.", '至少要有一只狼。': 'You need at least one wolf.', '狼太多了，要比好人少。': 'Too many wolves. Keep them outnumbered.', '身份太多了，至少留一个平民。': 'Too many roles. Leave room for one villager.',
  // 手速干杯
  杯: 'beers', 秒: 'sec', 快点它: 'Tap the beer', 开始: 'Start', 排行榜: 'Leaderboard', 酒友: 'Guest', '还没人上榜，第一名空着呢。': 'Nobody yet. First place is wide open.', '{n} 杯': (v) => `${v.n} ${v.n === 1 ? 'beer' : 'beers'}`,
  '这手速，今晚你开酒': "Hands like that? You're opening the bottles tonight.", '再来一把，能更快': "Go again. You've got more in you.",
  // 谁最有可能
  '谁最有可能……': "Who's most likely to...", '倒数完，一起指': 'Everyone points on zero', 换一条: 'Next one', '三二一，指': '3, 2, 1, point', 指: 'Point!', 被指得最多的人喝一口: 'Most fingers takes a sip', 票数一样就一起喝: "Tied? You're all drinking.",
  // 敢不敢
  '敢不敢……': 'I dare you to...', '现在的赌注：{n} 口': (v) => `On the line: ${v.n} ${v.n === 1 ? 'sip' : 'sips'}`, 换一张: 'Swap it', 认罚: 'Chicken out', 做到了: 'Did it', 认罚了: 'Chicken!', '喝 {n} 口': (v) => `Take ${v.n} ${v.n === 1 ? 'sip' : 'sips'}`, 赌注重新从一口开始: 'Back to one sip',
  // 逛三园
  '周末逛三园，逛什么园？': 'Pick up the beat. The category is', '四拍一个人，跟着节拍说。': 'Four beats each. Stay on it.', '第 {n} 个': 'Turn {n}', 换个园: 'New category', 开逛: 'Start', 卡住了: 'Busted', '一共说了 {n} 个': (v) => `You made it to ${v.n}`, 卡住的人喝一口: 'Whoever slipped takes a sip',
  // 脑筋急转弯
  看答案: 'Show answer', 下一题: 'Next', '答对的人，指定一个人喝': 'Got it first? Pick who drinks.', 先喊出来的算: 'First to shout it wins',
  // 四选一
  '十秒，四选一': 'Ten seconds, four options', '下一位拿好手机，再点开始。': 'Hand over the phone, then hit start.', 连对: 'Streak', '对了，传给下一位': 'Right! Pass it on', 选一个: 'Pick one', 时间到: "Time's up", 答错了: 'Nope', '答案是：{a}': 'Answer: {a}', 这口归你: 'This sip is yours', '连对停在 {n} 题': (v) => `Streak ended at ${v.n}`, '这是哪个国家？': 'Which country is this?', '说的是哪个词？': "What's the saying?",
  // 听我的
  成人向: 'Adults only', '这个游戏有点暧昧': 'This one gets flirty', '牌上会有牵手、对视、耳语这类亲近的动作。两个人都满 18 岁、都愿意，再开始。': 'Expect hand-holding, long looks and whispers. Only play if you are both 18 or over and both up for it.',
  '哪张都能跳过，不用喝。任何一方喊停，马上停。': 'Skip any card, no penalty. If either of you says stop, you stop.', '我们都满 18 岁，都愿意': "We're both 18+ and in", 不玩了: 'Not for me',
  '猜拳赢的人说了算': "Win rock paper scissors, you're the boss", '满 18 岁 · 都愿意 · 喊停就停': '18+ · Both willing · Stop means stop', 跳过: 'Skip', 下一张: 'Next card', 这局到这儿: "That's it for this one", 歇一会儿再说: 'Take a breather',
  // 大转盘
  转惩罚: 'Penalty', 转瓶子: 'Bottle', 转: 'Spin', 转着呢: 'Spinning...', '停在哪格，就做哪格': 'Do whatever it lands on', '手机平放在桌子中间，瓶口指着谁就是谁': "Lay the phone flat in the middle. If it points at you, it's you.", 瓶口对着的那位: 'Whoever it points at', 就是你: "It's you",
  // 举牌
  写点什么: 'Type something', 举起来: 'Hold it up', '点一下放下': 'Tap to put it down', 换个颜色: 'Change color',
};
