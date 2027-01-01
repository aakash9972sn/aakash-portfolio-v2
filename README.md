# Signal Atlas — Aakash’s engineering portfolio

The only portfolio homepage in this independent v2 repository is Signal Atlas, built for Aakash. Open the root index.html with a static server. The previously published green v2 design is retained only in repository history; the original aakash-portfolio repository and its study apps are unchanged.

## Design direction
A continuous camera travels across a miniature electronics landscape: silicon, digital logic, analog and embedded systems. The motion is an original Canvas perspective projection with depth sorting, procedural 3D geometry, lights and signal traces. Scroll, numbered chapter controls and optional guided playback control the same state. Keyboard/focus controls work without mouse, and reduced-motion users can advance instantly. The lower editorial gallery retains all six engineering project links, an honest evidence-status label, original portrait, and the canonical study tools. The existing Prism motion layer is reused on enabled actions. Four originally generated concept-art stills supply the cinematic camera plates; the independent 3D-model toggle switches instantly to procedural geometry. No borrowed video, music, personal assets or paid services.

References for the approach, not copied code or assets:
- https://www.youtube.com/watch?v=L5ode88y8is
- https://github.com/vivekmishraishere/yt-portfolio-3d-immersive-7 (seven scroll-led cinematic worlds)
- https://reactbits.dev/get-started/introduction (interaction principles)
- https://www.motionsites.ai/templates/3d (cinematic layout)
- https://github.com/anthropics/skills/tree/main/skills/frontend-design (intentional typography)

The scene art is conceptual, and does not represent real silicon layout, simulation or measured hardware. Original sources in the old portfolio are still the canonical engineering evidence and study applications.

## Reference comparison
The source repository contains seven distinct worlds and one interactive gallery:
- **Small World, Paper Boat, Red Thread:** a continuous sequence of camera stops connected by AI-generated films. Our substrate continues across all chapters, with one scroll-to-camera path rather than a separate object added to a normal landing page.
- **One Take:** one uninterrupted camera move and pointer depth. Our four stations are mathematically projected in real time, with smooth camera interpolation and a touch/mobile layout.
- **Type / Face:** intentional type changes, playful micro-interactions. Our paired sans/serif treatment and chapter accent system stay consistent with the electronics identity.
- **Point of View:** a perspective-dependent spatial experience, with reduced-motion fallback. Our canvas gives a continuous view across separate hardware stations and keyboard-operable chapter selection.
- **One Grain Each:** meaningful particles, scroll-responsive visual narrative. Our signal pulses travel along original circuit traces rather than arbitrary decorative particles.
- **Gallery:** clear direct navigation, named selections and reverse navigation. Our chapter buttons, guided play/pause, project gallery, filters and canonical study links remain independently accessible.
The creator uses Three.js, GSAP, Lenis, AI-generated film and sound; the public repo describes 22–29 MB film streams per world and separate audio. We use lightweight, silent original cinematic stills and a procedural 3D scene to avoid additional paid generators, copied personal assets or heavy per-world video downloads. Source repo has no formal LICENSE file visible, so this implementation does not redistribute its code or media.
