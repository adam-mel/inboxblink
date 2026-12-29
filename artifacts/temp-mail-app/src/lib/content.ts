import { type PublishedLocale, type PageSlug } from './routes';

export type FaqItem = { q: string; a: string };

export type ContentSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type PageContent = {
  title: string;
  description: string;
  kicker: string;
  heading: string;
  intro: string;
  sections: ContentSection[];
  faqs?: FaqItem[];
};

export type LocaleBundle = {
  htmlLang: 'en' | 'fr';
  ogLocale: 'en_US' | 'fr_FR';
  brand: string;
  brandTag: string;
  nav: {
    howItWorks: string;
    faq: string;
    about: string;
    contact: string;
    privacy: string;
    terms: string;
    guides: string;
    backHome: string;
    createInbox: string;
  };
  a11y: {
    primaryNav: string;
    language: string;
    languageSwitcher: string;
    footerLinks: string;
    loadingMessages: string;
    notifications: string;
  };
  home: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    h1: string;
    subtitle: string;
    noteLine: string;
    panelKicker: string;
    panelTitle: string;
    chooseExpiry: string;
    createButton: string;
    creating: string;
    loadError: string;
    noAccount: string;
    retentionShort: string;
    promiseLabel: string;
    promiseBody: string;
    promiseSecondary: string;
    stepsHeading: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
    faqKicker: string;
    faqTitle: string;
    guidesKicker: string;
    guidesTitle: string;
    durations: Record<number, string>;
    privacyNote: string;
    footer: string;
    serviceAvailable: string;
    serviceUnavailable: string;
    sponsoredLabel: string;
  };
  inbox: {
    metaTitle: string;
    metaDescription: string;
    heading: string;
    live: string;
    unavailable: string;
    waiting: string;
    deletedTitle: string;
    deletedBody: string;
    refresh: string;
    loading: string;
    newInbox: string;
    deleteInbox: string;
    deleteTitle: string;
    deleteBody: string;
    deleteConfirm: string;
    deleting: string;
    deletedToast: string;
    inboxLabel: string;
    copyAddress: string;
    copyPrivateLink: string;
    copied: string;
    share: string;
    shareWarningTitle: string;
    shareWarningBody: string;
    shareConfirmTitle: string;
    shareConfirmBody: string;
    shareConfirmButton: string;
    cancel: string;
    close: string;
    created: string;
    expiresIn: string;
    expiresAt: string;
    messages: string;
    emptyTitle: string;
    emptyBody: string;
    selectMessage: string;
    noSubject: string;
    received: string;
    htmlVersion: string;
    loadError: string;
    retry: string;
    rotateTitle: string;
    rotateBody: string;
    rotateButton: string;
    rotating: string;
  };
  consent: {
    title: string;
    body: string;
    accept: string;
    reject: string;
    preferences: string;
    save: string;
    essentialLabel: string;
    essentialDesc: string;
    adsLabel: string;
    adsDesc: string;
    manageLink: string;
    privacyLink: string;
  };
  notFound: {
    title: string;
    heading: string;
    body: string;
    backHome: string;
  };
  pages: Record<Exclude<PageSlug, ''>, PageContent>;
};

