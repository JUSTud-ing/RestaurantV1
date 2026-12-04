# Kake Di Hatti — The Table

A static, responsive restaurant website concept for Kake Di Hatti in Muzaffarpur. Saffron, chilli red, editorial typography, and an interactive rotating glass table form the visual identity.

The lower page uses a cinematic tandoor story, a staggered editorial menu with a full-width naan feature, shared-feast imagery, and a green linen-inspired closing section with the address set inside a ceramic plate. These layouts live in `dist/experience.css`; the glass-table hero remains in `dist/styles.css`. CSS scroll-linked image motion progressively enhances browsers that support it and respects reduced-motion preferences.

## Mobile composition

`dist/mobile.css` is loaded only at widths of 800px and below. It gives the hero normal document flow, centres a viewport-sized plate using the actual carousel geometry, separates the swipe hint and full-width controls, wraps the four brand-strip phrases into two rows, and makes all menu filters visible in a two-column grid. Navigation and menu controls have at least 44px touch targets. Phone dialogs use a bottom-sheet layout, and the address plate grows with its text. Desktop layout rules are unchanged.

Touch swipes have a shorter deliberate activation distance; vertical gestures release capture so native page scrolling continues. The table geometry updates on resize and element resize. Touch devices skip the decorative photo parallax.

## Run locally

From this folder, run `python3 -m http.server 4173 --bind 127.0.0.1 --directory dist` and visit http://127.0.0.1:4173.

No build step or runtime dependencies. HTML, CSS, JavaScript, fonts and images are local. Hosting configuration is in `.openai/hosting.json`.

## Validation

`node --check dist/app.js` and `node scripts/check-interactions.mjs` pass. The interaction check exercises the actual application code against a minimal DOM fixture: carousel wrapping, thumbnail selection, keyboard controls, touch swipe thresholds, cancelled gestures, drag and scroll behaviour, filters, dialog contents, mobile navigation, and asset/anchor integrity. It also checks plate geometry at 320, 360, 375, 390, 414, 430, 560, 768 and 800px and the mobile stylesheet's desktop boundary. These are source and geometry checks, not browser viewport tests.

The December 4 mobile revision uses the user's supplied desktop and phone screenshots as visual evidence. The user approved browser inspection, but the browser tool still reported a saved origin permission denial for the local preview. Live viewport and browser-console verification therefore remain outstanding. These source-level checks do not substitute for a real-browser review.

## Interaction

- Drag horizontally or swipe the glass table to move to the next dish.
- Use Prev/Next, the dish thumbnails, or focus the table and use Left/Right/Home/End.
- Filter featured dishes, open the full selection, or bring a featured dish back to the table.
- Menu and preview-information dialogs support Escape and restore focus through native dialog behaviour.
- Reduced-motion preferences are respected; no autoplay carousel.
- Directions and telephone links point to the restaurant. Ordering and reservations are not simulated.

## Content and launch handoff

This is an independent design concept. Photography is generated art direction, not actual restaurant photography. Full built-in imagegen prompts and saved image paths are in `food-image-prompts.txt`. Replace illustrative images with approved photography for a commercial launch.

New lifestyle assets: `dist/assets/tandoor-craft.png` and `dist/assets/shared-table.png`. Both are 1536 × 1024 and generated with the built-in imagegen tool; they illustrate craft and sharing without claiming to show this outlet's kitchen, interior or guests.

Brand heritage and vegetarian positioning: https://kakedihatti.com/about and https://kakedihatti.com/ (checked December 3, 2026).

Dish names, address (Mithanpura, opposite Jubba Sahni Park) and public phone (+91 62042 31268): https://www.zomato.com/muzaffarpur/kake-di-hatti-muzaffarpur-locality-muzaffarpur-city/order (checked December 3, 2026). Confirm operational details with the owner before commercial launch. Prices, hours, ratings and booking availability are deliberately not invented. On-page menu descriptions are original editorial copy.

The site uses locally hosted DM Sans and Playfair Display from Google Fonts. Their SIL Open Font License files are included with the assets.
