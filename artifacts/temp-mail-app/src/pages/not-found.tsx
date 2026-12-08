import { ArrowLeft, AlertCircle } from 'lucide-react';
import { Link } from 'wouter';
import { AppShell } from '@/components/mail-ui';
import { useI18n } from '@/lib/i18n';
import { usePageMeta } from '@/lib/seo';

export default function NotFound() {
  const { t } = useI18n();
  usePageMeta({
    title: `404 — ${t.brand}`,
    description: t.notFoundBody,
    noindex: true,
  });

  return (
    <AppShell>
      <div className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
        <span className="grid size-12 place-items-center rounded-xl bg-[hsl(var(--destructive)/.1)] text-[hsl(var(--destructive))]">
          <AlertCircle size={22} />
        </span>
        <h1 className="mt-5 font-serif text-3xl font-normal tracking-[-0.03em] text-[hsl(var(--foreground))]">
          {t.notFoundTitle}
        </h1>
        <p className="mt-3 text-sm leading-6 text-[hsl(var(--muted-foreground))]">
          {t.notFoundBody}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]"
        >
          <ArrowLeft size={15} />
          {t.backHome}
        </Link>
      </div>
    </AppShell>
  );
}
