import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { AppShell } from '@/components/mail-ui';
import { useI18n } from '@/lib/i18n';
import { localizedPath, type PageSlug } from '@/lib/routes';
import { usePageMeta } from '@/lib/seo';

export function LocalizedInfoPage({ slug }: { slug: Exclude<PageSlug, ''> }) {
  const { bundle, language } = useI18n();
  const page = bundle.pages[slug];

  usePageMeta({
    title: page.title,
    description: page.description,
    locale: language,
    slug,
  });

  return (
    <AppShell>
      <article className="mx-auto w-full max-w-[820px] px-5 pb-20 pt-8 sm:px-8 lg:pt-12">
        <Link
          href={localizedPath(language, '')}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--muted-foreground))] transition-colors hover:text-[hsl(var(--foreground))]"
        >
          <ArrowLeft size={14} />
          {bundle.nav.backHome}
        </Link>

        <header className="mb-8 border-b border-[hsl(var(--border))] pb-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[hsl(var(--primary))]">
            {page.kicker}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-[-0.03em] text-[hsl(var(--foreground))] sm:text-4xl">
            {page.heading}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{page.intro}</p>
        </header>

        <div className="space-y-6 text-sm leading-7 text-[hsl(var(--foreground)/.9)]">
          {page.sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2 className="text-base font-bold text-[hsl(var(--foreground))]">{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}

          {page.faqs && page.faqs.length > 0 && (
            <section className="space-y-3 pt-2">
              {page.faqs.map((item) => (
                <details
                  key={item.q}
                  open
                  className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4"
                >
                  <summary className="cursor-pointer list-none text-sm font-bold text-[hsl(var(--foreground))]">
                    {item.q}
                  </summary>
                  <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{item.a}</p>
                </details>
              ))}
            </section>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-[hsl(var(--border))] pt-8">
          <Link
            href={localizedPath(language, '')}
            className="inline-flex items-center gap-2 rounded-xl bg-[hsl(var(--foreground))] px-5 py-3 text-sm font-semibold text-[hsl(var(--background))] hover:opacity-90"
          >
            {bundle.nav.createInbox}
            <ArrowRight size={15} />
          </Link>
          <Link
            href={localizedPath(language, 'privacy')}
            className="text-xs font-semibold text-[hsl(var(--muted-foreground))] underline underline-offset-2 hover:text-[hsl(var(--foreground))]"
          >
            {bundle.nav.privacy}
          </Link>
          <Link
            href={localizedPath(language, 'terms')}
            className="text-xs font-semibold text-[hsl(var(--muted-foreground))] underline underline-offset-2 hover:text-[hsl(var(--foreground))]"
          >
            {bundle.nav.terms}
          </Link>
        </div>
      </article>
    </AppShell>
  );
}
