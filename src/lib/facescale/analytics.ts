export type FaceScaleEvent =
  | 'analyzer_viewed'
  | 'photo_selected'
  | 'model_load_started'
  | 'model_load_failed'
  | 'quality_check_failed'
  | 'analysis_completed'
  | 'result_card_downloaded';

declare global {
  interface Window {
    plausible?: (
      event: string,
      options?: { props?: Record<string, string> }
    ) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackFaceScaleEvent(
  event: FaceScaleEvent,
  props?: Record<string, string>
) {
  if (typeof window === 'undefined') return;

  if (window.plausible) {
    window.plausible(event, props ? { props } : undefined);
    return;
  }
  window.gtag?.('event', event, props);
}
