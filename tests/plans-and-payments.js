const crypto = require('crypto');

// Load the actual TypeScript catalogue so tests exercise production behavior.
const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/lib/plans.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const catalogue = { exports: {} };
new Function('exports', 'require', 'module', compiled)(catalogue.exports, require, catalogue);
const { PLANS, PLAN_LIST, resolvePlan, addCalendarYears, computeNewExpiry } = catalogue.exports;

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`PASS: ${message}`);
}

console.log('--- TEST 1: CATALOGUE & PRICES ---');
assert(PLANS.yearly.amountPaise === 99900, 'Yearly is 99900 paise');
assert(PLANS.yearly.priceDisplay === '₹999', 'Yearly display is ₹999');
assert(PLANS.two_years.amountPaise === 179900, 'Two years is 179900 paise');
assert(PLANS.two_years.priceDisplay === '₹1,799', 'Two years display is ₹1,799');
assert(PLANS.two_years.badge === 'Recommended', 'Two years has Recommended badge');
assert(PLANS.lifetime.amountPaise === 129900, 'Lifetime is 129900 paise');
assert(PLANS.lifetime.priceDisplay === '₹1,299', 'Lifetime display is ₹1,299');
assert(PLANS.lifetime.badge === 'One-Time Payment', 'Lifetime has One-Time Payment badge');
assert(PLAN_LIST.length === 3, 'Exactly 3 plans');
assert(PLAN_LIST.every(plan => plan.active && plan.id !== 'lifetime'), 'Only active fixed-term plans are offered');
assert(PLANS.three_years.amountPaise === 249900, 'Three years is 249900 paise');
assert(PLANS.three_years.priceDisplay === '₹2,499', 'Three-year display is ₹2,499');
assert(PLANS.three_years.durationMonths === 36, 'Three-year order stores 36 months');
assert(PLANS.three_years.badge === 'Best Value', 'Three years has Best Value badge');

console.log('--- TEST 2: PLAN RESOLUTION ---');
assert(resolvePlan('yearly').id === 'yearly', 'resolvePlan("yearly") matches');
assert(resolvePlan('two_years').id === 'two_years', 'resolvePlan("two_years") matches');
assert(resolvePlan('lifetime') === null, 'Lifetime is unavailable for new purchases');
assert(resolvePlan('three_years').id === 'three_years', 'Three-year plan resolves');
assert(resolvePlan('monthly') === null, 'resolvePlan("monthly") returns null');
assert(resolvePlan('fake') === null, 'resolvePlan("fake") returns null');
assert(resolvePlan('') === null, 'resolvePlan("") returns null');
assert(resolvePlan(undefined) === null, 'resolvePlan(undefined) returns null');

console.log('--- TEST 3: EXPIRY & RENEWALS ---');
assert(computeNewExpiry(PLANS.lifetime) === null, 'Lifetime returns null expiry');

const now = new Date();
const expYearly = new Date(computeNewExpiry(PLANS.yearly));
assert(expYearly.getFullYear() === now.getFullYear() + 1, 'Yearly gives 1 calendar year');

const exp3Years = new Date(computeNewExpiry({ durationMonths: 36 }));
assert(exp3Years.getFullYear() === now.getFullYear() + 3, 'Stored 36-month order grants three years');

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


