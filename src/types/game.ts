export type StatKey = 'piano' | 'composition' | 'arrangement' | 'vocals' | 'lyrics';

export interface MusicStats {
  piano: number;
  composition: number;
  arrangement: number;
  vocals: number;
  lyrics: number;
}

export interface StoryFlags {
  signedPredatoryContract?: boolean;
  helpedOldChen?: boolean;
  bandAlly?: boolean;
  divaBond?: boolean;
  directorBacking?: boolean;
  m1Song?: string;
  m2Song?: string;
  m3Song?: string;
  sabotageResolution?: 'piano' | 'band' | 'backup' | 'force';
}

export type GamePhase =
  | 'TITLE'
  | 'VN_STORY'
  | 'SCHEDULE'
  | 'SONG_SELECT'
  | 'LIVE_STAGE'
  | 'ENDING';

export type BackgroundId =
  | 'studio_room'
  | 'livehouse'
  | 'agency_office'
  | 'grand_stage';

export type CharacterId =
  | 'protagonist'
  | 'producer_chen'
  | 'vp_zhao'
  | 'diva_su'
  | 'rival_kris';

export interface PortraitSlot {
  char: CharacterId;
  position: 'left' | 'center' | 'right';
  active?: boolean;
}

export interface TrainingAction {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  primaryStat: StatKey | 'balanced';
  statChanges: Partial<MusicStats>;
  moodChange: number;
  fameChange: number;
}

export interface MelodyNote {
  /** Frequency in Hz; 0 indicates a rest */
  freq: number;
  /** Duration in seconds */
  duration: number;
  /** Optional chord triad frequencies */
  chord?: number[];
  /** Optional bass frequency */
  bass?: number;
}

export interface LiveBeat {
  stageLabel: string;
  narrative: string;
  crowdReaction: string;
  hypeDelta: number;
  danmaku: string[];
}

export interface SongDefinition {
  id: string;
  title: string;
  originalArtist: string;
  month: 1 | 2 | 3;
  styleTag: string;
  occasionFit: string;
  hintText: string;
  difficultyHint: string;
  requirements: Partial<MusicStats>;
  moodRequirement?: number;
  isTrapMeme?: boolean;
  melodyNotes: MelodyNote[];
  successBeats: LiveBeat[];
  failBeats: LiveBeat[];
  onSuccessNextNodeId: string;
  onFailEndingId: string;
  statReward?: Partial<MusicStats>;
  fameReward: number;
}

export interface ChoiceEffect {
  stats?: Partial<MusicStats>;
  mood?: number;
  fame?: number;
  flags?: Partial<StoryFlags>;
  addItem?: string;
}

export interface ChoiceOption {
  label: string;
  sublabel?: string;
  condition?: (state: GameRunState) => boolean;
  lockedReason?: string;
  effect?: ChoiceEffect;
  nextNodeId?: string;
  endingId?: string;
}

export interface StoryNode {
  id: string;
  month: 1 | 2 | 3;
  week: 1 | 2 | 3 | 4;
  treeTitle: string;
  treeSubtitle?: string;
  isTreeMilestone?: boolean;
  treeOrder?: number;
  bg: BackgroundId;
  speaker?: string;
  speakerRole?: string;
  portraits?: PortraitSlot[];
  text: string;
  nextNodeId?: string;
  enterSchedule?: {
    month: 1 | 2 | 3;
    postScheduleNodeId: string;
  };
  openSongSelect?: {
    month: 1 | 2 | 3;
  };
  endingId?: string;
  choices?: ChoiceOption[];
  timerSeconds?: number;
  timeoutChoiceIndex?: number;
}

export interface EndingDefinition {
  id: string;
  code: string;
  category: 'TE' | 'HE' | 'SPECIAL' | 'BE';
  month: 1 | 2 | 3;
  title: string;
  subtitle: string;
  description: string;
  echoSpeaker: string;
  echoQuote: string;
  breakthroughHint: string;
}

export interface BacklogEntry {
  speaker: string;
  text: string;
  month: number;
  week: number;
}

export interface GameRunState {
  phase: GamePhase;
  month: 1 | 2 | 3;
  week: 1 | 2 | 3 | 4;
  apLeft: number;
  stats: MusicStats;
  mood: number;
  fame: number;
  flags: StoryFlags;
  items: string[];
  currentNodeId: string;
  postScheduleNodeId?: string;
  scheduleLog: string[];
  activeSongId?: string;
  activeSongPassed?: boolean;
  activeEndingId?: string;
  ngPlusBonusApplied: number;
  backlog: BacklogEntry[];
  historySongIds: string[];
}

export interface MetaProgress {
  unlockedEndings: string[];
  unlockedSongs: string[];
  visitedNodeIds: string[];
  snapshots: Record<string, GameRunState>;
}
