// Lighthouse CI: page-speed and quality budgets, run in CI on every push/PR
// (the "Lighthouse budgets" job in .github/workflows/ci.yml) and locally with
// `npm run test:perf` (mobile) / `npm run test:perf:desktop`.
//
// It audits the built site (dist/) served by Lighthouse CI's own static
// server, so run `npm run build` first. The URL list mirrors the layout
// suite's PAGES in tests/_helpers.ts: one page of every layout pattern.
//
// Budgets sit a little under the measured baseline: CI machines are noisy, and
// each URL is audited 3 times with the median run asserted, so a failure means
// a real regression (a heavy image, a render-blocking script, a layout shift),
// not jitter. Raise them as the site gets faster; never lower them to turn a
// red build green without understanding why it went red.
//
// PERF_PROFILE=desktop (not an LHCI_* name: Lighthouse CI reads those as CLI
// flags) switches to Lighthouse's desktop profile (no CPU or
// network throttling), which gets stricter performance budgets.
const desktop = process.env.PERF_PROFILE === 'desktop';

const PATHS = [
  '/',
  '/about/',
  '/research/',
  '/cv/',
  '/post/gnc-engineer-varda-space/',
  '/post/masc-thesis-ch-1-adcs-testing-optimizations/',
  '/post/mit-storm-ai-challenge/',
  '/post/cryoroute-globally-optimized-naval-routes-in-north-arctic-ocean/',
];

// Sitewide budget. Baseline (Dec 2026, median of 3): mobile 94 to 100 and
// desktop 97 to 100 on every page except the three exceptions below; CLS 0.
// Each assertion is judged on the median of the 3 runs (the default would be
// the single best run, which hides regressions).
const m = (o) => ({ aggregationMethod: 'median-run', ...o });
function budget(o) {
  const perf = o.perf ?? (desktop ? 0.95 : 0.9);
  return {
    'categories:performance': ['error', m({ minScore: perf })],
    'categories:accessibility': ['error', m({ minScore: 1 })],
    'categories:seo': ['error', m({ minScore: 1 })],
    // Posts with LinkedIn embeds lose points here for LinkedIn's third-party
    // cookies, a deliberate trade-off (see CLAUDE.md), so this only warns.
    'categories:best-practices': ['warn', m({ minScore: 0.9 })],
    'cumulative-layout-shift': ['error', m({ maxNumericValue: o.cls ?? 0.1 })],
    'largest-contentful-paint': ['error', m({ maxNumericValue: o.lcp ?? (desktop ? 1500 : 2500) })],
    'total-blocking-time': ['error', m({ maxNumericValue: o.tbt ?? (desktop ? 150 : 400) })],
  };
}

// Known performance debt: pages that currently miss the sitewide budget, held
// at roughly today's level so they cannot get worse. Fix the cause, then
// delete the entry (and the page joins the sitewide budget).
const EXCEPTIONS = desktop
  ? []
  : [
      // Mobile 80, LCP ~5.3 s: the largest element is the 280 KB full-resolution
      // sea-ice map at the top, plus more full-size images right below it.
      // Post images stay full resolution for the image viewer, so the fix is a
      // srcset pipeline (a phone-sized copy for the page, the original for the
      // viewer), not smaller files.
      { pattern: 'cryoroute', overrides: { perf: 0.75, lcp: 6000 } },
      // Mobile 95 (passes), only LCP is over: ~2.9 s for the 103 KB video
      // poster, sharing a short page's bandwidth with two images below it.
      { pattern: 'mit-storm-ai-challenge', overrides: { lcp: 3500 } },
    ];

module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url: PATHS.map((p) => `http://localhost${p}`),
      numberOfRuns: 3,
      // Chrome comes from Playwright's install (CHROME_PATH is set by the npm
      // script), so CI and local runs audit with the same browser build.
      settings: {
        ...(desktop ? { preset: 'desktop' } : {}),
        chromeFlags: '--no-sandbox --headless=new',
      },
    },
    assert: {
      // Lighthouse CI applies every entry whose pattern matches a URL, so
      // the sitewide entry explicitly excludes the exception pages.
      assertMatrix: [
        ...EXCEPTIONS.map((e) => ({ matchingUrlPattern: e.pattern, assertions: budget(e.overrides) })),
        {
          // (With no exceptions, an empty alternation would match nothing.)
          matchingUrlPattern: EXCEPTIONS.length
            ? `^(?!.*(${EXCEPTIONS.map((e) => e.pattern).join('|')})).*$`
            : '.*',
          assertions: budget({}),
        },
      ],
    },
    upload: {
      // Reports are kept as a CI artifact; nothing is sent to a third party.
      target: 'filesystem',
      outputDir: './.lighthouseci/reports',
    },
  },
};