export const LOCALE_CONTENT: Record<PublishedLocale, LocaleBundle> = {
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    brand: 'InboxBlink',
    brandTag: 'temporary email, no signup',
    nav: {
      howItWorks: 'How It Works',
      faq: 'FAQ',
      about: 'About',
      contact: 'Contact',
      privacy: 'Privacy',
      terms: 'Terms',
      guides: 'Guides',
      backHome: 'Back to InboxBlink',
      createInbox: 'Create temporary inbox',
    },
    a11y: {
      primaryNav: 'Primary navigation',
      language: 'Language',
      languageSwitcher: 'Language switcher',
      footerLinks: 'Footer links',
      loadingMessages: 'Loading messages',
      notifications: 'Notifications',
    },
    home: {
      metaTitle: 'Temporary Email Address — Private Inbox for 1 Hour to 7 Days, No Signup | InboxBlink',
      metaDescription:
        'Create a free temporary email address on InboxBlink with no signup or password. Choose a lifetime from 1 hour to 7 days. Access stops immediately at expiry, and messages are permanently deleted on access or within 1 hour.',
      eyebrow: 'No account · No password',
      h1: 'Temporary Email Address — Private Inbox for 1 Hour to 7 Days, No Signup',
      subtitle:
        'Get a disposable, receive-only inbox in one click. Pick how long it stays active, reopen it with its private link, and let access end and data delete automatically when time runs out.',
      noteLine: 'No account or password required. Advertising partners only load if you accept cookies.',
      panelKicker: 'Ready in one click',
      panelTitle: 'Create temporary inbox',
      chooseExpiry: 'Keep inbox active for',
      createButton: 'Create temporary inbox',
      creating: 'Creating your address…',
      loadError: 'This inbox could not be opened. Please try again.',
      noAccount: 'No account or password required',
      retentionShort: 'Active for 1h–7d. Access stops at expiry; deleted on access or within 1 hour.',
      promiseLabel: 'InboxBlink / Clear retention rules',
      promiseBody:
        'Every inbox stays active for the exact duration you choose (1 hour to 7 days). The moment that time expires, the private link stops working immediately and the inbox and its messages are permanently deleted—on access or within up to 1 hour via our hourly cleanup job.',
      promiseSecondary:
        'Anyone with the private inbox link can read its messages until expiry. Advertising cookies and scripts are only loaded if you give consent.',
      stepsHeading: 'How InboxBlink works',
      step1Title: 'Pick a lifetime',
      step1Body: 'Choose 1 hour, 6 hours, 24 hours, 3 days, or 7 days for your inbox.',
      step2Title: 'Receive emails',
      step2Body: 'Copy your address for signups, newsletters, or testing and click Check for mail.',
      step3Title: 'Expire or delete',
      step3Body: 'When time runs out, access ends immediately and records are permanently deleted (or delete immediately anytime).',
      faqKicker: 'FAQ',
      faqTitle: 'Frequently asked questions',
      guidesKicker: 'Guides',
      guidesTitle: 'Practical guides for protecting your inbox',
      durations: {
        3600: '1 hour',
        21600: '6 hours',
        86400: '24 hours',
        259200: '3 days',
        604800: '7 days',
      },
      privacyNote:
        'No account required. Your inbox expires automatically; advertising partners may use cookies only if you accept them.',
      footer: 'InboxBlink — Temporary receive-only email utility.',
      serviceAvailable: 'Service online',
      serviceUnavailable: 'Service unavailable',
      sponsoredLabel: 'Sponsored',
    },
    inbox: {
      metaTitle: 'Private Inbox — InboxBlink',
      metaDescription: 'Temporary private inbox on InboxBlink.',
      heading: 'Your temporary inbox',
      live: 'Active',
      unavailable: 'Unavailable',
      waiting: 'Receive-only inbox ready. Click Check for mail to load new messages.',
      deletedTitle: 'This inbox is no longer available',
      deletedBody: 'This inbox has expired or was deleted, so its messages are no longer accessible and are permanently removed.',
      refresh: 'Check for mail',
      loading: 'Checking…',
      newInbox: 'New inbox',
      deleteInbox: 'Delete inbox now',
      deleteTitle: 'Delete this inbox permanently?',
      deleteBody:
        'This will immediately delete the inbox and all cached messages from our database. This action cannot be undone.',
      deleteConfirm: 'Yes, delete permanently',
      deleting: 'Deleting…',
      deletedToast: 'Inbox permanently deleted.',
      inboxLabel: 'Temporary email address',
      copyAddress: 'Copy address',
      copyPrivateLink: 'Copy private inbox link',
      copied: 'Copied',
      share: 'Copy private inbox link',
      shareWarningTitle: 'Treat this link like a password',
      shareWarningBody:
        'Keep this link private. Anyone who has it can read this inbox. Do not share it publicly, and do not use this address for banking, account recovery, or sensitive documents.',
      shareConfirmTitle: 'Copy your private inbox link?',
      shareConfirmBody:
        'Anyone with this link can open and read all messages in this inbox until it expires or is deleted. Only save it somewhere private.',
      shareConfirmButton: 'Copy private inbox link',
      cancel: 'Cancel',
      close: 'Close',
      created: 'Created',
      expiresIn: 'Expires in',
      expiresAt: 'Expires at',
      messages: 'Messages',
      emptyTitle: 'No messages yet',
      emptyBody: 'Use the address above, then click Check for mail when you expect a message.',
      selectMessage: 'Choose a message to read',
      noSubject: '(no subject)',
      received: 'Received',
      htmlVersion: 'Rich HTML view (sandboxed)',
      loadError: 'This inbox could not be opened.',
      retry: 'Try again',
      rotateTitle: 'Start a fresh inbox',
      rotateBody: 'Your current inbox will be permanently deleted immediately. Choose how long the new inbox stays active.',
      rotateButton: 'Create new inbox',
      rotating: 'Creating…',
    },
    consent: {
      title: 'Your privacy choices',
      body: 'InboxBlink uses essential browser storage to keep your language preference and active inbox working. Optional advertising partners (Adsterra and PopAds) only load if you accept advertising cookies.',
      accept: 'Accept',
      reject: 'Reject',
      preferences: 'Preferences',
      save: 'Save choices',
      essentialLabel: 'Essential storage',
      essentialDesc: 'Required for language preference, cookie choice, and reopening your active inbox. Always on.',
      adsLabel: 'Advertising (Adsterra & PopAds)',
      adsDesc: 'Allows Adsterra display banners/native ads and frequency-capped PopAds pop-unders. Pop-unders run only on public pages and never on inbox reading pages.',
      manageLink: 'Cookie settings',
      privacyLink: 'Privacy Policy',
    },
    notFound: {
      title: 'Page not found — InboxBlink',
      heading: 'Page not found',
      body: 'The page or inbox link you requested does not exist, has expired, or was deleted.',
      backHome: 'Go to InboxBlink homepage',
    },
    pages: {
      about: {
        title: 'About InboxBlink — Temporary Disposable Email Utility',
        description:
          'Learn how InboxBlink provides no-signup disposable email addresses with clear 1h–7d expiry, immediate cutoff at expiration, and transparent ad-funded operation.',
        kicker: 'InboxBlink / About',
        heading: 'About InboxBlink',
        intro:
          'InboxBlink is a simple, receive-only temporary email utility built for everyday privacy—like testing signups, reading one-time newsletters, and keeping spam out of your main email account.',
        sections: [
          {
            heading: 'Why we built it',
            paragraphs: [
              'Most websites ask for an email address before letting you test a product or read a resource. Giving out your primary inbox leads to unwanted marketing emails and unnecessary exposure if a third-party list leaks.',
              'InboxBlink gives you a disposable address in one click with no signup, no password, and one predictable expiration rule.',
            ],
          },
          {
            heading: 'How inbox lifetime and deletion work',
            paragraphs: [
              'When creating an inbox, you choose a lifetime of 1 hour, 6 hours, 24 hours, 3 days, or 7 days. Once that lifetime expires, access ends immediately: the private link stops opening the inbox, no new messages are shown, and the inbox cannot be reopened.',
              'Expired records and messages are permanently deleted from our database immediately if the inbox is accessed after expiry, and in all other cases within up to 1 hour by our hourly scheduled cleanup job. You can also delete an inbox immediately anytime using the "Delete inbox now" button.',
            ],
          },
          {
            heading: 'How InboxBlink stays free',
            paragraphs: [
              'InboxBlink is funded by optional third-party advertising (Adsterra and PopAds). Advertising scripts only load if you accept advertising cookies in our consent banner, and pop-unders are never triggered on private inbox reading pages.',
            ],
          },
        ],
      },
      'how-it-works': {
        title: 'How Temporary Email Works on InboxBlink — Step by Step',
        description:
          'Understand how InboxBlink creates disposable addresses, receives mail, stops access at expiry, and permanently deletes messages automatically.',
        kicker: 'InboxBlink / Guide',
        heading: 'How InboxBlink Works',
        intro:
          'Create a disposable email address in seconds, receive incoming messages safely, and let the inbox clean itself up automatically when your chosen time expires.',
        sections: [
          {
            heading: '1. Choose how long your inbox lasts',
            paragraphs: [
              'Select 1 hour, 6 hours, 24 hours, 3 days, or 7 days on the homepage and click Create temporary inbox. No registration or personal details are needed.',
            ],
          },
          {
            heading: '2. Copy your address and receive mail',
            paragraphs: [
              'Copy the generated email address and use it for newsletters, software testing, or low-risk signups. Click Check for mail to load new incoming messages. InboxBlink is receive-only and does not send outgoing email.',
            ],
          },
          {
            heading: '3. Reopen safely with your private link',
            paragraphs: [
              'Every inbox has a random high-entropy UUID link. Treat that link like a password: anyone who has it can read the inbox until it expires or is deleted. Do not post it publicly or use it for banking or critical account recovery.',
            ],
          },
          {
            heading: '4. Immediate cutoff and permanent deletion at expiry',
            paragraphs: [
              'There is no grace period after expiry. When your chosen duration runs out, the private link immediately stops giving access and new mail is no longer accepted or displayed. The database records and cached messages are permanently deleted on access after expiry or within up to 1 hour via our hourly cleanup job—or right away if you click Delete inbox now.',
            ],
          },
        ],
        faqs: [
          {
            q: 'Do I need to keep the browser tab open?',
            a: 'No. Incoming messages are stored in our database until your chosen lifetime ends. Save your private inbox link somewhere private if you want to reopen it before expiry.',
          },
          {
            q: 'Can I delete an inbox earlier?',
            a: 'Yes. Open your inbox and click Delete inbox now to permanently remove it and all its messages immediately.',
          },
        ],
      },
      faq: {
        title: 'Temporary Email FAQ — Lifetimes, Privacy & Safety | InboxBlink',
        description:
          'Answers to common questions about InboxBlink: inbox duration, automatic deletion at expiry, shareable private links, advertising consent, and HTML safety.',
        kicker: 'InboxBlink / FAQ',
        heading: 'Frequently Asked Questions',
        intro: 'Straight answers about how InboxBlink handles temporary addresses, data retention, security, and advertising.',
        sections: [],
        faqs: [
          {
            q: 'What is InboxBlink?',
            a: 'InboxBlink is a free, no-signup temporary email service. You get a receive-only disposable inbox in one click, choose how long it lasts (1 hour to 7 days), and read incoming messages online.',
          },
          {
            q: 'How long does a temporary inbox last?',
            a: 'You choose a lifetime of 1 hour, 6 hours, 24 hours, 3 days, or 7 days. The moment that duration expires, access stops immediately and the inbox can no longer be read or receive new mail.',
          },
          {
            q: 'When are expired messages permanently deleted?',
            a: 'Expired inboxes and their messages are permanently deleted immediately if accessed after expiry, or within up to 1 hour by our scheduled hourly cleanup job. You can also delete an inbox instantly with Delete inbox now.',
          },
          {
            q: 'Can I delete my inbox right away?',
            a: 'Yes. Every inbox page includes a Delete inbox now button that immediately removes the inbox and its cached messages from our database.',
          },
          {
            q: 'Is my private inbox link truly private?',
            a: 'Anyone who has the link can open and read the inbox until it expires or is deleted. Treat it like a password, do not share it publicly, and do not use temporary email for banking, government, medical, or critical account recovery.',
          },
          {
            q: 'Does InboxBlink track me?',
            a: 'No account or password is required, and we do not sell email contents. However, we display ads from Adsterra and PopAds to fund the free service; those scripts and cookies only load if you click Accept in the cookie consent banner, and you can change or withdraw consent anytime in Cookie settings.',
          },
          {
            q: 'Are email attachments supported?',
            a: 'No. Binary file attachments are not stored or downloadable. Incoming emails are meant for plain text and sanitized HTML messages.',
          },
          {
            q: 'Can I send emails from InboxBlink?',
            a: 'No. InboxBlink is strictly receive-only.',
          },
        ],
      },
      privacy: {
        title: 'Privacy Policy — Data Retention, Cookies & Ads | InboxBlink',
        description:
          'Accurate Privacy Policy for InboxBlink covering temporary inbox storage, Neon/Netlify hosting, Adsterra/PopAds cookie consent, hourly deletion, and user rights.',
        kicker: 'InboxBlink / Legal',
        heading: 'Privacy Policy',
        intro: 'Effective date: December 2026 · Domain: inboxblink.email · Contact: support@inboxblink.email',
        sections: [
          {
            heading: '1. No account required',
            paragraphs: [
              'InboxBlink does not require an account, password, name, or personal email address to create or read a temporary inbox.',
            ],
          },
          {
            heading: '2. Data we process and store',
            paragraphs: [
              'When you create an inbox, we store the generated email address, a random UUID session identifier used in the inbox URL, your selected lifetime, creation and expiry timestamps, and encrypted upstream mailbox provider credentials (AES-256-GCM) when using third-party mailbox providers.',
              'When emails arrive and are loaded, we store sender name/address, subject, timestamp, and sanitized text/HTML message bodies in PostgreSQL so you can read them until the inbox expires or is deleted.',
              'Anyone who possesses the private inbox link can read the messages in that inbox until it expires or is deleted.',
            ],
          },
          {
            heading: '3. Hosting, database, and infrastructure providers',
            paragraphs: [
              'InboxBlink currently runs on Netlify (static frontend and serverless API functions) and Neon PostgreSQL (database storage). We are preparing an optional migration of web hosting and inbound email routing to Cloudflare. Upstream third-party mail providers are used for currently active non-native addresses until native email routing is enabled.',
            ],
          },
          {
            heading: '4. Retention and automatic deletion',
            paragraphs: [
              'Every inbox lasts strictly for the lifetime you select at creation: 1 hour, 6 hours, 24 hours, 3 days, or 7 days. The moment that expiry timestamp is reached, access stops immediately (the private link returns unavailable and no new messages are shown or accepted).',
              'Permanent deletion from our PostgreSQL database happens immediately if an expired inbox is accessed, and otherwise within up to 1 hour via our scheduled hourly cleanup job. You can permanently erase an inbox immediately at any time by clicking Delete inbox now.',
            ],
          },
          {
            heading: '5. Cookies, local storage, and advertising partners',
            paragraphs: [
              'Essential browser storage saves your chosen language, your consent choice, and your last active inbox ID so the app works properly.',
              'Non-essential advertising scripts (Adsterra banners/native/social bar and PopAds frequency-capped pop-unders) only load after you click Accept in the cookie consent banner. If you click Reject, non-essential advertising scripts and cookies are not loaded. You can change or withdraw your consent at any time via Cookie settings in the footer. Private email contents are never shared with advertising partners, and pop-unders never run on inbox reading pages.',
            ],
          },
          {
            heading: '6. Server logs and security',
            paragraphs: [
              'Our server logs record basic operational metadata (HTTP method, status code, redacted route path without private session IDs, and response time) for reliability and abuse prevention. We do not log email subjects or message contents.',
              'Rich HTML emails are sanitized server-side using sanitize-html and rendered inside a locked sandboxed iframe.',
            ],
          },
          {
            heading: '7. Your rights and contact',
            paragraphs: [
              'Depending on your location (including GDPR/UK GDPR), you may have rights to access, delete, or restrict processing of personal data and to withdraw cookie consent at any time. Because InboxBlink has no user accounts, the fastest way to erase an inbox is clicking Delete inbox now inside that inbox. For privacy requests, email support@inboxblink.email.',
            ],
          },
        ],
      },
      terms: {
        title: 'Terms of Service — Acceptable Use & Limits | InboxBlink',
        description:
          'Terms of Service for InboxBlink explaining legitimate uses, prohibited abuse, temporary retention rules, and service disclaimers.',
        kicker: 'InboxBlink / Legal',
        heading: 'Terms of Service',
        intro: 'Effective date: December 2026 · Domain: inboxblink.email · Contact: support@inboxblink.email',
        sections: [
          {
            heading: '1. Permitted use',
            paragraphs: [
              'InboxBlink is provided for legitimate privacy protection, software and QA testing, newsletter reading, and short-lived receive-only email needs where you do not want to expose your primary email address.',
            ],
          },
          {
            heading: '2. Prohibited use',
            paragraphs: [
              'You may not use InboxBlink for spam, fraud, phishing, harassment, malware distribution, illegal activity, automated flooding/scraping, circumventing rate limits, or violating third-party laws. We do not encourage bypassing legitimate security or verification controls.',
            ],
          },
          {
            heading: '3. Temporary nature & no sensitive use',
            paragraphs: [
              'Inboxes are temporary and receive-only. Access stops immediately when the lifetime you chose (1 hour to 7 days) expires, and records are permanently deleted on access or within up to 1 hour. Anyone with the private link can read its contents until expiry. Do not use InboxBlink for banking, government services, healthcare, sensitive documents, or critical account recovery.',
            ],
          },
          {
            heading: '4. Service availability & changes',
            paragraphs: [
              'InboxBlink is provided "as is" and "as available" without guarantees of uninterrupted delivery or permanent message storage. Abuse reports may be sent to support@inboxblink.email.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contact InboxBlink — Support & Abuse Reports',
        description:
          'Reach InboxBlink for technical support, privacy requests, or abuse and takedown reports.',
        kicker: 'InboxBlink / Contact',
        heading: 'Contact InboxBlink',
        intro: 'We welcome bug reports, privacy requests, and abuse notifications.',
        sections: [
          {
            heading: 'General support & privacy requests',
            paragraphs: [
              'For questions about how InboxBlink works, technical problems, or privacy requests, email us at support@inboxblink.email.',
            ],
          },
          {
            heading: 'Abuse & compliance',
            paragraphs: [
              'InboxBlink is strictly receive-only and does not send outgoing email. To report misuse, email support@inboxblink.email with the relevant timestamp or inbox address.',
            ],
          },
        ],
      },
      'guides/avoid-spam': {
        title: 'How to Avoid Spam With a Temporary Email Address | InboxBlink',
        description:
          'A practical guide to keeping unwanted promotions, newsletters, and data-broker leaks out of your primary inbox using disposable email addresses.',
        kicker: 'InboxBlink / Guide',
        heading: 'How to Avoid Spam With a Temporary Email Address',
        intro:
          'Every signup form is a small privacy decision. Once your personal email address lands on a marketing list or inside a leaked database, unsubscribing rarely stops every follow-up. Separating everyday signups from your main mailbox is one of the simplest ways to cut down inbox clutter.',
        sections: [
          {
            heading: 'Sort websites into two buckets before you type your email',
            paragraphs: [
              'Instead of using one address everywhere, decide in two seconds whether a site deserves permanent access to your attention.',
            ],
            bullets: [
              'Keep your primary email for banking, work, family, government portals, cloud storage, and any account you might need to recover years from now.',
              'Use a temporary inbox for one-time downloads, gated PDFs, free trial previews, forum questions, event RSVPs you only need once, and testing how a product sends onboarding emails.',
            ],
          },
          {
            heading: 'Match the inbox lifetime to the task',
            paragraphs: [
              'Choosing a shorter lifetime limits how long a sender can reach you and reduces how long messages sit on a server. On InboxBlink, you can pick 1 hour for a single confirmation email, 6 or 24 hours for a quick test, or 3 to 7 days when evaluating a newsletter before deciding whether to subscribe with your real address.',
              'As soon as that lifetime expires, the private link stops opening the inbox and records are permanently deleted on access or within up to 1 hour by our hourly cleanup job.',
            ],
          },
          {
            heading: 'Watch out for sneaky newsletter defaults and tracking pixels',
            paragraphs: [
              'Even legitimate websites often pre-check promotional boxes or embed tiny remote images that report when you open a message. Using a disposable inbox isolates promotional bursts, and InboxBlink displays rich HTML inside a locked sandboxed iframe with scripts disabled so incoming emails cannot run code in your browser.',
            ],
          },
          {
            heading: 'When a temporary address is the wrong choice',
            paragraphs: [
              'Avoid disposable addresses for anything tied to your identity, money, or long-term access. Because InboxBlink deletes inboxes at expiry with no recovery option, you would lose access to password resets, receipts, warranties, or medical and tax notices.',
            ],
          },
        ],
      },
      'guides/protect-primary-email': {
        title: 'How to Protect Your Primary Email Address Online | InboxBlink',
        description:
          'Concrete habits for reducing exposure, minimizing credential-stuffing risks, and keeping your main personal email address clean and secure.',
        kicker: 'InboxBlink / Guide',
        heading: 'How to Protect Your Primary Email Address Online',
        intro:
          'Your main email address is the recovery hub for nearly every important account you own. If an attacker knows it—or if dozens of low-trust sites flood it with noise—both your security and focus take a hit. A few lightweight habits make a big difference.',
        sections: [
          {
            heading: 'Shrink your primary address footprint',
            paragraphs: [
              'The fewer databases store your real address, the smaller the chance it turns up in future breach dumps or spam lists. Treat your primary email like your mobile number: share it deliberately with people and organizations you trust.',
            ],
          },
          {
            heading: 'Use disposable addresses for testing and unfamiliar sites',
            paragraphs: [
              'Developers, designers, and everyday shoppers regularly need to check a signup flow or preview an app without committing their real inbox. Spinning up a temporary address keeps test notifications, welcome sequences, and abandoned-cart reminders completely separate from your personal correspondence.',
            ],
          },
          {
            heading: 'Guard your private InboxBlink link like a password',
            paragraphs: [
              'Because InboxBlink does not ask for an account or password, whoever holds an inbox URL can read its messages until expiry. Follow three quick habits whenever you open one:',
            ],
            bullets: [
              'Never paste a private inbox link into public forums, GitHub issues, screenshots, or group chats.',
              'Click "Delete inbox now" as soon as you finish reading what you needed rather than waiting for expiry.',
              'Do not request sensitive personal documents, bank statements, or recovery codes on a temporary address.',
            ],
          },
          {
            heading: 'Layer strong security on the inbox that actually matters',
            paragraphs: [
              'A temporary address handles exposure outside your main mailbox, while classic hygiene protects the mailbox itself. Turn on two-factor authentication (preferring an authenticator app or passkey over SMS), use a unique generated password from a password manager, and review authorized third-party apps once or twice a year.',
            ],
          },
        ],
      },
      'guides/how-temp-email-works': {
        title: 'How Temporary Disposable Email Works (Plain-English Guide) | InboxBlink',
        description:
          'A clear walkthrough of how disposable email addresses are created without signup, how messages arrive and get sanitized, and how expiry deletion works.',
        kicker: 'InboxBlink / Guide',
        heading: 'How Temporary Disposable Email Works',
        intro:
          'Traditional email requires an account, a password, and ongoing storage for years. Temporary (disposable) email flips that model: it gives you a short-lived, receive-only address designed to vanish when a quick task is done.',
        sections: [
          {
            heading: '1. Instant address creation with a random session link',
            paragraphs: [
              'When you click Create temporary inbox, InboxBlink generates a mailbox address and pairs it with a high-entropy random UUID in the URL. Instead of asking you to register a username and password, that URL acts as the temporary key to reopen your inbox until it expires.',
            ],
          },
          {
            heading: '2. Receive-only mail delivery (no outgoing sending)',
            paragraphs: [
              'Disposable email services like InboxBlink intentionally block outgoing mail so the platform cannot be abused to send spam. When someone sends a message to your temporary address, the incoming mail is fetched when you click Check for mail and stored temporarily in PostgreSQL so you can read it in your browser.',
            ],
          },
          {
            heading: '3. Why HTML sanitization and sandboxing matter',
            paragraphs: [
              'Modern emails are often mini web pages containing styling, links, and occasionally unsafe markup. To keep reading safe, InboxBlink cleans incoming HTML server-side using sanitize-html (stripping scripts and dangerous attributes) and displays the rich view inside a strictly sandboxed iframe. Binary attachments are not stored or downloadable.',
            ],
          },
          {
            heading: '4. Predictable expiry and automatic deletion',
            paragraphs: [
              'Every InboxBlink inbox follows one simple lifecycle: Active for the duration you pick (1 hour, 6 hours, 24 hours, 3 days, or 7 days) → Immediate access cutoff at expiry → Permanent deletion immediately on access after expiry or within up to 1 hour via our hourly scheduled cleanup.',
            ],
          },
        ],
      },
    },
  },
  fr: {
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    brand: 'InboxBlink',
    brandTag: 'e-mail temporaire, sans inscription',
    nav: {
      howItWorks: 'Fonctionnement',
      faq: 'FAQ',
      about: 'À propos',
      contact: 'Contact',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      guides: 'Guides',
      backHome: 'Retour à InboxBlink',
      createInbox: 'Créer une boîte temporaire',
    },
    a11y: {
      primaryNav: 'Navigation principale',
      language: 'Langue',
      languageSwitcher: 'Sélecteur de langue',
      footerLinks: 'Liens de pied de page',
      loadingMessages: 'Chargement des messages',
      notifications: 'Notifications',
    },
    home: {
      metaTitle: 'Adresse e-mail temporaire gratuite — boîte jetable de 1 h à 7 jours, sans inscription | InboxBlink',
      metaDescription:
        'Créez une adresse e-mail temporaire gratuite sur InboxBlink sans inscription ni mot de passe. Durée au choix de 1 h à 7 jours. L’accès s’arrête immédiatement à l’expiration et les messages sont supprimés définitivement à l’accès ou sous 1 heure.',
      eyebrow: 'Sans compte · Sans mot de passe',
      h1: 'Adresse e-mail temporaire gratuite — boîte jetable de 1 h à 7 jours, sans inscription',
      subtitle:
        'Obtenez une boîte de réception jetable en un clic. Choisissez sa durée active, rouvrez-la grâce à son lien privé, puis laissez l’accès se couper et les données se supprimer automatiquement à l’expiration.',
      noteLine: 'Aucun compte ni mot de passe requis. Les partenaires publicitaires ne se chargent que si vous acceptez les cookies.',
      panelKicker: 'Prête en un clic',
      panelTitle: 'Créer une boîte temporaire',
      chooseExpiry: 'Garder la boîte active pendant',
      createButton: 'Créer une boîte temporaire',
      creating: 'Création de votre adresse…',
      loadError: 'Cette boîte ne peut pas être ouverte. Veuillez réessayer.',
      noAccount: 'Aucun compte ni mot de passe requis',
      retentionShort: 'Active de 1 h à 7 j. Accès coupé à l’expiration ; supprimée à l’accès ou sous 1 heure.',
      promiseLabel: 'InboxBlink / Règles de conservation claires',
      promiseBody:
        'Chaque boîte reste active pendant la durée choisie (1 h à 7 jours). Dès l’expiration, le lien privé cesse immédiatement de fonctionner et la boîte ainsi que ses messages sont supprimés définitivement — à l’accès ou dans un délai maximal d’1 heure grâce au nettoyage horaire.',
      promiseSecondary:
        'Toute personne disposant du lien privé peut lire les messages jusqu’à expiration. Les scripts et cookies publicitaires ne se chargent qu’avec votre consentement.',
      stepsHeading: 'Comment fonctionne InboxBlink',
      step1Title: 'Choisissez une durée',
      step1Body: 'Sélectionnez 1 heure, 6 heures, 24 heures, 3 jours ou 7 jours pour votre boîte.',
      step2Title: 'Recevez vos e-mails',
      step2Body: 'Copiez l’adresse pour vos tests, newsletters ou inscriptions, puis cliquez sur Vérifier les e-mails.',
      step3Title: 'Expiration ou suppression',
      step3Body: 'À l’échéance, l’accès s’arrête immédiatement et les données sont effacées définitivement (ou supprimez à tout moment).',
      faqKicker: 'FAQ',
      faqTitle: 'Questions fréquentes',
      guidesKicker: 'Guides',
      guidesTitle: 'Guides pratiques pour protéger votre messagerie',
      durations: {
        3600: '1 heure',
        21600: '6 heures',
        86400: '24 heures',
        259200: '3 jours',
        604800: '7 jours',
      },
      privacyNote:
        'Aucun compte requis. Votre boîte expire automatiquement ; les partenaires publicitaires n’utilisent des cookies que si vous les acceptez.',
      footer: 'InboxBlink — Utilitaire d’e-mail temporaire en réception seule.',
      serviceAvailable: 'Service en ligne',
      serviceUnavailable: 'Service indisponible',
      sponsoredLabel: 'Sponsorisé',
    },
    inbox: {
      metaTitle: 'Boîte privée — InboxBlink',
      metaDescription: 'Boîte de réception temporaire privée sur InboxBlink.',
      heading: 'Votre boîte temporaire',
      live: 'Active',
      unavailable: 'Indisponible',
      waiting: 'Boîte en réception seule prête. Cliquez sur Vérifier les e-mails pour charger les nouveaux messages.',
      deletedTitle: 'Cette boîte n’est plus disponible',
      deletedBody: 'Cette boîte a expiré ou a été supprimée : ses messages ne sont plus accessibles et sont effacés définitivement.',
      refresh: 'Vérifier les e-mails',
      loading: 'Vérification…',
      newInbox: 'Nouvelle boîte',
      deleteInbox: 'Supprimer maintenant',
      deleteTitle: 'Supprimer définitivement cette boîte ?',
      deleteBody:
        'Cette action supprime immédiatement la boîte et tous les messages enregistrés dans notre base de données. Elle est irréversible.',
      deleteConfirm: 'Oui, supprimer définitivement',
      deleting: 'Suppression…',
      deletedToast: 'Boîte supprimée définitivement.',
      inboxLabel: 'Adresse e-mail temporaire',
      copyAddress: 'Copier l’adresse',
      copyPrivateLink: 'Copier le lien privé',
      copied: 'Copié',
      share: 'Copier le lien privé',
      shareWarningTitle: 'Traitez ce lien comme un mot de passe',
      shareWarningBody:
        'Gardez ce lien privé. Toute personne qui le possède peut lire cette boîte. Ne le partagez pas publiquement et n’utilisez pas cette adresse pour la banque, la récupération de compte ou des documents sensibles.',
      shareConfirmTitle: 'Copier votre lien privé ?',
      shareConfirmBody:
        'Toute personne disposant de ce lien peut ouvrir et lire tous les messages de cette boîte jusqu’à son expiration ou sa suppression. Conservez-le uniquement dans un endroit privé.',
      shareConfirmButton: 'Copier le lien privé',
      cancel: 'Annuler',
      close: 'Fermer',
      created: 'Créée',
      expiresIn: 'Expire dans',
      expiresAt: 'Expire le',
      messages: 'Messages',
      emptyTitle: 'Aucun message pour le moment',
      emptyBody: 'Utilisez l’adresse ci-dessus, puis cliquez sur Vérifier les e-mails lorsque vous attendez un message.',
      selectMessage: 'Choisissez un message à lire',
      noSubject: '(sans objet)',
      received: 'Reçu',
      htmlVersion: 'Vue HTML enrichie (isolée)',
      loadError: 'Cette boîte ne peut pas être ouverte.',
      retry: 'Réessayer',
      rotateTitle: 'Créer une nouvelle boîte',
      rotateBody: 'Votre boîte actuelle sera supprimée définitivement dès maintenant. Choisissez la durée active de la nouvelle boîte.',
      rotateButton: 'Créer la nouvelle boîte',
      rotating: 'Création…',
    },
    consent: {
      title: 'Vos choix de confidentialité',
      body: 'InboxBlink utilise le stockage essentiel du navigateur pour mémoriser votre langue et votre boîte active. Les partenaires publicitaires optionnels (Adsterra et PopAds) ne se chargent que si vous acceptez les cookies publicitaires.',
      accept: 'Accepter',
      reject: 'Refuser',
      preferences: 'Préférences',
      save: 'Enregistrer',
      essentialLabel: 'Stockage essentiel',
      essentialDesc: 'Nécessaire pour la langue, le choix de cookies et la réouverture de votre boîte active. Toujours actif.',
      adsLabel: 'Publicité (Adsterra & PopAds)',
      adsDesc: 'Autorise les bannières/annonces natives Adsterra et les pop-unders PopAds limités en fréquence. Les pop-unders s’affichent uniquement sur les pages publiques (jamais sur les pages de lecture de boîte).',
      manageLink: 'Paramètres cookies',
      privacyLink: 'Confidentialité',
    },
    notFound: {
      title: 'Page introuvable — InboxBlink',
      heading: 'Page introuvable',
      body: 'La page ou le lien de boîte demandé n’existe pas, a expiré ou a été supprimé.',
      backHome: 'Retour à l’accueil InboxBlink',
    },
    pages: {
      about: {
        title: 'À propos d’InboxBlink — E-mail temporaire jetable',
        description:
          'Découvrez comment InboxBlink propose des adresses jetables sans inscription avec durée de 1 h à 7 jours, coupure immédiate à l’expiration et financement publicitaire transparent.',
        kicker: 'InboxBlink / À propos',
        heading: 'À propos d’InboxBlink',
        intro:
          'InboxBlink est un service simple d’e-mail temporaire en réception seule, conçu pour protéger votre boîte principale lors de tests, newsletters ponctuelles ou inscriptions non sensibles.',
        sections: [
          {
            heading: 'Pourquoi InboxBlink existe',
            paragraphs: [
              'De nombreux sites demandent une adresse e-mail avant de tester un outil ou lire une ressource. Exposer votre adresse principale entraîne souvent du spam et une exposition inutile.',
              'InboxBlink vous fournit une adresse jetable en un clic, sans compte ni mot de passe, avec une seule règle d’expiration claire.',
            ],
          },
          {
            heading: 'Durée de vie et suppression',
            paragraphs: [
              'À la création, vous choisissez une durée de 1 heure, 6 heures, 24 heures, 3 jours ou 7 jours. Dès l’échéance atteinte, l’accès s’arrête immédiatement : le lien privé ne permet plus d’ouvrir la boîte et aucun nouveau message n’est affiché.',
              'La suppression définitive en base de données a lieu immédiatement si une boîte expirée est consultée, et au plus tard sous 1 heure grâce à notre nettoyage automatique horaire. Vous pouvez également supprimer une boîte immédiatement grâce au bouton « Supprimer maintenant ».',
            ],
          },
          {
            heading: 'Comment le service reste gratuit',
            paragraphs: [
              'InboxBlink est financé par des partenaires publicitaires optionnels (Adsterra et PopAds). Les scripts publicitaires ne se chargent que si vous acceptez les cookies dans la bannière de consentement, et aucun pop-under ne se déclenche sur les pages privées de lecture de boîte.',
            ],
          },
        ],
      },
      'how-it-works': {
        title: 'Comment fonctionne un e-mail temporaire — InboxBlink',
        description:
          'Comprendre la création d’adresse jetable, la réception des e-mails, la coupure immédiate à l’expiration et la suppression définitive sur InboxBlink.',
        kicker: 'InboxBlink / Guide',
        heading: 'Comment fonctionne InboxBlink',
        intro:
          'Créez une adresse jetable en quelques secondes, recevez vos e-mails en toute sécurité et laissez la boîte se supprimer automatiquement à la fin de la durée choisie.',
        sections: [
          {
            heading: '1. Choisissez la durée de la boîte',
            paragraphs: [
              'Sélectionnez 1 heure, 6 heures, 24 heures, 3 jours ou 7 jours sur la page d’accueil, puis cliquez sur Créer une boîte temporaire. Aucune inscription n’est requise.',
            ],
          },
          {
            heading: '2. Copiez l’adresse et recevez vos e-mails',
            paragraphs: [
              'Utilisez l’adresse générée pour vos newsletters, tests logiciels ou inscriptions peu sensibles. Cliquez sur Vérifier les e-mails pour afficher les nouveaux messages. InboxBlink ne permet pas l’envoi d’e-mails.',
            ],
          },
          {
            heading: '3. Rouvrez la boîte avec son lien privé',
            paragraphs: [
              'Chaque boîte possède un lien unique UUID. Considérez ce lien comme un mot de passe : toute personne qui le détient peut lire les messages jusqu’à expiration ou suppression de la boîte.',
            ],
          },
          {
            heading: '4. Coupure immédiate et suppression à l’expiration',
            paragraphs: [
              'Il n’y a aucun délai de grâce après expiration. Dès que la durée choisie est écoulée, le lien privé cesse de donner accès et les nouveaux messages ne sont plus acceptés ni affichés. Les données sont supprimées définitivement à l’accès suivant ou dans un délai maximal d’1 heure via le nettoyage horaire — ou tout de suite via « Supprimer maintenant ».',
            ],
          },
        ],
        faqs: [
          {
            q: 'Dois-je laisser l’onglet ouvert ?',
            a: 'Non. Les messages reçus sont conservés en base jusqu’à l’expiration de la durée choisie. Gardez simplement votre lien privé en lieu sûr pour y revenir avant cette échéance.',
          },
          {
            q: 'Puis-je supprimer la boîte plus tôt ?',
            a: 'Oui. Utilisez le bouton Supprimer maintenant dans la boîte pour effacer définitivement la boîte et tous ses messages sans attendre.',
          },
        ],
      },
      faq: {
        title: 'FAQ e-mail temporaire — Durée, confidentialité et sécurité | InboxBlink',
        description:
          'Réponses claires sur InboxBlink : durée de vie, suppression automatique à l’expiration, lien privé, cookies publicitaires et sécurité HTML.',
        kicker: 'InboxBlink / FAQ',
        heading: 'Questions fréquentes',
        intro: 'Toutes les réponses sur la conservation des messages, la sécurité du lien privé et le consentement publicitaire.',
        sections: [],
        faqs: [
          {
            q: 'Qu’est-ce qu’InboxBlink ?',
            a: 'InboxBlink est un service gratuit d’e-mail temporaire sans inscription. Obtenez une boîte de réception jetable en un clic, choisissez sa durée (1 h à 7 jours) et lisez vos messages en ligne.',
          },
          {
            q: 'Combien de temps dure une boîte temporaire ?',
            a: 'Vous choisissez une durée de 1 heure, 6 heures, 24 heures, 3 jours ou 7 jours. Dès l’échéance atteinte, l’accès s’arrête immédiatement et la boîte ne reçoit plus aucun message.',
          },
          {
            q: 'Quand les messages expirés sont-ils définitivement supprimés ?',
            a: 'Les boîtes expirées et leurs messages sont supprimés définitivement dès qu’on tente d’y accéder après expiration, et au plus tard sous 1 heure via notre tâche de nettoyage horaire. Vous pouvez aussi supprimer une boîte instantanément avec Supprimer maintenant.',
          },
          {
            q: 'Puis-je supprimer ma boîte immédiatement ?',
            a: 'Oui. Chaque page de boîte propose le bouton Supprimer maintenant pour effacer immédiatement la boîte et ses messages.',
          },
          {
            q: 'Le lien de la boîte est-il vraiment privé ?',
            a: 'Toute personne qui possède le lien peut lire la boîte jusqu’à son expiration ou sa suppression. Traitez-le comme un mot de passe, ne le publiez jamais et n’utilisez pas cette adresse pour la banque, l’administration ou la récupération de comptes critiques.',
          },
          {
            q: 'InboxBlink effectue-t-il du suivi ?',
            a: 'Aucun compte ni mot de passe n’est requis, et nous ne vendons pas le contenu des e-mails. Pour financer le service gratuit, nous utilisons Adsterra et PopAds ; ces scripts et cookies ne se chargent que si vous cliquez sur Accepter dans la bannière cookies, et vous pouvez modifier ce choix à tout moment.',
          },
          {
            q: 'Les pièces jointes sont-elles prises en charge ?',
            a: 'Non. Les fichiers joints ne sont ni stockés ni téléchargeables. Les messages sont prévus pour le texte et le HTML nettoyé.',
          },
          {
            q: 'Puis-je envoyer des e-mails depuis InboxBlink ?',
            a: 'Non. InboxBlink fonctionne uniquement en réception.',
          },
        ],
      },
      privacy: {
        title: 'Politique de confidentialité — Données, cookies et publicité | InboxBlink',
        description:
          'Politique de confidentialité exacte d’InboxBlink : données conservées, hébergement Neon/Netlify, cookies Adsterra/PopAds, suppression horaire et droits utilisateurs.',
        kicker: 'InboxBlink / Mentions légales',
        heading: 'Politique de confidentialité',
        intro: 'Date d’effet : décembre 2026 · Domaine : inboxblink.email · Contact : support@inboxblink.email',
        sections: [
          {
            heading: '1. Aucun compte requis',
            paragraphs: [
              'InboxBlink ne demande ni inscription, ni mot de passe, ni nom, ni adresse e-mail personnelle pour créer ou lire une boîte temporaire.',
            ],
          },
          {
            heading: '2. Données traitées et conservées',
            paragraphs: [
              'Lors de la création d’une boîte, nous enregistrons l’adresse générée, un identifiant aléatoire UUID utilisé dans l’URL, la durée choisie, les dates de création et d’expiration ainsi que les identifiants chiffrés du fournisseur tiers (AES-256-GCM) lorsque nécessaire.',
              'Lorsque des e-mails sont reçus et chargés, nous enregistrons l’expéditeur, l’objet, la date et le corps texte/HTML nettoyé dans PostgreSQL afin que vous puissiez les lire jusqu’à expiration ou suppression.',
              'Toute personne disposant du lien privé peut lire les messages jusqu’à expiration ou suppression de la boîte.',
            ],
          },
          {
            heading: '3. Hébergement et prestataires techniques',
            paragraphs: [
              'InboxBlink fonctionne actuellement sur Netlify (frontend statique et fonctions API serverless) et Neon PostgreSQL (base de données). Une migration progressive vers Cloudflare est en préparation. Des fournisseurs de messagerie tiers sont utilisés pour les boîtes actuelles non natives.',
            ],
          },
          {
            heading: '4. Conservation et suppression automatique',
            paragraphs: [
              'Chaque boîte dure exactement le temps choisi à sa création : 1 h, 6 h, 24 h, 3 j ou 7 j. À la seconde où la date d’expiration est atteinte, l’accès s’arrête immédiatement (le lien privé devient indisponible et aucun nouveau message n’est affiché ni accepté).',
              'La suppression définitive en base PostgreSQL s’effectue immédiatement si la boîte expirée est consultée, et sinon dans un délai maximal d’1 heure via notre nettoyage automatique horaire. Vous pouvez également effacer définitivement une boîte à tout moment via Supprimer maintenant.',
            ],
          },
          {
            heading: '5. Cookies, stockage local et publicité',
            paragraphs: [
              'Le stockage essentiel du navigateur mémorise votre langue, votre choix cookies et l’identifiant de votre dernière boîte active.',
              'Les scripts publicitaires non essentiels (Adsterra et PopAds) ne se chargent qu’après un clic sur Accepter dans la bannière de consentement. Si vous refusez, ils ne sont pas chargés. Vous pouvez modifier ou retirer votre consentement à tout moment via Paramètres cookies en pied de page. Le contenu des e-mails n’est jamais partagé avec les régies publicitaires, et les pop-unders ne se déclenchent jamais sur les pages de lecture de boîte.',
            ],
          },
          {
            heading: '6. Journaux serveur et sécurité',
            paragraphs: [
              'Nos journaux techniques enregistrent uniquement des métadonnées HTTP (méthode, statut, chemin masqué sans identifiant de boîte privé, temps de réponse). Nous ne journalisons ni les objets ni le contenu des e-mails.',
              'Le HTML des messages est nettoyé côté serveur avec sanitize-html et affiché dans une iframe isolée (sandbox).',
            ],
          },
          {
            heading: '7. Vos droits et contact',
            paragraphs: [
              'Selon votre pays (notamment le RGPD), vous disposez de droits d’accès, de suppression et de retrait de consentement. Sans compte utilisateur, le moyen le plus rapide de supprimer une boîte est le bouton Supprimer maintenant. Pour toute demande : support@inboxblink.email.',
            ],
          },
        ],
      },
      terms: {
        title: 'Conditions d’utilisation — Usage légitime et limites | InboxBlink',
        description:
          'Conditions d’utilisation d’InboxBlink : usages autorisés, abus interdits, règles de conservation temporaire et avertissements.',
        kicker: 'InboxBlink / Mentions légales',
        heading: 'Conditions d’utilisation',
        intro: 'Date d’effet : décembre 2026 · Domaine : inboxblink.email · Contact : support@inboxblink.email',
        sections: [
          {
            heading: '1. Usages autorisés',
            paragraphs: [
              'InboxBlink est conçu pour la protection légitime de la vie privée, les tests logiciels et QA, la lecture de newsletters ponctuelles et les inscriptions non sensibles.',
            ],
          },
          {
            heading: '2. Usages interdits',
            paragraphs: [
              'Il est interdit d’utiliser InboxBlink pour le spam, la fraude, l’hameçonnage, le harcèlement, la diffusion de malwares, toute activité illégale, le scraping abusif ou le contournement des limites techniques.',
            ],
          },
          {
            heading: '3. Caractère temporaire et usages déconseillés',
            paragraphs: [
              'Les boîtes sont temporaires et en réception seule. L’accès s’arrête immédiatement dès l’expiration de la durée choisie (1 h à 7 j), et les données sont supprimées définitivement à l’accès ou dans un délai maximal d’1 heure. N’utilisez pas InboxBlink pour la banque, l’administration, la santé ou la récupération de comptes critiques.',
            ],
          },
          {
            heading: '4. Disponibilité du service',
            paragraphs: [
              'Le service est fourni « en l’état » sans garantie de livraison ininterrompue ni de conservation permanente. Pour signaler un abus : support@inboxblink.email.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contacter InboxBlink — Support et signalement d’abus',
        description:
          'Contactez InboxBlink pour le support technique, vos demandes liées à la confidentialité ou un signalement d’abus.',
        kicker: 'InboxBlink / Contact',
        heading: 'Contacter InboxBlink',
        intro: 'Écrivez-nous pour tout problème technique, question de confidentialité ou signalement d’abus.',
        sections: [
          {
            heading: 'Support et confidentialité',
            paragraphs: [
              'Pour toute question sur InboxBlink ou demande relative aux données, écrivez à support@inboxblink.email.',
            ],
          },
          {
            heading: 'Signalement d’abus',
            paragraphs: [
              'InboxBlink fonctionne uniquement en réception et n’envoie aucun e-mail sortant. Pour signaler un abus, écrivez à support@inboxblink.email en précisant l’adresse ou la date concernée.',
            ],
          },
        ],
      },
      'guides/avoid-spam': {
        title: 'Comment éviter le spam avec une adresse e-mail temporaire | InboxBlink',
        description:
          'Guide concret pour garder votre messagerie principale à l’abri des campagnes promotionnelles, des newsletters non désirées et des fuites de données.',
        kicker: 'InboxBlink / Guide',
        heading: 'Comment éviter le spam avec une adresse e-mail temporaire',
        intro:
          'Chaque formulaire d’inscription en ligne mérite deux secondes de réflexion. Une fois votre adresse personnelle ajoutée à une liste marketing ou exposée lors d’une fuite, les désinscriptions suffisent rarement à stopper tous les envois. Séparer vos essais ponctuels de votre boîte principale reste la solution la plus efficace.',
        sections: [
          {
            heading: 'Classez vos inscriptions en deux catégories',
            paragraphs: [
              'Plutôt que de donner partout la même adresse, décidez rapidement si un site mérite un accès durable à votre messagerie.',
            ],
            bullets: [
              'Réservez votre adresse principale à la banque, au travail, aux proches, à l’administration et à tout compte que vous devrez pouvoir récupérer plus tard.',
              'Utilisez une boîte temporaire pour un téléchargement unique, un livre blanc protégé, un essai gratuit, une question ponctuelle sur un forum ou un test d’envoi d’e-mails.',
            ],
          },
          {
            heading: 'Adaptez la durée de la boîte à votre besoin réel',
            paragraphs: [
              'Plus la durée choisie est courte, moins longtemps un expéditeur peut vous écrire. Sur InboxBlink, sélectionnez 1 heure pour une confirmation rapide, 6 ou 24 heures pour un test ponctuel, ou 3 à 7 jours pour évaluer une newsletter avant d’y inscrire votre vraie adresse.',
              'À la fin de cette durée, le lien privé cesse immédiatement de fonctionner et les messages sont supprimés définitivement à l’accès ou dans un délai maximal d’1 heure grâce au nettoyage horaire.',
            ],
          },
          {
            heading: 'Limitez l’exposition aux contenus HTML et aux pixels de suivi',
            paragraphs: [
              'De nombreux e-mails promotionnels contiennent des mises en page riches et des images distantes. Pour limiter les risques, InboxBlink nettoie le HTML côté serveur et affiche la version enrichie dans une iframe strictement isolée (sandbox), sans exécution de scripts.',
            ],
          },
          {
            heading: 'Les situations où il faut éviter une adresse jetable',
            paragraphs: [
              'N’utilisez jamais une boîte temporaire pour vos achats avec garantie, vos factures, votre banque ou la récupération d’un compte important : une fois expirée, la boîte est définitivement supprimée sans récupération possible.',
            ],
          },
        ],
      },
      'guides/protect-primary-email': {
        title: 'Comment protéger votre adresse e-mail principale en ligne | InboxBlink',
        description:
          'Des habitudes concrètes pour réduire la surface d’exposition de votre boîte personnelle et mieux sécuriser vos comptes essentiels.',
        kicker: 'InboxBlink / Guide',
        heading: 'Comment protéger votre adresse e-mail principale en ligne',
        intro:
          'Votre adresse principale sert souvent de point de récupération pour presque tous vos comptes importants. Moins elle circule sur des sites secondaires, moins elle attire le spam, le phishing et les tentatives de piratage.',
        sections: [
          {
            heading: 'Réduisez le nombre de services qui connaissent votre vraie adresse',
            paragraphs: [
              'Chaque base de données supplémentaire représente un risque futur de fuite ou de revente. Traitez votre adresse personnelle comme votre numéro de téléphone : ne la transmettez qu’aux organismes et personnes de confiance.',
            ],
          },
          {
            heading: 'Isolez vos tests et découvertes de nouveaux services',
            paragraphs: [
              'Que vous fassiez du QA logiciel ou que vous testiez simplement une nouvelle application web, une adresse jetable absorbe les notifications de bienvenue et les relances automatiques sans polluer vos échanges importants.',
            ],
          },
          {
            heading: 'Protégez votre lien privé InboxBlink comme un mot de passe',
            paragraphs: [
              'Sans compte ni mot de passe, l’URL privée de la boîte suffit à lire son contenu jusqu’à expiration. Adoptez trois réflexes simples :',
            ],
            bullets: [
              'Ne partagez jamais ce lien sur un forum public, un ticket GitHub, une capture d’écran ou un groupe de discussion.',
              'Cliquez sur « Supprimer maintenant » dès que vous avez fini de consulter vos messages.',
              'Ne demandez jamais de documents confidentiels, relevés bancaires ou codes de récupération critiques sur une adresse temporaire.',
            ],
          },
          {
            heading: 'Sécurisez solidement votre boîte principale',
            paragraphs: [
              'Une adresse temporaire protège l’extérieur ; les bonnes pratiques de base protègent votre messagerie principale. Activez la double authentification (application TOTP ou clé d’accès plutôt que SMS), utilisez un mot de passe unique stocké dans un gestionnaire et vérifiez régulièrement les applications autorisées.',
            ],
          },
        ],
      },
      'guides/how-temp-email-works': {
        title: 'Comment fonctionne une adresse e-mail jetable (guide simple) | InboxBlink',
        description:
          'Comprendre concrètement la création sans inscription, la réception seule, le nettoyage HTML et la suppression définitive à l’expiration.',
        kicker: 'InboxBlink / Guide',
        heading: 'Comment fonctionne une adresse e-mail jetable',
        intro:
          'Une messagerie classique repose sur un compte permanent, un mot de passe et un stockage sur plusieurs années. L’e-mail temporaire fonctionne à l’inverse : il fournit une adresse de réception de courte durée, pensée pour disparaître proprement une fois la tâche terminée.',
        sections: [
          {
            heading: '1. Création immédiate avec une URL privée aléatoire',
            paragraphs: [
              'Lorsque vous cliquez sur Créer une boîte temporaire, InboxBlink génère une adresse e-mail associée à un identifiant UUID aléatoire présent dans l’URL. Plutôt que de demander un mot de passe, ce lien sert de clé d’accès temporaire jusqu’à l’échéance choisie.',
            ],
          },
          {
            heading: '2. Réception seule (aucun envoi sortant)',
            paragraphs: [
              'Pour empêcher toute utilisation abusive pour l’envoi de spam, InboxBlink fonctionne strictement en réception. Les messages envoyés à votre adresse sont chargés lorsque vous cliquez sur Vérifier les e-mails et enregistrés temporairement dans PostgreSQL pour être affichés dans le navigateur.',
            ],
          },
          {
            heading: '3. Nettoyage HTML et affichage isolé',
            paragraphs: [
              'Les e-mails modernes contiennent souvent du HTML complexe et parfois des balises indésirables. InboxBlink nettoie le contenu côté serveur avec sanitize-html (suppression des scripts et attributs dangereux) puis affiche la vue enrichie dans une iframe isolée (sandbox). Les pièces jointes binaires ne sont ni stockées ni téléchargeables.',
            ],
          },
          {
            heading: '4. Expiration nette et suppression définitive',
            paragraphs: [
              'Chaque boîte InboxBlink suit un cycle unique et lisible : Active pendant la durée choisie (1 h, 6 h, 24 h, 3 j ou 7 j) → Coupure immédiate de l’accès à l’expiration → Suppression définitive à l’accès suivant ou dans un délai maximal d’1 heure via le nettoyage automatique horaire.',
            ],
          },
        ],
      },
    },
  },
};
