# MYTHRI PET INDUSTRIES — Workspace Rules

These rules apply across the entire `mythri` workspace for design, 3D engineering, motion choreography, factual integrity, performance, accessibility, and release verification.

## 1. Visual Craft & Brand Direction
- **Always prioritize premium visual quality.** Aim for editorial, international manufacturing brand polish inspired by tactile scroll-driven 3D storytelling (smooth unpacked pacing, studio-lit precision, refined spacing, restrained typography) without copying any reference site's colors, brand, or layouts.
- **Never produce generic template-style layouts.** Avoid Bootstrap grids, cheap gradients, cluttered rounded card walls, cartoonish illustrations, or unnecessary decorations.
- **The bottle is the main character.** Every scene, camera angle, lightformer, and typographic beat centers on the physical silhouette, clarity, refraction, and proportions of transparent PET bottles.
- **Color Harmony (Light Natural Sky Blue & Studio White + Brand Navy/Teal):**
  - Primary high-key studio surfaces: Studio Alabaster `#F6FAFC`, Natural Glacial Sky `#E2EFF6`, Mist Azure `#CBE2F0`.
  - Brand ink & dark studio negative-fill contrast (so clear PET glass pops with razor-sharp Fresnel edges): Midnight Navy `#071521`, Deep Industrial Blue `#123B54`.
  - Specular accents & brand highlights: Bright Teal `#36B8C8`, Deep Crystal Teal `#177F8F` (for accessible text contrast on light surfaces), Ice White `#EAF5F7`, Brushed Silver `#B8C8D4`.
  - Anchor the Contact/Footer chapter in deep Midnight Navy `#071521` / Deep Blue `#123B54` for confident architectural closure and luminous bottle-silhouette contrast.

## 2. Storytelling, 3D & Motion Architecture
- **Scrolling must tell one continuous story:** Single Hero Bottle → Bottle Formation (PET preform → blow-mold morph → cap approaching & attaching) → Instanced Production Rows → Three Individual Product Displays (500 ML, 1 L, 20 L) → About Mythri → Contact & Order Enquiries.
- **Use 3D only where it adds meaningful visual value.** Keep the pinned persistent WebGL `<Canvas>` focused on the hero bottle choreography and transitions; keep editorial typography, contact info, and footer crisp in semantic HTML/CSS.
- **Use GSAP ScrollTrigger for controlled storytelling.** Register plugins once (`ScrollTrigger`, `useGSAP`), animate via scoped refs/`useGSAP`, store continuous scroll progress in mutable refs (never React `setState` per frame), and clean up all triggers/timelines cleanly on unmount.
- **Lenis smooth scroll** (when enabled) must stay synchronized with ScrollTrigger via `gsap.ticker` (`lagSmoothing(0)`) and be completely disabled when `prefers-reduced-motion: reduce` is active.
- **Framework stack:** This project uses Vite + React + TypeScript + Tailwind CSS (no Next.js SSR overhead). Code-split the 3D scene with `React.lazy` + `<Suspense>` so HTML text, navigation, and LCP paint immediately.

## 3. Factual Integrity (Zero Fabrication)
- **Business name:** `MYTHRI PET INDUSTRIES`
- **Category:** PET bottle manufacturing
- **Phone:** `9908846242` (`tel:+919908846242`)
- **Email:** `srinidhiindustries1986@gmail.com` (`mailto:srinidhiindustries1986@gmail.com`)
- **Factory address:** Sy. No. 116, APIIC Industrial Estate, Kusulapuram, Etcherla Mandal, Srikakulam District, Andhra Pradesh, India.
- **Google Maps link:** `https://www.google.com/maps/search/?api=1&query=Mythri+Pet+Industries+Kusulapuram+Etcherla+Srikakulam`
- **Products:** `500 ML PET Bottles`, `1 Litre PET Bottles`, `20 Litre PET Bottles`.
- **Pricing:** Never invent prices — display `"Enquire for Price"` / `"Contact us for pricing"` for all products.
- **Never invent** specifications (gram weight, neck size, dimensions, resin grades), production capacity, certifications (ISO/BIS/FSSAI), awards, client logos, customer testimonials, or team names.
- **Label stylized visuals accurately:** Scene 2 is a stylized manufacturing visualization, not documentary factory machinery. Do not pass stock factory photos off as the real facility.
- **No fake functionality:** No fake checkout, payment gateways, logins, or non-functional enquiry forms. All CTAs link to real `tel:`, `mailto:`, Google Maps, or anchor navigation.

## 4. Modular Code & Replaceable Visual Assets
- Keep components modular, reusable, and single-responsibility (`src/components/`, `src/scenes/`, `src/animations/`, `src/data/`, `src/assets/`). Never collapse the site into one giant component.
- Centralize product catalog copy, business metadata, and visual asset slots in `src/data/brand.ts` and `src/data/products.ts` so temporary procedural 3D models or fallback renders can be replaced with real studio photographs later without redesigning components.
- Store replaceable raster fallback visuals in `public/assets/products/` (with manifest mapping in `src/data/products.ts`).

## 5. Performance, Responsiveness & Accessibility
- **Instancing for repeated bottles:** Scene 3 uses `THREE.InstancedMesh` (one draw call per mesh layer) — never hundreds of separate `<mesh>` components.
- **Resource hygiene:** Memoize procedural `LatheGeometry`/`ExtrudeGeometry`/canvas textures and `.dispose()` manually created resources on unmount. Cap DPR (`dpr={[1, 2]}` desktop, `[1, 1.5]` mobile).
- **Mobile & low-power optimization:** Simplify particle counts, bottle instances, and transmission resolution on small screens/touch devices. Ensure zero horizontal overflow across 320 / 375 / 768 / 1024 / 1440+ px.
- **WebGL unavailable & reduced motion:** Provide a real WebGL capability check + ErrorBoundary fallback displaying crisp bespoke studio bottle visuals, and honor `prefers-reduced-motion: reduce` across both CSS, Lenis, GSAP, and R3F.
- **Accessibility (WCAG 2.2 AA targets):** Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), logical heading order (`h1` → `h2` → `h3`), visible keyboard focus rings, >=4.5:1 text contrast (use `#177F8F` / `#0A2233` on light surfaces, `#EAF5F7` / `#7ADCE8` on `#071521` dark surfaces), >=44×44px touch targets, and meaningful alt text.
- **Preserve existing working functionality** on all future edits. Never delete or overwrite existing files without understanding their purpose.

## 6. Verification & Honesty
- Run TypeScript check (`npx tsc --noEmit`) and production build (`npm run build`) and fix all errors before finishing.
- Test actual browser rendering across desktop, tablet, and mobile viewports when browser tooling is available; inspect scroll scenes, buttons, `tel:`/`mailto:`/Maps links, missing assets, and console errors.
- Report honestly what was executed and verified vs what could not be tested due to environment limits. Never claim an untested check passed.
