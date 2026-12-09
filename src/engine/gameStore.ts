import { INITIAL_STATS, TRAINING_ACTIONS } from '../data/training';
import { SONGS } from '../data/songs';
import { STORY_NODES } from '../data/storyNodes';
import {
  BacklogEntry,
  GameRunState,
  MetaProgress,
  MusicStats,
  SongDefinition,
} from '../types/game';
import { audioEngine } from './audioSynth';

const META_STORAGE_KEY = 'parallel_echo_meta_v1';
const RUN_STORAGE_KEY = 'parallel_echo_current_run_v1';

export const DEFAULT_META: MetaProgress = {
  unlockedEndings: [],
  unlockedSongs: [],
  visitedNodeIds: [],
  snapshots: {},
};

export function createInitialRunState(ngPlusBonus = 0): GameRunState {
  const stats: MusicStats = {
    piano: INITIAL_STATS.piano + ngPlusBonus,
    composition: INITIAL_STATS.composition + ngPlusBonus,
    arrangement: INITIAL_STATS.arrangement + ngPlusBonus,
    vocals: INITIAL_STATS.vocals + ngPlusBonus,
    lyrics: INITIAL_STATS.lyrics + ngPlusBonus,
  };

  return {
    phase: 'VN_STORY',
    month: 1,
    week: 1,
    apLeft: 3,
    stats,
    mood: 80,
    fame: 10,
    flags: {},
    items: [],
    currentNodeId: 'm1_intro_1',
    scheduleLog: [],
    ngPlusBonusApplied: ngPlusBonus,
    backlog: [],
    historySongIds: [],
  };
}

export function loadMetaProgress(): MetaProgress {
  if (typeof window === 'undefined') return DEFAULT_META;
  try {
    const raw = window.localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return DEFAULT_META;
    const parsed = JSON.parse(raw) as MetaProgress;
    return {
      unlockedEndings: Array.isArray(parsed.unlockedEndings)
        ? parsed.unlockedEndings
        : [],
      unlockedSongs: Array.isArray(parsed.unlockedSongs)
        ? parsed.unlockedSongs
        : [],
      visitedNodeIds: Array.isArray(parsed.visitedNodeIds)
        ? parsed.visitedNodeIds
        : [],
      snapshots: parsed.snapshots || {},
    };
  } catch {
    return DEFAULT_META;
  }
}

export function saveMetaProgress(meta: MetaProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSavedRun(): GameRunState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(RUN_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameRunState;
  } catch {
    return null;
  }
}

export function saveCurrentRun(run: GameRunState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RUN_STORAGE_KEY, JSON.stringify(run));
  } catch {
    // ignore
  }
}

export function applyStatDelta(
  base: MusicStats,
  delta?: Partial<MusicStats>,
): MusicStats {
  if (!delta) return { ...base };
  return {
    piano: Math.max(0, Math.min(120, base.piano + (delta.piano ?? 0))),
    composition: Math.max(
      0,
      Math.min(120, base.composition + (delta.composition ?? 0)),
    ),
    arrangement: Math.max(
      0,
      Math.min(120, base.arrangement + (delta.arrangement ?? 0)),
    ),
    vocals: Math.max(0, Math.min(120, base.vocals + (delta.vocals ?? 0))),
    lyrics: Math.max(0, Math.min(120, base.lyrics + (delta.lyrics ?? 0))),
  };
}

export function checkSongPassed(
  song: SongDefinition,
  state: GameRunState,
): boolean {
  const reqs = song.requirements;
  for (const key of Object.keys(reqs) as Array<keyof MusicStats>) {
    const needed = reqs[key] ?? 0;
    if (state.stats[key] < needed) {
      return false;
    }
  }
  if (song.moodRequirement !== undefined && state.mood < song.moodRequirement) {
    return false;
  }
  return true;
}

export function cloneState(state: GameRunState): GameRunState {
  return JSON.parse(JSON.stringify(state)) as GameRunState;
}

export function recordMilestoneVisit(
  meta: MetaProgress,
  state: GameRunState,
  nodeId: string,
): MetaProgress {
  const node = STORY_NODES[nodeId];
  if (!node) return meta;
  const visitedNodeIds = meta.visitedNodeIds.includes(nodeId)
    ? meta.visitedNodeIds
    : [...meta.visitedNodeIds, nodeId];

  const snapshots = { ...meta.snapshots };
  if (node.isTreeMilestone) {
    snapshots[nodeId] = cloneState({
      ...state,
      phase: 'VN_STORY',
      currentNodeId: nodeId,
    });
  }

  return {
    ...meta,
    visitedNodeIds,
    snapshots,
  };
}

