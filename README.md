# The Hubble Tension — PCS181 Interactive Project

This updated version fills the designated information boxes with the wording from the user's updated 12-page project document. The website's existing layout, interactive simulator and demonstrations have been retained.

## Files

- `index.html` — website structure and project explanations
- `style.css` — visual design, responsive layouts and animations
- `script.js` — simulator, graphs, tabs, navigation and visual demonstrations
- `assets/` — reserved for optional additional images

## Run locally

1. Download and unzip the project.
2. Open `index.html` in a modern browser.
3. For the best experience, use Chrome, Firefox, Safari or Edge.

## Publish with GitHub Pages

1. Create a public GitHub repository.
2. Upload `index.html`, `style.css`, `script.js`, `README.md` and the `assets` folder (if used) to the repository root.
3. Open the repository's **Settings**.
4. Select **Pages** in the left sidebar.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select the `main` branch and `/ (root)` folder, then save.
7. GitHub Pages will publish the website. The public URL will appear in the Pages settings.

## Simulator behaviour

- Local-universe value: 70.0–76.0 km/s/Mpc (default 73.0)
- CMB-inferred value: 67.0–68.0 km/s/Mpc (default 67.5)
- Discrepancy: absolute difference between the two values

The correction experiment applies a hypothetical numerical adjustment to one selected value. It is a comparison tool only, not a physical cosmology model.

## Scientific visualizations

The CMB-style map, Cepheid light curve and supernova animation are illustrative visualizations, not observational datasets. The website uses no external JavaScript libraries and requires no backend, API key or build step.
