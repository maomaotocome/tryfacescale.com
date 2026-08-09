import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  Eye,
  Image as ImageIcon,
  Info,
  LoaderCircle,
  LockKeyhole,
  RotateCcw,
  Ruler,
  ScanFace,
  Upload,
} from 'lucide-react';

import {
  FaceAnalysisError,
  MEASUREMENT_REFERENCES,
  type AnalysisIssueCode,
  type AnalysisStage,
  type FaceAnalysisResult,
  type MeasurementKey,
  type MetricKey,
  type OverlayPoint,
  type PslTierKey,
} from '@/lib/facescale/analysis';
import { trackFaceScaleEvent } from '@/lib/facescale/analytics';
import { analyzeFaceFile, validatePhoto } from '@/lib/facescale/analyze-file';
import { m } from '@/paraglide/messages.js';

type AnalyzerStatus = 'idle' | 'ready' | 'working' | 'success' | 'error';

const metricLabels = (): Record<MetricKey, string> => ({
  proportion: m['facescale.result.proportion'](),
  symmetry: m['facescale.result.symmetry'](),
  balance: m['facescale.result.balance'](),
  features: m['facescale.result.features'](),
});

const tierLabels = (): Record<PslTierKey, string> => ({
  tier_1: m['facescale.result.tier_1'](),
  tier_2: m['facescale.result.tier_2'](),
  tier_3: m['facescale.result.tier_3'](),
  tier_4: m['facescale.result.tier_4'](),
  tier_5: m['facescale.result.tier_5'](),
  tier_6: m['facescale.result.tier_6'](),
});

const measurementLabels = (): Record<MeasurementKey, string> => ({
  faceRatio: m['facescale.result.measure_face_ratio'](),
  eyeSpacing: m['facescale.result.measure_eye_spacing'](),
  noseWidth: m['facescale.result.measure_nose_width'](),
  mouthWidth: m['facescale.result.measure_mouth_width'](),
  mouthToNoseRatio: m['facescale.result.measure_mouth_nose'](),
  canthalTilt: m['facescale.result.measure_canthal_tilt'](),
});

function errorMessage(code: AnalysisIssueCode) {
  const messages: Record<AnalysisIssueCode, string> = {
    unsupported_browser: m['facescale.error.unsupported'](),
    invalid_file: m['facescale.error.invalid_file'](),
    file_too_large: m['facescale.error.file_too_large'](),
    image_decode_failed: m['facescale.error.decode'](),
    model_load_failed: m['facescale.error.model'](),
    no_face: m['facescale.error.no_face'](),
    multiple_faces: m['facescale.error.multiple_faces'](),
    face_too_small: m['facescale.error.face_too_small'](),
    head_pose: m['facescale.error.head_pose'](),
    lighting: m['facescale.error.lighting'](),
    blurred: m['facescale.error.blurred'](),
    analysis_failed: m['facescale.error.analysis'](),
  };
  return messages[code];
}

function stageMessage(stage: AnalysisStage) {
  const messages: Record<AnalysisStage, string> = {
    preparing: m['facescale.stage.preparing'](),
    loading_model: m['facescale.stage.loading_model'](),
    detecting: m['facescale.stage.detecting'](),
    scoring: m['facescale.stage.scoring'](),
  };
  return messages[stage];
}

function resultSummary(score: number) {
  if (score >= 82) return m['facescale.result.summary_high']();
  if (score >= 70) return m['facescale.result.summary_balanced']();
  if (score >= 58) return m['facescale.result.summary_varied']();
  return m['facescale.result.summary_distinctive']();
}

