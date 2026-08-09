import assert from 'node:assert/strict';
import test from 'node:test';
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

import {
  calculateFaceScore,
  mapGeometryToPsl,
  SCORE_VERSION,
  type AnalysisQuality,
} from './analysis';

const quality: AnalysisQuality = {
  brightness: 132,
  sharpness: 50,
  faceCoverage: 0.34,
  rollDegrees: 0,
  poseOffset: 0,
  score: 92,
};

function makeLandmarks(): NormalizedLandmark[] {
  const landmarks = Array.from({ length: 478 }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
    visibility: 1,
  }));
  const set = (index: number, x: number, y: number) => {
    landmarks[index] = { x, y, z: 0, visibility: 1 };
  };

  set(10, 0.5, 0.15);
  set(152, 0.5, 0.825);
  set(234, 0.25, 0.49);
  set(454, 0.75, 0.49);
  set(1, 0.5, 0.501);
  set(2, 0.5, 0.6);
  set(6, 0.5, 0.42);
  set(168, 0.5, 0.3);

  set(33, 0.35, 0.43);
  set(133, 0.44, 0.4363);
  set(362, 0.56, 0.4363);
  set(263, 0.65, 0.43);
  set(70, 0.36, 0.375);
  set(300, 0.64, 0.375);
  set(105, 0.4, 0.34);
  set(334, 0.6, 0.34);
  set(129, 0.4375, 0.58);
  set(358, 0.5625, 0.58);
  set(61, 0.405, 0.68);
  set(291, 0.595, 0.68);
  set(172, 0.31, 0.7);
  set(397, 0.69, 0.7);
  set(93, 0.28, 0.58);
  set(323, 0.72, 0.58);

  return landmarks;
}

function resultSignature(landmarks: NormalizedLandmark[]) {
  const { overlay: _overlay, ...result } = calculateFaceScore(
    landmarks,
    quality
  );
  return result;
}

test('PSL mapping is bounded and monotonic', () => {
  const low = mapGeometryToPsl(-50, 90);
  const middle = mapGeometryToPsl(50, 90);
  const high = mapGeometryToPsl(150, 90);

  assert.equal(low.midpoint, 1);
  assert.equal(high.midpoint, 8);
  assert.ok(low.lower >= 1);
  assert.ok(high.upper <= 8);
  assert.ok(low.midpoint < middle.midpoint);
  assert.ok(middle.midpoint < high.midpoint);
});

test('lower confidence produces a wider estimate range', () => {
  const highConfidence = mapGeometryToPsl(72, 96);
  const lowConfidence = mapGeometryToPsl(72, 70);
  const highWidth = highConfidence.upper - highConfidence.lower;
  const lowWidth = lowConfidence.upper - lowConfidence.lower;

  assert.ok(lowWidth > highWidth);
  assert.equal(highConfidence.midpoint, lowConfidence.midpoint);
});

test('tier mapping follows the published interval boundaries', () => {
  assert.equal(mapGeometryToPsl(20, 90).tier, 'tier_1');
  assert.equal(mapGeometryToPsl(30, 90).tier, 'tier_2');
  assert.equal(mapGeometryToPsl(40, 90).tier, 'tier_3');
  assert.equal(mapGeometryToPsl(55, 90).tier, 'tier_4');
  assert.equal(mapGeometryToPsl(70, 90).tier, 'tier_5');
  assert.equal(mapGeometryToPsl(90, 90).tier, 'tier_6');
});

test('geometry score is deterministic and invariant to translation and scale', () => {
  const original = makeLandmarks();
  const transformed = original.map((landmark) => ({
    ...landmark,
    x: landmark.x * 0.72 + 0.08,
    y: landmark.y * 0.72 + 0.1,
  }));

  assert.deepEqual(resultSignature(original), resultSignature(original));
  assert.deepEqual(resultSignature(transformed), resultSignature(original));
});

test('horizontal mirroring does not change the measured result', () => {
  const original = makeLandmarks();
  const mirrored = original.map((landmark) => ({
    ...landmark,
    x: 1 - landmark.x,
  }));

  assert.deepEqual(resultSignature(mirrored), resultSignature(original));
});

test('result exposes the complete auditable measurement set', () => {
  const result = calculateFaceScore(makeLandmarks(), quality);

  assert.equal(result.scoreVersion, SCORE_VERSION);
  assert.equal(result.measurements.faceRatio, 1.35);
  assert.equal(result.measurements.eyeSpacing, 0.24);
  assert.equal(result.measurements.noseWidth, 0.25);
  assert.equal(result.measurements.mouthWidth, 0.38);
  assert.equal(result.measurements.mouthToNoseRatio, 1.52);
  assert.equal(result.overlay.faceOval.length, 37);
});
