import { useEffect, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import { GlobalAdScripts } from '@/components/ad-slot';
import { CookieConsentBanner } from '@/components/cookie-consent';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ConsentProvider } from '@/lib/consent';
import { I18nProvider, useI18n } from '@/lib/i18n';
import { ALL_PAGE_SLUGS, detectLocaleFromPath, localizedPath, PUBLISHED_LOCALES, type PageSlug } from '@/lib/routes';
import Home from '@/pages/home';
import InboxPage from '@/pages/inbox';
import { LocalizedInfoPage } from '@/pages/info-pages';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

function RedirectTo({ to }: { to: string }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    setLocation(to, { replace: true });
  }, [to, setLocation]);
  return null;
}

function LocalizedToaster() {
  const { bundle } = useI18n();
  return <Toaster label={bundle.a11y.notifications} closeLabel={bundle.inbox.close} />;
}

function RoutedShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const locale = detectLocaleFromPath(location);
  const isInbox = location.startsWith('/inbox/');

  return (
    <I18nProvider locale={locale}>
      <ErrorBoundary resetKey={location}>
        {children}
        <CookieConsentBanner />
        <GlobalAdScripts isInboxPage={isInbox} />
      </ErrorBoundary>
      <LocalizedToaster />
    </I18nProvider>
  );
}

function Router() {
  return (
    <RoutedShell>
      <Switch>
        {/* Client-side fallback redirects for old unlocalized URLs */}
        <Route path="/">{() => <RedirectTo to="/en/" />}</Route>
        <Route path="/about">{() => <RedirectTo to="/en/about/" />}</Route>
        <Route path="/privacy">{() => <RedirectTo to="/en/privacy/" />}</Route>
        <Route path="/terms">{() => <RedirectTo to="/en/terms/" />}</Route>
        <Route path="/contact">{() => <RedirectTo to="/en/contact/" />}</Route>
        <Route path="/faq">{() => <RedirectTo to="/en/faq/" />}</Route>
        <Route path="/how-it-works">{() => <RedirectTo to="/en/how-it-works/" />}</Route>

        {/* Published localized routes (EN & FR) */}
        {PUBLISHED_LOCALES.map((locale) => (
          <Route key={`home-${locale}`} path={localizedPath(locale, '')} component={Home} />
        ))}
        {PUBLISHED_LOCALES.map((locale) => (
          <Route key={`home-noslash-${locale}`} path={`/${locale}`} component={Home} />
        ))}
        {PUBLISHED_LOCALES.flatMap((locale) =>
          ALL_PAGE_SLUGS.filter((slug): slug is Exclude<PageSlug, ''> => slug !== '').flatMap((slug) => [
            <Route key={`${locale}-${slug}`} path={localizedPath(locale, slug)}>
              {() => <LocalizedInfoPage slug={slug} />}
            </Route>,
            <Route key={`${locale}-${slug}-noslash`} path={`/${locale}/${slug}`}>
              {() => <LocalizedInfoPage slug={slug} />}
            </Route>,
          ]),
        )}

        {/* Private inbox links (existing URLs preserved, non-indexable) */}
        <Route path="/inbox/:sessionId" component={InboxPage} />

        <Route component={NotFound} />
      </Switch>
    </RoutedShell>
  );
}

export function AppContent({ ssrPath }: { ssrPath?: string }) {
  const hook = ssrPath
    ? () => [ssrPath, () => {}] as [string, (to: string) => void]
    : undefined;

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ConsentProvider>
          <WouterRouter
            base={import.meta.env.BASE_URL?.replace(/\/$/, '') || ''}
            hook={hook}
          >
            <Router />
          </WouterRouter>
        </ConsentProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default function App() {
  return <AppContent />;
}
