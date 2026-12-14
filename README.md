# Muscle Up

A static React and Vite supplement store with a Three.js showroom, 16 fictional products and a shared cart. Everything the site needs at runtime is bundled locally. There is no backend, external API, database, payment integration or environment configuration.

## Run locally

Use Node.js 22.12+ or Node.js 24 and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To check the production version, run `npm run build` followed by `npm run preview`. The build goes to `dist`.

## Deploy to Vercel

Import the project from a Git repository in Vercel. Select the directory containing `package.json` as the project root. Keep the Vite preset, `npm run build` and the `dist` output directory. Click **Deploy**. The included `vercel.json` handles direct visits and refreshes on `/shop` and `/store`.

## Demo guide

- Browse the homepage at `/`, the catalog at `/shop` or the showroom at `/store`. Select a product to choose a flavour and quantity. Quick add uses the first flavour.
- On touchscreens, move with the joystick and drag the view to turn. On desktops, use WASD or the arrow keys and drag with the mouse. Tap or click products and shelf prices to shop.
- **Categories** moves to a display. **Checkout** takes you to the counter. Settings include graphics quality, controls, camera reset and a shortcut to the catalog. Devices without WebGL 2 switch to the catalog automatically.
- Delivery is ₹49 below ₹2,000 and free otherwise. Use fictional details for checkout. Orders are simulated and the confirmation ID is generated locally. Only the cart, graphics preference and first-visit tip status use local storage.
- Edit product information in `src/data/products.js`. The product artwork and fonts live in `public/assets`. Showroom layout, textures and controls are in `src/store3d`.
