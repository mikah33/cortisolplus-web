// The App Store screenshots for Cortisol+ 6.2 (the new look), in the order the
// US product page shows them, plus two that are only used on this site
// (Insights and Watch faces). Files live in public/screenshots/<name>.png
// (860 × 1864) and .webp (645 × 1398). Screens show example values.
export interface AppScreen {
  name: string;
  badge: string;
  title: string;
  caption: string;
  alt: string;
  href: string;
  /** Shown on the App Store product page (in this order). */
  store: boolean;
}

export const APP_SCREENS: AppScreen[] = [
  {
    name: 'live-stress-levels',
    badge: 'Now',
    title: 'See your stress right on your wrist',
    caption: 'One stress score from your HRV, heart rate and sleep, on your iPhone and Apple Watch.',
    alt: 'Cortisol+ Now screen on iPhone with Pebble in a meadow, an example stress score of 22 labeled Calm, HRV 68 ms and resting heart rate 58 bpm, next to an Apple Watch showing Calm 22',
    href: '/features/hrv-stress-monitoring/',
    store: true,
  },
  {
    name: 'stress-patterns',
    badge: 'Stress',
    title: 'Spot your stress patterns',
    caption: 'A 24-hour chart with your spikes and what likely caused them, plus your weekly average against your normal.',
    alt: 'Cortisol+ Stress page with an hourly 24-hour chart, a spike of 65 at 10:37 AM marked caffeine, likely, and an Average stress chart for the week',
    href: '/features/hrv-stress-monitoring/',
    store: true,
  },
  {
    name: 'bio-age',
    badge: 'Bio Age',
    title: 'How old is your body, really?',
    caption: 'An estimated bio age and pace of aging from your VO₂ max, heart rate, sleep and steps. Not a medical test.',
    alt: 'Cortisol+ Bio Age page with Zen presenting an example biological age of 27, 3 years younger than a calendar age of 30, and a Pace of Aging of 0.90x',
    href: '/download/',
    store: true,
  },
  {
    name: 'sleep-quality',
    badge: 'Sleep',
    title: 'Understand how sleep shapes your stress',
    caption: 'A nightly sleep score, sleep stages and your overnight heart rate and breathing.',
    alt: 'Cortisol+ Sleep tab showing an example night of 8 hours 10 minutes asleep scored 93 Excellent, bedtime 11:14 PM, woke up 7:46 AM, and a sleep stages chart',
    href: '/features/sleep-cortisol-tracking/',
    store: true,
  },
  {
    name: 'stress-companion',
    badge: 'Pebble',
    title: 'Meet your stress companion',
    caption: 'Pebble changes with your stress, from calm to overloaded, on your watch face and complications.',
    alt: 'Pebble, the Cortisol+ companion, in its four moods Calm, Balanced, Tense and Overloaded, above an Apple Watch Ultra face and complications showing Calm 22',
    href: '/how-it-works/',
    store: true,
  },
  {
    name: 'energy-level',
    badge: 'Energy',
    title: 'Know your energy level',
    caption: 'See when your body is charging and when it is draining, hour by hour.',
    alt: 'Cortisol+ Energy level page with an hourly Last 24 hours chart at 68%, woke up 77%, lowest 27% and bedtime about 60%, above charging and draining bars',
    href: '/download/',
    store: true,
  },
  {
    name: 'zen-breathe-meditate',
    badge: 'Zen',
    title: 'Breathe, meditate and unwind',
    caption: 'Guided breathing, one-minute meditations, calming sounds and gentle movement.',
    alt: 'Cortisol+ Zen tab with Meditation sessions Calm Focus and Loving Kindness, Sounds such as Ocean Waves and Gentle Rain, and Movement sessions',
    href: '/features/breathing-zen-mode/',
    store: true,
  },
  {
    name: 'zen-ai-assistant',
    badge: 'Ask Zen',
    title: 'Ask Zen. Make sense of your stress.',
    caption: 'Ask why your stress moved and get an answer built on your own Apple Watch data.',
    alt: 'Cortisol+ Zen chat answering "Why is my stress lower than yesterday?" and "Should I train hard today?" using example HRV, sleep, resting heart rate and readiness',
    href: '/features/breathing-zen-mode/',
    store: true,
  },
  {
    name: 'wearable-insights',
    badge: 'Insights',
    title: 'Everything that shapes your stress',
    caption: 'Sleep, recovery, readiness, activity, HRV and energy, day by day.',
    alt: 'Cortisol+ Insights tab with a day strip, Sleep 8.2 hours at 96%, Recovery with HRV 68 ms, resting heart rate 58 bpm and VO2 max 44.4, and Readiness 78 Good',
    href: '/features/hrv-stress-monitoring/',
    store: false,
  },
  {
    name: 'watch-faces',
    badge: 'Apple Watch',
    title: 'Your stress, right on your watch face',
    caption: 'Faces and complications with Pebble, your stress score, sleep and recovery.',
    alt: 'Four Apple Watch faces and three complications from Cortisol+ showing Pebble, Calm 22, sleep 7.6 hours, HRV 52 and resting heart rate 59, and a Breathe session',
    href: '/how-it-works/',
    store: false,
  },
];

export const STORE_SCREENS = APP_SCREENS.filter((s) => s.store);
export const screen = (name: string) => APP_SCREENS.find((s) => s.name === name)!;
