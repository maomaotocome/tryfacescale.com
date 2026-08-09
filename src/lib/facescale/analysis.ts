import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

export const SCORE_VERSION = 'facescale-v2.0';
export const PSL_MAPPING_VERSION = 'psl-estimate-v1.0';

export type AnalysisIssueCode =
  | 'unsupported_browser'
  | 'invalid_file'
  | 'file_too_large'
  | 'image_decode_failed'
  | 'model_load_failed'
  | 'no_face'
  | 'multiple_faces'
  | 'face_too_small'
  | 'head_pose'
  | 'lighting'
  | 'blurred'
  | 'analysis_failed';

export type AnalysisStage =
  | 'preparing'
  | 'loading_model'
  | 'detecting'
  | 'scoring';

export type MetricKey = 'proportion' | 'symmetry' | 'balance' | 'features';

export type PslTierKey =
  | 'tier_1'
  | 'tier_2'
  | 'tier_3'
  | 'tier_4'
  | 'tier_5'
  | 'tier_6';

export type MeasurementKey =
  | 'faceRatio'
  | 'eyeSpacing'
  | 'noseWidth'
  | 'mouthWidth'
  | 'mouthToNoseRatio'
  | 'canthalTilt';

export type MeasurementReference = {
  center: number;
  tolerance: number;
  unit: 'ratio' | 'degrees';
};

// These are scoring parameters, not medical norms or universal ideals. A
// measurement reaches zero contribution at roughly center +/- tolerance.
export const MEASUREMENT_REFERENCES: Record<
  MeasurementKey,
  MeasurementReference
> = {
  faceRatio: { center: 1.35, tolerance: 0.38, unit: 'ratio' },
  eyeSpacing: { center: 0.24, tolerance: 0.12, unit: 'ratio' },
  noseWidth: { center: 0.25, tolerance: 0.13, unit: 'ratio' },
  mouthWidth: { center: 0.38, tolerance: 0.16, unit: 'ratio' },
  mouthToNoseRatio: { center: 1.52, tolerance: 0.8, unit: 'ratio' },
  canthalTilt: { center: 4, tolerance: 14, unit: 'degrees' },
};

export type PixelQuality = {
  brightness: number;
  sharpness: number;
};

export type AnalysisQuality = PixelQuality & {
  faceCoverage: number;
  rollDegrees: number;
  poseOffset: number;
  score: number;
};

export type FaceMetric = {
  key: MetricKey;
  score: number;
};

export type FaceMeasurements = {
  faceRatio: number;
  eyeSpacing: number;
  noseWidth: number;
  mouthWidth: number;
  mouthToNoseRatio: number;
  canthalTilt: number;
};

export type PslEstimate = {
  lower: number;
  upper: number;
  midpoint: number;
  tier: PslTierKey;
  mappingVersion: string;
};

export type OverlayPoint = { x: number; y: number };

export type FaceOverlay = {
  faceOval: OverlayPoint[];
  leftEye: OverlayPoint[];
  rightEye: OverlayPoint[];
  nose: OverlayPoint[];
  mouth: OverlayPoint[];
  centerLine: OverlayPoint[];
};

export type FaceAnalysisResult = {
  overall: number;
  confidence: number;
  psl: PslEstimate;
  metrics: FaceMetric[];
  measurements: FaceMeasurements;
  overlay: FaceOverlay;
  quality: AnalysisQuality;
  scoreVersion: string;
};

export class FaceAnalysisError extends Error {
  constructor(public readonly code: AnalysisIssueCode) {
    super(code);
    this.name = 'FaceAnalysisError';
  }
}

const clamp = (value: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, value));

const round = (value: number, digits = 0) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

const point = (landmarks: NormalizedLandmark[], index: number) => {
  const value = landmarks[index];
  if (!value) throw new FaceAnalysisError('analysis_failed');
  return value;
};

const distance = (a: NormalizedLandmark, b: NormalizedLandmark) =>
  Math.hypot(a.x - b.x, a.y - b.y);

const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);

const meanPoint = (...points: NormalizedLandmark[]) => ({
  x: average(points.map((item) => item.x)),
  y: average(points.map((item) => item.y)),
  z: average(points.map((item) => item.z ?? 0)),
});

