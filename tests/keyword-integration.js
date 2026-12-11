/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

function loadTsModule(relPath, customRequire) {
  const fullPath = path.join(__dirname, '..', relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;

  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (customRequire) {
      const resolved = customRequire(specifier);
      if (resolved !== undefined) return resolved;
    }
    return require(specifier);
  };
  new Function('exports', 'require', 'module', compiled)(mod.exports, localRequire, mod);
  return mod.exports;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`PASS: ${message}`);
}

function assertDeepEqual(actual, expected, message) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`Assertion failed: ${message}\n  Expected: ${e}\n  Actual:   ${a}`);
  }
  console.log(`PASS: ${message}`);
}

const reviewKeywordsMod = loadTsModule('src/lib/reviewKeywords.ts');
const aiPromptMod = loadTsModule('src/lib/ai/reviewPrompt.ts');

const {
  getKeywordsForCategory,
  normalizeKeywords,
  resolveReviewKeywords,
  filterAllowedKeywords,
} = reviewKeywordsMod;

const {
  REVIEW_SYSTEM_INSTRUCTION,
  buildReviewUserPrompt,
} = aiPromptMod;

console.log('--- TEST 1: EXISTING BUSINESS WITH SAVED KEYWORDS ---');
{
  const saved = ['Teak wood', 'Custom polish', 'Nashik showroom'];
  const resolved = resolveReviewKeywords(saved, 'Furniture');
  assert(resolved.isOwnerConfigured === true, 'Existing business with saved keywords marks isOwnerConfigured=true');
  assertDeepEqual(
    resolved.chips.map((c) => c.label),
    saved,
    'Existing business displays exact saved keywords without category replacement'
  );
}

console.log('--- TEST 2: TWO BUSINESSES WITH DIFFERENT KEYWORDS (ISOLATION) ---');
{
  const bizAKeywords = ['Cold brew', 'Cozy seating', 'Artisan pastries'];
  const bizBKeywords = ['Wood-fired pizza', 'Quick takeaway', 'Spicy chutney'];

  const resolvedA = resolveReviewKeywords(bizAKeywords, 'Restaurants & Cafés');
  const resolvedB = resolveReviewKeywords(bizBKeywords, 'Restaurants & Cafés');

  assertDeepEqual(
    resolvedA.chips.map((c) => c.label),
    bizAKeywords,
    'Business A shows only its own saved keywords'
  );
  assertDeepEqual(
    resolvedB.chips.map((c) => c.label),
    bizBKeywords,
    'Business B in the same category shows only its own saved keywords'
  );
  assert(
    !resolvedA.chips.some((c) => bizBKeywords.includes(c.label)),
    'Business A does not leak Business B keywords'
  );
  assert(
    !resolvedA.chips.some((c) => c.label === 'Tasty food' || c.label === 'Great ambience'),
    'Business A does not fall back to generic category chips when saved keywords exist'
  );
}

console.log('--- TEST 3: OLDER BUSINESS WITHOUT SAVED KEYWORDS (BACKWARD COMPATIBILITY) ---');
{
  const expectedFurnitureFallback = getKeywordsForCategory('Furniture').map((c) => c.label);

  for (const [label, input] of [
    ['null', null],
    ['undefined', undefined],
    ['empty array', []],
    ['whitespace-only array', ['  ', '']],
  ]) {
    const resolved = resolveReviewKeywords(input, 'Furniture');
    assert(resolved.isOwnerConfigured === false, `Older business (${label}) uses fallback mode`);
    assertDeepEqual(
      resolved.chips.map((c) => c.label),
      expectedFurnitureFallback,
      `Older business (${label}) preserves existing category fallback behavior`
    );
  }
}

console.log('--- TEST 4: NORMALIZATION & ALLOWED KEYWORD FILTERING ---');
{
  assertDeepEqual(
    normalizeKeywords(['  Teak wood ', '', 'teak wood', 'Durable polish', null]),
    ['Teak wood', 'Durable polish'],
    'normalizeKeywords trims, drops blanks/non-strings, and deduplicates case-insensitively'
  );

  const allowed = ['Teak wood', 'Durable polish', 'Courteous staff'];
  assertDeepEqual(
    filterAllowedKeywords(['teak wood', 'Unrelated keyword', 'Courteous staff'], allowed),
    ['Teak wood', 'Courteous staff'],
    'filterAllowedKeywords keeps canonical owner keywords and strips unrelated keywords'
  );
}

