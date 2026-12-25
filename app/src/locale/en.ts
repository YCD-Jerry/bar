import type { Entry } from '@/utils/i18n';

/**
 * 用户端英文。键是代码里的中文原文，值是英文。
 * 写法：像一个在上海住了几年的朋友发来的消息，不是翻译腔。先想中文这句话要让人干什么，再用英文直接说。
 * 固定说法：局 = table，座位 = seat，成局 = It's on，组局人 = host，退款 = refund，报名截止 = sign-ups close。
 * 标题字体没有弯引号和破折号，用直的 ' 和普通标点。美式拼写。
 */

const low = (s: string) => String(s).replace(/^(Tonight|Today|Tomorrow)/, (w) => w.toLowerCase());
const many = (n: number | string, one: string, more = `${one}s`) => `${n} ${Number(n) === 1 ? one : more}`;

export const EN: Record<string, Entry> = {
  // 页面标题和底部标签
  今晚组局: 'Tables tonight', 游戏厅: 'Games', 局详情: 'Table', 酒吧: 'Bar', 订单详情: 'Order', 成为组局人: 'Become a host', 局管理: 'Manage table',
  组局: 'Tables', 地图: 'Map', 游戏: 'Games', 我的: 'Me',

  // 通用
  确定: 'Yes', 再想想: 'No', 知道了: 'OK', 发送: 'Send', 返回: 'Back', 保存: 'Save',
  '出了点问题，再试一次': 'Something went wrong. Try again.',
  '网断了': 'No connection', '换个有信号的地方再试': 'Check your signal and try again',
  '{name}，{district}': '{name}, {district}', '{district}，{address}': '{address}, {district}',

  // 时间
  '今晚 {t}': 'Tonight at {t}', '今天 {t}': 'Today at {t}', '明晚 {t}': 'Tomorrow at {t}', '明天 {t}': 'Tomorrow at {t}',

  // 区
  全上海: 'All', 黄浦: 'Huangpu', 静安: "Jing'an", 徐汇: 'Xuhui', 长宁: 'Changning', 浦东: 'Pudong', 虹口: 'Hongkou', 杨浦: 'Yangpu', 普陀: 'Putuo', 闵行: 'Minhang',

  // 状态
  招募中: 'Open', 已满员: 'Full', 已成局: "It's on", 已取消: 'Canceled', 已结束: 'Finished',
  待支付: 'Unpaid', 已支付: 'Paid', 退款中: 'Refunding', 已退款: 'Refunded', 已完成: 'Done',

  // 首页
  今晚这桌: 'We saved', 就缺你: 'you a seat',
  '价格写明白，人没凑齐全额退。': 'Clear prices. Not enough people? Full refund.',
  你: 'You',
  这儿还没人开局: 'No tables here yet', '换个区看看，或者先去玩两把游戏。': 'Try another district, or warm up with a game.', 去玩游戏: 'Play a game',

  // 座位图
  满座: 'Full', '差 {n} 人成局': 'Needs {n} more', '还剩 {n} 座': (v) => `${many(v.n, 'seat')} left`, '{a} / {b} 人': '{a} of {b} seats',

  // 局详情
  '{t} 开场': (v) => `Starts ${low(v.t)}`, '{t} 截止报名': (v) => `Sign-ups close ${low(v.t)}`,
  '{type}，最多坐 {n} 人': '{type}, seats up to {n}', '满 {n} 人成局': "It's on once {n} people join",
  '没凑齐，钱原路退': 'Not enough people? Full refund.',
  '成局前不想去了，随时取消，全额退。': "Changed your mind? Cancel any time before it's on and get all your money back.",
  '到了没座位，或者跟说的不一样，直接找我们售后。': "No seat when you get there, or not what you were promised? Tell us and we'll sort it out.",
  一位: 'a seat', 立即报名: 'Grab a seat',
  你坐上这桌了: "You've got a seat", '{t} 见': (v) => `See you ${low(v.t)}`,
  还没付成: "Payment didn't go through", '座位给你留 15 分钟': "We'll hold your seat for 15 minutes",
  卡座: 'Booth', 散台: 'Table', 包厢: 'Private room',

  // 酒吧
  带我过去: 'Take me there', 营业: 'Hours', 人均: 'Per person', 这家还没人开局: 'No tables here yet',
  '这儿有 {n} 桌在等人': (v) => `${many(v.n, 'table')} looking for people`,

  // 订单
  我的订单: 'My orders', 还没坐上哪一桌: 'No seats booked yet', '今晚有局在等人，去看看。': 'Go see who has room tonight.', 看看今晚的局: "See tonight's tables",
  去支付: 'Pay now', 实付: 'Paid', 应付: 'To pay', 订单号: 'Order no.', 原因: 'Reason', 申请售后: 'Get help',
  位子先给你留着: "We're holding your seat", '{t} 前付款，过时就让给别人了。': (v) => `Your hold runs out ${low(v.t)}. Pay before then to keep it.`,
  '成局了，到场见': "It's on. See you there", '人数够了，准时来就行。': 'Enough people joined. Just show up on time.',
  '等人凑齐就成局，没凑齐全额退。': "It's on once enough people join. If they don't, you get a full refund.",
  这局喝完了: "That's a wrap", '有哪里不对，可以申请售后。': "Something wasn't right? Get in touch.",
  钱正在退回: 'Your refund is on its way', '支付平台确认后原路退回，不用再操作。': "It goes back to however you paid, once the payment provider confirms. You don't need to do anything.",
  钱已经退了: "You've been refunded", '原路退回，到账时间看你的付款方式。': 'It went back to however you paid. How fast it lands depends on your bank or wallet.',
  这单取消了: 'Order canceled', '位子已经放出去了。': "Your seat's been released.",
  '不去了，取消报名': "Can't make it? Cancel", '有问题，申请售后': 'Something wrong? Get help',
  '取消报名？': 'Give up your seat?', '位子会放给别人。': 'It goes to someone else.', '位子会放给别人，钱全额原路退回。': "It goes to someone else, and you'll get a full refund.",
  '请描述问题，如到场无座、酒水不符': 'What happened? No seat, wrong drinks...', 收到了: 'Got it', 客服会尽快找你: "We'll get back to you soon",

  // 登录
  '试玩版可以用测试账号：手机号 11 个 1，验证码 6 个 1。': 'Just trying it out? Use the test account: phone number is eleven 1s, code is six 1s.',
  先坐下: 'Pull up', 认识一下: 'a chair', 微信一键登录: 'Continue with WeChat', 或者用手机号: 'or use your phone number', 手机号: 'Phone number', 验证码: 'Code',
  '{n} 秒后重发': 'Resend in {n}s', 发验证码: 'Send code', 登录: 'Log in',
  '登录即同意《用户协议》和《隐私政策》，并确认你已年满 18 周岁。': "By logging in, you agree to the User Agreement and Privacy Policy and confirm that you're 18 or older.",
  坐下了: "You're in", '挑一桌，今晚就去': 'Pick a table for tonight', 手机号还没填对: 'Check your phone number', '要 11 位': 'It should be 11 digits',

  // 我的
  '你是桌上的{m}': "At the table, you're {m}", '你会是哪一味？': "What's your flavor?", '登录领一个酒搭子，坐上桌就用它。': 'Log in to get your character. It takes your seat at the table.',
  客服售后: 'Get help', 组局人工作台: 'Host desk', '在酒吧做营销？': 'Promote for a bar?',
  '发局、看名单、查收益': 'Post tables, check guests, track earnings', '来这里发局，不用再找局头': 'Fill your tables. No middlemen.',
  '在线客服还在接入。订单有问题，先打开那笔订单，点“申请售后”。': "Live chat isn't ready yet. If something's wrong with an order, open it and tap Get help.",
  柠檬: 'Lemon', 樱桃: 'Cherry', 扎啤: 'Beer', 气泡: 'Fizz', 橙子: 'Orange', 冰块: 'Ice', 草莓: 'Strawberry', 橄榄: 'Olive', 瓶盖: 'Bottle Cap', 花生: 'Peanut', 薄荷: 'Mint', 雪克壶: 'Shaker',

  // 设置
  设置: 'Settings', 语言: 'Language', 游戏震动: 'Game vibration', '炸弹倒计时、摇骰子时手机会震': 'For ticking bombs and rolling dice',
  昵称: 'Nickname', '同桌的人会看到': "What your table sees", 改好了: 'Saved', '下一桌就用这个名字': "You'll go by this from now on", 退出登录: 'Log out', '退出登录？': 'Log out?', '订单都还在，再登录就能看到。': "Your orders will be here when you're back.",
  '版本 {v}': 'Version {v}',

  // 地图
  酒鬼地图: 'Bar crawl', INS新乐园: 'INS Land',
  '{s}到了': 'Now arriving: {s}', '附近有 {n} 家能去': (v) => `${many(v.n, 'spot')} nearby`, 附近还没标店: 'No spots here yet',
  '{n} 桌在等人': (v) => `${many(v.n, 'open table')}`, 看看这家: 'See this bar',
  地址复制好了: 'Address copied', 贴到地图或者打车软件里: "In Chinese, so your driver can read it",
  '一整栋楼，六层都能玩。': 'Six floors, one big night out.', '天天开到早上六点。': 'Open till 6 AM every night.', '出门就是淮海路。': "Step outside and you're on Huaihai Road.",
  '离 INS 两条街，跑场顺路。': 'Two blocks from INS, so do both.', '站在外滩老楼顶上看江。': 'River views from the top of an old Bund building.', '玻璃穹顶底下看外滩。': 'The Bund, seen from under a glass dome.',
  '一进门先占沙发。': 'Get in early and claim the sofa.', '周三到周日才开门。': 'Only open Wednesday to Sunday.', '长乐桑拿舞池，周末跳舞。': "Changle Road's sauna-style dance floor. Go on a weekend.",
  '住西边的，去这儿近。': "Live out west? This one's close.", '找侧门进。': 'Look for the side door.',
  '雁荡路109号，复兴公园内': '109 Yandang Rd, inside Fuxing Park', '淮海中路98号2楼，近西藏中路': '2F, 98 Huaihai Rd (M), near Xizang Rd (M)',
  '淮海中路138号101室，近普安路': "Rm 101, 138 Huaihai Rd (M), near Pu'an Rd", 淮海中路566号2楼: '2F, 566 Huaihai Rd (M)',
  '中山东一路18号，外滩18号7楼': '7F, Bund 18, 18 Zhongshan Rd (E-1)', '延安东路1号5楼，近外滩': "5F, 1 Yan'an Rd (E), by the Bund",
  '巨鹿路758号1幢202，近富民路': 'Rm 202, Bldg 1, 758 Julu Rd, near Fumin Rd', '富民路291号2楼，近长乐路': '2F, 291 Fumin Rd, near Changle Rd',
  '长乐路462号M101，近陕西南路': 'M101, 462 Changle Rd, near Shaanxi Rd (S)', 万航渡路888号开开大厦: 'Kaikai Building, 888 Wanhangdu Rd', '汾阳路1号侧门，近淮海中路': 'Side door, 1 Fenyang Rd, near Huaihai Rd (M)',
  '周三到周日 22:00–04:30': 'Wed–Sun, 22:00–04:30', '周日到周四 19:00–02:00，周五周六到 04:00': 'Sun–Thu, 19:00–02:00. Fri and Sat till 04:00',
  人民广场: "People's Square", 新天地: 'Xintiandi', 复兴公园: 'Fuxing Park', 静安寺: "Jing'an Temple", 外滩: 'The Bund', 陆家嘴: 'Lujiazui', 豫园: 'Yu Garden', 武康大楼: 'Wukang Mansion', 徐家汇: 'Xujiahui',
  田子坊: 'Tianzifang', 卢浦大桥: 'Lupu Bridge', 南浦大桥: 'Nanpu Bridge', 苏州河: 'Suzhou Creek', 中山公园: 'Zhongshan Park', 巨鹿路: 'Julu Road', 世博滨江: 'Expo Waterfront',

  // 游戏厅
  玩一把: 'Game on', '一台手机放桌上，{n} 个游戏随便开。': 'One phone, {n} games.', 动手: 'Hands on', 开口: 'Speak up', 抢答: 'Think fast', 帮手: 'Tools', '理性饮酒，未成年人请勿饮酒，喝酒不开车。': 'Drink responsibly. 18+ only. Never drink and drive.',
  抓手指: 'Finger Trap', 骰盅: 'Dice Cup', 数字炸弹: 'Number Bomb', 定时炸弹: 'Pass the Bomb', 真心话大冒险: 'Truth or Dare', 谁是卧底: 'Spot the Spy', 狼人杀: 'Werewolf', 手速干杯: 'Beer Tap',
  谁最有可能: 'Most Likely', 敢不敢: 'Dare You', 逛三园: 'On the Beat', 脑筋急转弯: 'Bar Riddles', 表情猜词: 'Emoji Says', 猜国旗: 'Flag Quiz', 听我的: 'Yes, Boss', 大转盘: 'Spin It', 举牌: 'Big Sign',
  '3–8 人': '3–8 players', '2 人起': '2+ players', '3 人起': '3+ players', '4 人起': '4+ players', '4–12 人': '4–12 players', '6–12 人': '6–12 players', 单人: 'Solo', '2 人': '2 players', 几个人都行: 'Any size', 一个人就行: 'Just you',
  '倒数三二一，一起指一个人': '3, 2, 1, everybody point.', '做到了加注，认罚的全喝': 'Do it and raise the stakes. Chicken out and drink them.', '跟着节拍说，越说越快': 'Name one on the beat. It only gets faster.', '猜拳赢的人，说了算': 'Win the hand, call the shots.',
  '几个表情，猜一个词': 'A few emoji, one saying.', 十秒认一面国旗: 'One flag, ten seconds.', '谁先喊对，谁点人喝': 'First to get it picks who drinks.', '罚什么、罚谁，转了算': 'Who drinks, and how? Spin for it.', '太吵了，用手机喊话': 'Too loud? Let your phone shout.',
  '口令一亮，掌心抓、手指逃': 'Hear the word, grab a finger. Or lose one.', '摇一摇，吹牛比大小都能玩': "Shake it for Liar's Dice or high roll", '范围越猜越小，踩雷的喝': 'The range shrinks. Hit the bomb, drink.',
  '答完快传，炸在谁手里谁喝': "Answer, pass, don't be holding it", '三档尺度，从破冰到上头': 'Three levels, from polite to wild', '手机当法官，第一次玩也能开': 'The phone runs it. First time? No problem.', '一桌人里藏着拿错词的人': "Someone here has a different word", '20 秒点酒杯，冲全服榜单': '20 seconds, tap every beer, climb the board',

  // 到店接人
  你几点到: 'When will you get there?', 先选几点到: 'Pick a time first', 组局人按这个时间接你: 'Your host will meet you then', 先选几点到店: 'Pick an arrival time first', '这个到店时间不能选了，换一个': "That time's gone. Pick another.",
  '在这儿碰头，付款后能看到组局人的联系方式': "Meet here. You'll see how to reach the host once you've paid.", 到店时间: 'Arrival', 碰头的地方: 'Meeting spot', 打电话: 'Call', 复制微信号: 'Copy WeChat ID',
  微信号复制好了: 'WeChat ID copied', 去微信里加他: 'Add them in WeChat', 我到了: "I'm here", '{t} 起可以点「我到了」': 'You can check in from {t}',
  等人来接你: 'Hang tight', '组局人打开名单就能看到你。见到本人，再给他看这个码。': 'Your host can see you on their list. Show this code only once you meet them.',
  接到你了: "You're in", '{t} 接到的。有哪里不对，随时可以申请售后。': 'Met on {t}. If anything goes wrong, you can still get help.',
  '{n} 秒后换新码': 'New code in {n}s', '网不太好，正在重试': 'Bad signal, retrying', '等了 {n} 分钟还没人接？直接打电话，或者申请售后。': 'Been {n} minutes? Call the host or get help from us.',
  '还没到时候，快到店了再点': 'Too early. Tap this when you get to the bar.', '还没成局，成局后再点': "The table isn't on yet. Try again once it is.", '订单状态变了，刷新看看': 'This order has changed. Refresh and try again.', '上一笔订单正在关闭，过一分钟再报名': 'Your last order is still closing. Try again in a minute.',
  客人可以几点到: 'When can guests arrive?', '可以多选，客人报名时从里面挑一个。': 'Pick as many as you like. Each guest chooses one.', 在哪儿碰头: 'Where do you meet?', '比如：正门内服务台旁': 'e.g. By the front desk',
  客人怎么找你: 'How can guests reach you?', 电话: 'Phone', '至少填一个。付了款的客人才看得到。': 'Add at least one. Only paid guests can see it.', '电话和微信至少留一个，付了款的客人才看得到': 'Add a phone number or WeChat ID. Only paid guests can see it.',
  电话号码不对: "That phone number doesn't look right", '到店时间要在截止报名之后、开场后 8 小时以内': 'Arrival times must be after sign-ups close and within 8 hours of the start',
  '{n} 位到了，等你接': (v) => `${many(v.n, 'guest')} waiting for you`, '见到人，核对一下码': 'Check their code when you meet', '6 位数字': '6 digits', 核对: 'Check', 扫客人的二维码: 'Scan their QR code',
  '{t} 到店': 'Arriving {t}', 接到了: 'Met', '到了，等你接': 'Here, waiting', 还没到: 'Not here yet', '接到 {name} 了？': 'Met {name}?', '订单尾号 {no}，约的 {t} 到店。确认后不能改。': "Order ending {no}, arriving {t}. You can't undo this.",
  这不是到店码: 'Not a check-in code', 让客人打开订单页: 'Ask them to open their order', 这是另一桌的客人: 'Wrong table', 看看他报的是哪一局: 'Check which table they booked',
  '码不对或者过期了，让客人刷新一下': 'Wrong or expired code. Ask them for a new one.', '码是 6 位数字': 'The code is 6 digits', '这位不是这一局的': "They're not at this table", 这位已经接到了: "You've already met them", '试错太多次了，过 10 分钟再来': 'Too many wrong tries. Wait 10 minutes.',

  // 组局人
  你来开局: 'You host', 我们凑人: 'We fill it', '价格你来定，平台另加服务费。': 'You set the price. We add a service fee on top.', 你在哪家酒吧: 'Which bar are you with?', 选一家: 'Pick a bar',
  '没找到你的店，在「我的」里联系客服入驻。': "Can't find it? Message us from the Me tab and we'll add it.", 真实姓名: 'Legal name', 结算打款用: 'So we can pay you', 微信号: 'WeChat ID', '选填，方便我们联系你': 'Optional, so we can reach you',
  提交申请: 'Apply', 已提交: 'Application sent', '平台审核通过后即可发局。': "We'll review it. Once you're approved, you can post tables.",
  发新局: 'New table', '坐满 ¥{n}': '¥{n} if full', '坐 {n} 位就回本': (v) => `${many(v.n, 'guest')} to break even`, 坐满时你能到手这么多: 'What you take home from a full table',
  几人成局: 'Min guests', 最多几人: 'Max guests', 给这桌起个名字: 'Name your table', '比如：周六电音卡座': 'e.g. Saturday techno booth', 什么时候开场: 'When does it start?', 选日期: 'Pick a date',
  '开场前 2 小时停止报名。到时付款人数不够，自动全额退款。': "Sign-ups close 2 hours before. If too few people have paid by then, everyone's refunded in full.",
  坐哪儿: 'Seating', 卡座成本: 'What the booth costs you', '多少元，选填': 'In yuan, optional', '只有你自己看得到，用来算回本。': "Only you see this. It's for working out your break-even.",
  还有什么要说的: 'Anything else?', '酒水套餐、着装要求': 'Drinks included, dress code', 发出去: 'Post it',
  每人收多少: 'Your price per guest', 多少元: 'In yuan', '填 1 到 {n} 的整数。': 'Enter a whole number from 1 to {n}.',
  '平台加 {f} 元服务费，客人一共付 {n} 元。你到手的是报价这部分。': 'We add a ¥{f} service fee, so guests pay ¥{n}. You keep your full price.',
  '报价 ¥{q}，服务费 ¥{f}': '¥{q} + ¥{f} service fee', 组局人报价: "Host's price", 平台服务费: 'Service fee',
  '报价太高了，检查一下是不是多打了一个 0': 'That price looks too high. Extra zero?',
  局发出去了: 'Your table is live', 等人来坐满这一桌: "Now let's fill it",
  '{t} 开场，{s}': (v) => `${v.t}, ${String(v.s).toLowerCase()}`,
  '{n} 人付了款，到手 ¥{m}': '{n} paid. You make ¥{m}.', '{n} 人付了款，到手 ¥{m}，成本 ¥{c}': '{n} paid. You make ¥{m}, booth costs ¥{c}.',
  '桌上有 {n} 位': '{n} at the table', 这桌散了: "This table's off", 还没人坐下: "Nobody's here yet", 没留手机号: 'No phone number', 还没付款: 'Not paid yet',
  '付过款的人都会收到全额退款。': 'Everyone who paid gets a full refund.', '有人报名会出现在这里。': 'People show up here when they sign up.',
  '再来 {n} 人付款就能成局': (v) => `Needs ${many(v.n, 'more paid guest')}`, '就这些人，成局': "That's enough. It's on", '取消这桌，给大家退款': 'Call it off and refund everyone',
  没填成本: 'No cost added', '再来 {n} 位回本': '{n} more to break even', 已经回本了: "You've broken even",
  '取消这桌？': 'Call off this table?', '已付款的人会全额原路退款，取消后不能恢复。': "Everyone who paid gets a full refund. You can't undo this.",
  每桌收入: 'Earnings', 一共到手: 'Total earned', '待结算 ¥{a}，可提现 ¥{b}': '¥{a} pending, ¥{b} available', '{s}，退掉 ¥{n}': '{s}, ¥{n} refunded', 每一桌到手多少: 'Earnings by table',
  '有人付款后，会按桌排在这里。': 'Tables show up here once someone pays.', '提现还没开通。活动结束后，钱会先记在可提现里。': "Cash-outs aren't open yet. Your money moves to Available after each party.",
  叫人来: 'Invite', 改一改: 'Edit', 就这样改: 'Save', 线下约好的人: 'Your own guests', '只占座位，不算进成局人数': "They take seats but don't count toward the minimum",
  '满 {n} 人成局，另有 {m} 位是组局人自己约的': (v) => `Needs ${v.n} to go ahead. The host is bringing ${v.m} more.`,
  '已经有人报名了，价格、时间、人数和说明不能再改。碰头的地方、联系方式这些还可以。': "Someone's already signed up, so the price, time, headcount and description are locked. You can still change the meeting spot and how to reach you.",
  '可以多加几个，原来的不能去掉。': "You can add times, but you can't remove the ones you've offered.",
  '{title}，{t}，一位 ¥{n}': '{title}, {t}, ¥{n} each', '一位 ¥{n}，还剩 {m} 座': (v) => `¥${v.n} each, ${many(v.m, 'seat')} left`, '一位 ¥{n}': '¥{n} each',
  文案复制好了: 'Invite copied', 去群里贴一下: 'Paste it in your group chat', 没复制成: "Couldn't copy", 再点一次试试: 'Tap again',
  '已经有人报名了，价格、时间、人数和说明不能再改': "Someone's already signed up, so the price, time, headcount and description are locked", '座位不够，已经有人报名了': 'Not enough seats. People have already signed up.',
  '线下的人占太多了，剩下的座位凑不够成局人数': 'Too many of your own guests. The seats left are fewer than your minimum.', '这局已经结束或取消，不能改了': "This table is over or canceled, so it can't be changed",
  待结算: 'Pending', 活动结束后就能提现: 'Cash out after the party', 可提现: 'Available', 已提现: 'Cashed out', 我发的局: 'My tables', 还没开过局: 'No tables yet',
  '发一桌试试，人没凑齐自动退款。': 'Post one and see. If too few people join, everyone gets their money back.',

  // 后端会返回的提示（server/src 里的中文原文）
  请求失败: 'Something went wrong. Try again.', 局不存在: "That table doesn't exist", 开场时间必须在未来: 'Pick a start time in the future', 当前状态不可确认: "This table can't be confirmed right now", 截止时间不能晚于开场: 'Sign-ups have to close before the start time',
  最低人数不能大于最多人数: "The minimum can't be higher than the maximum", '登录已过期，请重新登录': 'You were logged out. Log in again.', 请先登录: 'Log in first', '账号已被封禁，请联系客服': 'Your account is suspended. Contact us.', '账号不可用，请联系客服': "Your account isn't available. Contact us.",
  酒吧不存在: "That bar doesn't exist", '发送太频繁，请稍后再试': 'Too many codes. Wait a minute and try again.', 你已报名该局: "You're already at this table", 订单不存在: "We can't find that order",
  '已成局，不能自助退款，如有问题请发起售后': "It's on, so you can't cancel. If something's wrong, tap Get help.", 当前订单状态不可取消: "This order can't be canceled", '订单已失效，请重新报名': 'That order expired. Grab a seat again.',
  '手慢了，座位已满': 'Too slow, it just filled up', 该局已停止报名: 'Sign-ups are closed', 验证码错误或已过期: 'Wrong or expired code', 组局人资质未通过审核: "You're not approved to host yet",
  平台取消: 'We called it off', 组局人取消: 'The host called it off', '未达最低成局人数，自动退款': 'Not enough people joined, so you were refunded', '订单已关闭后才收到付款，自动退款': 'Your payment came in after the order closed, so we refunded it', 用户截止前取消: 'You canceled in time', 局已取消: 'The table was called off',
};
