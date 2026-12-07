/**
 * Source artwork for the GH-200 app icon (original design: a 3-step workflow
 * pipeline ending in a green check, above the "GH-200" label).
 * @param {{ rounded: boolean, scale?: number }} opts
 *   rounded: draw rounded corners (favicon / "any" icons). Maskable icons are full-bleed.
 *   scale:   shrink artwork towards the centre to keep it inside the maskable safe zone.
 */
export function iconSvg({ rounded, scale = 1 }) {
  const r = rounded ? 112 : 0;
  const t = (1 - scale) * 256;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2b3a8c"/>
      <stop offset="1" stop-color="#0b1020"/>
    </linearGradient>
    <linearGradient id="ok" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3fdc7d"/>
      <stop offset="1" stop-color="#1a9f55"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${r}" fill="url(#bg)"/>
  <g transform="translate(${t} ${t}) scale(${scale})">
    <path d="M128 205 H384" stroke="#8fa3ff" stroke-width="16" stroke-linecap="round"/>
    <circle cx="128" cy="205" r="38" fill="#0b1020" stroke="#8fa3ff" stroke-width="14"/>
    <circle cx="256" cy="205" r="38" fill="#0b1020" stroke="#8fa3ff" stroke-width="14"/>
    <circle cx="128" cy="205" r="12" fill="#8fa3ff"/>
    <circle cx="256" cy="205" r="12" fill="#8fa3ff"/>
    <circle cx="384" cy="205" r="54" fill="url(#ok)"/>
    <path d="M358 206 l18 18 l34 -38" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="256" y="365" text-anchor="middle" font-family="'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" font-weight="800" font-size="96" letter-spacing="-2" fill="#ffffff">GH-200</text>
  </g>
</svg>`;
}
