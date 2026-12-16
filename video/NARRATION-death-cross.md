# Narration script: "צלב המוות" news reel (DeathCrossReel)

1080×1920 · 30fps · 40 seconds (1,200 frames). The captions are burned in from `src/death-cross/data.ts` (`CAPTIONS`), so the video also works with the sound off.

**Narration:** export one file to `public/voice/death-cross.mp3`. It is detected automatically and plays from frame 0. Background music: `public/music/bed.mp3` (optional).

| Time | Scene | Text |
|---|---|---|
| 0:00 | HOOK | "צלב המוות" הופיע היום בנאסד"ק. / נשמע מפחיד? בואו נבין מה זה באמת. |
| 0:03 | LINES | יש שני קווים בגרף. / אחד – הממוצע של 50 הימים האחרונים. / השני – של 200 הימים. |
| 0:10 | CROSS | כשהקו הקצר חוצה מתחת לארוך – / קוראים לזה "צלב מוות". |
| 0:15 | PLAIN | בשפה פשוטה: / המחירים בחודשיים האחרונים / נמוכים מהממוצע של השנה האחרונה. / זה הכול. |
| 0:23 | LAG | הבעיה? הוא מאחר. / ממוצע נע מספר על מה שכבר קרה, / לא על מה שיקרה. / בפעם הקודמת, באפריל 2025, / המגמה התהפכה תוך כמה חודשים. |
| 0:31 | LONG TERM | אם אתם חוסכים לטווח ארוך – / פנסיה, השתלמות – / סימן טכני אחד / הוא לא סיבה לשנות תוכנית. |
| 0:37 | OUTRO | רוצים לבדוק מה זה אומר על התיק שלכם? / אני כמובן זמין לשיחה 🙏🏼 |

## Before publishing (in `src/death-cross/data.ts`)
- **The cross itself:** check on a chart that the Nasdaq Composite's 50-day average really closed below its 200-day average on `CROSS_DATE`. If it was actually a different index, or it hasn't crossed yet, update `INDEX_NAME`, `INDEX_TICKER` and the text.
- **April 2025:** this claim comes from one source only. If you can't confirm it, set `SHOW_PRECEDENT = false` to switch to generic wording.
- **The chart is an illustration** (`ILLUSTRATIVE = true`, and it says so on screen). To use real data, paste the daily closes into `REAL_CLOSES` (at least 260 values, oldest first) and set `ILLUSTRATIVE = false`.
- **Advice wording:** the script has no "כדאי" or "מומלץ", and there's a disclaimer at the bottom of the frame.
