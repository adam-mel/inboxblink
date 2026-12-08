import { ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';
import { AppShell } from '@/components/mail-ui';
import { useI18n } from '@/lib/i18n';
import { usePageMeta } from '@/lib/seo';

function InfoLayout({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker: string;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  return (
    <AppShell>
      <article className="mx-auto w-full max-w-[820px] px-5 pb-20 pt-8 sm:px-8 lg:pt-12">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--muted-foreground))] transition-colors hover:text-[hsl(var(--foreground))]"
        >
          <ArrowLeft size={14} />
          {t.backHome}
        </Link>
        <div className="mb-8 border-b border-[hsl(var(--border))] pb-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[hsl(var(--primary))]">
            {kicker}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-[-0.03em] text-[hsl(var(--foreground))] sm:text-4xl">
            {title}
          </h1>
        </div>
        <div className="space-y-6 text-sm leading-7 text-[hsl(var(--foreground)/.88)]">
          {children}
        </div>
      </article>
    </AppShell>
  );
}

export function AboutPage() {
  usePageMeta({
    title: 'About — InboxBlink',
    description:
      'Learn how InboxBlink works: instant disposable email addresses with custom expiry from 1 hour to 7 days and a read-only archive window.',
    canonicalPath: '/about',
  });

  return (
    <InfoLayout title="About InboxBlink" kicker="InboxBlink / Overview">
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">What InboxBlink does</h2>
        <p>
          InboxBlink provides instant, no-signup temporary email addresses so you can receive
          one-time signups, verifications, or short-lived correspondence without exposing your
          personal inbox.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">How expiry and archiving work</h2>
        <p>
          When you create an inbox, you choose how long it stays active: 1 hour, 6 hours, 24 hours,
          3 days, or 7 days. Once that active window ends, the inbox automatically enters a 7-day
          read-only archive so you can revisit received messages, after which both the inbox and its
          cached messages are permanently deleted.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">Message limits &amp; security</h2>
        <p>
          Incoming messages are intended for text and standard HTML emails. For reliable delivery
          and performance, native inbound processing enforces a 512 KiB maximum raw email size.
          Binary file attachments are not stored or available for download (only attachment
          filenames are noted in the plain-text view). Rich HTML emails are sanitized server-side
          and rendered inside a locked browser sandbox.
        </p>
      </section>
    </InfoLayout>
  );
}

export function ContactPage() {
  usePageMeta({
    title: 'Contact — InboxBlink',
    description:
      'Contact InboxBlink for general questions, technical issues, or abuse and takedown reports.',
    canonicalPath: '/contact',
  });

  return (
    <InfoLayout title="Contact InboxBlink" kicker="InboxBlink / Support">
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">General support</h2>
        <p>
          For questions, bug reports, or feedback regarding InboxBlink, reach us at{' '}
          <span className="font-mono text-xs font-semibold">support@inboxblink.email</span>.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">Abuse &amp; compliance</h2>
        <p>
          InboxBlink is strictly a receive-only temporary inbox utility and does not allow outbound
          sending. To report misuse or request removal of content, write to{' '}
          <span className="font-mono text-xs font-semibold">abuse@inboxblink.email</span> with the
          relevant timestamp or inbox URL.
        </p>
      </section>
    </InfoLayout>
  );
}

export function PrivacyPage() {
  usePageMeta({
    title: 'Privacy Policy — InboxBlink',
    description:
      'Privacy Policy for InboxBlink explaining temporary inbox data storage, 7-day archiving, automatic deletion, logs, and advertising disclosures.',
    canonicalPath: '/privacy',
  });

  return (
    <InfoLayout title="Privacy Policy" kicker="InboxBlink / Legal">
      <p className="font-mono text-xs text-[hsl(var(--muted-foreground))]">
        Effective date: December 2026 · Domain: inboxblink.email
      </p>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">1. No account required</h2>
        <p>
          InboxBlink does not require registration, passwords, names, or personal email addresses to
          create or read a temporary inbox.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">2. Data stored during an inbox lifecycle</h2>
        <p>
          When you create an inbox, we store the generated temporary address, a random session
          identifier (UUID) used in your shareable inbox URL, expiry timestamps, and—while using
          third-party fallback providers—encrypted provider tokens. Received email headers (sender,
          subject, timestamp) and sanitized text/HTML bodies are cached in our PostgreSQL database
          (hosted on Neon) so you can read them during the active window and 7-day archive window.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">3. Retention &amp; permanent deletion</h2>
        <p>
          Active inboxes expire after your selected duration (1 hour to 7 days) and become
          read-only archives for 7 additional days. After the archive window ends, the session and
          all cached messages are permanently deleted automatically (both on access and via
          scheduled cleanup). Anyone who possesses your shareable inbox URL can view messages inside
          that inbox until it is deleted.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">4. Browser storage &amp; technical logs</h2>
        <p>
          Your browser stores only your selected interface language and your most recent active
          session ID in <code className="font-mono text-xs">localStorage</code>. Our server logs
          record basic HTTP request metadata (method, path, status code, and rate-limit IP) for
          reliability and abuse prevention, and do not log email subjects or message contents.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">5. Advertising &amp; third-party services</h2>
        <p>
          When third-party advertising networks (such as PopAds or Adsterra) are enabled on public
          pages, those partners may set cookies or collect standard browser/device telemetry in
          accordance with their own privacy policies to deliver and cap advertisements. Private
          email contents are never shared with advertising partners.
        </p>
      </section>
    </InfoLayout>
  );
}

export function TermsPage() {
  usePageMeta({
    title: 'Terms of Service — InboxBlink',
    description:
      'Terms of Service governing the use of InboxBlink temporary disposable email addresses.',
    canonicalPath: '/terms',
  });

  return (
    <InfoLayout title="Terms of Service" kicker="InboxBlink / Legal">
      <p className="font-mono text-xs text-[hsl(var(--muted-foreground))]">
        Effective date: December 2026 · Domain: inboxblink.email
      </p>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">1. Temporary nature of the service</h2>
        <p>
          InboxBlink provides temporary, receive-only inboxes that expire automatically and are
          permanently deleted after their 7-day archive window. Do not use InboxBlink for banking,
          government, healthcare, password recovery for critical accounts, or any correspondence you
          need to retain permanently.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">2. Acceptable use</h2>
        <p>
          You agree not to use InboxBlink for unlawful activities, fraud, harassment, phishing,
          malware distribution, automated scraping/flooding, or bypassing rate limits. We reserve
          the right to block abusive traffic or remove offending sessions without notice.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-bold text-[hsl(var(--foreground))]">3. Technical limits &amp; availability</h2>
        <p>
          Native inbound email processing enforces a 512 KiB maximum raw message size. File
          attachments are not stored or available for download (only attachment filenames are
          recorded in plain text). The service is provided on an &ldquo;as is&rdquo; and
          &ldquo;as available&rdquo; basis without guarantees of uninterrupted delivery or permanent
          message retention.
        </p>
      </section>
    </InfoLayout>
  );
}
