# Mommyneedsadrink

Local-first, privacy-friendly estimator for when breastmilk alcohol level is likely back near zero. Uses conservative rules of thumb and a transparent Widmark-style simulation. **Not medical advice. Always err on the side of waiting longer.**

## Stack
- Next.js (App Router) + TypeScript
- TailwindCSS + light shadcn-style components
- React Hook Form + Zod
- date-fns, papaparse, Recharts
- LocalStorage persistence only

## Getting started
```bash
npm install
npm run dev
```
Then open http://localhost:3000

Other scripts:
- `npm run build` – production build
- `npm start` – start built app
- `npm test` – unit tests (Vitest)
- `npm run lint` – Next.js lint

## Key features
- Profile card (weight, sex at birth, Widmark r, metabolism rate, absorption window, standard drink grams)
- Add/edit/delete drinks; search ~40 preloaded EU-centric drinks from `/public/drinks.csv`
- Custom drinks with optional image URL
- Two estimates side-by-side: rule-of-thumb and simulation-based
- Countdown to estimated time-to-zero; BAC-over-time chart
- Strong safety disclaimer; everything stays local

## Editing the drink database
`/public/drinks.csv` schema:
```
id,name,category,abv_percent,default_serving_ml,image_url,source
```
- `category`: beer|wine|cocktail|spirit|mixed|cider|other
- `image_url`: optional (remote URL or placed in `/public`)
- Add new rows; they’ll appear automatically after a page reload.

## Notes
- Optional cocktail images can be fetched on-demand from TheCocktailDB if `NEXT_PUBLIC_COCKTAILDB_API_KEY` is set (defaults to `"1"` dev key).
- Estimates clamp BAC to never go below 0 and stop at 24h after the first drink if not yet zero.
- All data lives in localStorage under the `milkwait_*` keys. Clearing browser storage resets the app.***

