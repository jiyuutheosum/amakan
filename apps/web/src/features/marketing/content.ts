import { CATEGORIES } from '@amakan/shared-types';
import { CATEGORY_LABELS } from '@/shared/lib/category-labels';

/**
 * Marketing copy for the public landing page. Grounded content (product
 * behavior, categories, trial terms) is pulled from the actual app —
 * see inline notes on anything invented or substituted for review.
 */

export const NAV_LINKS = [
  { label: 'Product', href: '#product-preview' },
  { label: 'How it works', href: '#launch' },
  { label: 'FAQ', href: '#faq' },
];

export const HERO = {
  eyebrow: 'Built for Philippine MTO Sellers',
  headline: 'Never lose track of a negotiated order again.',
  subhead:
    'Amakan turns the orders you negotiate over Messenger, Viber, and SMS into one clear record — spec, price, down payment, deadline — plus a schedule that warns you before you overbook.',
  ctaPrimary: 'Get Started',
  ctaSecondary: 'See how it works',
};

// Real categories from the app's onboarding flow — used in place of fake
// "trusted by" logos, since we don't have real customer logos yet.
export const TRUST_STRIP_LABEL = 'Built for these Philippine made-to-order businesses';
export const TRUST_CATEGORIES = CATEGORIES.map((c) => CATEGORY_LABELS[c]);

export const STATS = [
  {
    // INVENTED — illustrative SAM figure, not sourced from a verified
    // market study anywhere in this repo. Confirm the number before shipping.
    value: '125,000+',
    label: 'Estimated MTO sellers in the Philippines',
    isPlaceholder: true,
  },
  {
    // Real — count of CATEGORIES in packages/shared-types/src/enums.ts.
    value: '8',
    label: 'Business categories supported, from cake decorators to furniture makers',
    isPlaceholder: false,
  },
  {
    // Real — WORKSPACE_TIERS: 14 days full access, then a silent downgrade to Free.
    value: '14 days',
    label: 'Free trial with full access, no credit card',
    isPlaceholder: false,
  },
];

export const CAPABILITIES = [
  {
    key: 'capture',
    heading: 'Capture negotiated orders',
    body: 'Log the spec, price, and down payment right after you agree on them in chat — one clear record instead of scrolling back through Messenger to remember what was said.',
  },
  {
    key: 'schedule',
    heading: 'Never miss a slot',
    body: 'See your whole month at a glance. Amakan gives you a soft warning before a day gets overbooked — never a hard stop that turns away work.',
  },
  {
    key: 'nudges',
    heading: 'Know your business, always',
    body: "Ama watches your orders and nudges you before a deadline slips, a balance stays unpaid, or a day fills up past capacity.",
  },
] as const;

export const LAUNCH_STEPS = [
  {
    step: '1',
    heading: 'Pick your business category',
    // Real — owner onboarding asks for primaryCategory from the 8 CATEGORIES;
    // order forms adapt fields to match (e.g. Crafts & Souvenirs vs. Tailoring).
    body: 'Cake decorator, tailor, craft seller, and five more — Amakan tailors your order form to match.',
  },
  {
    step: '2',
    // SUBSTITUTED — the brief asked for "Set up your catalog," but there's
    // no catalog/product-list feature in the app yet. Onboarding today is
    // just business name + category, so the step below reflects what
    // actually exists. Flagging for review.
    heading: 'Set up your shop',
    body: 'Add your business name and you’re ready to start logging orders — no lengthy setup.',
  },
  {
    step: '3',
    heading: 'Let Ama watch your orders',
    body: 'Deadlines, unpaid balances, and overbooking risk — flagged before they become a problem.',
  },
];

export const CHANNELS = ['Messenger', 'Viber', 'SMS / Text', 'Phone Call'] as const;

export const WHERE_YOU_WORK = {
  heading: 'Where you already work',
  body: "Amakan doesn't ask you to give up Messenger, Viber, or texting your customers. Negotiate the way you always have — then log the result in Amakan so it doesn't just live in a chat thread you'll have to scroll back through.",
};

// FICTIONAL — placeholder personas for layout/tone only. Swap for real
// seller testimonials before this goes live.
export const TESTIMONIALS_NOTICE = 'Placeholder quotes for layout — swap for real seller testimonials before launch.';
export const TESTIMONIALS = [
  {
    quote:
      "Before Amakan I kept order details in my head and a notebook. Now I don't panic every time someone messages asking 'what did we agree on again?'",
    name: 'Maricel',
    role: 'Cake Decorator',
  },
  {
    quote: 'The schedule warning saved me from booking two fittings for the same afternoon, again.',
    name: 'Jun',
    role: 'Tailor',
  },
  {
    quote: "My staff logs orders while I'm out sourcing materials. We're finally looking at the same information.",
    name: 'Baby',
    role: 'Souvenir & Crafts Seller',
  },
] as const;

export const FAQ_ITEMS = [
  {
    question: 'What does Amakan do?',
    answer:
      'Amakan is where you log the orders you negotiate elsewhere — Messenger, Viber, SMS, in person. Track the spec, price, down payment, and production status in one place, and let Ama flag deadlines, unpaid balances, and days that are filling up.',
  },
  {
    question: 'Does it replace my chat app?',
    answer:
      "No. You keep negotiating with customers however you already do — Messenger, Viber, texting, in person. Amakan is where you record what you agreed to, so it doesn't just live in a chat thread you have to scroll back through.",
  },
  {
    question: 'Can my staff use it too?',
    answer:
      'Yes. Invite them with a short invite code and they log in as staff on their own device, working from the same order and schedule records you do.',
  },
  {
    question: "What if I don't have Wi-Fi?",
    answer:
      'Amakan works offline for the essentials — creating orders and updating their status queue on your device and sync automatically once you’re back online.',
  },
  {
    question: 'Can I cancel anytime?',
    answer:
      "Every workspace starts with a 14-day free trial, no credit card required. After that, if you don't upgrade, your workspace quietly moves to a limited Free plan instead of being cut off — there's nothing you need to actively cancel.",
  },
];

export const FINAL_CTA = {
  heading: 'Start Using Amakan Today',
  body: 'Set up your workspace in minutes — free for 14 days, no credit card required.',
  ctaPrimary: 'Get Started',
  ctaSecondary: 'See how it works',
};

// Footer credit line reconstructed from your description (CET / USTP-CDO,
// Trailblazer Incubation) — confirm exact wording against your prior footer
// before shipping; not pulled from any doc in this repo.
export const FOOTER = {
  columns: [
    {
      heading: 'Product',
      links: [
        { label: 'How it works', href: '#launch' },
        { label: 'FAQ', href: '#faq' },
      ],
    },
    {
      heading: 'Company',
      links: [{ label: 'Contact', href: 'mailto:hello@amakan.app' }],
    },
    {
      heading: 'Legal',
      links: [
        { label: 'Privacy Policy', href: '#' },
        { label: 'Terms of Service', href: '#' },
      ],
    },
  ],
  credit: 'Built at the College of Engineering and Technology, USTP-CDO — incubated through the Trailblazer Incubation Program.',
};
