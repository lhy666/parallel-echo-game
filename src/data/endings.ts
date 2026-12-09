import { EndingDefinition, GameRunState } from '../types/game';

export const ENDINGS: Record<string, EndingDefinition> = {
  TE01: {
    id: 'TE01',
    code: 'TE · 真结局',
    category: 'TE',
    month: 3,
    title: '平行世界 · 华语乐坛新纪元',
    subtitle: '以父之名响彻跨年夜，旧神退位，时代更迭',
    description:
      '当巴洛克女高音、钢琴急板与暗黑说唱在《明日歌王》无修音直播现场轰然炸裂，全网热搜瘫痪了整整六个钟头。资本力捧的 AI 缝合偶像在后台摘下耳返一言不发。你保住了全部独立版权，用一首跨越时空的鸿篇巨制为平行世界立下了“华流才是顶流”的全新坐标。',
    echoSpeaker: '制作人 · 老陈',
    echoQuote:
      '“我混了二十年录音棚，一直以为好歌都死在工业流水线里了。小子，今晚过后，这个世界的音乐史得从你这里重写第一章。”',
    breakthroughHint: '你已达成最高真结局！尝试探索其余 12 条分支收集全曲库图鉴吧。',
  },
  HE01: {
    id: 'HE01',
    code: 'HE01 · 辉煌结局',
    category: 'HE',
    month: 3,
    title: '摇滚不死 · 时代呐喊者',
    subtitle: '海阔天空万人大合唱，原谅这一生不羁放纵爱自由',
    description:
      '电吉他失真与鼓点冲破演播厅穹顶，台下上万盏荧光棒随着《海阔天空》齐齐挥舞。你没有变成资本喜欢的精致商品，而是把地下乐队的草根滚烫带上了全国最高舞台。夺冠后你拒绝天价绑约，成立了自己的独立厂牌。',
    echoSpeaker: '地下乐队主吉他手 · 阿杰',
    echoQuote:
      '“那天夜里排练室的泡面没白吃！兄弟，这世界还欠摇滚一次山呼海啸，今晚我们连本带利拿回来了！”',
    breakthroughHint: '若想解锁更深层次的编曲神迹，可在第三月集中冲刺编曲/作曲/钢琴，挑战《以父之名》。',
  },
  HE02: {
    id: 'HE02',
    code: 'HE02 · 辉煌结局',
    category: 'HE',
    month: 3,
    title: '夜曲一响 · 上台领奖',
    subtitle: '指尖肖邦琴声落定，所有质疑化作掌声',
    description:
      '面对伴奏损毁的绝境，你坐在三角钢琴前敲下《夜曲》的前奏。清冷华丽的古典吉他与钢琴交织，举重若轻的节奏将演播厅变成你的个人音乐沙龙。年度最佳创作人奖杯落入掌心时，全场起立高呼：夜曲一响，直接领奖！',
    echoSpeaker: '清冷歌姬 · 苏晚',
    echoQuote:
      '“你弹下第一个音符的时候，我就知道胜负已分。真正的天才，只需要一台钢琴就够了。”',
    breakthroughHint: '钢琴与作曲已登峰造极！再叠加更高编曲储备，即可冲刺《以父之名》真结局。',
  },
  HE03: {
    id: 'HE03',
    code: 'HE03 · 辉煌结局',
    category: 'HE',
    month: 3,
    title: '深情曲圣 · 岁月留声',
    subtitle: '不需要炫技飙高音，一句十年唱碎无数成年人心防',
    description:
      '在所有人都在比拼高音与炸场特效的总决赛夜，你用最平实克制的声线唱响《十年》。没有撕心裂肺，只有岁月流逝后的温柔一刀。直播间百万观众深夜破防，这首歌在往后十年里常驻 KTV 金曲榜首。',
    echoSpeaker: '清冷歌姬 · 苏晚',
    echoQuote:
      '“能把最简单的词句唱成刀子的人，比只会炫技的歌手可怕一万倍。以后写歌，记得留一首给我。”',
    breakthroughHint: '情歌与词作已成一派宗师；试试走硬核制作人路线挑战更高编曲门槛吧。',
  },
  HE04: {
    id: 'HE04',
    code: 'HE04 · 幕后结局',
    category: 'HE',
    month: 3,
    title: '无冕之王 · 金牌词曲教父',
    subtitle: '退居幕后推天后登顶，半个乐坛求你写一首歌',
    description:
      '你接受了苏晚的诚意邀约，在决赛夜将压箱底的杰作交由她完美演绎，自己则在调音台后运筹帷幄。当她高举奖杯念出你的名字，整座华语乐坛都记住了这位隐身幕后的造星神手——从此一线歌手排着队等你点歌。',
    echoSpeaker: '清冷歌姬 · 苏晚',
    echoQuote:
      '“台上的聚光灯太吵了，你说得对，改变世界不需要亲自站在正中央。走吧，我们的工作室还在等新 demo。”',
    breakthroughHint: '想要亲自站在聚光灯下封神？在苏晚邀约时选择“我想亲自站上那个舞台”。',
  },
  END03: {
    id: 'END03',
    code: 'END03 · 奇葩支线',
    category: 'SPECIAL',
    month: 1,
    title: '短视频土味教父',
    subtitle: 'Livehouse 被轰下台，却在抖快平台喜提百亿播放',
    description:
      '你在硬核独立 Livehouse 掏出一首《学猫叫》，台下蓄着长发的摇滚老炮们集体怀疑人生，评委黑着脸把你直接淘汰。谁料切片视频当晚血洗短视频平台，“一起喵喵喵”成了全网魔性洗脑神曲，违约金三天还清——只是老陈把你的微信拉黑了。',
    echoSpeaker: '制作人 · 老陈',
    echoQuote:
      '“我是让你去炸场子，不是让你去炸老子的天灵盖！……算了，看在你赚得比我多的份上，这行你爱怎么玩怎么玩吧。”',
    breakthroughHint: '回到第一月选歌节点，挑选真正契合小酒馆氛围或青春共鸣的华语经典吧。',
  },
  END05: {
    id: 'END05',
    code: 'END05 · 奇葩支线',
    category: 'SPECIAL',
    month: 2,
    title: '小学生之神 · 暗号统帅',
    subtitle: '爱你孤身走暗巷，全国校门口都在对你敬礼',
    description:
      '《孤勇者》一经唱响，竟然在小学生群体里引发了堪比宗教仪式的狂热！只要你在街头喊出“爱你孤身走暗巷”，方圆百米内必有十个背书包的孩子接“爱你不跪的模样”。你索性退赛转型儿歌与少儿音乐剧大师，收获了最纯粹也最庞大的铁粉军团。',
    echoSpeaker: '某小学三年级班长',
    echoQuote:
      '“大哥哥！只要你说一句暗号，全班同学都听你的！以后《明日歌王》什么的别去了，来我们学校元旦晚会吧！”',
    breakthroughHint: '演唱《孤勇者》后选择拒绝商业少儿巡演、坚持冲击总决赛，即可继续主线！',
  },
  BE01: {
    id: 'BE01',
    code: 'BE01 · 悲剧结局',
    category: 'BE',
    month: 2,
    title: '枪手的囚笼',
    subtitle: '一纸卖身契，你写下的神曲署着别人的名字',
    description:
      '第二个月你刚熬夜写出惊世旋律，星耀娱乐的法务就拿着第一月签下的霸王条款上门了。你的署名前被强行换成了公司流量爱豆 Kris，而你只能拿一笔微薄封口费被雪藏在地下室，听着大街小巷放着“别人的神曲”。',
    echoSpeaker: '星耀娱乐 · 赵副总',
    echoQuote:
      '“年轻人，白纸黑字按过手印的东西可赖不掉。你有才华，我们有流量，你替他写一辈子歌不好吗？”',
    breakthroughHint: '破局提示：回到第一月赛前！无论违约金多沉重，绝不能签下买断三年版权的卖身契。',
  },
  BE02: {
    id: 'BE02',
    code: 'BE02 · 悲剧结局',
    category: 'BE',
    month: 1,
    title: '高音自爆卡车',
    subtitle: '记忆里有神曲，喉咙里只有一只濒死的公鸡',
    description:
      '你顶着远未达标的声乐机能硬唱《死了都要爱》。“死了都要爱——”刚起调半拍，声带直接劈叉成电锯破音。台下沉默三秒后爆发惊天爆笑，视频被做成鬼畜区镇站之宝，你的音乐生涯在第一晚提前社死。',
    echoSpeaker: '现场观众弹幕',
    echoQuote:
      '“哥们你是来唱摇滚的还是来杀猪的？这高音把我天灵盖都笑飞了，快去练练唱功再来吧哈哈哈哈！”',
    breakthroughHint: '破局提示：挑战高音地狱难度金曲前至少需要 44+ 唱功；或改选更契合低唱功的民谣《消愁》。',
  },
  BE04: {
    id: 'BE04',
    code: 'BE04 · 悲剧结局',
    category: 'BE',
    month: 2,
    title: '全网封杀 · 罗生门败者',
    subtitle: '空口无凭的反击，在水军热搜里显得苍白无力',
    description:
      '面对流量对手精心策划的“抄袭偷歌”诬陷，你既拿不出带时间戳的工程母带证据，又不敢直播即兴写歌自证。冲动之下发长文对骂，瞬间被营销号断章取义挂上热搜第一，“抄袭狗滚出乐坛”的词条彻底埋葬了你的前程。',
    echoSpeaker: '流量对手 · Kris',
    echoQuote:
      '“娱乐圈从来不看谁是对的，只看谁声量大、谁有证据。下辈子记得留个心眼吧，土包子。”',
    breakthroughHint: '破局提示：第 1 月第 2 周日常记得帮老陈修设备拿【分轨母带】，或者提前把【作曲】练到 48+ 现场即兴反杀！',
  },
  BE06: {
    id: 'BE06',
    code: 'BE06 · 悲剧结局',
    category: 'BE',
    month: 2,
    title: '舞台燃尽 · 绝响',
    subtitle: '把最后一口情绪唱干在台上，身体比梦想先倒下',
    description:
      '本来心态值就已跌入谷底，你又偏偏选了情绪极度撕裂的《浮夸》。副歌最后那声绝望嘶吼完美震撼了导演，但你的眼前骤然一黑，连人带麦架栽倒在舞台中央，医生勒令你休养半年彻底无缘决赛。',
    echoSpeaker: '文艺导演 · 林导',
    echoQuote:
      '“这孩子是拿命在唱啊……可拍电影需要能陪我走到最后的作曲人，不是一颗瞬间烧完的流星。”',
    breakthroughHint: '破局提示：演唱《浮夸》必须保持心态(Mood) ≥ 25！高压训练后记得去酒吧驻唱休整或采风回血。',
  },
  BE07: {
    id: 'BE07',
    code: 'BE07 · 悲剧结局',
    category: 'BE',
    month: 3,
    title: '直播假唱社死',
    subtitle: '千万观众盯着屏幕，音响却放出了“滋啦”杂音与错拍人声',
    description:
      '面对被动手脚的损坏伴奏，你心存侥幸直接硬着头皮放音轨假唱。结果直播到第 20 秒音频直接跳针卡成电音鬼畜，你呆站在舞台中央对不上口型。千万弹幕瞬间刷满“退票”“假唱滚蛋”，一切努力毁于一旦。',
    echoSpeaker: '节目总导演',
    echoQuote:
      '“全场直播千万双眼睛看着！就算现场清唱走音也比放坏伴奏对嘴强一百倍！切镜头，马上掐掉信号！”',
    breakthroughHint: '破局提示：遭遇伴奏危机时，需有【钢琴 ≥ 45】自弹救场、第 1 月结交的【地下乐队】、或【老陈/导演】的备份护航！',
  },
  BE08: {
    id: 'BE08',
    code: 'BE08 · 悲剧结局',
    category: 'BE',
    month: 3,
    title: '昙花一现 · 泯然众人',
    subtitle: '神曲在脑海里闪闪发光，落到舞台上却只剩粗糙的半成品',
    description:
      '选歌方向没有错，可惜平时的积累远远不够支撑这首歌的真正体量。干瘪的伴奏、飘忽的音准与仓促的词句让这首原本能封神的经典沦为平庸之作，评委礼貌微笑着给出了淘汰灯。你终究还是没能跨过那道门槛。',
    echoSpeaker: '制作人 · 老陈',
    echoQuote:
      '“好歌就像重剑，你内力不够硬拔出来，伤不到对手只会震裂自己的虎口。回去看清每首歌最吃哪项基本功再来吧。”',
    breakthroughHint: '破局提示：每首歌都有明确的核心技能门槛（如《消愁》重词作/钢琴，《以父之名》重编曲/作曲/钢琴），先针对性养成再选歌！',
  },
};

