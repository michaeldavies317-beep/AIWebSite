// LIVE STRIPE LINKS: the one place to paste them at launch.
//
// The site's pages keep their Stripe TEST links. On the live site (easystartai.co.uk) the
// main middleware (functions/_middleware.js) swaps each test link for its live partner below
// before the page reaches the visitor. The dev site keeps the test links, so testing still works.
//
// Safety net: on the live site, a test link with no live partner yet is never shown. A "buy"
// link goes to the Contact page instead, and the cancel link becomes an email to support@.
// So real customers can never land on a test checkout.
//
// To fill in: in Stripe (live mode, not the sandbox), open each Payment Link, copy its
// address (https://buy.stripe.com/...) and paste it between the quotes on the right.

export const LIVE_LINKS = {
  // Monthly plans (index.html)
  'https://buy.stripe.com/test_bJecN56wXfT9f4X1UO5AQ0c': '', // Starter, £10 a month
  'https://buy.stripe.com/test_dRmdR93kLbCT2ibbvo5AQ0d': '', // Plus, £25 a month

  // One-off session (index.html)
  'https://buy.stripe.com/test_aFa6oH2gH22j1e76b45AQ02': '', // One-off set-up session, £45
  'https://buy.stripe.com/test_9B600j8F54are0TdDw5AQ0e': '', // Plus member session, £35 (members/plus/before-your-call)

  // Parent guides (index.html and members/library.json)
  'https://buy.stripe.com/test_7sYeVd2gH0Yf3mf5705AQ03': '', // First steps with AI (under 10), £7
  'https://buy.stripe.com/test_eVqaEX6wXbCTf4X2YS5AQ04': '', // AI, homework and chatbots (10 to 13), £7
  'https://buy.stripe.com/test_3cIbJ18F57mDaOH1UO5AQ05': '', // Family set-up guide (all ages), £7
  'https://buy.stripe.com/test_4gMeVd08zgXd3mffLE5AQ06': '', // Parent guide bundle (all three), £15

  // Plus guides sold on their own at £9 (members/library.json)
  'https://buy.stripe.com/test_4gMdR93kL8qH0a342W5AQ07': '', // Teach AI to write like you
  'https://buy.stripe.com/test_cNifZh3kL8qH4qj6b45AQ08': '', // CV and job application kit
  'https://buy.stripe.com/test_28E9ATaNdcGX8Gz5705AQ09': '', // Money and budgeting with AI
  'https://buy.stripe.com/test_aFa6oH6wXbCT4qjczs5AQ0a': '', // Start a side hustle with AI
  'https://buy.stripe.com/test_9B6bJ1g7xcGX3mfark5AQ0b': '', // Notes to actions

  // "Manage or cancel your plan" (Stripe customer portal login link, starts https://billing.stripe.com/p/login/)
  // Used on members/index.html, welcome/index.html, terms/index.html and in welcome emails.
  'https://billing.stripe.com/p/login/test_3cI5kDbRhdL1e0T7f85AQ00': '',
};

const TEST_LINK = /https:\/\/(?:buy\.stripe\.com\/test_|billing\.stripe\.com\/p\/login\/test_)[A-Za-z0-9]+/g;
const PORTAL_FALLBACK = 'mailto:support@easystartai.co.uk?subject=Manage%20or%20cancel%20my%20plan';
const BUY_FALLBACK = '/contact/';

// The public addresses of the live site. Everything else (dev, admin-dev, *.pages.dev previews) is "not live".
export const LIVE_HOSTS = ['easystartai.co.uk', 'www.easystartai.co.uk'];
// Hosts that belong to the live (main branch) deployment, so they get live links even if they aren't public.
const LIVE_DEPLOY_HOSTS = [...LIVE_HOSTS, 'aiwebsite-akt.pages.dev', 'admin.easystartai.co.uk'];

export const isLiveHost = (host) => LIVE_HOSTS.includes(host);
export const usesLiveLinks = (host) => LIVE_DEPLOY_HOSTS.includes(host);

// Swap one test link for its live partner (or the safe fallback).
export function liveLink(testUrl) {
  const live = LIVE_LINKS[testUrl];
  if (live && live.startsWith('https://')) return live;
  return testUrl.includes('billing.stripe.com') ? PORTAL_FALLBACK : BUY_FALLBACK;
}

// Swap every test link in a page (HTML, JSON or script text).
export const swapTestLinks = (text) => text.replace(TEST_LINK, liveLink);

// For server code (welcome emails): the right link for the site the email is about.
export function linkFor(site, testUrl) {
  let host = '';
  try { host = new URL(site).hostname; } catch (e) {}
  return usesLiveLinks(host) ? liveLink(testUrl) : testUrl;
}

// How many live links are still empty (shown on the admin System health tab).
export function missingLiveLinks() {
  return Object.entries(LIVE_LINKS).filter(([, v]) => !v.startsWith('https://')).length;
}
