# 0038 – 3D model: check on a real phone

- **Status:** todo (needs the owner's phone)
- **Phase:** 4 (follow-up of 0036, 0037)
- **Depends on:** 0037
- **Estimate:** S

## Goal
The 3D model runs smoothly on a real phone, not only in the cloud
container's emulation.

## Context
Tasks 0030, 0036 and 0037 measured fps only in the cloud container
(SwiftShader = CPU rendering, Pixel 7 emulation, 4× CPU throttling): 0037
≈ 48 fps space view, ≈ 34 fps on the ground at night with stars and
planets, time running. Labels are laid out every frame while time runs and
moved by a CSS transform (`src/pages/orrery/figureLabels.ts`). Requirement 4
of [0037](0037-orrery-planets-and-phone-check.md), moved here because it
needs the owner's device.

## Requirements
1. **Owner:** open `/de/` (the 3D model, start page since task 0044) on a real phone: system view with time
   running, "Earth close up", on the ground at night (e.g. `?d=2028-02-21T19:00Z&dist=0.00013&az=40&el=10&desc=1&laz=245&lalt=20&fov=110&place=cologne`,
   Venus and Saturn), the widest view on the ground (same link with
   `fov=200`, task 0040), and say whether it stutters.
2. If it does: lower the per-frame work (e.g. lay out labels every second
   frame while time runs, fewer orbit points, skip the readout / planet
   positions when unchanged) and measure again.

## Acceptance criteria
- [ ] Owner's result recorded here
- [ ] If changed: `npm run check`, build, E2E green; Roadmap updated

## Notes / log
- Task 0040 (wide stereographic view on the ground) measured in the
  container: 31 fps at 110°, 26 fps at 200° (main before: 33–34 fps). The
  cost is SwiftShader's fill of the full-screen dome and ground; a real GPU
  should not notice it – check the 200° view on the phone. If it stutters:
  draw the dome's gradient in one full-screen pass, or lower the pixel
  ratio on the ground.
