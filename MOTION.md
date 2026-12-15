# Archive motion system
A small progressive enhancement for the existing single-page portfolio. Inspired by the animation and UX principles supplied in the brief: squash/stretch, anticipation, staging, pose-to-pose keyframes, follow-through, ease in/out, arcs, secondary action, timing, exaggerated feedback, depth, appeal, Fitts, Hick, Miller, Doherty, Jakob, Postel, and frequency of use.

- Liquid cursor reveal: local soft mask reveals the orange alternate illustration only while a fine pointer is over a project plate. The real pointer is never replaced.
- 3D page flythrough: a brief perspective arrival on the selected domain heading, after native anchor navigation. No virtual scroll or full-page 3D.
- Object-click momentum: illustration control compresses, releases along an arc and settles. Keyboard activation works.
- Particle disintegration: the M mark briefly scatters into 24 points and reassembles, on explicit replay only.
- Genie scroll: a one-time artwork-only clip/perspective entry as the illustration reaches the viewport. No hidden initial content.
- 3D product slip: bounded pointer-relative perspective tilt of the technical plate, no model download.

Durations: click 280ms; mark 290ms; artwork arrival 270ms; domain heading 240ms; pointer tilt 180ms. Core link activation remains immediate. No animation library, WebGL, or perpetual render loop. Full HTML and screenshots remain unaffected. Reduced motion disables decorative replay controls and cancels animations; visibility changes cancel work. CSS and JavaScript budgets are checked in CI. The browser audit checks reduced-motion controls, mark burst and plate momentum alongside the pre-existing theme and viewport tests. References provided by the user: Raphael Salaja's userinterface.wiki, Disney's The Illusion of Life, Jon Yablonski's Laws of UX and Emil Kowalski's frequency-of-use principle. These effects are intentionally adapted to the archive rather than literal recreations of full-screen showcase effects.
