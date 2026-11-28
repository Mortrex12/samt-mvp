// رسوم SVG محلية (تعمل بدون إنترنت) — خرائط وتضاريس فقط، بلا أي هيئات بشرية.

export function mapSvg() {
  const contours = [0, 1, 2, 3, 4]
    .map((i) => `<ellipse cx="400" cy="140" rx="${70 + i * 42}" ry="${46 + i * 30}" transform="rotate(-18 400 140)" fill="none" stroke="#C59A3F" stroke-opacity="${0.28 - i * 0.04}" stroke-width="1"/>`)
    .join('');
  const contours2 = [0, 1, 2, 3]
    .map((i) => `<ellipse cx="185" cy="425" rx="${50 + i * 40}" ry="${36 + i * 28}" transform="rotate(12 185 425)" fill="none" stroke="#C59A3F" stroke-opacity="${0.26 - i * 0.05}" stroke-width="1"/>`)
    .join('');
  return `
  <svg viewBox="0 0 640 520" class="w-full h-full block" role="img" aria-label="خريطة تكتيكية مبسّطة لمسار الهجرة بين مكة المكرمة والمدينة المنورة (غير مقيسة)" font-family="Cairo, sans-serif">
    <defs>
      <radialGradient id="mbg" cx="55%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFDF8"/><stop offset="1" stop-color="#F6EAD2"/></radialGradient>
      <pattern id="mgrid" width="45" height="45" patternUnits="userSpaceOnUse"><path d="M45 0H0V45" fill="none" stroke="#C59A3F" stroke-opacity=".1"/></pattern>
    </defs>
    <rect width="640" height="520" fill="url(#mbg)"/>
    <rect width="640" height="520" fill="url(#mgrid)"/>
    <path d="M0 40 C60 80 40 160 90 230 S120 380 70 440 S60 500 90 520 L0 520Z" fill="#0284C7" fill-opacity=".07"/>
    <text x="22" y="300" font-size="12" fill="#0284C7" fill-opacity=".7" transform="rotate(-90 22 300)">البحر الأحمر</text>
    ${contours}${contours2}
    <path d="M185 425 C150 340 190 270 255 228 S350 175 398 138" fill="none" stroke="#C59A3F" stroke-width="2.6" stroke-dasharray="7 7" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="28" to="0" dur="2.4s" repeatCount="indefinite"/></path>
    <g>
      <circle cx="172" cy="444" r="4" fill="#475569"/>
      <rect x="182" y="436" width="104" height="22" rx="4" fill="#fff" stroke="#C59A3F" stroke-opacity=".4"/>
      <text x="234" y="451" font-size="11" text-anchor="middle" fill="#0F172A">غار ثور (المسار المعاكس)</text>
    </g>
    <g>
      <circle cx="185" cy="425" r="9" fill="#0F172A"/><circle cx="185" cy="425" r="3" fill="#C59A3F"/>
      <rect x="60" y="392" width="92" height="30" rx="5" fill="#0F172A"/>
      <text x="106" y="412" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">مكة المكرمة</text>
      <text x="108" y="480" font-size="9" fill="#475569" font-family="'Space Mono', monospace" direction="ltr">21.4225° N, 39.8262° E</text>
    </g>
    <g data-map-pin>
      <circle cx="400" cy="138" r="22" fill="#C59A3F" fill-opacity=".18"><animate attributeName="r" values="14;28;14" dur="2.6s" repeatCount="indefinite"/><animate attributeName="fill-opacity" values=".3;0;.3" dur="2.6s" repeatCount="indefinite"/></circle>
      <circle cx="400" cy="138" r="10" fill="#fff" stroke="#C59A3F" stroke-width="3"/><circle cx="400" cy="138" r="3.5" fill="#059669"/>
      <rect x="342" y="160" width="116" height="30" rx="5" fill="#0F172A"/>
      <text x="400" y="181" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">المدينة المنورة</text>
      <text x="400" y="204" font-size="9" text-anchor="middle" fill="#475569" font-family="'Space Mono', monospace" direction="ltr">24.5247° N, 39.5692° E</text>
    </g>
    <g transform="translate(590 52)"><circle r="20" fill="#fff" stroke="#C59A3F" stroke-opacity=".5"/><path d="M0 -13 L5 3 L0 0 L-5 3Z" fill="#C59A3F"/><text y="15" font-size="8" text-anchor="middle" fill="#475569" font-family="'Space Mono', monospace">N</text></g>
    <text x="620" y="505" font-size="9" text-anchor="end" fill="#94A3B8" font-family="'Space Mono', monospace" direction="ltr">SCHEMATIC // NOT TO SCALE</text>
  </svg>`;
}

