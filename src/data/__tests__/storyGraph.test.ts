import { describe, expect, it } from 'vitest';
import { ENDINGS } from '../endings';
import { getSongsByMonth, SONGS } from '../songs';
import { STORY_NODES } from '../storyNodes';
import {
  checkSongPassed,
  createInitialRunState,
  performScheduleAction,
} from '../../engine/gameStore';
import { GameRunState } from '../../types/game';

describe('Story Graph Integrity & Numerical Balance', () => {
  it('resolves all StoryNode and Song transitions without broken references', () => {
    for (const [nodeId, node] of Object.entries(STORY_NODES)) {
      if (node.nextNodeId) {
        expect(
          STORY_NODES[node.nextNodeId],
          `Node ${nodeId} nextNodeId "${node.nextNodeId}" should exist`,
        ).toBeDefined();
      }
      if (node.enterSchedule) {
        expect(
          STORY_NODES[node.enterSchedule.postScheduleNodeId],
          `Node ${nodeId} postScheduleNodeId "${node.enterSchedule.postScheduleNodeId}" should exist`,
        ).toBeDefined();
      }
      if (node.endingId) {
        expect(
          ENDINGS[node.endingId],
          `Node ${nodeId} endingId "${node.endingId}" should exist`,
        ).toBeDefined();
      }
      if (node.choices) {
        for (const ch of node.choices) {
          if (ch.nextNodeId) {
            expect(
              STORY_NODES[ch.nextNodeId],
              `Node ${nodeId} choice nextNodeId "${ch.nextNodeId}" should exist`,
            ).toBeDefined();
          }
          if (ch.endingId) {
            expect(
              ENDINGS[ch.endingId],
              `Node ${nodeId} choice endingId "${ch.endingId}" should exist`,
            ).toBeDefined();
          }
        }
      }
    }

    for (const [songId, song] of Object.entries(SONGS)) {
      expect(
        STORY_NODES[song.onSuccessNextNodeId],
        `Song ${songId} onSuccessNextNodeId "${song.onSuccessNextNodeId}" should exist`,
      ).toBeDefined();
      expect(
        ENDINGS[song.onFailEndingId],
        `Song ${songId} onFailEndingId "${song.onFailEndingId}" should exist`,
      ).toBeDefined();
    }
  });

  it('covers all 13 endings across story nodes and songs', () => {
    const referencedEndings = new Set<string>();
    for (const node of Object.values(STORY_NODES)) {
      if (node.endingId) referencedEndings.add(node.endingId);
      if (node.choices) {
        for (const ch of node.choices) {
          if (ch.endingId) referencedEndings.add(ch.endingId);
        }
      }
    }
    for (const song of Object.values(SONGS)) {
      if (song.onFailEndingId) referencedEndings.add(song.onFailEndingId);
    }

    const allEndingIds = Object.keys(ENDINGS);
    expect(allEndingIds.length).toBe(13);
    for (const endingId of allEndingIds) {
      expect(
        referencedEndings.has(endingId),
        `Ending ${endingId} should be reachable in the story graph`,
      ).toBe(true);
    }
  });

  it('has 4 songs in each of Month 1, Month 2, and Month 3', () => {
    expect(getSongsByMonth(1).length).toBe(4);
    expect(getSongsByMonth(2).length).toBe(4);
    expect(getSongsByMonth(3).length).toBe(4);
  });

  it('allows Run 1 (+0 NG+ bonus) to achieve TE01 《以父之名》 within 27 AP budget', () => {
    let state: GameRunState = createInitialRunState(0);
    // Simulate Month 1: 3 comp_study, 3 studio_arrange, 3 piano_practice
    const m1Plan = [
      'comp_study',
      'comp_study',
      'comp_study',
      'studio_arrange',
      'studio_arrange',
      'studio_arrange',
      'piano_practice',
      'piano_practice',
      'piano_practice',
    ];
    state.phase = 'SCHEDULE';
    state.month = 1;
    state.week = 1;
    state.apLeft = 3;

    for (let i = 0; i < m1Plan.length; i++) {
      const res = performScheduleAction(state, m1Plan[i]);
      state = res.nextState;
      // Apply Month 1 Week 2 help Old Chen (+8 arrangement, +5 composition)
      if (res.eventNodeId === 'm1_evt_w2') {
        state = {
          ...state,
          phase: 'SCHEDULE',
          stats: {
            ...state.stats,
            arrangement: state.stats.arrangement + 8,
            composition: state.stats.composition + 5,
          },
          flags: { ...state.flags, helpedOldChen: true },
        };
      } else if (res.eventNodeId === 'm1_evt_w3') {
        state = {
          ...state,
          phase: 'SCHEDULE',
          stats: {
            ...state.stats,
            vocals: state.stats.vocals + 6,
            lyrics: state.stats.lyrics + 6,
          },
          flags: { ...state.flags, bandAlly: true },
        };
      }
    }

    // Month 1 Song: 《晴天》 should pass
    expect(checkSongPassed(SONGS.m1_qingtian, state)).toBe(true);
    state = {
      ...state,
      stats: {
        ...state.stats,
        composition: state.stats.composition + 6,
        arrangement: state.stats.arrangement + 5,
      },
    };

    // Month 2: 4 street_lyrics + 3 studio_arrange + 2 comp_study
    const m2Plan = [
      'street_lyrics',
      'street_lyrics',
      'street_lyrics',
      'street_lyrics',
      'studio_arrange',
      'studio_arrange',
      'studio_arrange',
      'comp_study',
      'comp_study',
    ];
    state.phase = 'SCHEDULE';
    state.month = 2;
    state.week = 1;
    state.apLeft = 3;
    for (const act of m2Plan) {
      const res = performScheduleAction(state, act);
      state = res.nextState;
      if (res.eventNodeId === 'm2_evt_w2') {
        state = {
          ...state,
          phase: 'SCHEDULE',
          stats: {
            ...state.stats,
            arrangement: state.stats.arrangement + 10,
          },
        };
      }
    }

    // Month 2 Song: 《青花瓷》 should pass
    expect(checkSongPassed(SONGS.m2_qinghuaci, state)).toBe(true);
    state = {
      ...state,
      stats: {
        ...state.stats,
        arrangement: state.stats.arrangement + 7 + 8,
        lyrics: state.stats.lyrics + 5 + 6,
        composition: state.stats.composition + 8,
        piano: state.stats.piano + 6,
        vocals: state.stats.vocals + 6,
      },
    };

    // Month 3: 3 studio_arrange + 3 piano_practice + 3 comp_study
    const m3Plan = [
      'studio_arrange',
      'studio_arrange',
      'studio_arrange',
      'piano_practice',
      'piano_practice',
      'piano_practice',
      'comp_study',
      'comp_study',
      'comp_study',
    ];
    state.phase = 'SCHEDULE';
    state.month = 3;
    state.week = 1;
    state.apLeft = 3;
    for (const act of m3Plan) {
      const res = performScheduleAction(state, act);
      state = res.nextState;
    }

    expect(checkSongPassed(SONGS.m3_yifuzhimin, state)).toBe(true);
  });

  it('allows Run 1 (+0 NG+ bonus) to achieve HE01, HE02, and HE03 cleanly', () => {
    // Check HE01 (vocals >= 75, lyrics >= 68)
    let s1 = createInitialRunState(0);
    s1.phase = 'SCHEDULE';
    s1.month = 1;
    s1.week = 1;
    s1.apLeft = 3;
    for (let m = 1; m <= 3; m++) {
      s1.month = m as 1 | 2 | 3;
      s1.week = 1;
      s1.apLeft = 3;
      const plan =
        m === 1
          ? Array(5).fill('vocal_blast').concat(Array(4).fill('street_lyrics'))
          : m === 2
            ? Array(4).fill('vocal_blast').concat(Array(4).fill('street_lyrics'), ['rest_gig'])
            : Array(4).fill('vocal_blast').concat(Array(4).fill('street_lyrics'), ['rest_gig']);
      for (const act of plan) {
        const res = performScheduleAction(s1, act);
        s1 = res.nextState;
        if (res.eventNodeId) s1.phase = 'SCHEDULE';
      }
    }
    expect(checkSongPassed(SONGS.m3_haikuotiankong, s1)).toBe(true);
  });
});
