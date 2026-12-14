import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_SCENE_IMAGES,
  ASSETS,
  INITIAL_NODE_ID,
  LETTER_MILESTONES,
  REUNION_TARGET_MS,
  STORY_NODES,
  computeCountdown,
  getStoryNode,
  isMicBlowDetected,
  padTwo,
} from './story';

test('all story nodes have valid nextId and choice targets', () => {
  const nodeIds = new Set(Object.keys(STORY_NODES));
  assert.ok(nodeIds.has(INITIAL_NODE_ID), 'initial node exists');

  for (const node of Object.values(STORY_NODES)) {
    if (node.nextId) {
      assert.ok(nodeIds.has(node.nextId), `nextId "${node.nextId}" on "${node.id}" exists`);
    }
    if (node.choices) {
      assert.ok(node.choices.length > 0, `node "${node.id}" has non-empty choices`);
      for (const choice of node.choices) {
        if (choice.action.type === 'goto' || choice.action.type === 'blow-mic') {
          assert.ok(
            nodeIds.has(choice.action.nextId),
            `choice "${choice.id}" target "${choice.action.nextId}" exists`,
          );
        }
      }
    }
  }
});

test('all 9 scene images and audio asset use strict relative paths', () => {
  assert.equal(ALL_SCENE_IMAGES.length, 9);
  for (const imgPath of ALL_SCENE_IMAGES) {
    assert.ok(!imgPath.startsWith('/'), `image path "${imgPath}" must be relative`);
    assert.ok(imgPath.endsWith('.jpeg'), `image path "${imgPath}" must be .jpeg`);
  }
  assert.ok(!ASSETS.music.startsWith('/'), 'music path must be relative');
  assert.ok(ASSETS.music.endsWith('.mp3'), 'music path must be .mp3');
});

test('letter milestones include all four required dates', () => {
  const dates = LETTER_MILESTONES.map((m) => m.date);
  assert.deepEqual(dates, ['16.04.2025', '04.05.2025', '25.05.2025', '24.12.2026']);
});

test('computeCountdown accurately breaks down remaining time and reached state', () => {
  const tenDaysBefore = REUNION_TARGET_MS - ((9 * 86400 + 5 * 3600 + 12 * 60 + 43) * 1000);
  const parts = computeCountdown(tenDaysBefore, REUNION_TARGET_MS);
  assert.equal(parts.isReached, false);
  assert.equal(parts.days, 9);
  assert.equal(parts.hours, 5);
  assert.equal(parts.minutes, 12);
  assert.equal(parts.seconds, 43);

  const exactTarget = computeCountdown(REUNION_TARGET_MS, REUNION_TARGET_MS);
  assert.deepEqual(exactTarget, { days: 0, hours: 0, minutes: 0, seconds: 0, isReached: true });

  const afterTarget = computeCountdown(REUNION_TARGET_MS + 60_000, REUNION_TARGET_MS);
  assert.equal(afterTarget.isReached, true);
});

test('padTwo and mic threshold helpers behave deterministically', () => {
  assert.equal(padTwo(0), '00');
  assert.equal(padTwo(7), '07');
  assert.equal(padTwo(23), '23');
  assert.equal(isMicBlowDetected(0.05), false);
  assert.equal(isMicBlowDetected(0.12), true);
  assert.equal(isMicBlowDetected(Number.NaN), false);
  assert.equal(getStoryNode('missing_id').id, INITIAL_NODE_ID);
});