export function FaceAnalyzer({ compact = false }: { compact?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<AnalyzerStatus>('idle');
  const [stage, setStage] = useState<AnalysisStage>('preparing');
  const [result, setResult] = useState<FaceAnalysisResult | null>(null);
  const [errorCode, setErrorCode] = useState<AnalysisIssueCode | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    trackFaceScaleEvent('analyzer_viewed');
  }, []);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl]
  );

  const chooseFile = (nextFile?: File) => {
    if (!nextFile) return;
    try {
      validatePhoto(nextFile);
      setPreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return URL.createObjectURL(nextFile);
      });
      setFile(nextFile);
      setResult(null);
      setErrorCode(null);
      setStatus('ready');
      trackFaceScaleEvent('photo_selected');
    } catch (error) {
      const code =
        error instanceof FaceAnalysisError ? error.code : 'invalid_file';
      setErrorCode(code);
      setStatus('error');
    }
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFile(null);
    setResult(null);
    setErrorCode(null);
    setStatus('idle');
    if (inputRef.current) inputRef.current.value = '';
  };

  const analyze = async () => {
    if (!file) return;
    setStatus('working');
    setErrorCode(null);
    setStage('preparing');

    try {
      const analysis = await analyzeFaceFile(file, (nextStage) => {
        setStage(nextStage);
        if (nextStage === 'loading_model') {
          trackFaceScaleEvent('model_load_started');
        }
      });
      setResult(analysis);
      setStatus('success');
      trackFaceScaleEvent('analysis_completed');
    } catch (error) {
      const code =
        error instanceof FaceAnalysisError ? error.code : 'analysis_failed';
      setErrorCode(code);
      setStatus('error');
      trackFaceScaleEvent(
        code === 'model_load_failed'
          ? 'model_load_failed'
          : 'quality_check_failed',
        { reason: code }
      );
    }
  };

  const downloadCard = () => {
    if (!result) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.fillStyle = '#f4efe5';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#c9bdac';
    context.lineWidth = 2;
    for (let x = 36; x < canvas.width; x += 48) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, canvas.height);
      context.stroke();
    }
    for (let y = 30; y < canvas.height; y += 48) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(canvas.width, y);
      context.stroke();
    }
    context.fillStyle = '#172332';
    context.fillRect(64, 58, 1072, 514);
    context.fillStyle = '#f4efe5';
    context.font = '700 26px Manrope, sans-serif';
    context.fillText('TRY FACE SCALE / PRIVATE RESULT DOSSIER', 108, 112);
    context.font = '700 118px Georgia, serif';
    context.fillText(
      `${result.psl.lower.toFixed(1)}–${result.psl.upper.toFixed(1)}`,
      105,
      286
    );
    context.fillStyle = '#c95637';
    context.fillRect(108, 310, 290, 8);
    context.fillStyle = '#f4efe5';
    context.font = '700 24px Manrope, sans-serif';
    context.fillText(
      `PSL ESTIMATE / 8  ·  GEOMETRY ${result.overall}/100`,
      110,
      370
    );
    context.font = '500 18px Manrope, sans-serif';
    context.fillStyle = '#b7ad9f';
    context.fillText(
      'Entertainment estimate · not an objective attractiveness rating',
      110,
      408
    );
    context.font = '500 19px Manrope, sans-serif';
    const labels = metricLabels();
    result.metrics.forEach((metric, index) => {
      const x = 620;
      const y = 185 + index * 70;
      context.fillStyle = '#b7ad9f';
      context.fillText(labels[metric.key].toUpperCase(), x, y);
      context.fillStyle = '#f4efe5';
      context.font = '700 28px Manrope, sans-serif';
      context.fillText(String(metric.score), 1010, y);
      context.font = '500 19px Manrope, sans-serif';
    });
    context.fillStyle = '#938a7e';
    context.font = '500 16px Manrope, sans-serif';
    context.fillText(
      `${result.scoreVersion} · ${result.psl.mappingVersion} · ${m['facescale.result.card_note']()}`,
      110,
      525
    );

    const link = document.createElement('a');
    link.download = `facescale-result-${result.scoreVersion}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    trackFaceScaleEvent('result_card_downloaded');
  };

  return (
    <section
      id="analyzer"
      className="bg-card border-foreground relative scroll-mt-24 overflow-hidden border shadow-[7px_7px_0_0_color-mix(in_oklch,var(--foreground)_16%,transparent)]"
      aria-labelledby="analyzer-title"
    >
      <div className="border-foreground bg-card/95 flex min-h-12 items-center justify-between gap-4 border-b px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <ScanFace className="text-primary size-4" />
          <h2
            id="analyzer-title"
            className="text-[0.72rem] font-extrabold tracking-[0.15em] uppercase"
          >
            {m['facescale.analyzer.title']()}
          </h2>
        </div>
        <span className="text-muted-foreground hidden items-center gap-2 text-[0.68rem] font-bold tracking-[0.12em] uppercase min-[420px]:flex">
          <span className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          01 / {m['facescale.analyzer.local']()}
        </span>
      </div>

      <div
        className={`min-w-0 ${compact ? 'p-4 sm:p-6' : 'p-4 sm:p-6 lg:p-7'}`}
      >
        {status !== 'success' ? (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label={m['facescale.analyzer.drop_title']()}
              className="sr-only"
              onChange={(event) => chooseFile(event.target.files?.[0])}
            />

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragEnter={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                chooseFile(event.dataTransfer.files[0]);
              }}
              className={`facescale-upload-grid group focus-visible:ring-primary focus-visible:ring-offset-card relative flex min-h-[22rem] w-full cursor-pointer touch-manipulation overflow-hidden border border-dashed text-left transition-[color,background-color,border-color] duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none ${
                dragging
                  ? 'border-primary bg-primary/8'
                  : 'border-foreground/45 hover:border-primary bg-background/55'
              }`}
            >
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt={m['facescale.analyzer.preview_alt']()}
                    className="bg-muted/35 absolute inset-0 size-full object-contain"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(10,18,28,.78))]" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-[#f4efe5]">
                    <div>
                      <p className="text-xs font-extrabold tracking-[0.12em] uppercase">
                        {m['facescale.analyzer.photo_ready']()}
                      </p>
                      <p className="mt-1 max-w-xs truncate text-sm opacity-75">
                        {file?.name}
                      </p>
                    </div>
                    <span className="rounded-md border border-[#f4efe5]/45 bg-[#172332]/55 px-3 py-2 text-xs font-bold backdrop-blur-sm">
                      {m['facescale.analyzer.change']()}
                    </span>
                  </div>
                  <div className="pointer-events-none absolute top-4 right-4 bottom-4 left-4 border border-[#f4efe5]/35">
                    <span className="absolute -top-px -left-px size-5 border-t-2 border-l-2 border-[#f4efe5]" />
                    <span className="absolute -top-px -right-px size-5 border-t-2 border-r-2 border-[#f4efe5]" />
                    <span className="absolute -bottom-px -left-px size-5 border-b-2 border-l-2 border-[#f4efe5]" />
                    <span className="absolute -right-px -bottom-px size-5 border-r-2 border-b-2 border-[#f4efe5]" />
                  </div>
                </>
              ) : (
                <div className="flex w-full flex-col items-center justify-center px-6 py-12 text-center">
                  <FaceBlueprint />
                  <div className="bg-foreground text-background group-hover:bg-primary group-hover:text-primary-foreground mt-8 inline-flex size-11 items-center justify-center rounded-md transition-colors duration-200">
                    <Upload className="size-5" />
                  </div>
                  <p className="mt-5 font-serif text-2xl font-bold tracking-[-0.04em]">
                    {m['facescale.analyzer.drop_title']()}
                  </p>
                  <p className="text-muted-foreground mt-2 max-w-sm text-sm leading-6">
                    {m['facescale.analyzer.drop_description']()}
                  </p>
                  <p className="text-muted-foreground mt-5 text-[0.68rem] font-bold tracking-[0.1em] uppercase">
                    JPEG · PNG · WEBP · MAX 12 MB
                  </p>
                </div>
              )}
            </button>

            <div className="border-foreground/20 mt-4 flex items-start gap-2.5 border-t pt-4">
              <LockKeyhole className="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
              <p className="text-muted-foreground text-xs leading-5">
                {m['facescale.analyzer.privacy']()}
              </p>
            </div>

            {errorCode ? (
              <div
                role="alert"
                className="border-destructive/45 bg-destructive/8 text-foreground mt-4 flex items-start gap-3 border px-4 py-3 text-sm"
              >
                <AlertTriangle className="text-destructive mt-0.5 size-4 shrink-0" />
                <p>{errorMessage(errorCode)}</p>
              </div>
            ) : null}

            {file ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
                <button
                  type="button"
                  onClick={analyze}
                  disabled={status === 'working'}
                  className="bg-primary text-primary-foreground hover:bg-foreground hover:text-background focus-visible:ring-primary flex min-h-12 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-md px-5 text-sm font-extrabold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-75"
                >
                  {status === 'working' ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <ScanFace className="size-4" />
                  )}
                  {status === 'working'
                    ? stageMessage(stage)
                    : m['facescale.analyzer.analyze']()}
                </button>
                <button
                  type="button"
                  onClick={reset}
                  disabled={status === 'working'}
                  className="border-foreground/35 hover:border-foreground hover:bg-muted focus-visible:ring-primary min-h-12 cursor-pointer touch-manipulation rounded-md border px-5 text-sm font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {m['facescale.analyzer.clear']()}
                </button>
              </div>
            ) : null}

            <p className="sr-only" aria-live="polite">
              {status === 'working' ? stageMessage(stage) : ''}
            </p>
          </>
        ) : result ? (
          <ResultPanel
            result={result}
            previewUrl={previewUrl}
            onReset={reset}
            onDownload={downloadCard}
          />
        ) : null}
      </div>
    </section>
  );
}

function ResultPanel({
  result,
  previewUrl,
  onReset,
  onDownload,
}: {
  result: FaceAnalysisResult;
  previewUrl: string | null;
  onReset: () => void;
  onDownload: () => void;
}) {
  const labels = metricLabels();
  const tiers = tierLabels();
  const measurements = measurementLabels();
  const measurementKeys = Object.keys(
    MEASUREMENT_REFERENCES
  ) as MeasurementKey[];

  return (
    <div className="min-w-0" aria-live="polite" role="status">
      <div className="border-foreground bg-foreground text-background relative overflow-hidden border p-5 sm:p-7">
        <div className="facescale-rule absolute top-0 right-0 h-3 w-48 opacity-40" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-primary text-[0.68rem] font-extrabold tracking-[0.16em] uppercase">
              {m['facescale.result.psl_eyebrow']()}
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p
                className="font-serif text-[clamp(3.8rem,14vw,7.5rem)] leading-none font-bold tracking-[-0.085em] tabular-nums"
                aria-label={`${m['facescale.result.psl_estimate']()} ${result.psl.lower.toFixed(1)} ${m['facescale.result.to']()} ${result.psl.upper.toFixed(1)}`}
              >
                {result.psl.lower.toFixed(1)}–{result.psl.upper.toFixed(1)}
              </p>
              <span className="text-background/55 text-sm font-extrabold tracking-[0.12em] uppercase">
                / 8
              </span>
            </div>
            <p className="mt-4 text-base font-extrabold">
              {tiers[result.psl.tier]}
            </p>
          </div>
          <div className="border-background/25 min-w-40 border-l pl-4">
            <p className="text-background/55 text-[0.65rem] font-bold tracking-[0.12em] uppercase">
              {m['facescale.result.confidence']()}
            </p>
            <p className="mt-1 font-serif text-3xl font-bold tabular-nums">
              {result.confidence}%
            </p>
            <p className="text-background/55 mt-1 max-w-44 text-xs leading-5">
              {m['facescale.result.range_note']()}
            </p>
          </div>
        </div>
        <div className="border-background/20 mt-7 flex items-start gap-2.5 border-t pt-4">
          <Info className="text-primary mt-0.5 size-4 shrink-0" />
          <p className="text-background/68 max-w-3xl text-xs leading-5">
            {m['facescale.result.psl_disclaimer']()}
          </p>
        </div>
      </div>

      <div className="mt-7 grid gap-7 lg:grid-cols-[0.82fr_1.18fr] lg:gap-9">
        <div className="min-w-0">
          {previewUrl ? (
            <ResultFaceOverlay previewUrl={previewUrl} result={result} />
          ) : null}
          <div className="border-foreground mt-4 border-t pt-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-muted-foreground text-[0.68rem] font-extrabold tracking-[0.12em] uppercase">
                  {m['facescale.result.geometry_score']()}
                </p>
                <p
                  className="mt-1 font-serif text-5xl font-bold tracking-[-0.06em] tabular-nums"
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={result.overall}
                >
                  {result.overall}
                  <span className="text-muted-foreground ml-1 text-base tracking-normal">
                    /100
                  </span>
                </p>
              </div>
              <Ruler className="text-primary mb-2 size-6" />
            </div>
            <p className="text-muted-foreground mt-3 text-xs leading-5">
              {resultSummary(result.overall)}
            </p>
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-muted-foreground text-xs font-extrabold tracking-[0.12em] uppercase">
            {m['facescale.result.breakdown']()}
          </p>
          <div className="mt-3 divide-y">
            {result.metrics.map((metric) => (
              <div
                key={metric.key}
                className="grid grid-cols-[1fr_auto] gap-4 py-4"
              >
                <div>
                  <p className="text-sm font-bold">{labels[metric.key]}</p>
                  <div className="bg-muted mt-2 h-1.5 overflow-hidden">
                    <div
                      className="bg-foreground h-full origin-left transition-transform duration-700 motion-reduce:transition-none"
                      style={{ transform: `scaleX(${metric.score / 100})` }}
                      role="progressbar"
                      aria-label={labels[metric.key]}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={metric.score}
                    />
                  </div>
                </div>
                <p className="min-w-10 text-right font-serif text-xl font-bold tabular-nums">
                  {metric.score}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-muted/70 border-border mt-4 grid gap-4 border p-4 text-xs sm:grid-cols-2">
            <div>
              <p className="font-bold">
                {m['facescale.result.photo_quality']()}
              </p>
              <p className="text-muted-foreground mt-1 leading-5">
                {result.quality.score}/100 ·{' '}
                {m['facescale.result.quality_note']()}
              </p>
            </div>
            <div>
              <p className="font-bold">{m['facescale.result.version']()}</p>
              <p className="text-muted-foreground mt-1 leading-5">
                {result.scoreVersion} · {result.psl.mappingVersion}
              </p>
            </div>
          </div>
        </div>
      </div>

      <details className="group border-foreground mt-7 min-w-0 border-y">
        <summary className="hover:text-primary focus-visible:ring-primary flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-extrabold transition-colors marker:hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
          <span className="flex items-center gap-2">
            <Eye className="text-primary size-4" />
            {m['facescale.result.inspect_measurements']()}
          </span>
          <span className="text-primary text-xl font-light transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="min-w-0 pb-5">
          <p className="text-muted-foreground max-w-3xl text-xs leading-5">
            {m['facescale.result.reference_note']()}
          </p>
          <div
            role="region"
            aria-label={m['facescale.result.inspect_measurements']()}
            tabIndex={0}
            className="focus-visible:ring-primary mt-4 max-w-full overflow-x-auto overscroll-x-contain focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <table className="w-full min-w-[34rem] border-collapse text-left text-xs">
              <thead className="text-muted-foreground border-b">
                <tr>
                  <th className="py-3 pr-4 font-bold">
                    {m['facescale.result.measurement']()}
                  </th>
                  <th className="px-4 py-3 text-right font-bold">
                    {m['facescale.result.your_value']()}
                  </th>
                  <th className="px-4 py-3 text-right font-bold">
                    {m['facescale.result.scoring_center']()}
                  </th>
                  <th className="py-3 pl-4 text-right font-bold">
                    {m['facescale.result.delta']()}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {measurementKeys.map((key) => {
                  const value = result.measurements[key];
                  const reference = MEASUREMENT_REFERENCES[key];
                  const digits = reference.unit === 'degrees' ? 1 : 2;
                  const suffix = reference.unit === 'degrees' ? '°' : '';
                  const delta = value - reference.center;
                  return (
                    <tr key={key}>
                      <th className="py-3 pr-4 font-bold">
                        {measurements[key]}
                      </th>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {value.toFixed(digits)}
                        {suffix}
                      </td>
                      <td className="text-muted-foreground px-4 py-3 text-right tabular-nums">
                        {reference.center.toFixed(digits)}
                        {suffix} ± {reference.tolerance.toFixed(digits)}
                        {suffix}
                      </td>
                      <td className="py-3 pl-4 text-right tabular-nums">
                        {delta >= 0 ? '+' : ''}
                        {delta.toFixed(digits)}
                        {suffix}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-border mt-5 border-t pt-5">
            <p className="text-xs font-extrabold tracking-[0.1em] uppercase">
              {m['facescale.result.quality_checks']()}
            </p>
            <div className="mt-3 grid gap-x-6 gap-y-3 text-xs sm:grid-cols-2">
              {[
                [
                  m['facescale.result.brightness'](),
                  `${result.quality.brightness.toFixed(0)} / 255`,
                ],
                [
                  m['facescale.result.sharpness'](),
                  result.quality.sharpness.toFixed(1),
                ],
                [
                  m['facescale.result.face_coverage'](),
                  `${(result.quality.faceCoverage * 100).toFixed(1)}%`,
                ],
                [
                  m['facescale.result.head_pose'](),
                  `${result.quality.rollDegrees.toFixed(1)}° · ${result.quality.poseOffset.toFixed(3)}`,
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="border-border flex items-center justify-between gap-4 border-b pb-3"
                >
                  <span className="flex items-center gap-2 font-bold">
                    <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                    {label}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </details>

      <p className="text-muted-foreground mt-5 text-xs leading-5">
        {m['facescale.result.disclaimer']()}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={onDownload}
          className="bg-foreground text-background hover:bg-primary hover:text-primary-foreground focus-visible:ring-primary flex min-h-12 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-md px-5 text-sm font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Download className="size-4" />
          {m['facescale.result.download']()}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="border-foreground/40 hover:border-foreground hover:bg-muted focus-visible:ring-primary flex min-h-12 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-md border px-5 text-sm font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <RotateCcw className="size-4" />
          {m['facescale.result.another']()}
        </button>
      </div>
    </div>
  );
}

function svgPath(points: OverlayPoint[], close = false) {
  if (!points.length) return '';
  const commands = points.map(
    (point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
  );
  if (close) commands.push('Z');
  return commands.join(' ');
}

function ResultFaceOverlay({
  previewUrl,
  result,
}: {
  previewUrl: string;
  result: FaceAnalysisResult;
}) {
  const paths = [
    result.overlay.faceOval,
    result.overlay.leftEye,
    result.overlay.rightEye,
    result.overlay.nose,
    result.overlay.mouth,
  ];

  return (
    <figure className="border-foreground bg-foreground relative overflow-hidden border">
      <img
        src={previewUrl}
        alt={m['facescale.result.overlay_alt']()}
        className="block h-auto w-full"
      />
      <svg
        className="pointer-events-none absolute inset-0 size-full"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {paths.map((points, index) => (
          <path
            key={index}
            d={svgPath(points, index !== 3)}
            fill="none"
            stroke="oklch(0.78 0.18 50)"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path
          d={svgPath(result.overlay.centerLine)}
          fill="none"
          stroke="oklch(0.92 0.02 78)"
          strokeDasharray="4 4"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <figcaption className="bg-foreground/90 text-background absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-3 py-2 text-[0.62rem] font-bold tracking-[0.1em] uppercase backdrop-blur-sm">
        <span>{m['facescale.result.overlay_label']()}</span>
        <span className="text-background/55">
          478 → {m['facescale.result.selected_lines']()}
        </span>
      </figcaption>
    </figure>
  );
}

function FaceBlueprint() {
  return (
    <div className="relative h-32 w-28" aria-hidden="true">
      <svg viewBox="0 0 112 128" className="size-full">
        <path
          d="M56 8C31 8 17 27 17 57c0 37 18 63 39 63s39-26 39-63C95 27 81 8 56 8Z"
          fill="none"
          className="stroke-foreground/55"
          strokeWidth="1.2"
        />
        <path
          d="M27 49h58M22 66h68M30 87h52M56 8v112"
          fill="none"
          className="stroke-foreground/25"
          strokeWidth="0.8"
          strokeDasharray="2 3"
        />
        <path
          d="M35 51c6-4 12-4 18 0M59 51c6-4 12-4 18 0M46 80c7 3 13 3 20 0"
          fill="none"
          className="stroke-foreground"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="35" cy="51" r="2" className="fill-primary" />
        <circle cx="77" cy="51" r="2" className="fill-primary" />
        <circle cx="56" cy="69" r="2" className="fill-primary" />
        <circle cx="46" cy="80" r="2" className="fill-primary" />
        <circle cx="66" cy="80" r="2" className="fill-primary" />
      </svg>
      <ImageIcon className="text-muted-foreground absolute -right-6 bottom-1 size-4" />
    </div>
  );
}
