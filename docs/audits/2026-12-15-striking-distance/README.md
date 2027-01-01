# Striking-distance content gaps — December 15, 2026

Source: Search Console, `https://cortisolplus.com/`, Nov 15 – Dec 13, 2026 (28 days), query × page, 2,345 rows. Filter: average position 10–30, at least 5 impressions. Full list with actions in `gaps.csv`.

Method (from Andrei Saioc's 28-day routine): find queries Google already ranks on page 2–3, check whether the page answers them under a matching heading, add the missing section to the existing page instead of writing a new one.

## Done on branch `seo/striking-distance-sections`

| Page | Impr. | Queries | Change |
|---|---|---|---|
| /hrv/normal-range/ | 92 | heart rate variability range / average / normal; sleeping heart rate variability chart | 2 new H2s + FAQ schema entries |
| /blog/cortisol-weight-gain-midsection/ | 62 | cortisol and fat storage; what does a stress belly look like | 1 new H2, 1 renamed |
| /blog/hrv-during-sleep/ | 58 | low hrv during sleep; why is my hrv low during sleep; very/dangerously low | 1 renamed, 2 new H2s |
| /blog/cortisol-bloating-gut/ | 39 | does stress cause bloating; can stress make you bloated | 1 new H2 (first section) |

## Already covered by PR #97
/fitbit/ (EDA scan), /blog/stresswatch-vs-cortisol-plus/, /compare/apple-watch-stress-apps/, /blog/cortisol-detox-7-day-plan/.

## Next cycle
- /blog/cortisol-manager-vs-magnesium/ (25 impr., pos 15–21) for "magnesium supplements for high cortisol": add a "Do magnesium supplements lower cortisol?" section after an evidence review.
- "cortisol quiz" splits between /tools/cortisol-calculator/ and /tools/morning-cortisol-test/. Pick one owner.
- Re-run on January 12, 2027 (28 days after deploy) and compare positions for the queries above.
