import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import {
  Check,
  ChevronDown,
  Copy,
  Languages,
  LoaderCircle,
  Mail,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { MessageSummary, Session, SessionStatus } from '@workspace/api-client-react';
import { getHealthCheckQueryKey, useHealthCheck } from '@workspace/api-client-react';
import { useConsent } from '@/lib/consent';
import { useI18n } from '@/lib/i18n';
import { localizedPath, PUBLISHED_LOCALES, switchLocalePath } from '@/lib/routes';

export function BrandMark() {
  const { bundle, language } = useI18n();
  return (
    <Link
      href={localizedPath(language, '')}
      className="quietbox-brand group inline-flex items-center gap-3"
      data-testid="link-brand"
    >
      <span className="quietbox-brand-mark relative grid size-9 place-items-center bg-[hsl(var(--sidebar-primary))] text-[hsl(var(--sidebar-primary-foreground))] shadow-sm transition-transform duration-300 group-hover:-rotate-6">
        <Mail size={19} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="leading-none">
        <span className="block font-semibold tracking-[-0.03em] text-[hsl(var(--foreground))]">
          {bundle.brand}
        </span>
        <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.15em] text-[hsl(var(--muted-foreground))]">
          {bundle.brandTag}
        </span>
      </span>
    </Link>
  );
}

