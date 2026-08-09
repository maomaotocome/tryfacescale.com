import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn('size-9 shrink-0', className)}
    >
      <rect width="40" height="40" rx="8" className="fill-foreground" />
      <path
        d="M13.2 10.6C9.7 14.7 9.7 25.3 13.2 29.4M26.8 10.6c3.5 4.1 3.5 14.7 0 18.8M10.8 20h18.4M20 8.8v22.4"
        className="stroke-background"
        fill="none"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="2.3" className="fill-primary" />
    </svg>
  );
}
