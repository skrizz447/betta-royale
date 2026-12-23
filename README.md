# Betta — a study in living colour

An interactive, single-page 3D presentation of *Betta splendens*, built with React, TypeScript, Vite, Tailwind CSS and React Three Fiber.

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local URL in the terminal (usually `http://localhost:5173`). Build a production bundle with `npm run build`, or preview it with `npm run preview`.

## Publish with GitHub Pages

The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`. On GitHub, open **Settings → Pages**, select **GitHub Actions** as the build and deployment source, and save. Each push to `main` then builds and deploys the site automatically. The expected project URL is `https://skrizz447.github.io/betta-royale/` once the first Actions deployment succeeds.

## Interaction

- Use the top navigation, mouse wheel, or arrow keys to move between Betta, Fins & Colour, Anatomy and Layered View.
- Drag with a mouse or touch to rotate the specimen. The reset control restores the view.
- Choose a colour study from the three swatches.
- In Layered View, use the slider or **Explode layers** button. Hover over or select a component in the list to highlight it and read a short note.
- Use **Load model** or drop a file onto the page to load a `.glb` or a self-contained `.gltf` model. The viewer normalises its size and centres it automatically. A `.gltf` that references separate texture or buffer files should be packaged as a `.glb` first. Uploading a replacement model returns to the procedural model if loading fails.
- Open **AI / Build Log** to see live render status, measured FPS, active section and model mode.

## Replace the procedural model with a GLB

The upload control loads a model for the current browser session without changing source files. To ship a specific model as the default:

1. Put the `.glb` in `public/models/` (create the folder if needed).
2. In `src/App.tsx`, initialise the `modelUrl` state to `'/models/your-model.glb'` and `uploadName` to the file name. Alternatively, adapt `FishScene` to select that asset by default.
3. The external asset is rendered by `useGLTF` in `src/components/FishScene.tsx`; the viewer clones it, centres its bounding box and scales its longest dimension to the scene. Adjust the `3.2` scale there if the fish should appear larger or smaller.

The default procedural fish in `src/components/ProceduralBetta.tsx` is composed of separate body, head, scale, gill, skeleton and fin groups. Its anatomical slider, highlights and palette controls work with the procedural model. An uploaded GLB replaces that model, so palette recolouring and per-layer controls are not applied to external meshes automatically.

## Project structure

```text
src/
  App.tsx
  components/
    AquariumBackdrop.tsx
    CameraRig.tsx
    FishScene.tsx
    HudOverlay.tsx
    ProceduralBetta.tsx
  data/
    sectionsData.ts
```

The renderer adapts pixel ratio for high-density screens, responds to viewport resizes through React Three Fiber, and reports WebGL context loss/restoration in the HUD.
