import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock3, LoaderCircle, LockKeyhole, Mail, MailPlus, ShieldCheck } from 'lucide-react';
import { useLocation } from 'wouter';
import { useCreateSession } from '@workspace/api-client-react';
import { AdSlot } from '@/components/ad-slot';
import { AppShell } from '@/components/mail-ui';
import { useI18n } from '@/lib/i18n';
import { usePageMeta } from '@/lib/seo';

function LandingDurationPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const { t } = useI18n();
  const options = [
    { value: 3600, label: t.oneHour },
    { value: 21600, label: t.sixHours },
    { value: 86400, label: t.oneDay },
    { value: 259200, label: t.threeDays },
    { value: 604800, label: t.sevenDays },
  ];

  return (
    <div className="quietbox-duration-grid" role="radiogroup" aria-label={t.chooseExpiry}>
      {options.map((option, index) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`quietbox-duration-option ${selected ? 'is-selected' : ''}`}
            role="radio"
            aria-checked={selected}
            data-testid={`button-duration-${option.value}`}
          >
            <span className="quietbox-index">{String(index + 1).padStart(2, '0')}</span>
            <span className="quietbox-duration-label">{option.label}</span>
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

export default function Home() {
  const { t } = useI18n();
  usePageMeta({
    title: 'InboxBlink — Temporary private inbox',
    description:
      'Create a private temporary inbox on InboxBlink without signing up. Choose how long it lives, share it, and keep a 7-day read-only archive after it expires.',
    canonicalPath: '/',
  });
  const [, setLocation] = useLocation();
  const [duration, setDuration] = useState(86400);
  const createSession = useCreateSession();

  const submit = () => {
    createSession.mutate({ data: { durationSeconds: duration } }, {
      onSuccess: (session) => setLocation(`/inbox/${session.sessionId}`),
    });
  };

  return (
    <AppShell>
      <section className="quietbox-home-grid">
        <div className="quietbox-home-copy animate-rise">
          <div className="quietbox-eyebrow">
            <span />
            {t.secure}
          </div>
          <h1>{t.createTitle}</h1>
          <p className="quietbox-home-description">{t.createBody}</p>
          <div className="quietbox-home-note">
            <span className="quietbox-note-icon"><Mail size={15} strokeWidth={1.8} /></span>
            <span>{t.noTracking}. {t.privacyNote.split('.')[0]}.</span>
          </div>
        </div>

        <div className="quietbox-create-wrap animate-rise animate-rise-delay-2">
          <section className="quietbox-create-panel" aria-labelledby="create-inbox-title">
            <div className="quietbox-panel-heading">
              <div>
                <div className="quietbox-panel-kicker"><span /> {t.inboxReady}</div>
                <h2 id="create-inbox-title">{t.createButton}</h2>
                <p>{t.chooseExpiry}</p>
              </div>
              <span className="quietbox-panel-icon"><Clock3 size={20} strokeWidth={1.7} /></span>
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
              {createSession.isPending ? <><LoaderCircle size={16} className="animate-spin" />{t.creating}</> : <>{t.createButton}<ArrowRight size={16} /></>}
            </button>

            {createSession.isError && <p className="quietbox-create-error" data-testid="status-create-error">{t.loadError}</p>}

            <div className="quietbox-privacy">
              <PrivacyLine icon={<LockKeyhole size={15} />}>{t.noTracking}</PrivacyLine>
              <PrivacyLine icon={<ShieldCheck size={15} />}>{t.privacyNote}</PrivacyLine>
            </div>
          </section>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        <AdSlot placement="home-banner" />
      </div>

       <section className="quietbox-promise" aria-label={t.privacyNote}>
         <div className="quietbox-promise-label">InboxBlink / {t.secure}</div>
        <p>{t.privacyNote}</p>
        <p className="quietbox-promise-secondary">{t.footer}</p>
      </section>

       <section className="quietbox-steps" aria-label="How InboxBlink works">
        <div><span>01 /</span><strong>{t.createButton}</strong></div>
        <div><span>02 /</span><strong>{t.chooseExpiry}</strong></div>
        <div><span>03 /</span><strong>{t.archive}</strong></div>
        <div className="quietbox-step-mark"><CheckCircle2 size={16} /> {t.secure}</div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-5 pb-12 sm:px-8 lg:px-10" aria-labelledby="faq-heading">
        <div className="border-t border-[hsl(var(--border))] pt-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[hsl(var(--primary))]">FAQ</p>
          <h2 id="faq-heading" className="mt-2 font-serif text-3xl font-normal tracking-[-0.03em] text-[hsl(var(--foreground))]">
            Frequently asked questions
          </h2>
          <div className="mt-6 grid items-start gap-3 md:grid-cols-2">
            {[
              {
                q: 'What is InboxBlink?',
                a: 'InboxBlink is a free, no-signup temporary email service. You get a working disposable inbox in one click, choose how long it stays active (1 hour to 7 days), and read incoming messages privately.',
              },
              {
                q: 'How long does my temporary inbox last?',
                a: 'You choose the active lifetime when creating an inbox: 1 hour, 6 hours, 24 hours, 3 days, or 7 days. After it expires, it becomes a read-only archive for 7 additional days before being permanently deleted.',
              },
              {
                q: 'Can I share my temporary inbox link?',
                a: 'Yes. Each inbox has a unique private URL you can copy and share. Private inbox pages are marked noindex, nofollow so they do not appear in Google search results.',
              },
              {
                q: 'Is InboxBlink safe to use?',
                a: 'Yes. No account or personal information is required, and rich HTML emails are sanitized server-side and displayed inside a locked browser sandbox. Avoid using temporary email for banking or critical account recovery.',
              },
              {
                q: 'Can I send emails from InboxBlink?',
                a: 'No. InboxBlink is a receive-only temporary inbox designed for signups, verification codes, and short-lived messages.',
              },
            ].map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 last:md:col-span-2"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-[hsl(var(--foreground))]">
                  {item.q}
                </summary>
                <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        <AdSlot placement="home-native" />
      </div>
    </AppShell>
  );
}