export interface PersonalityReport {
  archetype: string;
  tag: string;
  summary: string;
  strongestStatLabel: string;
}

export function buildPersonalityReport(state: GameRunState): PersonalityReport {
  const entries: Array<[keyof typeof state.stats, number, string]> = [
    ['piano', state.stats.piano, '钢琴 / 器乐'],
    ['composition', state.stats.composition, '作曲 / 旋律'],
    ['arrangement', state.stats.arrangement, '编曲 / 制作'],
    ['vocals', state.stats.vocals, '唱功 / 舞台'],
    ['lyrics', state.stats.lyrics, '词作 / 共情'],
  ];
  entries.sort((a, b) => b[1] - a[1]);
  const top = entries[0];

  if (state.activeEndingId === 'TE01') {
    return {
      archetype: '跨时空曲库大魔王',
      tag: '六边形降维宗师',
      summary: '在严苛的行动次数限制下依然精准卡点拉满编曲与作曲，亲手终结平行世界AI口水歌时代。',
      strongestStatLabel: top[2],
    };
  }
  if (state.activeEndingId === 'END03' || state.activeEndingId === 'END05') {
    return {
      archetype: '整活流量鬼才',
      tag: '算法比评委更懂我',
      summary: '绝不按套路出牌！别人拼命卷舞台专业度，你反手用魔性神曲统治短视频与校园暗号。',
      strongestStatLabel: top[2],
    };
  }
  if (top[0] === 'lyrics') {
    return {
      archetype: '人间清醒民谣诗人',
      tag: '一句词戳穿万颗心',
      summary: '擅长把众生悲欢写进字里行间，不靠浮夸炫技也能让整个演播厅深夜落泪。',
      strongestStatLabel: top[2],
    };
  }
  if (top[0] === 'vocals') {
    return {
      archetype: '黄金声带铁肺战神',
      tag: '高音一出谁与争锋',
      summary: '把精力全点在舞台爆发力上，信奉只要现场够燃、高音够顶，就没有炸不穿的屋顶。',
      strongestStatLabel: top[2],
    };
  }
  if (top[0] === 'piano') {
    return {
      archetype: '黑白键古典魔术师',
      tag: '只要有琴就能逆转',
      summary: '哪怕伴奏被人恶意破坏，只要眼前还有一架钢琴，你就能独自撑起整座冠军舞台。',
      strongestStatLabel: top[2],
    };
  }
  return {
    archetype: '内娱反PUA全能制作人',
    tag: '绝对实力粉碎黑幕',
    summary: '面对资本合约与水军污蔑从不妥协，用扎实过硬的硬核音乐制作素养正面击碎一切阴谋。',
    strongestStatLabel: top[2],
  };
}
