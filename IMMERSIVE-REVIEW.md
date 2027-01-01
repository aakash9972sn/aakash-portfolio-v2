# Kinetic Studio review
This staged revision uses original procedural 3D geometry, original Blender rendering, motion-estimated interpolation and indexed WebP frame sheets. It is not copied from the reference portfolio; the reference informed scroll-controlled cinematics and live 3D. The existing application data and IDs remain intact. No audio is embedded.

Test Centre has film-inspired depth/interactive controls for the archive and an intentionally restrained exam runner. Browser-local calculator is a practice helper, not the official GATE calculator. Actual question/answer data is unchanged.

To regenerate the silent film from source: from the repository root, set `KINETIC_DEST="$PWD/art/film" KINETIC_FRAMES=33 blender -b -t 6 -P scripts/render-kinetic.py`, then `python scripts/package-film.py`. The deployment includes the WebP atlas and manifest, not raw PNG intermediates. The 3D view gracefully projects the same scene via Canvas2D when WebGL is unavailable.
