// CRT Plasma, smooth. Based on ClaudeFolio's CRT Plasma (MIT). The plasma from an early nineties
// demo, on a picture tube: chunky pixels, a short palette from indigo through magenta to amber,
// dithered where one colour meets the next, with scanlines and a slow bright bar rolling down.
//
// Changes from the original, so a fast mouse never makes the app freeze the scene for flashing:
//  1. The pointer's wave fades out while the pointer moves fast (its crests would otherwise sweep
//     each pixel many times a second) into a smooth glow that follows it without crests, and
//     comes back, eased, once it slows.
//  2. The wave reaches half as far (about 140 points instead of 280) with a longer wavelength.
//  3. The plasma is worked out once per 6x6 chunky pixel, in a small buffer, instead of once per
//     screen pixel; the picture pass only adds scanlines, corners and the rolling bar.
import { abs, buffer, clamp, dt, exp, floor, fract, length, max, min, mix, picture, pointers, shader, sin, size, smoothstep, sqrt, table, time, vec2, vec4 } from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// The palette, dark to bright. The pattern runs up it and back down, so it never jumps.
const COLOURS = 8
const PALETTE = table([
  [0.04, 0.02, 0.14, 0],
  [0.1, 0.03, 0.27, 0],
  [0.23, 0.04, 0.4, 0],
  [0.42, 0.05, 0.46, 0],
  [0.64, 0.08, 0.43, 0],
  [0.84, 0.18, 0.34, 0],
  [0.96, 0.4, 0.2, 0],
  [1, 0.68, 0.22, 0],
])

const PIXEL = 6

// Pointer speed, in points a second, where its wave starts to fade and where it is gone.
const CALM_SPEED = 350
const FAST_SPEED = 1000

// One texel holding how calm the pointers are, 0 to 1, eased over a few frames so the wave fades
// in and out instead of switching on and off with each jittery mouse frame.
const calm: Buffer = buffer({ size: [1, 1], float: 16, filter: 'nearest' }, () => {
  let target = 1
  for (const finger of pointers) {
    const moved = length(finger.at - finger.was)
    const speed = moved / max(dt, 0.001)
    // A pointer on its first frame has no real last position.
    const settled = finger.age > 0 ? smoothstep(FAST_SPEED, CALM_SPEED, speed) : 1
    target = min(target, settled)
  }
  const last = calm.at(vec2(0, 0)).x
  // Fades out quickly (so a fast flick never flashes) and back in gently.
  const rate = target < last ? 14 : 3
  return vec4(mix(last, target, 1 - exp(-dt * rate)), 0, 0, 1)
})

// The plasma, one texel per chunky pixel: the colour, before the tube's shading.
const plasma: Buffer = buffer({ scale: 1 / PIXEL, filter: 'nearest' }, p => {
  const qx = p.cell.x
  const qy = p.cell.y
  const x = qx * PIXEL
  const y = qy * PIXEL
  const t = time * 0.32

  // Four waves: across, up, on the diagonal, and round a centre that wanders.
  const cx = x - size.x * (0.5 + 0.3 * sin(t * 0.43))
  const cy = y - size.y * (0.5 + 0.3 * sin(t * 0.31 + 2))
  let wave = sin(x / 97 + t) + sin(y / 71 - t * 0.8) + sin((x + y) / 131 + t * 0.6) + sin(sqrt(cx * cx + cy * cy) / 83 - t * 1.3)

  // Each pointer adds a wave of its own while it moves calmly, and a press a ring.
  const easy = calm.at(vec2(0, 0)).x
  let ring = 0
  for (const finger of pointers) {
    const here = clamp(finger.age / 0.4, 0, 1) * (1 - clamp(finger.gone / 0.9, 0, 1))
    const dx = x - finger.at.x
    const dy = y - finger.at.y
    const d = sqrt(dx * dx + dy * dy)
    // Calm: rings of crests. Fast: a smooth glow with no crests, which lifts each spot once as
    // it passes and so never counts as flashing; the two blend as the pointer speeds up.
    const ripple = (1.3 + 0.9 * finger.down) * sin(d / 44 - time * 2.6) * exp(-d / 140)
    const glow = 1.1 * exp(-(d * d) / (110 * 110))
    wave = wave + here * mix(glow, ripple, easy)
    ring = max(ring, finger.down * exp(-finger.age * 1.4) * clamp(1 - abs(d - finger.age * 500) / 30, 0, 1))
  }

  // Up the palette and back, with a two by two dither where one colour meets the next.
  const tone = fract(wave * 0.11 + time * 0.015)
  const rise = 1 - abs(2 * tone - 1)
  const evenX = fract(qx * 0.5) < 0.25
  const evenY = fract(qy * 0.5) < 0.25
  const dither = evenX ? (evenY ? 0.125 : 0.625) : evenY ? 0.875 : 0.375
  const step = clamp(floor(rise * (COLOURS - 1) + dither + ring * 2.5), 0, COLOURS - 1)
  return PALETTE.at(step)
})

// The tube: each row of pixels has a dark gap under it, the corners fall off, and a faint bright
// bar rolls slowly down the glass.
const tube = picture(p => {
  const ink = plasma.at(vec2(floor(p.point.x / PIXEL), floor(p.point.y / PIXEL)))
  const gap = fract(p.point.y / PIXEL) < 0.3 ? 0.62 : 1
  const ux = p.point.x / size.x - 0.5
  const uy = p.point.y / size.y - 0.5
  const corner = 1 - 0.9 * (ux * ux + uy * uy)
  const bar = 1 + 0.12 * smoothstep(0.86, 1, 1 - abs(2 * fract(p.point.y / size.y + time * 0.04) - 1))
  const level = 0.9 * gap * corner * bar
  return vec4(min(ink.x * level, 1), min(ink.y * level, 1), min(ink.z * level, 1), 1)
})

export default shader({ fps: 30, passes: [calm, plasma, tube] })
