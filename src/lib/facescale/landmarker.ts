import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

import { FaceAnalysisError } from './analysis';

const TASKS_VERSION = '0.10.35';
const WASM_ROOT = `/models/mediapipe/${TASKS_VERSION}/wasm`;
const MODEL_URL =
  '/models/mediapipe/face-landmarker-float16-v1/face_landmarker.task';

type FaceLandmarkerInstance = import('@mediapipe/tasks-vision').FaceLandmarker;

let landmarkerPromise: Promise<FaceLandmarkerInstance> | null = null;

async function createLandmarker() {
  if (typeof window === 'undefined' || typeof WebAssembly === 'undefined') {
    throw new FaceAnalysisError('unsupported_browser');
  }

  const probe = document.createElement('canvas');
  if (!probe.getContext('webgl2') && !probe.getContext('webgl')) {
    throw new FaceAnalysisError('unsupported_browser');
  }

  try {
    const { FaceLandmarker } = await import('@mediapipe/tasks-vision');
    // Bind the pinned SIMD files explicitly. The package resolver injects its
    // "module" loader as a classic script in some browsers, where import.meta
    // is invalid; an explicit classic SIMD fileset is deterministic.
    const vision = {
      wasmLoaderPath: `${WASM_ROOT}/vision_wasm_internal.js`,
      wasmBinaryPath: `${WASM_ROOT}/vision_wasm_internal.wasm`,
    };

    const options = {
      // Static-photo analysis is fast enough on CPU and avoids making the
      // final result depend on a device-specific GPU delegate.
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' as const },
      runningMode: 'IMAGE' as const,
      numFaces: 2,
      minFaceDetectionConfidence: 0.6,
      minFacePresenceConfidence: 0.6,
      minTrackingConfidence: 0.5,
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: false,
    };

    return await FaceLandmarker.createFromOptions(vision, options);
  } catch (error) {
    if (error instanceof FaceAnalysisError) throw error;
    landmarkerPromise = null;
    console.error('[FaceScale] Local face model initialization failed.', error);
    throw new FaceAnalysisError('model_load_failed');
  }
}

export async function detectFaceLandmarks(
  image: ImageData
): Promise<NormalizedLandmark[][]> {
  landmarkerPromise ??= createLandmarker();
  const landmarker = await landmarkerPromise;

  try {
    return landmarker.detect(image).faceLandmarks;
  } catch {
    throw new FaceAnalysisError('analysis_failed');
  }
}
