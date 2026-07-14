global.fetch = async function mockPageSpeedFetch() {
  return {
    ok: true,
    status: 200,
    async text() { return ''; },
    async json() {
      return {
        loadingExperience: {
          overall_category: 'FAST',
          metrics: {
            LARGEST_CONTENTFUL_PAINT_MS: { percentile: 2400, category: 'FAST' },
            INTERACTION_TO_NEXT_PAINT: { percentile: 180, category: 'FAST' },
            CUMULATIVE_LAYOUT_SHIFT_SCORE: { percentile: 8, category: 'FAST' },
          },
        },
        lighthouseResult: {
          lighthouseVersion: 'test',
          categories: {
            performance: { score: 0.91 },
            accessibility: { score: 0.95 },
            'best-practices': { score: 0.96 },
            seo: { score: 1 },
          },
          audits: {
            'first-contentful-paint': { displayValue: '1.2 s' },
            'largest-contentful-paint': { displayValue: '2.1 s' },
            'total-blocking-time': { displayValue: '120 ms' },
            'cumulative-layout-shift': { displayValue: '0.08' },
            'speed-index': { displayValue: '1.8 s' },
            'render-blocking-resources': {
              id: 'render-blocking-resources',
              title: 'Recursos bloqueiam a renderização',
              displayValue: '200 ms',
              score: 0.5,
              details: { type: 'opportunity' },
            },
          },
        },
      };
    },
  };
};
