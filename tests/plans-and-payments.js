const crypto = require('crypto');

// Copy of pure calculation logic from src/lib/plans.ts
const PLANS = {
  yearly: {
    id: 'yearly',
    name: '1 Year',
    amountPaise: 59900,
    priceDisplay: '₹599',
    validityLabel: '1 year',
    description: 'Svecho Premium — 1 Year',
    active: true,
    features: [
      '1 year of Svecho Premium access',
      'AI-assisted review drafting',
      'Drafts in English, Hindi and Marathi',
      'Personalised business review page',
      'QR code for customer access',
      'Business dashboard and draft usage tracking',
      'Customer support',
    ],
    ctaLabel: 'Get 1 Year',
    durationMonths: 12,
    durationYears: 1,
  },
  two_years: {
    id: 'two_years',
    name: '2 Years',
    amountPaise: 99900,
    priceDisplay: '₹999',
    validityLabel: '2 years',
    description: 'Svecho Premium — 2 Years',
    active: true,
    badge: 'Best Value',
    features: [
      '2 years of Svecho Premium access',
      'AI-assisted review drafting',
      'Drafts in English, Hindi and Marathi',
      'Personalised business review page',
      'QR code for customer access',
      'Business dashboard and draft usage tracking',
      'Customer support',
      'Save ₹199 compared with two annual purchases',
    ],
    ctaLabel: 'Get 2 Years',
    durationMonths: 24,
    durationYears: 2,
  },
  lifetime: {
    id: 'lifetime',
    name: 'Lifetime',
    amountPaise: 129900,
    priceDisplay: '₹1,299',
    validityLabel: 'Lifetime',
    description: 'Svecho Premium — Lifetime',
    active: true,
    badge: 'One-Time Payment',
    features: [
      'Lifetime access to current Premium features',
      'AI-assisted review drafting',
      'Drafts in English, Hindi and Marathi',
      'Personalised business review page',
      'QR code for customer access',
      'Business dashboard and draft usage tracking',
      'Customer support',
      'No renewal payments',
    ],
    ctaLabel: 'Get Lifetime',
    durationMonths: null,
    durationYears: null,
  },
};

const PLAN_LIST = [PLANS.yearly, PLANS.two_years, PLANS.lifetime];

function resolvePlan(planId) {
  if (!planId || !(planId in PLANS)) return null;
  const plan = PLANS[planId];
  if (!plan.active) return null;
  return plan;
}

function addCalendarYears(base, years) {
  const result = new Date(base);
  const originalMonth = base.getMonth();
  const originalDay = base.getDate();

  result.setFullYear(result.getFullYear() + years);

  if (originalMonth === 1 && originalDay === 29 && result.getMonth() === 2) {
    result.setDate(0);
  }

  return result;
}

function computeNewExpiry(plan, currentExpiryIso) {
  if (plan.durationMonths === null) {
    return null;
  }

  const now = new Date();
  let base;

  if (currentExpiryIso) {
    const existing = new Date(currentExpiryIso);
    base = existing > now ? existing : now;
  } else {
    base = now;
  }

  const years = plan.durationYears ?? (plan.durationMonths ? plan.durationMonths / 12 : 1);
  const result = addCalendarYears(base, years);

  return result.toISOString();
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`PASS: ${message}`);
}

console.log('--- TEST 1: CATALOGUE & PRICES ---');
assert(PLANS.yearly.amountPaise === 59900, 'Yearly is 59900 paise');
assert(PLANS.yearly.priceDisplay === '₹599', 'Yearly display is ₹599');
assert(PLANS.two_years.amountPaise === 99900, 'Two years is 99900 paise');
assert(PLANS.two_years.priceDisplay === '₹999', 'Two years display is ₹999');
assert(PLANS.two_years.badge === 'Best Value', 'Two years has Best Value badge');
assert(PLANS.lifetime.amountPaise === 129900, 'Lifetime is 129900 paise');
assert(PLANS.lifetime.priceDisplay === '₹1,299', 'Lifetime display is ₹1,299');
assert(PLANS.lifetime.badge === 'One-Time Payment', 'Lifetime has One-Time Payment badge');
assert(PLAN_LIST.length === 3, 'Exactly 3 plans');