console.log('--- TEST 5: AI PROMPT USES SELECTED & ALLOWED KEYWORDS WITHOUT INVENTING ---');
{
  const prompt = buildReviewUserPrompt({
    rating: 5,
    product: 'Custom wardrobe',
    experienceNotes: '',
    selectedKeywords: ['Teak wood', 'Durable polish'],
    language: 'en',
    businessName: 'Sai Furniture',
    businessCategory: 'Furniture',
    businessKeywords: ['Teak wood', 'Durable polish', 'Nashik showroom'],
  });

  assert(
    prompt.includes('Customer-Selected Keywords: Teak wood, Durable polish'),
    'Prompt passes customer-selected keywords to AI provider'
  );
  assert(
    prompt.includes('Allowed Business Keywords: Teak wood, Durable polish, Nashik showroom'),
    'Prompt passes business owner saved keywords as allowed keyword source'
  );
  assert(
    prompt.includes('Do NOT invent, replace, or introduce unrelated business keywords'),
    'Prompt instructs AI not to invent, replace, or introduce unrelated keywords'
  );
  assert(
    REVIEW_SYSTEM_INSTRUCTION.includes('NEVER invent, replace, substitute, or introduce unrelated business keywords'),
    'System instruction enforces strict keyword fidelity'
  );
}

