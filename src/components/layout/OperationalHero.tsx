import type { CSSProperties, ReactNode, Ref } from 'react';

type MetricTone = 'dark' | 'accent' | 'alert' | 'positive';

type OperationalHeroMetric = {
  label: string;
  value: ReactNode;
  description: string;
  tone?: MetricTone;
  icon?: ReactNode;
};

type OperationalHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  metrics: OperationalHeroMetric[];
  aside?: ReactNode;
  sectionClassName?: string;
  heroClassName?: string;
  asideClassName?: string;
  heroRef?: Ref<HTMLDivElement>;
  asideStyle?: CSSProperties;
};

const toneClasses: Record<MetricTone, string> = {
  dark: 'border border-[var(--hero-metric-neutral-border)] bg-[var(--hero-metric-neutral-bg)] text-white',
  accent: 'border border-[var(--hero-metric-accent-border)] bg-[var(--hero-metric-accent-bg)] text-[var(--hero-metric-accent-text)]',
  alert: 'border border-[var(--hero-metric-alert-border)] bg-[var(--hero-metric-alert-bg)] text-[var(--hero-metric-alert-text)]',
  positive: 'border border-[var(--hero-metric-positive-border)] bg-[var(--hero-metric-positive-bg)] text-[var(--hero-metric-positive-text)]',
};

function getLabelClass(tone: MetricTone) {
  if (tone === 'dark') return 'text-[var(--hero-metric-neutral-label)]';
  if (tone === 'accent') return 'text-[var(--hero-metric-accent-label)]';
  if (tone === 'alert') return 'text-[var(--hero-metric-alert-label)]';
  return 'text-[var(--hero-metric-positive-label)]';
}

function getDescriptionClass(tone: MetricTone) {
  if (tone === 'dark') return 'text-[var(--hero-metric-neutral-description)]';
  if (tone === 'accent') return 'text-[var(--hero-metric-accent-description)]';
  if (tone === 'alert') return 'text-[var(--hero-metric-alert-description)]';
  return 'text-[var(--hero-metric-positive-description)]';
}

function getIconShellClass(tone: MetricTone) {
  if (tone === 'dark') return 'bg-white/10 text-white/74';
  if (tone === 'accent') return 'bg-white/60 text-[var(--hero-metric-accent-label)]';
  if (tone === 'alert') return 'bg-white/60 text-[var(--hero-metric-alert-label)]';
  return 'bg-white/60 text-[var(--hero-metric-positive-label)]';
}

export function OperationalHero({
  eyebrow,
  title,
  description,
  action,
  metrics,
  aside,
  sectionClassName,
  heroClassName,
  asideClassName,
  heroRef,
  asideStyle,
}: OperationalHeroProps) {
  const baseSectionClass = aside ? 'grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_320px]' : 'grid items-start gap-6';

  return (
    <section className={`${baseSectionClass} ${sectionClassName ?? ''}`.trim()}>
      <div
        ref={heroRef}
        className={`relative isolate overflow-hidden rounded-[36px] border border-[var(--hero-shell-border)] p-8 text-white shadow-[0_24px_80px_rgba(35,33,29,0.18)] ${heroClassName ?? 'self-start'}`.trim()}
        style={{ backgroundImage: 'linear-gradient(135deg, var(--hero-shell-start), var(--hero-shell-end))' }}
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--hero-glow-primary)] blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-44 w-44 rounded-full bg-[var(--hero-glow-secondary)] blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),transparent_36%,rgba(255,255,255,0.04))]" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--hero-eyebrow)]">{eyebrow}</p>
            <h1 className="mt-4 text-4xl font-light tracking-tight">{title}</h1>
            <p className="mt-3 text-sm leading-6 text-[var(--hero-description)]">{description}</p>
          </div>

          {action ? <div className="flex flex-wrap items-center gap-3">{action}</div> : null}
        </div>

        <div className="relative mt-8 grid gap-3 md:grid-cols-3">
          {metrics.map((metric) => {
            const tone = metric.tone ?? 'dark';
            return (
              <div key={metric.label} className={`rounded-[26px] p-5 backdrop-blur-sm ${toneClasses[tone]}`}>
                <div className="flex items-center gap-3">
                  {metric.icon ? <div className={`flex h-8 w-8 items-center justify-center rounded-full ${getIconShellClass(tone)}`}>{metric.icon}</div> : null}
                  <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${getLabelClass(tone)}`}>{metric.label}</p>
                </div>
                <div className="mt-4 text-4xl font-light">{metric.value}</div>
                <p className={`mt-2 text-sm ${getDescriptionClass(tone)}`}>{metric.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {aside ? (
        <div className={`space-y-4 ${asideClassName ?? ''}`.trim()} style={asideStyle}>
          {aside}
        </div>
      ) : null}
    </section>
  );
}