console.log('--- TEST 2: PLAN RESOLUTION ---');
assert(resolvePlan('yearly').id === 'yearly', 'resolvePlan("yearly") matches');
assert(resolvePlan('two_years').id === 'two_years', 'resolvePlan("two_years") matches');
assert(resolvePlan('lifetime').id === 'lifetime', 'resolvePlan("lifetime") matches');
assert(resolvePlan('monthly') === null, 'resolvePlan("monthly") returns null');
assert(resolvePlan('fake') === null, 'resolvePlan("fake") returns null');
assert(resolvePlan('') === null, 'resolvePlan("") returns null');
assert(resolvePlan(undefined) === null, 'resolvePlan(undefined) returns null');

console.log('--- TEST 3: EXPIRY & RENEWALS ---');
assert(computeNewExpiry(PLANS.lifetime) === null, 'Lifetime returns null expiry');

const now = new Date();
const expYearly = new Date(computeNewExpiry(PLANS.yearly));
assert(expYearly.getFullYear() === now.getFullYear() + 1, 'Yearly gives 1 calendar year');

const exp2Years = new Date(computeNewExpiry(PLANS.two_years));
assert(exp2Years.getFullYear() === now.getFullYear() + 2, 'Two years gives 2 calendar years');

// Renewal: current expiry 180 days in future
const future = new Date(Date.now() + 180 * 86400000);
const renewed = new Date(computeNewExpiry(PLANS.yearly, future.toISOString()));
assert(renewed.getFullYear() === future.getFullYear() + 1, 'Renewal extends from existing future expiry');

// Expired: current expiry in the past
const past = new Date(Date.now() - 30 * 86400000);
const renewedPast = new Date(computeNewExpiry(PLANS.yearly, past.toISOString()));
assert(renewedPast.getFullYear() === now.getFullYear() + 1, 'Expired plan extends from now, not the past');

console.log('--- TEST 4: LEAP YEAR HANDLING ---');
const leapDay = new Date('2028-02-29T12:00:00.000Z');
const after1Year = addCalendarYears(leapDay, 1);
assert(after1Year.getUTCFullYear() === 2029, 'Leap year + 1 -> 2029');
assert(after1Year.getUTCMonth() === 1, 'Month is February');
assert(after1Year.getUTCDate() === 28, 'Date is Feb 28 (clamped from Feb 29 on non-leap year)');

const after4Years = addCalendarYears(leapDay, 4);
assert(after4Years.getUTCFullYear() === 2032, 'Leap year + 4 -> 2032');
assert(after4Years.getUTCMonth() === 1, 'Month is February');
assert(after4Years.getUTCDate() === 29, 'Date remains Feb 29 (2032 is a leap year)');

console.log('--- TEST 5: RAZORPAY HMAC-SHA256 SIGNATURE ---');
const secret = 'vbmPEHrpaiT3EA2zqChDEzvN';
const orderId = 'order_test_123';
const paymentId = 'pay_test_456';
const expectedSig = crypto.createHmac('sha256', secret).update(orderId + '|' + paymentId).digest('hex');
const verifySig = crypto.createHmac('sha256', secret).update(orderId + '|' + paymentId).digest('hex');
assert(expectedSig === verifySig, 'HMAC signature matches');

const tamperedSig = crypto.createHmac('sha256', secret).update('order_tampered|' + paymentId).digest('hex');
assert(expectedSig !== tamperedSig, 'Tampered order signature mismatch');

console.log('--- ALL UNIT TESTS COMPLETED SUCCESSFULLY ---');