export function LanguageSelect() {
  const { bundle, language, names } = useI18n();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="quietbox-language-select relative" data-testid="control-language">
      <button
        type="button"
        className="quietbox-language-trigger inline-flex items-center gap-2 text-xs font-medium"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={bundle.a11y.language}
        data-testid="select-language"
      >
        <Languages size={15} aria-hidden="true" />
        <span>{names[language]}</span>
        <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <nav className="quietbox-language-menu" aria-label={bundle.a11y.languageSwitcher}>
          {PUBLISHED_LOCALES.map((item) => {
            const href = switchLocalePath(location, item);
            const selected = language === item;
            return (
              <a
                key={item}
                href={href}
                hrefLang={item}
                onClick={() => setOpen(false)}
                aria-current={selected ? 'true' : undefined}
                className={`quietbox-language-option block ${selected ? 'is-selected' : ''}`}
                data-testid={`option-language-${item}`}
              >
                {names[item]}
              </a>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { bundle, language } = useI18n();
  const { openPreferences } = useConsent();
  const health = useHealthCheck({
    query: { queryKey: getHealthCheckQueryKey(), staleTime: 60000, retry: 1 },
  });

  return (
    <div className="noise quietbox-shell min-h-[100dvh]">
      <header className="quietbox-header mx-auto flex w-full max-w-[1240px] items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <BrandMark />
        <div className="flex items-center gap-4">
          <nav aria-label={bundle.a11y.primaryNav} className="hidden items-center gap-4 text-xs font-medium text-[hsl(var(--muted-foreground))] md:flex">
            <Link href={localizedPath(language, 'how-it-works')} className="hover:text-[hsl(var(--foreground))]">
              {bundle.nav.howItWorks}
            </Link>
            <Link href={localizedPath(language, 'faq')} className="hover:text-[hsl(var(--foreground))]">
              {bundle.nav.faq}
            </Link>
          </nav>
          <div
            className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[hsl(var(--muted-foreground))] lg:flex"
            data-testid="status-service"
          >
            <span
              className={`pulse-dot size-1.5 rounded-full ${
                health.isError ? 'bg-[hsl(var(--destructive))]' : 'bg-[hsl(var(--primary))]'
              }`}
            />
            {health.isError ? bundle.home.serviceUnavailable : bundle.home.serviceAvailable}
          </div>
          <LanguageSelect />
        </div>
      </header>
      <main>{children}</main>
      <footer className="quietbox-footer mx-auto flex w-full max-w-[1240px] flex-col gap-4 px-5 py-8 text-xs text-[hsl(var(--muted-foreground))] sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <span>{bundle.home.footer}</span>
        <nav
          aria-label={bundle.a11y.footerLinks}
          className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.12em]"
        >
          <Link href={localizedPath(language, 'how-it-works')} className="hover:text-[hsl(var(--foreground))]">
            {bundle.nav.howItWorks}
          </Link>
          <Link href={localizedPath(language, 'faq')} className="hover:text-[hsl(var(--foreground))]">
            {bundle.nav.faq}
          </Link>
          <Link href={localizedPath(language, 'about')} className="hover:text-[hsl(var(--foreground))]">
            {bundle.nav.about}
          </Link>
          <Link href={localizedPath(language, 'contact')} className="hover:text-[hsl(var(--foreground))]">
            {bundle.nav.contact}
          </Link>
          <Link href={localizedPath(language, 'privacy')} className="hover:text-[hsl(var(--foreground))]">
            {bundle.nav.privacy}
          </Link>
          <Link href={localizedPath(language, 'terms')} className="hover:text-[hsl(var(--foreground))]">
            {bundle.nav.terms}
          </Link>
          <button
            type="button"
            onClick={openPreferences}
            data-testid="button-cookie-settings"
            className="uppercase tracking-[0.12em] underline underline-offset-2 hover:text-[hsl(var(--foreground))]"
          >
            {bundle.consent.manageLink}
          </button>
        </nav>
      </footer>
    </div>
  );
}

export function ActionButton({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  testId,
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger';
  disabled?: boolean;
  testId: string;
  type?: 'button' | 'submit';
}) {
  const styles = {
    primary:
      'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-sm hover:-translate-y-0.5 hover:shadow-md',
    secondary:
      'border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))] hover:border-[hsl(var(--primary)/.45)] hover:bg-[hsl(var(--secondary))]',
    quiet:
      'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]',
    danger:
      'border border-[hsl(var(--destructive)/.35)] bg-[hsl(var(--destructive)/.08)] text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive)/.14)]',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-55 ${styles[variant]}`}
      data-testid={testId}
    >
      {children}
    </button>
  );
}

export function DurationPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const { bundle } = useI18n();
  const options = [3600, 21600, 86400, 259200, 604800];
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="radiogroup" aria-label={bundle.home.chooseExpiry}>
      {options.map((duration) => (
        <button
          key={duration}
          type="button"
          onClick={() => onChange(duration)}
          className={`rounded-xl border px-3 py-3 text-left transition-all duration-200 ${
            value === duration
              ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/.09)] text-[hsl(var(--primary))] shadow-sm'
              : 'border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--primary)/.35)]'
          }`}
          role="radio"
          aria-checked={value === duration}
          data-testid={`button-duration-${duration}`}
        >
          <span className="block text-sm font-semibold">{bundle.home.durations[duration]}</span>
        </button>
      ))}
    </div>
  );
}

export function StatusPill({ status }: { status: SessionStatus }) {
  const { bundle } = useI18n();
  const isActive = status === 'active';
  const copy = isActive ? bundle.inbox.live : bundle.inbox.unavailable;
  const style = isActive
    ? 'bg-[hsl(var(--primary)/.1)] text-[hsl(var(--primary))]'
    : 'bg-[hsl(var(--destructive)/.1)] text-[hsl(var(--destructive))]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${style}`}
      data-testid={`status-session-${status}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {copy}
    </span>
  );
}

export function SessionMeta({ session }: { session: Session }) {
  const { bundle, language } = useI18n();
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, new Date(session.expiresAt).getTime() - Date.now()),
  );
  useEffect(() => {
    const update = () => setRemaining(Math.max(0, new Date(session.expiresAt).getTime() - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [session.expiresAt]);
  const format = (date: string) =>
    new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));
  const formatRemaining = (ms: number) => {
    const totalMinutes = Math.ceil(ms / 60000);
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;
    return days > 0 ? `${days}d ${hours}h` : hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4" data-testid="panel-session-meta">
      <div>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
          {bundle.inbox.created}
        </p>
        <p className="mt-1 text-xs font-medium text-[hsl(var(--foreground))]">{format(session.createdAt)}</p>
      </div>
      <div>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
          {bundle.inbox.expiresIn}
        </p>
        <p className="mt-1 text-xs font-medium text-[hsl(var(--foreground))]">{formatRemaining(remaining)}</p>
      </div>
      <div>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
          {bundle.inbox.expiresAt}
        </p>
        <p className="mt-1 text-xs font-medium text-[hsl(var(--foreground))]">{format(session.expiresAt)}</p>
      </div>
      <div>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
          {bundle.inbox.messages}
        </p>
        <p className="mt-1 text-xs font-medium text-[hsl(var(--foreground))]">{session.messageCount}</p>
      </div>
    </div>
  );
}

export function MessageRow({
  message,
  selected,
  onClick,
}: {
  message: MessageSummary;
  selected: boolean;
  onClick: () => void;
}) {
  const { bundle, language } = useI18n();
  const when = new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(
    new Date(message.receivedAt),
  );
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group w-full border-b border-[hsl(var(--border)/.7)] px-4 py-4 text-left transition-colors duration-200 last:border-0 ${
        selected ? 'bg-[hsl(var(--primary)/.08)]' : 'hover:bg-[hsl(var(--secondary)/.55)]'
      }`}
      data-testid={`button-message-${message.id}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-1.5 size-2 shrink-0 rounded-full ${
            message.isRead ? 'bg-[hsl(var(--border))]' : 'bg-[hsl(var(--accent))]'
          }`}
        />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span
              className={`truncate text-sm ${
                message.isRead
                  ? 'font-medium text-[hsl(var(--muted-foreground))]'
                  : 'font-bold text-[hsl(var(--foreground))]'
              }`}
            >
              {message.senderName || message.senderAddress}
            </span>
            <span className="shrink-0 font-mono text-[10px] text-[hsl(var(--muted-foreground))]">{when}</span>
          </span>
          <span
            className={`mt-1 block truncate text-xs ${
              message.isRead
                ? 'text-[hsl(var(--muted-foreground))]'
                : 'font-semibold text-[hsl(var(--foreground))]'
            }`}
          >
            {message.subject || bundle.inbox.noSubject}
          </span>
          <span className="mt-1 block truncate text-xs text-[hsl(var(--muted-foreground))]">
            {message.preview}
          </span>
        </span>
      </div>
    </button>
  );
}

