import {
  assessPhotoQuality,
  calculateFaceScore,
  FaceAnalysisError,
  readPixelQuality,
  type AnalysisStage,
  type FaceAnalysisResult,
} from './analysis';
import { detectFaceLandmarks } from './landmarker';

const MAX_FILE_BYTES = 12 * 1024 * 1024;
const MAX_IMAGE_SIDE = 1280;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function validatePhoto(file: File) {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new FaceAnalysisError('invalid_file');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new FaceAnalysisError('file_too_large');
  }
}

async function decodeImage(file: File): Promise<
  CanvasImageSource & {
    width: number;
    height: number;
    close?: () => void;
  }
> {
  try {
    if ('createImageBitmap' in window) {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    }

    const objectUrl = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.decoding = 'async';
      image.src = objectUrl;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    throw new FaceAnalysisError('image_decode_failed');
  }
}

export async function analyzeFaceFile(
  file: File,
  onStage?: (stage: AnalysisStage) => void
): Promise<FaceAnalysisResult> {
  validatePhoto(file);
  onStage?.('preparing');

  const source = await decodeImage(file);
  try {
    const scale = Math.min(
      1,
      MAX_IMAGE_SIDE / Math.max(source.width, source.height)
    );
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(source.width * scale));
    canvas.height = Math.max(1, Math.round(source.height * scale));
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new FaceAnalysisError('unsupported_browser');
    context.drawImage(source, 0, 0, canvas.width, canvas.height);

    const pixels = readPixelQuality(canvas);
    onStage?.('loading_model');
    // A pixel buffer makes the inference input explicit and avoids retaining
    // another image element after scoring completes.
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const faces = await detectFaceLandmarks(imageData);
    onStage?.('detecting');

    if (faces.length === 0) throw new FaceAnalysisError('no_face');
    if (faces.length > 1) throw new FaceAnalysisError('multiple_faces');

    const quality = assessPhotoQuality(faces[0], pixels);
    onStage?.('scoring');
    return calculateFaceScore(faces[0], quality);
  } finally {
    source.close?.();
  }
}