function palm(x, y, s = 1) {
  const fr = [-60, -30, 0, 30, 60]
    .map((a) => `<path d="M0 0 Q${Math.sin((a * Math.PI) / 180) * 14} ${-8 - Math.cos((a * Math.PI) / 180) * 6} ${Math.sin((a * Math.PI) / 180) * 24} ${6 - Math.cos((a * Math.PI) / 180) * 6}" fill="none" stroke="#166534" stroke-width="2.2" stroke-linecap="round"/>`)
    .join('');
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40 Q2 20 0 0" stroke="#7a5a2a" stroke-width="3" fill="none" stroke-linecap="round"/><g>${fr}</g></g>`;
}

export function terrainSvg(labels) {
  const palms = [30, 70, 118, 150, 205, 250, 300, 338, 390, 430, 480, 520, 570, 610]
    .map((x, i) => palm(x, 228 + (i % 3) * 5, 0.8 + (i % 4) * 0.12))
    .join('');
  const tag = (x, y, t, w) =>
    `<g><rect x="${x}" y="${y}" width="${w}" height="20" rx="4" fill="#0F172A" fill-opacity=".78"/><circle cx="${x + 10}" cy="${y + 10}" r="3" fill="#68dba9"/><text x="${x + w / 2 + 4}" y="${y + 14}" font-size="11" text-anchor="middle" fill="#fff" font-family="Cairo, sans-serif">${t}</text></g>`;
  return `
  <svg viewBox="0 0 640 300" class="w-full h-full block" preserveAspectRatio="xMidYMid slice" role="img" aria-label="مشهد طبوغرافي تخطيطي لواحة يثرب والحرتين وجبل أحد (بلا أي هيئات بشرية)">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DC3E6"/><stop offset=".55" stop-color="#F9DFA8"/><stop offset="1" stop-color="#F4C77B"/></linearGradient>
      <linearGradient id="uhud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4745A"/><stop offset="1" stop-color="#7C4A3A"/></linearGradient>
      <linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C79B83" stop-opacity=".7"/><stop offset="1" stop-color="#E7C9A6" stop-opacity=".2"/></linearGradient>
      <radialGradient id="sun"><stop offset="0" stop-color="#FFF6D6"/><stop offset="1" stop-color="#FFF6D6" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="640" height="300" fill="url(#sky)"/>
    <circle cx="470" cy="130" r="90" fill="url(#sun)"/><circle cx="470" cy="130" r="22" fill="#FFF3C4"/>
    <path d="M0 190 L70 150 L130 175 L210 135 L290 170 L360 140 L450 178 L540 145 L640 185 V250 H0Z" fill="url(#far)"/>
    <path d="M60 215 L150 120 L205 150 L260 85 L330 140 L385 110 L470 200 L500 215Z" fill="url(#uhud)"/>
    <path d="M260 85 L282 108 L246 112Z" fill="#fff" fill-opacity=".18"/>
    <path d="M0 215 Q80 190 160 212 T320 214 T480 210 T640 216 V300 H0Z" fill="#3b2f2a"/>
    <path d="M0 232 Q120 218 240 232 T480 230 T640 236 V300 H0Z" fill="#8a6a3a" fill-opacity=".55"/>
    <path d="M0 246 H640 V300 H0Z" fill="#2f6b3f"/>
    ${palms}
    <path d="M0 262 Q160 250 320 262 T640 258 V300 H0Z" fill="#1f4f2f" fill-opacity=".6"/>
    ${tag(268, 70, labels.uhud, 76)}
    ${tag(26, 188, labels.west, 112)}
    ${tag(500, 196, labels.east, 112)}
    ${tag(255, 262, labels.oasis, 128)}
    <rect width="640" height="300" fill="none"/>
  </svg>`;
}
