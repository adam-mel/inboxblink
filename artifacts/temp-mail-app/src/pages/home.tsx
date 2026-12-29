import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock3, LoaderCircle, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useCreateSession } from '@workspace/api-client-react';
import { AdSlot } from '@/components/ad-slot';
import { AppShell } from '@/components/mail-ui';
import { useI18n } from '@/lib/i18n';
import { localizedPath, type PageSlug } from '@/lib/routes';
import { usePageMeta } from '@/lib/seo';

function LandingDurationPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const { bundle } = useI18n();
  const options = [3600, 21600, 86400, 259200, 604800];

  return (
    <div className="quietbox-duration-grid" role="radiogroup" aria-label={bundle.home.chooseExpiry}>
      {options.map((duration, index) => {
        const selected = value === duration;
        return (
          <button
            key={duration}
            type="button"
            onClick={() => onChange(duration)}
            className={`quietbox-duration-option ${selected ? 'is-selected' : ''}`}
            role="radio"
            aria-checked={selected}
            data-testid={`button-duration-${duration}`}
          >
            <span className="quietbox-index">{String(index + 1).padStart(2, '0')}</span>
            <span className="quietbox-duration-label">{bundle.home.durations[duration]}</span>
          </button>
        );
      })}
    </div>
  );
}

function PrivacyLine({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="quietbox-privacy-line">
      <span>{icon}</span>
      <span>{children}</span>
    </div>
  );
}

const GUIDE_SLUGS: PageSlug[] = [
  'guides/avoid-spam',
  'guides/protect-primary-email',
  'guides/how-temp-email-works',
];

export default function Home() {
  const { bundle, language } = useI18n();
  const t = bundle.home;
  const faqItems = bundle.pages.faq.faqs ?? [];

  usePageMeta({
    title: t.metaTitle,
    description: t.metaDescription,
    locale: language,
    slug: '',
  });

  const [, setLocation] = useLocation();
  const [duration, setDuration] = useState(86400);
  const createSession = useCreateSession();

  const submit = () => {
    createSession.mutate(
      { data: { durationSeconds: duration } },
      {
        onSuccess: (session) => setLocation(`/inbox/${session.sessionId}`),
      },
    );
  };

  return (
    <AppShell>
      <section className="quietbox-home-grid">
        <div className="quietbox-home-copy animate-rise">
          <div className="quietbox-eyebrow">
            <span />
            {t.eyebrow}
          </div>
          <h1 className="!text-[clamp(2.2rem,4.5vw,3.9rem)] !leading-[1.08]">{t.h1}</h1>
          <p className="quietbox-home-description">{t.subtitle}</p>
          <div className="quietbox-home-note">
            <span className="quietbox-note-icon">
              <Mail size={15} strokeWidth={1.8} />
            </span>
            <span>{t.noteLine}</span>
          </div>
        </div>

        <div className="quietbox-create-wrap animate-rise animate-rise-delay-2">
          <section className="quietbox-create-panel" aria-labelledby="create-inbox-title">
            <div className="quietbox-panel-heading">
              <div>
                <div className="quietbox-panel-kicker">
                  <span /> {t.panelKicker}
                </div>
                <h2 id="create-inbox-title">{t.panelTitle}</h2>
                <p>{t.chooseExpiry}</p>
              </div>
              <span className="quietbox-panel-icon">
                <Clock3 size={20} strokeWidth={1.7} />
              </span>
            </div>

            <div className="quietbox-picker-wrap">
              <LandingDurationPicker value={duration} onChange={setDuration} />
            </div>

            <button
              type="button"
              onClick={submit}
              disabled={createSession.isPending}
              className="quietbox-submit"
              data-testid="button-create-inbox"
            >
              {createSession.isPending ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  {t.creating}
                </>
              ) : (
                <>
                  {t.createButton}
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            {createSession.isError && (
              <p className="quietbox-create-error" data-testid="status-create-error">
                {t.loadError}
              </p>
            )}

            <div className="quietbox-privacy">
              <PrivacyLine icon={<LockKeyhole size={15} />}>{t.noAccount}</PrivacyLine>
              <PrivacyLine icon={<ShieldCheck size={15} />}>{t.retentionShort}</PrivacyLine>
            </div>
          </section>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        <AdSlot placement="home-banner" />
      </div>

      <section className="quietbox-promise" aria-label={t.promiseLabel}>
        <div className="quietbox-promise-label">{t.promiseLabel}</div>
        <p>{t.promiseBody}</p>
        <p className="quietbox-promise-secondary">{t.promiseSecondary}</p>
      </section>

      <section className="quietbox-steps" aria-label={t.stepsHeading}>
        <div>
          <span>01 /</span>
          <strong>{t.step1Title}</strong>
          <p className="text-xs leading-5 text-[hsl(var(--muted-foreground))]">{t.step1Body}</p>
        </div>
        <div>
          <span>02 /</span>
          <strong>{t.step2Title}</strong>
          <p className="text-xs leading-5 text-[hsl(var(--muted-foreground))]">{t.step2Body}</p>
        </div>
        <div>
          <span>03 /</span>
          <strong>{t.step3Title}</strong>
          <p className="text-xs leading-5 text-[hsl(var(--muted-foreground))]">{t.step3Body}</p>
        </div>
        <div className="quietbox-step-mark">
          <CheckCircle2 size={16} />
          <Link href={localizedPath(language, 'how-it-works')} className="underline underline-offset-2">
            {bundle.nav.howItWorks}
          </Link>
        </div>
      </section>

      <section
        className="mx-auto w-full max-w-[1240px] px-5 pb-10 sm:px-8 lg:px-10"
        aria-labelledby="faq-heading"
      >
        <div className="border-t border-[hsl(var(--border))] pt-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[hsl(var(--primary))]">
            {t.faqKicker}
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-serif text-3xl font-normal tracking-[-0.03em] text-[hsl(var(--foreground))]"
          >
            {t.faqTitle}
          </h2>
          <div className="mt-6 grid items-start gap-3 md:grid-cols-2">
            {faqItems.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 last:md:col-span-2"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-[hsl(var(--foreground))]">
                  {item.q}
                </summary>
                <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section
        className="mx-auto w-full max-w-[1240px] px-5 pb-12 sm:px-8 lg:px-10"
        aria-labelledby="guides-heading"
      >
        <div className="border-t border-[hsl(var(--border))] pt-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[hsl(var(--primary))]">
            {t.guidesKicker}
          </p>
          <h2
            id="guides-heading"
            className="mt-2 font-serif text-3xl font-normal tracking-[-0.03em] text-[hsl(var(--foreground))]"
          >
            {t.guidesTitle}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {GUIDE_SLUGS.map((slug) => {
              const page = bundle.pages[slug as Exclude<PageSlug, ''>];
              return (
                <Link
                  key={slug}
                  href={localizedPath(language, slug)}
                  className="block rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5 transition-colors hover:border-[hsl(var(--primary)/.45)]"
                >
                  <h3 className="text-sm font-bold text-[hsl(var(--foreground))]">{page.heading}</h3>
                  <p className="mt-2 text-xs leading-5 text-[hsl(var(--muted-foreground))]">{page.intro}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        <AdSlot placement="home-native" />
      </div>
    </AppShell>
  );
}
