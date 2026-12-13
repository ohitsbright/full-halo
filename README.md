# Full Halo

*Find your glow.* A dating app that matches people by facial harmony tier.

This is the **phase 1 beta**: a web app that runs in any phone browser.

## What works now
- An 18+ age check (self-reported for now).
- Terms and biometric consent with a typed signature. **This is placeholder wording, and a lawyer must write the real version before public launch.**
- A guided 5-pose face scan using the **real front camera**. It snaps automatically when your pose matches the outline, and you can also snap by hand or upload a photo.
- **Face measurement on the device** using Google's free MediaPipe Face Landmarker. Photos and measurements never leave the phone.
- A harmony score from 5 measurements (symmetry, facial thirds, lower face, eye spacing, nose to eye), plus a tier from 1 to 5.
- Delete-after-grading (the default) or a private vault. The vault is in memory only for now.
- Profile setup, a Discover feed with tier tabs, block and report, matches, a mock subscription paywall and a 1-free-scan-a-month limit.

## Not built yet (phase 2)
- Real accounts, real profiles and real matching. Discover shows **sample** profiles. The plan is Supabase, free tier.
- Saving data between visits. Refreshing the page starts over.
- Real payments. The subscription screen is a demo.
- ID-based age verification.
- Fairness testing of the score across skin tones, ages and genders. **This must happen before launch.**

## About the score
`src/face.js` turns face landmarks into a score with simple proportion rules (see `measure()` and `harmony()`). It is a first guess, not science. Weights and ideals will need tuning with real testers, and it must be checked for bias.

## Running it on a computer
1. Install [Node.js](https://nodejs.org) (the LTS version).
2. In this folder, run `npm install`, then `npm run dev`.
3. Open the link it prints. The camera only works on `localhost` or an `https://` address.

## Putting it online for testers (free)
1. Sign in to [vercel.com](https://vercel.com) with GitHub.
2. Click **Add New → Project**, pick the `full-halo` repository, and click **Deploy**. Vercel detects the settings automatically.
3. You get an `https://…vercel.app` link to send to testers. Every update pushed to GitHub redeploys automatically.