const targetScore = (value: number, target: number, tolerance: number) =>
  clamp(100 - (Math.abs(value - target) / tolerance) * 100);

export function mapGeometryToPsl(
  overall: number,
  confidence: number
): PslEstimate {
  const safeOverall = clamp(overall);
  const safeConfidence = clamp(confidence);
  // This deliberately simple mapping is an entertainment convention. It does
  // not claim that the PSL scale is validated or that geometry equals beauty.
  const midpoint = round(clamp(1 + safeOverall * 0.07, 1, 8), 1);
  const uncertainty = round(
    clamp(0.24 + (100 - safeConfidence) * 0.012, 0.3, 0.7),
    1
  );
  const lower = round(clamp(midpoint - uncertainty, 1, 8), 1);
  const upper = round(clamp(midpoint + uncertainty, 1, 8), 1);

  const tier: PslTierKey =
    midpoint < 2.5
      ? 'tier_1'
      : midpoint < 3.5
        ? 'tier_2'
        : midpoint < 4.5
          ? 'tier_3'
          : midpoint < 5.5
            ? 'tier_4'
            : midpoint < 6.5
              ? 'tier_5'
              : 'tier_6';

  return {
    lower,
    upper,
    midpoint,
    tier,
    mappingVersion: PSL_MAPPING_VERSION,
  };
}

const overlayPoints = (
  landmarks: NormalizedLandmark[],
  indices: number[]
): OverlayPoint[] =>
  indices.map((index) => {
    const landmark = point(landmarks, index);
    return { x: round(landmark.x, 4), y: round(landmark.y, 4) };
  });

function createFaceOverlay(landmarks: NormalizedLandmark[]): FaceOverlay {
  const faceOval = [
    10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379,
    378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127,
    162, 21, 54, 103, 67, 109, 10,
  ];
  const leftEye = [33, 160, 158, 133, 153, 144, 33];
  const rightEye = [362, 385, 387, 263, 373, 380, 362];
  const nose = [168, 6, 1, 2];
  const mouth = [
    61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84,
    181, 91, 146, 61,
  ];

  return {
    faceOval: overlayPoints(landmarks, faceOval),
    leftEye: overlayPoints(landmarks, leftEye),
    rightEye: overlayPoints(landmarks, rightEye),
    nose: overlayPoints(landmarks, nose),
    mouth: overlayPoints(landmarks, mouth),
    centerLine: overlayPoints(landmarks, [10, 168, 1, 2, 152]),
  };
}

export function readPixelQuality(canvas: HTMLCanvasElement): PixelQuality {
  const sample = document.createElement('canvas');
  const maxSide = 160;
  const scale = Math.min(1, maxSide / Math.max(canvas.width, canvas.height));
  sample.width = Math.max(1, Math.round(canvas.width * scale));
  sample.height = Math.max(1, Math.round(canvas.height * scale));

  const context = sample.getContext('2d', { willReadFrequently: true });
  if (!context) return { brightness: 128, sharpness: 50 };
  context.drawImage(canvas, 0, 0, sample.width, sample.height);

  const { data } = context.getImageData(0, 0, sample.width, sample.height);
  const grayscale = new Float32Array(sample.width * sample.height);
  let brightnessTotal = 0;

  for (let index = 0, pixel = 0; index < data.length; index += 4, pixel += 1) {
    const luminance =
      data[index] * 0.2126 +
      data[index + 1] * 0.7152 +
      data[index + 2] * 0.0722;
    grayscale[pixel] = luminance;
    brightnessTotal += luminance;
  }

  let laplacianTotal = 0;
  let laplacianSquaredTotal = 0;
  let samples = 0;
  for (let y = 1; y < sample.height - 1; y += 1) {
    for (let x = 1; x < sample.width - 1; x += 1) {
      const index = y * sample.width + x;
      const value =
        grayscale[index - sample.width] +
        grayscale[index - 1] -
        4 * grayscale[index] +
        grayscale[index + 1] +
        grayscale[index + sample.width];
      laplacianTotal += value;
      laplacianSquaredTotal += value * value;
      samples += 1;
    }
  }

  const laplacianMean = laplacianTotal / Math.max(samples, 1);
  const variance =
    laplacianSquaredTotal / Math.max(samples, 1) - laplacianMean ** 2;

  return {
    brightness: round(brightnessTotal / grayscale.length, 1),
    sharpness: round(clamp(Math.sqrt(Math.max(variance, 0)) * 3), 1),
  };
}