export function pushBacklog(
  backlog: BacklogEntry[],
  nodeId: string,
): BacklogEntry[] {
  const node = STORY_NODES[nodeId];
  if (!node) return backlog;
  const entry: BacklogEntry = {
    speaker: node.speaker || '旁白',
    text: node.text,
    month: node.month,
    week: node.week,
  };
  const next = [...backlog, entry];
  return next.slice(-60);
}

export function performScheduleAction(
  state: GameRunState,
  actionId: string,
): {
  nextState: GameRunState;
  eventNodeId?: string;
  deltaSummary: string;
} {
  const action = TRAINING_ACTIONS.find((a) => a.id === actionId);
  if (!action || state.apLeft <= 0) {
    return { nextState: state, deltaSummary: '' };
  }

  audioEngine.playTrainDing();

  // Mood bonus / penalty on primary stat
  const extraDelta: Partial<MusicStats> = {};
  let moodNote = '';
  if (action.primaryStat !== 'balanced') {
    if (state.mood >= 70) {
      extraDelta[action.primaryStat] = 2;
      moodNote = '（高心态灵感 +2）';
    } else if (state.mood < 25) {
      extraDelta[action.primaryStat] = -3;
      moodNote = '（疲惫减益 -3）';
    }
  }

  let nextStats = applyStatDelta(state.stats, action.statChanges);
  nextStats = applyStatDelta(nextStats, extraDelta);
  const nextMood = Math.max(0, Math.min(100, state.mood + action.moodChange));
  const nextFame = Math.max(0, state.fame + action.fameChange);
  const nextAp = state.apLeft - 1;

  const logItem = `第${state.month}月第${state.week}周 · ${action.name}${moodNote}`;
  const scheduleLog = [logItem, ...state.scheduleLog].slice(0, 12);

  // Check if week finished
  if (nextAp > 0) {
    return {
      nextState: {
        ...state,
        apLeft: nextAp,
        stats: nextStats,
        mood: nextMood,
        fame: nextFame,
        scheduleLog,
      },
      deltaSummary: logItem,
    };
  }

  // Week 3 finished -> enter Week 4 exam story node!
  if (state.week >= 3) {
    const postId =
      state.postScheduleNodeId ||
      (state.month === 1
        ? 'm1_w4_trap'
        : state.month === 2
          ? 'm2_song_ready'
          : 'm3_pre_stage_diva');
    return {
      nextState: {
        ...state,
        phase: 'VN_STORY',
        week: 4,
        apLeft: 0,
        stats: nextStats,
        mood: nextMood,
        fame: nextFame,
        currentNodeId: postId,
        scheduleLog,
      },
      eventNodeId: postId,
      deltaSummary: logItem,
    };
  }

  // Advance to next week (Week 1 -> 2, or Week 2 -> 3)
  const nextWeek = (state.week + 1) as 2 | 3;
  let triggerEventId: string | undefined;
  if (state.month === 1 && nextWeek === 2) triggerEventId = 'm1_evt_w2';
  if (state.month === 1 && nextWeek === 3) triggerEventId = 'm1_evt_w3';
  if (state.month === 2 && nextWeek === 2) triggerEventId = 'm2_evt_w2';

  const baseAdvanced: GameRunState = {
    ...state,
    week: nextWeek,
    apLeft: 3,
    stats: nextStats,
    mood: nextMood,
    fame: nextFame,
    scheduleLog,
  };

  if (triggerEventId && STORY_NODES[triggerEventId]) {
    return {
      nextState: {
        ...baseAdvanced,
        phase: 'VN_STORY',
        currentNodeId: triggerEventId,
      },
      eventNodeId: triggerEventId,
      deltaSummary: logItem,
    };
  }

  return {
    nextState: baseAdvanced,
    deltaSummary: logItem,
  };
}

export function resolveSongSelection(
  state: GameRunState,
  songId: string,
): GameRunState {
  const song = SONGS[songId];
  if (!song) return state;

  const passed = checkSongPassed(song, state);
  const historySongIds = state.historySongIds.includes(songId)
    ? state.historySongIds
    : [...state.historySongIds, songId];

  const flagUpdate =
    song.month === 1
      ? { m1Song: songId }
      : song.month === 2
        ? { m2Song: songId }
        : { m3Song: songId };

  return {
    ...state,
    phase: 'LIVE_STAGE',
    activeSongId: songId,
    activeSongPassed: passed,
    flags: { ...state.flags, ...flagUpdate },
    historySongIds,
  };
}
