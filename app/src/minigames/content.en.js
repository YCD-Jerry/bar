// 英文题库。不是中文题库的翻译：口令、词对和题目都换成英文里好玩、在上海也说得通的。
// 导出的名字和 content.js 一一对应，content-pick.js 按当前语言选一份。

import { flags } from './quiz-bank.js';

export * from './party.en.js';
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
