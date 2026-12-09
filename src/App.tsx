import { useCallback, useEffect, useState } from 'react';
import { AudioLibraryModal } from './components/AudioLibraryModal';
import { BacklogModal } from './components/BacklogModal';
import { EndingModal } from './components/ending/EndingModal';
import { TopBar } from './components/hud/TopBar';
import { SchedulePanel } from './components/schedule/SchedulePanel';
import { LivePerformanceStage } from './components/stage/LivePerformanceStage';
import { SongSelectModal } from './components/stage/SongSelectModal';
import { TitleScreen } from './components/TitleScreen';
import { StoryTreeModal } from './components/tree/StoryTreeModal';
import { VNStage } from './components/vn/VNStage';
import { SONGS } from './data/songs';
import { STORY_NODES } from './data/storyNodes';
import { audioEngine } from './engine/audioSynth';
import {
  applyStatDelta,
  createInitialRunState,
  loadMetaProgress,
  loadSavedRun,
  performScheduleAction,
  pushBacklog,
  recordMilestoneVisit,
  resolveSongSelection,
  saveCurrentRun,
  saveMetaProgress,
} from './engine/gameStore';
import { GameRunState, MetaProgress } from './types/game';

export default function App() {
  const [meta, setMeta] = useState<MetaProgress>(() => loadMetaProgress());
  const [savedRun, setSavedRun] = useState<GameRunState | null>(() =>
    loadSavedRun(),
  );
  const [run, setRun] = useState<GameRunState>(() => ({
    ...createInitialRunState(0),
    phase: 'TITLE',
  }));
  const [showTree, setShowTree] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showBacklog, setShowBacklog] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [lastTrainFeedback, setLastTrainFeedback] = useState<string | null>(
    null,
  );

  // Sync meta & current run to localStorage
  useEffect(() => {
    saveMetaProgress(meta);
  }, [meta]);

  useEffect(() => {
    if (run.phase !== 'TITLE' && run.phase !== 'ENDING') {
      saveCurrentRun(run);
      setSavedRun(run);
    }
  }, [run]);

  useEffect(() => {
    if (run.phase !== 'LIVE_STAGE' && !showLibrary) {
      audioEngine.setPhaseBgm(run.phase);
    }
  }, [run.phase, showLibrary]);

  const enterEnding = useCallback(
    (state: GameRunState, endingId: string) => {
      audioEngine.stopPerformance();
      const nextRun: GameRunState = {
        ...state,
        phase: 'ENDING',
        activeEndingId: endingId,
      };
      setRun(nextRun);
      setMeta((prev) => ({
        ...prev,
        unlockedEndings: prev.unlockedEndings.includes(endingId)
          ? prev.unlockedEndings
          : [...prev.unlockedEndings, endingId],
      }));
    },
    [],
  );

  const moveToNode = useCallback(
    (state: GameRunState, targetNodeId: string) => {
      const target = STORY_NODES[targetNodeId];
      if (!target) return;

      const updatedState: GameRunState = {
        ...state,
        phase: 'VN_STORY',
        month: target.month,
        week: target.week,
        currentNodeId: targetNodeId,
        backlog: pushBacklog(state.backlog, targetNodeId),
      };

      setRun(updatedState);
      setMeta((prev) => recordMilestoneVisit(prev, updatedState, targetNodeId));
    },
    [],
  );

  const handleStartNew = (ngPlusBonus: number) => {
    audioEngine.unlockFromGesture();
    audioEngine.playClick();
    const initial = createInitialRunState(ngPlusBonus);
    const withLog: GameRunState = {
      ...initial,
      backlog: pushBacklog([], initial.currentNodeId),
    };
    setLastTrainFeedback(null);
    setRun(withLog);
    setMeta((prev) =>
      recordMilestoneVisit(prev, withLog, withLog.currentNodeId),
    );
  };

  const handleContinue = () => {
    if (!savedRun) return;
    audioEngine.unlockFromGesture();
    audioEngine.playClick();
    setRun(savedRun);
  };

  const handleAdvanceNode = () => {
    const node = STORY_NODES[run.currentNodeId];
    if (!node) return;

    if (node.endingId) {
      enterEnding(run, node.endingId);
      return;
    }

    if (node.enterSchedule) {
      const isResumingMidMonth =
        run.month === node.enterSchedule.month &&
        run.week > 1 &&
        run.apLeft === 3;
      setLastTrainFeedback(null);
      setRun({
        ...run,
        phase: 'SCHEDULE',
        month: node.enterSchedule.month,
        week: isResumingMidMonth ? run.week : 1,
        apLeft: 3,
        postScheduleNodeId: node.enterSchedule.postScheduleNodeId,
      });
      return;
    }

    if (node.openSongSelect) {
      setRun({
        ...run,
        phase: 'SONG_SELECT',
        month: node.openSongSelect.month,
      });
      return;
    }

    if (node.nextNodeId) {
      moveToNode(run, node.nextNodeId);
    }
  };

  const handleChooseOption = (index: number) => {
    const node = STORY_NODES[run.currentNodeId];
    const choice = node?.choices?.[index];
    if (!choice) return;
    if (choice.condition && !choice.condition(run)) return;

    let updated: GameRunState = { ...run };
    if (choice.effect) {
      updated = {
        ...updated,
        stats: applyStatDelta(updated.stats, choice.effect.stats),
        mood: Math.max(
          0,
          Math.min(100, updated.mood + (choice.effect.mood ?? 0)),
        ),
        fame: Math.max(0, updated.fame + (choice.effect.fame ?? 0)),
        flags: { ...updated.flags, ...(choice.effect.flags ?? {}) },
        items:
          choice.effect.addItem &&
          !updated.items.includes(choice.effect.addItem)
            ? [...updated.items, choice.effect.addItem]
            : updated.items,
      };
    }

    if (choice.endingId) {
      enterEnding(updated, choice.endingId);
      return;
    }

    if (choice.nextNodeId) {
      moveToNode(updated, choice.nextNodeId);
    }
  };

  const handleTrain = (actionId: string) => {
    const { nextState, eventNodeId, deltaSummary } = performScheduleAction(
      run,
      actionId,
    );
    setLastTrainFeedback(deltaSummary);

    if (eventNodeId) {
      const target = STORY_NODES[eventNodeId];
      const withLog: GameRunState = {
        ...nextState,
        backlog: target
          ? pushBacklog(nextState.backlog, eventNodeId)
          : nextState.backlog,
      };
      setRun(withLog);
      setMeta((prev) => recordMilestoneVisit(prev, withLog, eventNodeId));
    } else {
      setRun(nextState);
    }
  };

  const handleSelectSong = (songId: string) => {
    audioEngine.unlockFromGesture();
    const next = resolveSongSelection(run, songId);
    const song = SONGS[songId];
    if (song) {
      audioEngine.playSongPerformance(song, next.stats, !next.activeSongPassed);
    }
    setRun(next);
    setMeta((prev) => ({
      ...prev,
      unlockedSongs: prev.unlockedSongs.includes(songId)
        ? prev.unlockedSongs
        : [...prev.unlockedSongs, songId],
    }));
  };

  const handleFinishLive = () => {
    const song = run.activeSongId ? SONGS[run.activeSongId] : null;
    if (!song) return;

    if (!run.activeSongPassed) {
      enterEnding(run, song.onFailEndingId);
      return;
    }

    const rewarded: GameRunState = {
      ...run,
      stats: applyStatDelta(run.stats, song.statReward),
      fame: run.fame + song.fameReward,
    };

    if (song.onSuccessNextNodeId) {
      moveToNode(rewarded, song.onSuccessNextNodeId);
    }
  };

  const handleRewindToNode = (nodeId: string) => {
    const snap = meta.snapshots[nodeId];
    if (!snap) return;
    audioEngine.stopPerformance();
    audioEngine.playClick();
    const restored: GameRunState = JSON.parse(JSON.stringify(snap));
    setShowTree(false);
    setLastTrainFeedback(null);
    setRun({
      ...restored,
      phase: 'VN_STORY',
      currentNodeId: nodeId,
    });
  };

  const toggleMute = () => {
    const next = !isMuted;
    audioEngine.setMuted(next);
    setIsMuted(next);
  };

  const currentNode = STORY_NODES[run.currentNodeId];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {run.phase !== 'TITLE' && (
        <TopBar
          run={run}
          meta={meta}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          onOpenTree={() => setShowTree(true)}
          onOpenLibrary={() => setShowLibrary(true)}
          onOpenBacklog={() => setShowBacklog(true)}
          onReturnTitle={() => {
            audioEngine.stopPerformance();
            setRun((r) => ({ ...r, phase: 'TITLE' }));
          }}
        />
      )}

      {run.phase === 'TITLE' && (
        <TitleScreen
          meta={meta}
          hasSavedRun={Boolean(savedRun)}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onOpenTree={() => setShowTree(true)}
          onOpenLibrary={() => setShowLibrary(true)}
        />
      )}

      {run.phase === 'VN_STORY' && currentNode && (
        <VNStage
          node={currentNode}
          runState={run}
          onAdvance={handleAdvanceNode}
          onChoose={handleChooseOption}
        />
      )}

      {run.phase === 'SCHEDULE' && (
        <SchedulePanel
          run={run}
          lastFeedback={lastTrainFeedback}
          onTrain={handleTrain}
        />
      )}

      {run.phase === 'SONG_SELECT' && (
        <SongSelectModal run={run} onSelectSong={handleSelectSong} />
      )}

      {run.phase === 'LIVE_STAGE' && (
        <LivePerformanceStage run={run} onFinish={handleFinishLive} />
      )}

      {run.phase === 'ENDING' && (
        <EndingModal
          run={run}
          onOpenTree={() => setShowTree(true)}
          onRestart={() => setRun((r) => ({ ...r, phase: 'TITLE' }))}
        />
      )}

      {showTree && (
        <StoryTreeModal
          meta={meta}
          onClose={() => setShowTree(false)}
          onRewind={handleRewindToNode}
        />
      )}

      {showLibrary && (
        <AudioLibraryModal
          meta={meta}
          currentStats={run.stats}
          onClose={() => setShowLibrary(false)}
        />
      )}

      {showBacklog && (
        <BacklogModal
          entries={run.backlog}
          onClose={() => setShowBacklog(false)}
        />
      )}
    </div>
  );
}
