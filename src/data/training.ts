import { MusicStats, StatKey, TrainingAction } from '../types/game';

export const STAT_META: Record<
  StatKey,
  { label: string; short: string; icon: string; color: string; desc: string }
> = {
  piano: {
    label: '钢琴 / 器乐',
    short: '钢琴',
    icon: '🎹',
    color: 'text-sky-400',
    desc: '影响器乐前奏杀伤力与伴奏损毁时的自弹自唱救场能力',
  },
  composition: {
    label: '作曲 / 旋律',
    short: '作曲',
    icon: '🎼',
    color: 'text-violet-400',
    desc: '影响旋律记忆还原度、专业评审分与即兴写歌反杀检定',
  },
  arrangement: {
    label: '编曲 / 制作',
    short: '编曲',
    icon: '🎧',
    color: 'text-emerald-400',
    desc: '决定复杂神曲能否呈现完全体编配，并解锁合成器多轨声部',
  },
  vocals: {
    label: '唱功 / 舞台',
    short: '唱功',
    icon: '🎤',
    color: 'text-rose-400',
    desc: '决定高音大歌现场稳定性；不足强唱高音极易破音社死',
  },
  lyrics: {
    label: '词作 / 共情',
    short: '词作',
    icon: '✍️',
    color: 'text-amber-400',
    desc: '决定叙事民谣、国风词意与苦情歌的催泪共鸣暴击倍率',
  },
};

export const INITIAL_STATS: MusicStats = {
  piano: 12,
  composition: 15,
  arrangement: 12,
  vocals: 12,
  lyrics: 15,
};

export const TRAINING_ACTIONS: TrainingAction[] = [
  {
    id: 'piano_practice',
    name: '琴房深夜苦练',
    subtitle: '打磨指法与和弦编排，还原记忆中的神级前奏',
    icon: '🎹',
    primaryStat: 'piano',
    statChanges: { piano: 9, composition: 3 },
    moodChange: -6,
    fameChange: 0,
  },
  {
    id: 'comp_study',
    name: '扒带旋律研习',
    subtitle: '拆解平行世界流行和声规律，补齐作曲乐理短板',
    icon: '🎼',
    primaryStat: 'composition',
    statChanges: { composition: 9, arrangement: 3 },
    moodChange: -6,
    fameChange: 0,
  },
  {
    id: 'studio_arrange',
    name: 'DAW 编曲实操',
    subtitle: '在合成器与分轨工程里堆叠鼓组、弦乐与国风音色',
    icon: '🎧',
    primaryStat: 'arrangement',
    statChanges: { arrangement: 9, piano: 3 },
    moodChange: -7,
    fameChange: 0,
  },
  {
    id: 'vocal_blast',
    name: '声乐爆发训练',
    subtitle: '高强度机能开嗓与混声高音，告别现场破音危机',
    icon: '🎤',
    primaryStat: 'vocals',
    statChanges: { vocals: 10 },
    moodChange: -7,
    fameChange: 0,
  },
  {
    id: 'street_lyrics',
    name: '城市街头采风',
    subtitle: '观察霓虹夜色下的众生百态，打磨词作共情笔触',
    icon: '✍️',
    primaryStat: 'lyrics',
    statChanges: { lyrics: 9, composition: 2 },
    moodChange: 4,
    fameChange: 5,
  },
  {
    id: 'rest_gig',
    name: '酒吧驻唱休整',
    subtitle: '小酌放松恢复心态，顺便积攒早期口碑与打赏',
    icon: '🌙',
    primaryStat: 'balanced',
    statChanges: { piano: 2, composition: 2, arrangement: 2, vocals: 2, lyrics: 2 },
    moodChange: 22,
    fameChange: 12,
  },
];

export const MONTH_MISSIONS: Record<
  1 | 2 | 3,
  { title: string; target: string; warning: string }
> = {
  1: {
    title: '第 1 月生存任务 · 地下 Livehouse 突围夜',
    target: '拒绝卖身契约陷阱，并用契合小酒馆或青春群像的曲目拿下外卡名额',
    warning: '每周仅 3 次训练机会！切忌未达唱功门槛就强冲极限高音曲目',
  },
  2: {
    title: '第 2 月博弈任务 · 名导 OST 盲选 & 抄袭罗生门',
    target: '拿出大制作/叙事级神曲赢下盲选，并保住清白击溃水军反咬',
    warning: '若第一月未积累人脉证据，记得主修【作曲】以便直播即兴自证',
  },
  3: {
    title: '第 3 月封神任务 · 《明日歌王》跨年直播决赛',
    target: '化解决赛前夕伴奏损毁危机，用巅峰完全体神曲改写平行世界华语乐坛',
    warning: '高规格神曲《以父之名》需要【编曲/作曲/钢琴】全面达标',
  },
};