console.log('--- TEST 6: DATABASE MAPPER + API ROUTE FLOW (SCOPED BY SLUG) ---');
(async () => {
  const dbRows = {
    'alpha-furniture': {
      name: 'Alpha Furniture',
      slug: 'alpha-furniture',
      category: 'Furniture',
      subcategory: 'Living Room Furniture',
      products_services: ['Sofa set'],
      keywords: ['Handcrafted oak', 'Custom upholstery'],
      city: 'Pune',
      address: 'FC Road',
      google_review_url: 'https://maps.app.goo.gl/alpha',
    },
    'beta-furniture': {
      name: 'Beta Furniture',
      slug: 'beta-furniture',
      category: 'Furniture',
      subcategory: 'Living Room Furniture',
      products_services: ['Dining table'],
      keywords: ['Minimalist steel', 'Same-day dispatch'],
      city: 'Mumbai',
      address: 'Bandra',
      google_review_url: 'https://maps.app.goo.gl/beta',
    },
    'legacy-salon': {
      name: 'Legacy Salon',
      slug: 'legacy-salon',
      category: 'Salons',
      subcategory: 'Hair Styling & Hair Spa',
      products_services: ['Haircut'],
      keywords: null,
      city: 'Nashik',
      address: '',
      google_review_url: 'https://maps.app.goo.gl/legacy',
    },
  };

  let updateCalled = false;
  const mockSupabaseClient = {
    from(table) {
      let targetSlug = null;
      const builder = {
        select() {
          return builder;
        },
        eq(col, val) {
          if (col === 'slug') targetSlug = val;
          return builder;
        },
        async maybeSingle() {
          if (table === 'businesses' && targetSlug && dbRows[targetSlug]) {
            return { data: dbRows[targetSlug], error: null };
          }
          return { data: null, error: null };
        },
        update() {
          updateCalled = true;
          return builder;
        },
      };
      return builder;
    },
  };

  const actionsMod = loadTsModule('src/lib/business/actions.ts', (specifier) => {
    if (specifier === 'next/cache') return { revalidatePath: () => {} };
    if (specifier === '@/lib/supabase/server') return { createClient: async () => mockSupabaseClient };
    if (specifier === '@/types/business') return loadTsModule('src/types/business.ts');
    if (specifier === '@/lib/storage') return loadTsModule('src/lib/storage.ts', (s) => (s === '@/types/business' ? loadTsModule('src/types/business.ts') : undefined));
    if (specifier === '@/lib/reviewKeywords') return reviewKeywordsMod;
    return undefined;
  });

  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key-test';
  process.env.GROQ_API_KEY = 'gsk-test-key';
  process.env.AI_DRAFTS_UNLIMITED_TESTING = 'true';

  const alpha = await actionsMod.getPublicBusinessProfileBySlug('alpha-furniture');
  const beta = await actionsMod.getPublicBusinessProfileBySlug('beta-furniture');
  const legacy = await actionsMod.getPublicBusinessProfileBySlug('legacy-salon');

  assertDeepEqual(alpha.keywords, ['Handcrafted oak', 'Custom upholstery'], 'DB fetch returns Alpha keywords');
  assertDeepEqual(beta.keywords, ['Minimalist steel', 'Same-day dispatch'], 'DB fetch returns Beta keywords');
  assertDeepEqual(legacy.keywords, [], 'DB fetch maps NULL keywords on older business to [] without error');
  assert(updateCalled === false, 'Fetching older business with NULL keywords never force-updates DB');

  let capturedGroqParams = null;
  const routeMod = loadTsModule('src/app/api/draft/route.ts', (specifier) => {
    if (specifier === 'next/server') {
      return {
        NextResponse: {
          json(body, init = {}) {
            return { status: init.status || 200, body };
          },
        },
      };
    }
    if (specifier === '@/lib/business/actions') return actionsMod;
    if (specifier === '@/lib/groq/client') {
      return {
        isGroqConfigured: () => true,
        getGroqApiKey: () => 'gsk-test',
        getGroqModelName: () => 'llama-test',
      };
    }
    if (specifier === '@/lib/groq/service') {
      return {
        generateGroqReviewDraft: async (params) => {
          capturedGroqParams = params;
          return { draftText: 'Mock generated draft.', model: 'llama-test' };
        },
      };
    }
    if (specifier === '@/lib/gemini/quota') {
      return {
        isUnlimitedTestingEnabled: () => true,
        reserveDraftQuota: async () => ({ allowed: true, reservationId: 'res-1' }),
        commitDraftQuota: async () => ({ success: true }),
        releaseDraftQuota: async () => {},
      };
    }
    if (specifier === '@/lib/reviewKeywords') return reviewKeywordsMod;
    return undefined;
  });

  // Case A: Alpha receives its own keyword + an injected Beta keyword -> Beta keyword must be stripped
  const reqAlpha = {
    headers: { get: () => null },
    json: async () => ({
      slug: 'alpha-furniture',
      rating: 5,
      language: 'en',
      experienceNotes: '',
      product: 'Sofa set',
      selectedKeywords: ['handcrafted oak', 'Same-day dispatch'],
    }),
  };
  const resAlpha = await routeMod.POST(reqAlpha);
  assert(resAlpha.status === 200, 'Draft API succeeds for Alpha with valid owner keyword');
  assertDeepEqual(
    capturedGroqParams.selectedKeywords,
    ['Handcrafted oak'],
    'Draft API passes canonical owner keyword and strips cross-business keyword'
  );
  assertDeepEqual(
    capturedGroqParams.businessKeywords,
    ['Handcrafted oak', 'Custom upholstery'],
    'Draft API passes only Alpha saved keywords as allowed keyword source'
  );

  // Case B: Alpha rejects request with ONLY another business's keyword and empty notes
  capturedGroqParams = null;
  const reqCrossBizOnly = {
    headers: { get: () => null },
    json: async () => ({
      slug: 'alpha-furniture',
      rating: 5,
      language: 'en',
      experienceNotes: '',
      selectedKeywords: ['Same-day dispatch'],
    }),
  };
  const resCrossBiz = await routeMod.POST(reqCrossBizOnly);
  assert(resCrossBiz.status === 400, 'Draft API rejects cross-business keyword when notes are empty');
  assert(capturedGroqParams === null, 'AI provider is not called when no valid keywords or notes exist');

  // Case C: Legacy salon with NULL keywords uses Salons category fallback smoothly
  const reqLegacy = {
    headers: { get: () => null },
    json: async () => ({
      slug: 'legacy-salon',
      rating: 5,
      language: 'en',
      experienceNotes: '',
      selectedKeywords: ['Skilled stylist', 'Clean & hygienic'],
    }),
  };
  const resLegacy = await routeMod.POST(reqLegacy);
  assert(resLegacy.status === 200, 'Draft API succeeds for older business using category fallback keywords');
  assertDeepEqual(
    capturedGroqParams.selectedKeywords,
    ['Skilled stylist', 'Clean & hygienic'],
    'Draft API forwards fallback keywords for older business without saved keywords'
  );

  console.log('--- ALL KEYWORD INTEGRATION TESTS PASSED ---');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
