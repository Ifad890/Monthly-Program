# Banner Studio — Personalized Banner Generator

A lightweight, mobile-first, 100% client-side Personalized Banner Generator built with React, TypeScript, Tailwind CSS, and the HTML5 Canvas API.

Visitors open your public link, upload a portrait photo (JPG/JPEG/PNG), type their name and designation (English or Bangla), adjust zoom/position, and download a full-resolution PNG or JPG — all processed privately inside their browser with zero backend, database, or API keys.

---

## 1. Replacing the Fixed Banner Image

1. Place your original banner file at:
   ```text
   /public/banner.png
   ```
2. Replace the existing placeholder file with your own `banner.png`.
3. The application renders your image at its **exact natural pixel dimensions and aspect ratio** without redesigning, modifying, or degrading your artwork.

---

## 2. Adjusting Coordinates & Styling (`src/config/bannerConfig.ts`)

Open `src/config/bannerConfig.ts` to configure every placement and visual setting:

| Setting | Description |
| --- | --- |
| `dimensions.width` / `dimensions.height` | Pixel width and height of your original `/public/banner.png`. Set `scaleCoordinatesIfSizeDiffers: false` once your coordinates match your final image pixels 1:1. |
| `photoFrame.x` / `photoFrame.y` | Top-left X and Y coordinates (in banner pixels) of the portrait frame. |
| `photoFrame.width` / `photoFrame.height` | Width and height of the portrait frame in banner pixels. |
| `photoFrame.shape` | Frame clipping mask: `'circle'`, `'rectangle'`, `'rounded-rectangle'`, or `'custom'`. |
| `photoFrame.borderRadius` | Corner radius in pixels when using `'rounded-rectangle'`. |
| `photoFrame.customPolygon` | Array of normalized `[x, y]` points (`0` to `1`) for custom shapes (hexagon, shield, diamond, etc.) when `shape: 'custom'`. |
| `photoCrop` | `minZoom`, `maxZoom`, `zoomStep`, `defaultZoom`, `defaultOffsetX`, `defaultOffsetY`, `maxWorkingPhotoDimension`, and `maxFileSizeMB`. |
| `nameText` | `x`, `y`, `maxWidth`, `maxLines`, `fontSize`, `minFontSize`, `fontFamily`, `fontWeight`, `color`, `align` (`'left' \| 'center' \| 'right'`), and optional `shadow`. |
| `designationText` | Same typography options as `nameText`, plus `minGapBelowName` to prevent overlapping when a long name wraps to two lines. |
| `allowUserTextStyleControls` | Set to `false` if you want to strictly lock font family, color, size, and alignment to your brand config. |
| `export` | Configure `filenamePrefix` (e.g. `personalized-banner`), `jpgQuality` (`0.95`), and `jpgBackgroundColor`. |

---

## 3. Local Development & Production Build

```bash
npm install
npm run dev      # Starts dev server on port 3000
npm run build    # Creates static production bundle in /dist
npm run preview  # Preview the production static build locally
```

---

## 4. Free Static Deployment Instructions

This project uses relative asset paths (`base: './'` in `vite.config.ts`), so the built `dist/` folder works on root domains and subpaths alike.

### Option A: Vercel (Free)
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Keep the auto-detected **Vite** preset (`Build Command: npm run build`, `Output Directory: dist`).
4. Click **Deploy**.

### Option B: Netlify (Free)
1. Push this repository to GitHub (or drag and drop the `dist/` folder into Netlify Drop).
2. Set **Build command** to `npm run build` and **Publish directory** to `dist`.
3. Click **Deploy site**.

### Option C: GitHub Pages (Free)
1. Run `npm run build` locally (or configure a GitHub Actions workflow using `actions/upload-pages-artifact` pointing to `./dist`).
2. In your repository **Settings → Pages**, deploy the `dist/` output.
3. Because `vite.config.ts` uses `base: './'`, `/public/banner.png` and all JS/CSS assets resolve cleanly even on subpath URLs like `https://username.github.io/your-repo/`.

---

## Privacy & Offline Operation

- **100% Client-Side**: Uploaded photos and entered names/designations never leave the visitor's browser.
- **No Face Modification**: Portraits are clipped and framed authentically using the HTML5 Canvas API with zero AI generation or beautification.
- **Offline Ready After Load**: Once the page is loaded in the browser, photo uploads, cropping, Bangla/English text rendering, and PNG/JPG exports work completely without an internet connection.