export function assessPhotoQuality(
  landmarks: NormalizedLandmark[],
  pixels: PixelQuality
): AnalysisQuality {
  const leftEdge = point(landmarks, 234);
  const rightEdge = point(landmarks, 454);
  const top = point(landmarks, 10);
  const chin = point(landmarks, 152);
  const nose = point(landmarks, 1);
  const leftEye = meanPoint(point(landmarks, 33), point(landmarks, 133));
  const rightEye = meanPoint(point(landmarks, 362), point(landmarks, 263));

  const faceWidth = distance(leftEdge, rightEdge);
  const faceHeight = distance(top, chin);
  const faceCoverage = faceWidth * faceHeight;
  const faceCenterX = (leftEdge.x + rightEdge.x) / 2;
  const rollDegrees = Math.abs(
    (Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) * 180) / Math.PI
  );
  const yawOffset = Math.abs(nose.x - faceCenterX) / Math.max(faceWidth, 0.001);
  const verticalNosePosition = (nose.y - top.y) / Math.max(faceHeight, 0.001);
  const pitchOffset = Math.abs(verticalNosePosition - 0.52);
  const poseOffset = yawOffset + pitchOffset;

  if (faceWidth < 0.25 || faceHeight < 0.34 || faceCoverage < 0.1) {
    throw new FaceAnalysisError('face_too_small');
  }
  if (rollDegrees > 10 || yawOffset > 0.12 || pitchOffset > 0.14) {
    throw new FaceAnalysisError('head_pose');
  }
  if (pixels.brightness < 42 || pixels.brightness > 222) {
    throw new FaceAnalysisError('lighting');
  }
  if (pixels.sharpness < 10) {
    throw new FaceAnalysisError('blurred');
  }

  const brightnessScore = targetScore(pixels.brightness, 132, 100);
  const sharpnessScore = clamp(55 + pixels.sharpness * 0.9);
  const coverageScore = targetScore(faceCoverage, 0.24, 0.18);
  const poseScore = clamp(100 - rollDegrees * 3 - poseOffset * 240);

  return {
    ...pixels,
    faceCoverage: round(faceCoverage, 3),
    rollDegrees: round(rollDegrees, 1),
    poseOffset: round(poseOffset, 3),
    score: Math.round(
      average([brightnessScore, sharpnessScore, coverageScore, poseScore])
    ),
  };
}