export function MessageListSkeleton() {
  const { bundle } = useI18n();
  return (
    <div className="space-y-px p-4" aria-label={bundle.a11y.loadingMessages}>
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="flex gap-3 border-b border-[hsl(var(--border)/.6)] py-4">
          <span className="skeleton mt-1 size-2 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3 w-2/5 rounded" />
            <div className="skeleton h-3 w-3/5 rounded" />
            <div className="skeleton h-2.5 w-4/5 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MessageDetailSkeleton() {
  return (
    <div className="space-y-5 p-6 sm:p-8">
      <div className="skeleton h-5 w-3/4 rounded" />
      <div className="skeleton h-3 w-2/5 rounded" />
      <div className="space-y-3 pt-6">
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-11/12 rounded" />
        <div className="skeleton h-3 w-4/5 rounded" />
      </div>
    </div>
  );
}

export function EmptyState() {
  const { bundle } = useI18n();
  return (
    <div className="quietbox-empty-state flex min-h-[330px] flex-col items-center justify-center px-8 text-center">
      <span className="quietbox-empty-icon grid size-14 place-items-center bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
        <Mail size={24} strokeWidth={1.6} />
      </span>
      <h3 className="mt-5 text-base font-bold tracking-[-0.02em]">{bundle.inbox.emptyTitle}</h3>
      <p className="mt-2 max-w-xs text-sm leading-6 text-[hsl(var(--muted-foreground))]">
        {bundle.inbox.emptyBody}
      </p>
    </div>
  );
}

export function InboxError({ onRetry }: { onRetry: () => void }) {
  const { bundle } = useI18n();
  return (
    <div className="quietbox-error-state flex min-h-[400px] flex-col items-center justify-center px-8 text-center">
      <span className="grid size-12 place-items-center bg-[hsl(var(--destructive)/.1)] text-[hsl(var(--destructive))]">
        <X size={22} />
      </span>
      <h2 className="mt-5 text-base font-bold">{bundle.inbox.loadError}</h2>
      <div className="mt-4">
        <ActionButton onClick={onRetry} variant="secondary" testId="button-retry-inbox">
          {bundle.inbox.retry}
        </ActionButton>
      </div>
    </div>
  );
}

export function RotateDialog({
  open,
  pending,
  onClose,
  onRotate,
}: {
  open: boolean;
  pending: boolean;
  onClose: () => void;
  onRotate: (duration: number) => void;
}) {
  const { bundle } = useI18n();
  const [duration, setDuration] = useState(86400);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-[hsl(var(--foreground)/.35)] px-5 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rotate-title"
      data-testid="dialog-rotate"
    >
      <div className="quietbox-dialog w-full max-w-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="mb-4 grid size-10 place-items-center bg-[hsl(var(--accent)/.22)] text-[hsl(var(--accent-foreground))]">
              <RotateCcw size={18} />
            </span>
            <h2 id="rotate-title" className="text-xl font-bold tracking-[-0.03em]">
              {bundle.inbox.rotateTitle}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">
              {bundle.inbox.rotateBody}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))]"
            aria-label={bundle.inbox.close}
            data-testid="button-close-rotate"
          >
            <X size={18} />
          </button>
        </div>
        <div className="mt-7">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.1em] text-[hsl(var(--muted-foreground))]">
            {bundle.home.chooseExpiry}
          </p>
          <DurationPicker value={duration} onChange={setDuration} />
        </div>
        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <ActionButton onClick={onClose} variant="quiet" testId="button-cancel-rotate">
            {bundle.inbox.cancel}
          </ActionButton>
          <ActionButton onClick={() => onRotate(duration)} disabled={pending} testId="button-confirm-rotate">
            {pending ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                {bundle.inbox.rotating}
              </>
            ) : (
              <>
                <RotateCcw size={16} />
                {bundle.inbox.rotateButton}
              </>
            )}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  danger = false,
  pending = false,
  onClose,
  onConfirm,
  testId,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  pending?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  testId: string;
}) {
  const { bundle } = useI18n();
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[hsl(var(--foreground)/.45)] px-5 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid={testId}
    >
      <div className="w-full max-w-md rounded-xl border-2 border-[hsl(var(--foreground))] bg-[hsl(var(--card))] p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-lg ${
              danger
                ? 'bg-[hsl(var(--destructive)/.12)] text-[hsl(var(--destructive))]'
                : 'bg-[hsl(var(--accent)/.25)] text-[hsl(var(--foreground))]'
            }`}
          >
            {danger ? <Trash2 size={18} /> : <ShieldAlert size={18} />}
          </span>
          <div>
            <h2 className="text-base font-bold text-[hsl(var(--foreground))]">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{body}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <ActionButton onClick={onClose} variant="quiet" testId={`${testId}-cancel`}>
            {bundle.inbox.cancel}
          </ActionButton>
          <ActionButton
            onClick={onConfirm}
            disabled={pending}
            variant={danger ? 'danger' : 'primary'}
            testId={`${testId}-confirm`}
          >
            {confirmLabel}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

export function AddressCard({
  session,
  onCopy,
  onCopyLink,
  copied,
}: {
  session: Session;
  onCopy: () => void;
  onCopyLink: () => void;
  copied: 'address' | 'link' | null;
}) {
  const { bundle } = useI18n();
  return (
    <div className="quietbox-address-card rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
            {bundle.inbox.inboxLabel}
          </p>
          <p
            className="mt-1 truncate font-mono text-sm font-medium text-[hsl(var(--foreground))]"
            data-testid="text-session-address"
          >
            {session.address}
          </p>
        </div>
        <div className="flex flex-wrap shrink-0 gap-2">
          <ActionButton onClick={onCopy} variant="secondary" testId="button-copy-address">
            {copied === 'address' ? <Check size={15} /> : <Copy size={15} />}
            {copied === 'address' ? bundle.inbox.copied : bundle.inbox.copyAddress}
          </ActionButton>
          <ActionButton onClick={onCopyLink} variant="secondary" testId="button-share-inbox">
            {copied === 'link' ? <Check size={15} /> : <ShieldCheck size={15} />}
            {copied === 'link' ? bundle.inbox.copied : bundle.inbox.copyPrivateLink}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}

export function InboxHeaderActions({
  onRefresh,
  refreshing,
  onRotate,
  onDelete,
  status,
}: {
  onRefresh: () => void;
  refreshing: boolean;
  onRotate: () => void;
  onDelete: () => void;
  status: SessionStatus;
}) {
  const { bundle } = useI18n();
  return (
    <div className="quietbox-header-actions flex flex-wrap items-center gap-2">
      <ActionButton
        onClick={onRefresh}
        variant="quiet"
        disabled={refreshing || status === 'deleted'}
        testId="button-refresh-messages"
      >
        {refreshing ? <LoaderCircle size={15} className="animate-spin" /> : <RefreshCw size={15} />}
        {refreshing ? bundle.inbox.loading : bundle.inbox.refresh}
      </ActionButton>
      <ActionButton onClick={onRotate} variant="secondary" testId="button-rotate-inbox">
        <RotateCcw size={15} />
        {bundle.inbox.newInbox}
      </ActionButton>
      {status !== 'deleted' && (
        <ActionButton onClick={onDelete} variant="danger" testId="button-delete-inbox">
          <Trash2 size={15} />
          {bundle.inbox.deleteInbox}
        </ActionButton>
      )}
    </div>
  );
}
