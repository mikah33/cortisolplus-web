/**
 * Topic clusters for blog internal linking.
 *
 * Each published post belongs to exactly one cluster. A post links to its
 * cluster pillar plus its neighbours in the list (wrapping around), so every
 * post both gives and receives links from its own topic. Keep related posts
 * next to each other in `posts`. A new post that is missing here fails the
 * build (see RelatedPosts.astro) so it can't ship as an orphan.
 */
export interface BlogCluster {
  id: string;
  pillar: { href: string; title: string; hint: string };
  posts: string[];
}

export const BLOG_CLUSTERS: BlogCluster[] = [
  {
    id: 'symptoms',
    pillar: { href: '/cortisol/symptoms/', title: 'Symptoms of high cortisol', hint: 'The full symptom guide' },
    posts: [
      // skin and face
      'cortisol-acne-breakouts',
      'cortisol-skincare',
      'cortisol-skin-thinning',
      'cortisol-stretch-marks',
      'cortisol-moon-face',
      'cortisol-puffy-face-morning',
      'cortisol-double-chin',
      // body and weight
      'cortisol-weight-gain-midsection',
      'cortisol-belly-vs-hormonal-belly',
      'cortisol-sugar-cravings',
      'cortisol-bloating-gut',
      'cortisol-back-pain',
      'cortisol-jaw-clenching',
      'cortisol-blood-pressure',
      'cortisol-immune-suppression',
      // hormones
      'cortisol-hair-loss-women',
      'cortisol-hot-flashes',
      'cortisol-night-sweats',
      'cortisol-libido-drop',
      'high-cortisol-symptoms-women',
      'high-cortisol-symptoms-men',
      // is it cortisol or something else?
      'cortisol-or-thyroid',
      'cortisol-or-perimenopause',
      'cortisol-or-pcos',
      // mind and energy
      'cortisol-fatigue-tired',
      'cortisol-brain-fog',
      'cortisol-mood-swings',
      'cortisol-anxiety-link',
      'cortisol-eye-twitching',
      'cortisol-ringing-ears',
    ],
  },
  {
    id: 'cortisol-basics',
    pillar: { href: '/cortisol/lower/', title: 'How to lower cortisol', hint: 'Habits and the evidence behind them' },
    posts: [
      'what-is-cortisol',
      'stress-cortisol-statistics',
      'cortisol-spike-meaning',
      'cortisol-spike-causes',
      'caffeine-and-cortisol',
      'cortisol-3am-wakeup',
      'cortisol-sleep-insomnia',
      'cortisol-reset-overnight',
      'cortisol-detox-7-day-plan',
      'tiktok-cortisol-myths',
      'low-cortisol-elite-meme',
    ],
  },
  {
    id: 'supplements',
    pillar: { href: '/cortisol/lower/supplements/', title: 'Supplements for cortisol', hint: 'Evidence and limits' },
    posts: [
      'ashwagandha-vs-magnesium-cortisol',
      'ashwagandha-vs-rhodiola-cortisol',
      'cortisol-manager-vs-magnesium',
      'adrenal-cocktail-effect',
      'cortisol-mocktail-recipe',
    ],
  },
  {
    id: 'hrv',
    pillar: { href: '/hrv/', title: 'HRV, explained', hint: 'The core signal behind stress scores' },
    posts: [
      'what-low-hrv-means',
      'good-hrv-for-your-age',
      'increase-hrv-fast',
      'hrv-during-sleep',
      'alcohol-hrv-sleep',
      'apple-watch-hrv-not-updating',
      'stress-journal-with-wearable-data',
    ],
  },
  {
    id: 'apple-watch-apps',
    pillar: { href: '/compare/apple-watch-stress-apps/', title: 'Best Apple Watch stress apps', hint: 'Five apps compared' },
    posts: [
      'apple-watch-stress-score',
      'compare-stress-scores-between-apps',
      'welltory-vs-cortisol-plus',
      'welltory-alternatives',
      'athlytic-vs-cortisol-plus',
      'bevel-vs-cortisol-plus',
      'stresswatch-vs-cortisol-plus',
      'oura-vs-whoop-stress-tracking',
      'apple-health-stress-app-permissions',
      'stresswatch-alternatives',
      'best-apple-watch-wellness-apps',
      'best-hrv-apps-apple-watch',
      'body-battery-apple-watch',
    ],
  },
  {
    id: 'fitbit-garmin',
    pillar: { href: '/fitbit/', title: 'How Fitbit tracks stress', hint: 'Body responses, HRV and EDA' },
    posts: [
      'fitbit-daily-readiness-explained',
      'fitbit-sense-cortisol',
      'fitbit-vs-apple-watch-stress',
      'garmin-vs-fitbit-stress',
    ],
  },
];

/**
 * Returns the cluster for a post and up to `count` neighbour slugs, chosen
 * from `published` only so drafts are never linked. Neighbours alternate
 * after/before the post so links stay topical and every post is linked to.
 */
export function relatedForPost(slug: string, published: Set<string>, count = 4) {
  const cluster = BLOG_CLUSTERS.find((c) => c.posts.includes(slug));
  if (!cluster) return null;
  const live = cluster.posts.filter((s) => published.has(s));
  const i = live.indexOf(slug);
  const picks: string[] = [];
  for (let step = 1; picks.length < Math.min(count, live.length - 1); step++) {
    for (const j of [i + step, i - step]) {
      const s = live[((j % live.length) + live.length) % live.length];
      if (s !== slug && !picks.includes(s) && picks.length < count) picks.push(s);
    }
  }
  return { cluster, slugs: picks };
}