export function calculateFaceScore(
  landmarks: NormalizedLandmark[],
  quality: AnalysisQuality
): FaceAnalysisResult {
  const leftEdge = point(landmarks, 234);
  const rightEdge = point(landmarks, 454);
  const top = point(landmarks, 10);
  const chin = point(landmarks, 152);
  const faceWidth = distance(leftEdge, rightEdge);
  const faceHeight = distance(top, chin);
  const centerX = (leftEdge.x + rightEdge.x) / 2;

  const faceRatio = faceHeight / faceWidth;
  const innerEyeDistance = distance(
    point(landmarks, 133),
    point(landmarks, 362)
  );
  const eyeSpacing = innerEyeDistance / faceWidth;
  const noseWidth =
    distance(point(landmarks, 129), point(landmarks, 358)) / faceWidth;
  const mouthWidth =
    distance(point(landmarks, 61), point(landmarks, 291)) / faceWidth;

  const proportion = Math.round(
    average([
      targetScore(
        faceRatio,
        MEASUREMENT_REFERENCES.faceRatio.center,
        MEASUREMENT_REFERENCES.faceRatio.tolerance
      ),
      targetScore(
        eyeSpacing,
        MEASUREMENT_REFERENCES.eyeSpacing.center,
        MEASUREMENT_REFERENCES.eyeSpacing.tolerance
      ),
      targetScore(
        noseWidth,
        MEASUREMENT_REFERENCES.noseWidth.center,
        MEASUREMENT_REFERENCES.noseWidth.tolerance
      ),
      targetScore(
        mouthWidth,
        MEASUREMENT_REFERENCES.mouthWidth.center,
        MEASUREMENT_REFERENCES.mouthWidth.tolerance
      ),
    ])
  );

  const symmetryPairs: [number, number][] = [
    [33, 263],
    [133, 362],
    [70, 300],
    [105, 334],
    [61, 291],
    [129, 358],
    [172, 397],
    [93, 323],
    [234, 454],
  ];
  const symmetryError = average(
    symmetryPairs.map(([leftIndex, rightIndex]) => {
      const left = point(landmarks, leftIndex);
      const right = point(landmarks, rightIndex);
      const horizontal =
        Math.abs(left.x - centerX + (right.x - centerX)) / faceWidth;
      const vertical = Math.abs(left.y - right.y) / faceHeight;
      return horizontal + vertical;
    })
  );
  const symmetry = Math.round(clamp(100 - symmetryError * 430));

  const browY = average([point(landmarks, 70).y, point(landmarks, 300).y]);
  const noseBaseY = point(landmarks, 2).y;
  const verticalSegments = [
    browY - top.y,
    noseBaseY - browY,
    chin.y - noseBaseY,
  ];
  const segmentMean = average(verticalSegments);
  const segmentDeviation = average(
    verticalSegments.map((segment) => Math.abs(segment - segmentMean))
  );
  const thirdsScore = clamp(
    100 - (segmentDeviation / Math.max(segmentMean, 0.001)) * 135
  );
  const noseCentering = Math.abs(point(landmarks, 1).x - centerX) / faceWidth;
  const mouthCenter = (point(landmarks, 61).x + point(landmarks, 291).x) / 2;
  const mouthCentering = Math.abs(mouthCenter - centerX) / faceWidth;
  const balance = Math.round(
    average([
      thirdsScore,
      clamp(100 - noseCentering * 600),
      clamp(100 - mouthCentering * 600),
    ])
  );

  const leftTilt = Math.abs(
    (Math.atan2(
      point(landmarks, 133).y - point(landmarks, 33).y,
      Math.abs(point(landmarks, 133).x - point(landmarks, 33).x)
    ) *
      180) /
      Math.PI
  );
  const rightTilt = Math.abs(
    (Math.atan2(
      point(landmarks, 362).y - point(landmarks, 263).y,
      Math.abs(point(landmarks, 263).x - point(landmarks, 362).x)
    ) *
      180) /
      Math.PI
  );
  const canthalTilt = average([leftTilt, rightTilt]);
  const mouthToNoseRatio = mouthWidth / Math.max(noseWidth, 0.001);
  const eyeLevel =
    Math.abs(
      meanPoint(point(landmarks, 33), point(landmarks, 133)).y -
        meanPoint(point(landmarks, 362), point(landmarks, 263)).y
    ) / faceHeight;
  const features = Math.round(
    average([
      targetScore(canthalTilt, 4, 14),
      clamp(100 - eyeLevel * 650),
      targetScore(
        mouthToNoseRatio,
        MEASUREMENT_REFERENCES.mouthToNoseRatio.center,
        MEASUREMENT_REFERENCES.mouthToNoseRatio.tolerance
      ),
    ])
  );

  const metrics: FaceMetric[] = [
    { key: 'proportion', score: proportion },
    { key: 'symmetry', score: symmetry },
    { key: 'balance', score: balance },
    { key: 'features', score: features },
  ];
  const overall = Math.round(
    proportion * 0.35 + symmetry * 0.3 + balance * 0.25 + features * 0.1
  );
  const confidence = Math.round(clamp(68 + quality.score * 0.28, 70, 96));

  return {
    overall,
    confidence,
    psl: mapGeometryToPsl(overall, confidence),
    metrics,
    measurements: {
      faceRatio: round(faceRatio, 2),
      eyeSpacing: round(eyeSpacing, 2),
      noseWidth: round(noseWidth, 2),
      mouthWidth: round(mouthWidth, 2),
      mouthToNoseRatio: round(mouthToNoseRatio, 2),
      canthalTilt: round(canthalTilt, 1),
    },
    overlay: createFaceOverlay(landmarks),
    quality,
    scoreVersion: SCORE_VERSION,
  };
}
