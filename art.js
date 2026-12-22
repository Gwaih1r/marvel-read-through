// Original chapter cover art for Read-Through, drawn as SVG on a 300x400 canvas.
// Each scene shows a chapter's setting or central event. No characters, costumes, emblems or logos.

const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = (n, seed, h = 260, op = .85) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 300).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(r() * 1.3 + .3).toFixed(2)}" fill="#fff" opacity="${(r() * op + .1).toFixed(2)}"/>`; return s; };
function skyline(seed, base, color, { op = 1, min = 20, max = 110, lit = '', litOp = .55 } = {}) {
  const r = rnd(seed); let x = -10, d = `M-10 400V${base}`, win = '';
  while (x < 310) {
    const w = 14 + r() * 26, top = base - min - r() * (max - min);
    d += `H${x.toFixed(0)}V${top.toFixed(0)}H${(x + w).toFixed(0)}V${base}`;
    if (lit) for (let y = top + 6; y < base - 6; y += 9) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (r() < .28) win += `<rect x="${wx.toFixed(0)}" y="${y.toFixed(0)}" width="2.6" height="3.4"/>`;
    x += w + r() * 4;
  }
  return `<path d="${d}V400Z" fill="${color}" opacity="${op}"/>${win ? `<g fill="${lit}" opacity="${litOp}">${win}</g>` : ''}`;
}
const rays = (cx, cy, n, len, color, op, w = 6) => { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; s += `<path d="M${cx} ${cy}L${(cx + Math.cos(a - .04) * len).toFixed(1)} ${(cy + Math.sin(a - .04) * len).toFixed(1)}L${(cx + Math.cos(a + .04) * len).toFixed(1)} ${(cy + Math.sin(a + .04) * len).toFixed(1)}Z"/>`; } return `<g fill="${color}" opacity="${op}">${s}</g>`; };
const grad = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const glow = (id, c, o = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const smoke = (seed, y, color, op) => { const r = rnd(seed); let s = ''; for (let i = 0; i < 14; i++) s += `<circle cx="${(r() * 320 - 10).toFixed(0)}" cy="${(y + r() * 60 - 30).toFixed(0)}" r="${(18 + r() * 30).toFixed(0)}"/>`; return `<g fill="${color}" opacity="${op}">${s}</g>`; };
const embers = (seed, n, color, y0 = 0, y1 = 400) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 300).toFixed(0)}" cy="${(y0 + r() * (y1 - y0)).toFixed(0)}" r="${(r() * 1.8 + .6).toFixed(1)}"/>`; return `<g fill="${color}" opacity=".85">${s}</g>`; };

export const ART = {
  // Prologue: decades of history under searchlights, with flashbulbs going off
  100: () => `<defs>${grad('p0', '#2b1606', '#6b3a10')}${glow('p0g', '#ffd77a', .7)}</defs><rect width="300" height="400" fill="url(#p0)"/>
    <g fill="#ffe7a8" opacity=".16"><path d="M60 330L0 0h40z"/><path d="M240 330L300 30h-35z"/><path d="M150 330L120 0h50z"/></g>
    <circle cx="210" cy="150" r="60" fill="url(#p0g)"/><circle cx="90" cy="210" r="40" fill="url(#p0g)"/>
    ${skyline(3, 330, '#1a0d03', { lit: '#ffcf6a', max: 130 })}
    <g fill="none" stroke="#f3d9a4" stroke-width="1.2" opacity=".5"><path d="M20 360h260M20 368h200M20 376h240"/></g>`,

  // Planet X: a scarred world filling the sky over a dark city, debris raining down
  101: () => `<defs>${glow('p1', '#4ade80', .9)}${grad('p1s', '#021a0e', '#0b3d22')}</defs><rect width="300" height="400" fill="url(#p1s)"/>${stars(70, 7)}
    <circle cx="190" cy="140" r="120" fill="#0d4a2a"/><circle cx="160" cy="105" r="125" fill="url(#p1)" opacity=".6"/>
    <g fill="#052814" opacity=".8"><ellipse cx="150" cy="120" rx="26" ry="16"/><ellipse cx="230" cy="80" rx="16" ry="10"/><ellipse cx="210" cy="190" rx="30" ry="12"/><ellipse cx="110" cy="200" rx="12" ry="7"/></g>
    <g stroke="#b9ffd3" stroke-width="1.6" opacity=".7"><path d="M70 40l-22 40M110 20l-12 26M40 120l-14 24"/></g>
    ${skyline(9, 345, '#020d06', { lit: '#7cf2a6', max: 120 })}`,

  // Disassembled: a great house burning under a red sky
  102: () => `<defs>${grad('p2', '#2a0305', '#a3141b')}${glow('p2f', '#ffb347', .9)}</defs><rect width="300" height="400" fill="url(#p2)"/>
    ${smoke(21, 120, '#1a0204', .55)}${smoke(5, 70, '#3a0508', .45)}
    <g transform="translate(0 -60)"><circle cx="150" cy="250" r="120" fill="url(#p2f)" opacity=".7"/>
    <path d="M40 330V250l20-18v-20h20v8l70-48 70 48v-8h20v20l20 18v80z" fill="#140102"/>
    <g fill="#ffcf5a" opacity=".9"><rect x="80" y="262" width="12" height="18"/><rect x="118" y="262" width="12" height="18"/><rect x="170" y="262" width="12" height="18"/><rect x="208" y="262" width="12" height="18"/><rect x="140" y="292" width="20" height="38"/></g>
    <g fill="#ff7a1a"><path d="M95 250c-10-30 10-40 5-70 20 20 25 45 10 70z"/><path d="M180 240c-8-26 14-36 10-62 18 22 20 44 6 62z" opacity=".9"/><path d="M140 205c-4-20 10-28 8-48 12 16 14 34 4 48z" opacity=".8"/></g>
    </g>${embers(31, 40, '#ffd28a', 40, 330)}<rect y="330" width="300" height="70" fill="#0d0102"/>`,

  // House of M: a flawless city under a red sun, and a reflection that doesn't match
  103: () => `<defs>${grad('p3', '#3d0626', '#c2185b')}${glow('p3g', '#ff8fb8', .9)}</defs><rect width="300" height="230" fill="url(#p3)"/>
    <circle cx="150" cy="120" r="110" fill="url(#p3g)" opacity=".7"/><circle cx="150" cy="130" r="62" fill="#ff5c96"/>
    ${skyline(11, 230, '#2a0418', { lit: '#ffd1e3', max: 140 })}
    <rect y="230" width="300" height="170" fill="#16010b"/>
    <g transform="matrix(1 0 0 -1 0 460)" opacity=".38"><circle cx="150" cy="130" r="62" fill="#ff5c96"/>${skyline(47, 230, '#5a0a33', { max: 120 })}</g>
    <g stroke="#ff9ec4" stroke-width="1.2" opacity=".35"><path d="M0 250h300M20 270h260M50 292h200M0 318h300"/></g>`,

  // Civil War: the Capitol on the horizon, a city split down the middle
  104: () => `<defs>${grad('p4a', '#081a45', '#1d4fb8')}${grad('p4b', '#4a0909', '#c62828')}</defs>
    <path d="M0 0H178L122 400H0Z" fill="url(#p4a)"/><path d="M178 0H300V400H122Z" fill="url(#p4b)"/>
    <g transform="translate(0 -75)"><g fill="#e9eef8" opacity=".9"><path d="M110 230h80v8h-80z"/><path d="M118 230v-26h64v26z" opacity=".7"/><path d="M126 204a24 26 0 0 1 48 0z"/><path d="M148 178h4v-12h-4z"/></g>
    </g>${skyline(5, 330, '#040b20', { max: 70 })}
    <path d="M178 0l-16 70 14 40-22 70 16 50-25 80 8 90" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="bevel"/>
    <g fill="#fff" opacity=".85"><path d="M196 120l9-4 3 9-9 3z"/><path d="M130 205l7-2 1 7-7 1z"/><path d="M186 262l6-5 4 6-6 4z"/></g>`,

  // World War Hulk: a war-scarred ship over a city split by a giant crater
  105: () => `<defs>${grad('p5', '#0b2410', '#3f7a1f')}${glow('p5g', '#a6f55a', .8)}</defs><rect width="300" height="400" fill="url(#p5)"/>
    <g transform="translate(-30 40) scale(1.25)"><path d="M40 90l140-30 70 18-30 14-150 18z" fill="#0a1a0a"/><path d="M60 98l150-22" stroke="#a6f55a" stroke-width="2" opacity=".6"/><circle cx="235" cy="80" r="6" fill="#ffe07a"/><path d="M40 108l-30 6M70 104l-30 8" stroke="#a6f55a" stroke-width="2" opacity=".4"/></g>
    <ellipse cx="150" cy="300" rx="160" ry="80" fill="url(#p5g)" opacity=".9"/>
    ${skyline(15, 320, '#061006', { lit: '#c7ff8a', max: 110 })}
    <path d="M0 360q80-10 150 0t150 0V400H0z" fill="#030803"/><path d="M60 352l30 14 20-10 40 16 26-12 40 12" stroke="#a6f55a" stroke-width="3" fill="none"/>
    ${smoke(9, 300, '#0f2a0f', .45)}`,

  // Secret Invasion: the sky shatters, and green ships wait behind it
  106: () => `<rect width="300" height="400" fill="#160a28"/>
    <g fill="#0d3d1c"><path d="M160 130L20 0h120z"/><path d="M160 130L300 30v100z" opacity=".8"/></g>
    <g fill="#43e07c"><path d="M60 40l24 8-24 8z"/><path d="M220 70l26 8-26 8z" opacity=".8"/><path d="M120 18l18 6-18 6z" opacity=".6"/></g>
    <g stroke="#a5f3b4" stroke-width="1.6" fill="none" opacity=".9"><path d="M160 130L20 0M160 130L300 30M160 130L300 210M160 130L90 400M160 130L0 230M160 130L230 400"/><path d="M110 85l60-10 60 45-30 60-80 20-40-60z"/><path d="M60 45l110 10 120 25 10 130-60 110-130 40-110-60 10-120z" opacity=".5"/></g>
    <g fill="#4ade80"><path d="M160 130l-50-45 60-10z" opacity=".85"/><path d="M160 130l70-10-30 60z" opacity=".5"/><path d="M160 130l-80 20 40 60z" opacity=".35"/></g>
    ${skyline(17, 360, '#08040f', { lit: '#9cf5b5', max: 90 })}`,

  // Dark Reign: one tower over the city, every window lit red
  107: () => `<defs>${grad('p7', '#050505', '#3a0707')}${glow('p7g', '#ff2a2a', .7)}</defs><rect width="300" height="400" fill="url(#p7)"/>
    <g fill="#ff4d4d" opacity=".08"><path d="M150 60L40 400h60z"/><path d="M150 60L260 400h-60z"/></g>
    <circle cx="150" cy="90" r="90" fill="url(#p7g)" opacity=".6"/>
    <path d="M150 40l30 60v260h-60V100z" fill="#0d0d0d"/><path d="M150 40l30 60h-60z" fill="#1c1c1c"/>
    <g fill="#ff2a2a">${Array.from({ length: 22 }, (_, i) => `<rect x="${130 + (i % 4) * 11}" y="${112 + Math.floor(i / 4) * 30}" width="5" height="14" opacity="${.5 + (i * 7 % 5) / 10}"/>`).join('')}</g>
    ${skyline(23, 360, '#080808', { lit: '#b71c1c', max: 80 })}`,

  // Siege: a golden city floating over the plains, already starting to break apart
  108: () => `<defs>${grad('p8', '#2a1a00', '#d4920c')}${glow('p8g', '#ffe08a', .9)}</defs><rect width="300" height="400" fill="url(#p8)"/>
    <circle cx="150" cy="120" r="140" fill="url(#p8g)" opacity=".55"/>
    <path d="M50 190q100 30 200 0l-30 50-40 20-30 40-30-40-40-20z" fill="#2d1c02"/>
    <g fill="#ffd257"><path d="M90 190v-50l8-20 8 20v50z"/><path d="M140 190v-90l10-30 10 30v90z"/><path d="M190 190v-60l8-22 8 22v60z"/><path d="M115 190v-30l6-14 6 14v30z" opacity=".8"/><path d="M170 190v-36l6-14 6 14v36z" opacity=".8"/></g>
    <g fill="#2d1c02"><path d="M120 270l10 8-8 8z"/><path d="M180 285l8 6-7 7z"/><path d="M150 310l6 7-7 5z"/></g>
    <path d="M0 360q150-20 300 0V400H0z" fill="#3b2504"/><path d="M0 372q150-12 300 0" stroke="#7a520e" stroke-width="2" fill="none"/>`,

  // Fear Itself: hammers falling out of a gray sky like meteors
  109: () => `<defs>${grad('p9', '#11171a', '#55656d')}</defs><rect width="300" height="400" fill="url(#p9)"/>
    ${smoke(13, 60, '#1c2428', .5)}
    ${[[60, 60, 1], [180, 30, .8], [250, 140, .65], [110, 170, .9], [30, 220, .55]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) rotate(35) scale(${s})"><path d="M-3 -70h6v60h-6z" fill="#ff9d3b" opacity=".35"/><path d="M-3 -40h6v40h-6z" fill="#ffd28a" opacity=".55"/><rect x="-3" y="0" width="6" height="34" fill="#2b3134"/><rect x="-16" y="30" width="32" height="18" rx="2" fill="#cfd8dc"/></g>`).join('')}
    ${skyline(27, 340, '#0a0e10', { lit: '#ffb36b', max: 100 })}${embers(51, 30, '#ffb36b', 240, 340)}`,

  // Avengers vs. X-Men: a firebird of pure flame coming for Earth
  110: () => `<defs>${grad('p10', '#2a0800', '#bf360c')}${glow('p10g', '#ffd54f', 1)}</defs><rect width="300" height="400" fill="url(#p10)"/>${stars(40, 19, 200, .5)}
    <circle cx="150" cy="150" r="110" fill="url(#p10g)" opacity=".75"/>
    <g transform="translate(20 25)"><g fill="#ffb300"><path d="M150 210c-20-30-60-40-120-90 40 10 70 10 95 30-20-30-30-60-20-100 20 40 35 70 45 100 10-30 25-60 45-100 10 40 0 70-20 100 25-20 55-20 95-30-60 50-100 60-120 90z"/></g>
    <g fill="#fff3c4" opacity=".9"><path d="M150 200c-6-30-6-60 0-110 6 50 6 80 0 110z"/></g>
    <path d="M150 210c-10 40-30 70-60 100 30-10 50-30 60-60 10 30 30 50 60 60-30-30-50-60-60-100z" fill="#ff6f00" opacity=".9"/>
    </g><path d="M-40 400a190 70 0 0 1 380 0z" fill="#1d3a5c"/><path d="M-40 400a190 70 0 0 1 380 0" stroke="#7fc4ff" stroke-width="3" fill="none" opacity=".6"/>`,

  // Ultimate: a second Earth, drawn like a blueprint, with a wave about to hit
  111: () => `<defs>${grad('p11', '#06101c', '#0d2b4a')}</defs><rect width="300" height="400" fill="url(#p11)"/>
    <g stroke="#1e88e5" stroke-width=".7" opacity=".35">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 20} 0V400M0 ${i * 26}H300"/>`).join('')}</g>
    <circle cx="210" cy="100" r="54" fill="none" stroke="#64b5f6" stroke-width="2"/><ellipse cx="210" cy="100" rx="54" ry="18" fill="none" stroke="#64b5f6" stroke-width="1.2" opacity=".7"/><path d="M210 46v108" stroke="#64b5f6" stroke-width="1.2" opacity=".7"/>
    <g transform="translate(0 -70)">${skyline(33, 350, '#040a12', { lit: '#90caf9', max: 110 })}
    <path d="M-10 400V300c40-60 110-90 170-60-40-5-70 15-80 40 30-30 90-30 120 10 20 30 60 40 110 20V400z" fill="#1565c0" opacity=".9"/><path d="M-10 300c40-60 110-90 170-60" stroke="#bbdefb" stroke-width="3" fill="none"/></g>`,

  // Infinity: a fleet descending through a golden breach in space
  112: () => `<defs>${grad('p12', '#12052e', '#3b1a8c')}${glow('p12g', '#ffd54f', .9)}</defs><rect width="300" height="400" fill="url(#p12)"/>${stars(80, 29)}
    <circle cx="150" cy="100" r="120" fill="url(#p12g)" opacity=".55"/>${rays(150, 100, 24, 260, '#ffe082', .14)}
    <g fill="#0b0320">${[[150, 140, 1.2], [90, 110, .8], [215, 105, .9], [60, 170, .6], [245, 175, .65], [130, 200, .5], [185, 215, .5]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -22l14 18 26 6-26 6-14 14-14-14-26-6 26-6z"/>`).join('')}</g>
    <path d="M-40 400a190 60 0 0 1 380 0z" fill="#1b2f5c"/><path d="M-40 400a190 60 0 0 1 380 0" stroke="#ffd54f" stroke-width="2" fill="none" opacity=".7"/>`,

  // Original Sin: Earth rising over the moon, and a chalk outline on the surface
  113: () => `<rect width="300" height="400" fill="#030a14"/>${stars(90, 41, 230)}
    <circle cx="210" cy="110" r="44" fill="#13a8c4"/><path d="M180 90q20-10 30 4t30-2M188 128q18 6 34-6" stroke="#b2f2ff" stroke-width="5" fill="none" opacity=".5"/><circle cx="198" cy="98" r="44" fill="#030a14" opacity=".25"/>
    <g transform="translate(0 -70)"><path d="M0 260q150-30 300 0V480H0z" fill="#6f7b85"/><path d="M0 260q150-30 300 0" stroke="#c5ced6" stroke-width="2" fill="none"/>
    <g fill="#55606a"><ellipse cx="60" cy="300" rx="30" ry="8"/><ellipse cx="240" cy="330" rx="40" ry="10"/><ellipse cx="200" cy="285" rx="14" ry="4"/></g>
    <path transform="translate(20 -45)" d="M110 330c4-8 14-10 18-4l14-12 6 6-12 12 26 2v8l-26 4 10 18-8 4-14-16-14 10-6-6 10-12-10-8z" fill="none" stroke="#f4f8fb" stroke-width="2.2" stroke-linejoin="round" opacity=".9"/></g>`,

  // Axis: the city flipped upside down over itself
  114: () => `<defs>${grad('p14', '#0a0a0a', '#3a0d0d')}</defs><rect width="300" height="400" fill="url(#p14)"/>
    <g transform="matrix(1 0 0 -1 0 200)">${skyline(57, 0, '#e53935', { op: .85, max: 100 })}</g>
    <rect y="196" width="300" height="8" fill="#e53935"/>
    ${skyline(57, 400, '#151515', { lit: '#ef5350', max: 190, min: 120 })}
    <path d="M60 200a90 90 0 0 1 180 0" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M232 186l8 14-16 2z" fill="#fff" opacity=".8"/>`,

  // Secret Wars: two Earths meeting in a blinding flash
  115: () => `<rect width="300" height="400" fill="#12052a"/>${stars(80, 61)}${glow('p15g', '#b9ffd0', 1)}
    <circle cx="150" cy="200" r="150" fill="url(#p15g)" opacity=".75"/>${rays(150, 200, 28, 300, '#ccffdf', .18, 8)}
    <circle cx="70" cy="200" r="88" fill="#0d6b35"/><path d="M30 160q30-20 50 0t40 10M20 230q40 10 70-10" stroke="#9cf5b5" stroke-width="5" fill="none" opacity=".5"/>
    <circle cx="230" cy="200" r="88" fill="#2a0a4a"/><path d="M200 170q30-10 60 10M210 240q30 10 50-10" stroke="#c39bff" stroke-width="5" fill="none" opacity=".5"/>
    <ellipse cx="150" cy="200" rx="10" ry="80" fill="#fff"/>`,

  // Civil War II: an eye in the sky showing a future, and a city split under it
  116: () => `<defs>${grad('p16', '#04163a', '#0d47a1')}${glow('p16g', '#fff59d', .9)}</defs><rect width="300" height="400" fill="url(#p16)"/>
    <circle cx="150" cy="120" r="110" fill="url(#p16g)" opacity=".5"/>
    <g transform="translate(45 50) scale(.8)"><path d="M40 120q110-90 220 0-110 90-220 0z" fill="#fdd835"/><circle cx="150" cy="120" r="36" fill="#0d47a1"/><circle cx="150" cy="120" r="16" fill="#020b1f"/><circle cx="142" cy="112" r="5" fill="#fff"/>
    </g><path d="M150 156L100 400h100z" fill="#fff59d" opacity=".18"/>
    ${skyline(71, 360, '#020b1f', { lit: '#fdd835', max: 100 })}<path d="M150 360v40" stroke="#fdd835" stroke-width="4"/>`,

  // Inhumans vs. X-Men: a poisonous mist rolling through the streets
  117: () => `<defs>${grad('p17', '#00201a', '#00695c')}</defs><rect width="300" height="400" fill="url(#p17)"/>
    ${skyline(77, 330, '#00130f', { lit: '#80deea', max: 140 })}
    <g fill="#4dd0e1" opacity=".55"><circle cx="60" cy="120" r="50"/><circle cx="130" cy="95" r="62"/><circle cx="210" cy="110" r="55"/><circle cx="270" cy="140" r="45"/><rect x="10" y="120" width="290" height="45"/></g><g fill="#b2ebf2" opacity=".35"><circle cx="120" cy="80" r="34"/><circle cx="200" cy="92" r="28"/></g><g stroke="#4dd0e1" stroke-width="2" opacity=".4"><path d="M40 170v40M90 170v70M150 165v50M210 170v80M260 170v40"/></g>${smoke(3, 220, '#26c6da', .25)}${smoke(17, 280, '#4dd0e1', .3)}${smoke(41, 330, '#84ffff', .25)}
    ${embers(23, 50, '#e0ffff', 120, 380)}`,

  // Secret Empire: a dome closing over the city, searchlights sweeping
  118: () => `<defs>${grad('p18', '#030d04', '#1b4d1f')}</defs><rect width="300" height="400" fill="url(#p18)"/>
    <g fill="#c8e6c9" opacity=".12"><path d="M40 340L-20 40h40z"/><path d="M260 340L320 60h-40z"/><path d="M150 340L170 30h30z"/></g>
    ${skyline(83, 340, '#020803', { lit: '#81c784', max: 120 })}
    <path d="M-20 340a170 210 0 0 1 340 0" fill="#4caf50" opacity=".1"/>
    <g fill="none" stroke="#81c784" stroke-width="1.6" opacity=".75"><path d="M-20 340a170 210 0 0 1 340 0"/><path d="M40 340a110 205 0 0 1 220 0"/><path d="M100 340a50 200 0 0 1 100 0"/><path d="M-5 260h310M30 190h240M80 150h140" opacity=".6"/></g>`,

  // Infinity Wars: six gems in the dark, and every hand reaching for them
  119: () => `<defs>${grad('p19', '#140c00', '#4a2c00')}${glow('p19g', '#ffca28', .8)}</defs><rect width="300" height="400" fill="url(#p19)"/>${stars(60, 13)}
    <circle cx="150" cy="190" r="130" fill="url(#p19g)" opacity=".4"/>
    ${[['#ffb300', 150, 110], ['#e53935', 215, 145], ['#7c4dff', 215, 215], ['#43a047', 150, 250], ['#1e88e5', 85, 215], ['#ff7043', 85, 145]].map(([c, x, y]) => `<g transform="translate(${x} ${y})"><circle r="26" fill="${c}" opacity=".25"/><path d="M0 -16l12 7v18l-12 7-12-7v-18z" fill="${c}"/><path d="M0 -16l12 7-12 7-12-7z" fill="#fff" opacity=".35"/></g>`).join('')}
    <path d="M150 180m-30 0a30 30 0 1 0 60 0a30 30 0 1 0-60 0" fill="none" stroke="#ffe082" stroke-width="1.5" opacity=".6"/>`,

  // War of the Realms: ten worlds hanging in the branches of one great tree, frost spreading below
  120: () => `<defs>${grad('p20', '#020c18', '#0a2e4d')}</defs><rect width="300" height="400" fill="url(#p20)"/>${stars(60, 81, 200)}
    <g stroke="#3e6a8a" stroke-width="7" fill="none" stroke-linecap="round"><path d="M150 400V220"/><path d="M150 260c-30-30-70-40-100-90M150 250c30-30 70-40 100-90M150 220c-10-40-30-70-30-120M150 220c10-40 30-70 30-120M150 300c-40-10-80 0-120-20M150 300c40-10 80 0 120-20"/></g>
    ${[[50, 170], [250, 170], [120, 100], [180, 100], [30, 280], [270, 280], [150, 60], [90, 140], [210, 140], [150, 160]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 9 ? 13 : 9}" fill="${i === 9 ? '#4fc3f7' : '#80deea'}" opacity="${i === 9 ? 1 : .75}"/>`).join('')}
    <path d="M0 360l30-20 20 14 30-26 30 22 40-30 30 24 40-20 30 18 50-22V400H0z" fill="#b3e5fc" opacity=".9"/>`,

  // House of X: a living island in a bright sea, flowers that open into gateways
  121: () => `<defs>${grad('p21', '#05261d', '#0e5e45')}${glow('p21g', '#ff80ab', .8)}</defs><rect width="300" height="400" fill="url(#p21)"/>
    <circle cx="150" cy="200" r="130" fill="url(#p21g)" opacity=".35"/>
    <g transform="translate(0 -70)"><path d="M30 300q40-90 120-90t120 90z" fill="#0b3d2e"/>
    <g>${[[90, 230, 30], [150, 205, 40], [210, 235, 30], [120, 265, 22], [185, 265, 22]].map(([x, y, r]) => `<g transform="translate(${x} ${y})">${[0, 1, 2, 3, 4, 5].map(i => `<ellipse rx="${r * .42}" ry="${r}" transform="rotate(${i * 60}) translate(0 ${-r * .7})" fill="#ff4081" opacity=".75"/>`).join('')}<circle r="${r * .35}" fill="#ffd6e5"/></g>`).join('')}</g>
    </g><path d="M0 230q150 20 300 0V400H0z" fill="#00838f"/><path d="M0 250q75 10 150 0t150 0M0 275q75 10 150 0t150 0" stroke="#84ffff" stroke-width="1.5" fill="none" opacity=".5"/>`,

  // King in Black: dark tendrils swallowing the Earth while a purple light leaks around the edge
  122: () => `<rect width="300" height="400" fill="#05000c"/>${stars(70, 91)}${glow('p22g', '#7c4dff', 1)}
    <circle cx="150" cy="200" r="150" fill="url(#p22g)" opacity=".6"/><circle cx="150" cy="200" r="92" fill="#1e3a6b"/>
    <g fill="#000" stroke="#000">${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, x = 150 + Math.cos(a) * 200, y = 200 + Math.sin(a) * 200, mx = 150 + Math.cos(a + .4) * 110, my = 200 + Math.sin(a + .4) * 110; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}Q${mx.toFixed(0)} ${my.toFixed(0)} ${(150 + Math.cos(a) * 40).toFixed(0)} ${(200 + Math.sin(a) * 40).toFixed(0)}" stroke-width="${10 + i % 4 * 4}" fill="none" stroke-linecap="round"/>`; }).join('')}</g>
    <circle cx="150" cy="200" r="44" fill="#000"/><path d="M128 194l10 6M172 194l-10 6" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`,

  // Devil's Reign: City Hall at night, red banners down every column
  123: () => `<defs>${grad('p23', '#0d0000', '#4a0000')}${glow('p23g', '#ff1744', .7)}</defs><rect width="300" height="400" fill="url(#p23)"/>
    <circle cx="150" cy="120" r="140" fill="url(#p23g)" opacity=".5"/>
    <path d="M40 160L150 100l110 60z" fill="#1a0000"/><rect x="40" y="160" width="220" height="12" fill="#2a0000"/>
    <g fill="#1f0000">${[56, 92, 128, 164, 200, 236].map(x => `<rect x="${x}" y="172" width="12" height="150"/>`).join('')}</g>
    <g fill="#ff1744">${[71, 107, 143, 179, 215].map(x => `<path d="M${x} 176h16v100l-8-10-8 10z"/>`).join('')}</g>
    <rect x="30" y="322" width="240" height="10" fill="#2a0000"/><rect x="20" y="332" width="260" height="68" fill="#120000"/>
    <g fill="#ff8a80" opacity=".12"><path d="M60 400L0 120h30z"/><path d="M240 400L300 120h-30z"/></g>`,

  // Judgment Day: a vast light in the sky passing sentence on the planet below
  124: () => `<defs>${grad('p24', '#1c120c', '#5d4037')}${glow('p24g', '#ffe082', 1)}</defs><rect width="300" height="400" fill="url(#p24)"/>
    <circle cx="200" cy="150" r="150" fill="url(#p24g)" opacity=".7"/>${rays(200, 150, 30, 360, '#ffe082', .16, 6)}
    <g transform="translate(40 55) scale(1.2)"><path d="M110 70h80M150 40v70M120 70l-14 34h28zM180 70l-14 34h28zM135 112h30" stroke="#fff8e1" stroke-width="3" fill="none" stroke-linejoin="round"/></g>
    <path d="M-60 400a210 110 0 0 1 420 0z" fill="#3e2723"/><path d="M-60 400a210 110 0 0 1 420 0" stroke="#ffd54f" stroke-width="3" fill="none"/>
    ${skyline(97, 400, '#1c120c', { max: 60, min: 10, lit: '#ffd54f' })}`,

  // Fall of X: the island burning, its flowers collapsing, embers everywhere
  125: () => `<defs>${grad('p25', '#120000', '#7f0000')}${glow('p25g', '#ff5252', .9)}</defs><rect width="300" height="400" fill="url(#p25)"/>
    <circle cx="150" cy="260" r="160" fill="url(#p25g)" opacity=".5"/>${smoke(55, 120, '#000', .5)}
    <g transform="translate(0 -70)"><path d="M20 320q40-80 130-80t130 80z" fill="#1a0000"/>
    <g fill="#d50000" opacity=".85">${[[90, 270, 30, 30], [150, 248, 40, -20], [210, 272, 28, 50]].map(([x, y, r, t]) => `<g transform="translate(${x} ${y}) rotate(${t})">${[0, 1, 2, 3, 4].map(i => `<ellipse rx="${r * .36}" ry="${r * .9}" transform="rotate(${i * 72 + 20}) translate(0 ${-r * .6})"/>`).join('')}</g>`).join('')}</g>
    <g fill="#ff6d00"><path d="M80 260c-6-24 8-32 4-54 16 18 18 36 8 54z"/><path d="M170 240c-6-24 10-34 6-58 16 18 18 40 6 58z"/></g>
    </g>${embers(71, 60, '#ffab40', 40, 330)}<path d="M0 250q150 20 300 0V400H0z" fill="#0a0000"/>`,

  // Blood Hunt: the sun swallowed by darkness at midday, a blood-red sky and bats pouring over the city
  126: () => `<defs>${grad('p26', '#0a0206', '#7a0c16')}${glow('p26g', '#ff5252', 1)}</defs><rect width="300" height="400" fill="url(#p26)"/>
    <circle cx="150" cy="105" r="120" fill="url(#p26g)" opacity=".55"/>${rays(150, 105, 36, 150, '#ff8a80', .12, 5)}
    <circle cx="150" cy="105" r="48" fill="#ffcdd2" opacity=".9"/><circle cx="150" cy="105" r="44" fill="#050003"/>
    <g fill="#050003">${[[70, 70, 1], [230, 60, .8], [205, 120, .6], [95, 150, .7], [40, 200, .9], [260, 175, .75], [128, 205, .55], [180, 230, .65], [75, 245, .5], [240, 250, .5]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c-6-8-16-10-26-6 6 2 8 6 8 10-6-4-12-2-16 2 8 0 12 4 14 10 6-6 14-8 20-6 6-2 14 0 20 6 2-6 6-10 14-10-4-4-10-6-16-2 0-4 2-8 8-10-10-4-20-2-26 6z"/>`).join('')}</g>
    ${skyline(126, 400, '#050003', { max: 120, min: 30, lit: '#ff5252', litOp: .45 })}`
};

// Second pass: more literal scenes for the chapters whose first drawings were too abstract.
const spire = (x, base, h, color) => `<path d="M${x - 14} ${base}V${base - h * .55}h6v-${h * .15}h4v-${h * .12}h3v-${h * .1}h2v-${h * .08}l1 -${h * .1}l1 ${h * .1}v${h * .08}h2v${h * .1}h3v${h * .12}h4v${h * .15}h6V${base}z" fill="${color}"/>`;
Object.assign(ART, {
  // Prologue: stacks of old front pages and a press camera flash over a vintage skyline
  100: () => `<defs>${grad('q0', '#2b1606', '#7a4512')}${glow('q0g', '#fff2c4', 1)}</defs><rect width="300" height="400" fill="url(#q0)"/>
    <g fill="#ffe7a8" opacity=".14"><path d="M60 300L0 0h40z"/><path d="M240 300L300 30h-35z"/></g>
    ${skyline(3, 260, '#1a0d03', { lit: '#ffcf6a', max: 120 })}${spire(150, 260, 170, '#1a0d03')}
    <circle cx="220" cy="110" r="70" fill="url(#q0g)" opacity=".8"/>
    <g transform="translate(176 92)"><rect width="70" height="44" rx="5" fill="#1d1208"/><circle cx="35" cy="24" r="14" fill="#3b2a14" stroke="#c9a86a" stroke-width="3"/><circle cx="35" cy="24" r="6" fill="#0d0904"/><rect x="48" y="-26" width="22" height="26" rx="3" fill="#e9e2cf"/><circle cx="59" cy="-13" r="8" fill="#fffbe8"/></g>
    <g transform="translate(150 175) rotate(-8) scale(.8)"><rect width="150" height="110" fill="#efe4c8"/><rect x="10" y="10" width="130" height="16" fill="#2b1d0c"/><rect x="10" y="34" width="60" height="50" fill="#9c8358"/><g fill="#6d5a3a"><rect x="78" y="34" width="62" height="5"/><rect x="78" y="44" width="62" height="5"/><rect x="78" y="54" width="50" height="5"/><rect x="78" y="64" width="62" height="5"/><rect x="10" y="92" width="130" height="5"/></g></g>`,

  // Planet X: a scarred planet looming over the Manhattan skyline, debris already falling
  101: () => `<defs>${glow('q1', '#4ade80', .9)}${grad('q1s', '#021a0e', '#0b3d22')}</defs><rect width="300" height="400" fill="url(#q1s)"/>${stars(70, 7)}
    <circle cx="170" cy="120" r="110" fill="#0d4a2a"/><circle cx="140" cy="90" r="115" fill="url(#q1)" opacity=".6"/>
    <g fill="#052814" opacity=".8"><ellipse cx="130" cy="100" rx="26" ry="16"/><ellipse cx="210" cy="70" rx="16" ry="10"/><ellipse cx="190" cy="170" rx="30" ry="12"/></g>
    <g fill="#b9ffd3">${[[60, 150], [90, 190], [240, 200], [210, 240], [40, 230]].map(([x, y]) => `<path d="M${x} ${y}l6 2-2 6-6-2z"/><path d="M${x + 3} ${y + 1}l-14-26" stroke="#b9ffd3" stroke-width="1.4" opacity=".5"/>`).join('')}</g>
    ${skyline(9, 340, '#020d06', { lit: '#7cf2a6', max: 110 })}${spire(160, 340, 210, '#020d06')}`,

  // Civil War: a blast on the horizon in Stamford, the Capitol, and a city split down the middle
  104: () => `<defs>${grad('q4a', '#081a45', '#1d4fb8')}${grad('q4b', '#4a0909', '#c62828')}${glow('q4g', '#ffb74d', 1)}</defs>
    <path d="M0 0H178L122 400H0Z" fill="url(#q4a)"/><path d="M178 0H300V400H122Z" fill="url(#q4b)"/>
    <circle cx="225" cy="150" r="70" fill="url(#q4g)" opacity=".85"/><path d="M205 175c-20-10-20-40 0-45 0-25 40-25 42 0 20 5 18 35-2 45z" fill="#ffcc80"/><rect x="216" y="172" width="18" height="40" fill="#ffb74d"/><path d="M190 212h60" stroke="#ffe0b2" stroke-width="4"/>
    <g fill="#e9eef8" opacity=".95" transform="translate(-55 -60)"><path d="M110 230h80v8h-80z"/><path d="M118 230v-26h64v26z" opacity=".7"/><path d="M126 204a24 26 0 0 1 48 0z"/><path d="M148 178h4v-12h-4z"/></g>
    ${skyline(5, 330, '#040b20', { max: 70, lit: '#9fb6e8' })}
    <path d="M178 0l-16 70 14 40-22 70 16 50-25 80 8 90" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="bevel"/>`,

  // World War Hulk: a gladiator arena built in the middle of the city, a warship above it
  105: () => `<defs>${grad('q5', '#0b2410', '#3f7a1f')}${glow('q5g', '#a6f55a', .9)}</defs><rect width="300" height="400" fill="url(#q5)"/>
    <g transform="translate(-20 10) scale(1.2)"><path d="M40 90l140-30 70 18-30 14-150 18z" fill="#0a1a0a"/><path d="M60 98l150-22" stroke="#a6f55a" stroke-width="2" opacity=".6"/><circle cx="235" cy="80" r="6" fill="#ffe07a"/></g>
    <g transform="translate(0 -55)">${skyline(15, 250, '#0a1d0a', { lit: '#c7ff8a', max: 90, litOp: .4 })}
    <ellipse cx="150" cy="300" rx="170" ry="70" fill="url(#q5g)" opacity=".8"/>
    <path d="M20 330V250q130-40 260 0v80z" fill="#1a2a12"/><path d="M20 250q130-40 260 0" stroke="#a6f55a" stroke-width="2" fill="none"/>
    <g fill="#0a140a">${Array.from({ length: 11 }, (_, i) => `<path d="M${34 + i * 22} 262h12v18a6 6 0 0 1-12 0z"/><path d="M${34 + i * 22} 296h12v16a6 6 0 0 1-12 0z"/>`).join('')}</g>
    </g><path d="M0 275h300v125H0z" fill="#050b05"/>`,

  // Siege: the golden city hovering over Oklahoma farmland and a small-town water tower
  108: () => `<defs>${grad('q8', '#2a1a00', '#d4920c')}${glow('q8g', '#ffe08a', .9)}</defs><rect width="300" height="400" fill="url(#q8)"/>
    <circle cx="160" cy="100" r="140" fill="url(#q8g)" opacity=".55"/>
    <g transform="translate(10 -40)"><path d="M50 190q100 30 200 0l-30 50-40 20-30 40-30-40-40-20z" fill="#2d1c02"/>
    <g fill="#ffd257"><path d="M90 190v-50l8-20 8 20v50z"/><path d="M140 190v-90l10-30 10 30v90z"/><path d="M190 190v-60l8-22 8 22v60z"/><path d="M115 190v-30l6-14 6 14v30z" opacity=".8"/><path d="M170 190v-36l6-14 6 14v36z" opacity=".8"/></g>
    <g fill="#2d1c02"><path d="M120 270l10 8-8 8z"/><path d="M180 285l8 6-7 7z"/></g></g>
    <path d="M0 310q150-14 300 0V400H0z" fill="#5c3c08"/><g stroke="#8a5d12" stroke-width="2" opacity=".8"><path d="M0 330q150-10 300 0M0 350q150-8 300 0M0 372q150-6 300 0"/></g>
    <g fill="#2b1a03" transform="translate(40 230)"><ellipse cx="20" cy="12" rx="22" ry="14"/><path d="M4 22l-6 60M36 22l6 60M12 24l-2 58M28 24l2 58" stroke="#2b1a03" stroke-width="3"/></g>`,

  // Ultimate: a wave taller than the skyline about to swallow the city
  111: () => `<defs>${grad('q11', '#06101c', '#0d2b4a')}</defs><rect width="300" height="400" fill="url(#q11)"/>
    <g stroke="#1e88e5" stroke-width=".7" opacity=".25">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 20} 0V400M0 ${i * 26}H300"/>`).join('')}</g>
    ${skyline(33, 330, '#040a12', { lit: '#90caf9', max: 120 })}${spire(120, 330, 220, '#040a12')}
    <path d="M140 400V180c20-90 140-120 180-70-50-10-80 10-90 50 30-20 70-10 70 30V400z" fill="#1565c0" opacity=".95"/>
    <path d="M140 180c20-90 140-120 180-70" stroke="#e3f2fd" stroke-width="4" fill="none"/>${embers(61, 40, '#bbdefb', 80, 200)}`,

  // Original Sin: a lone house on the moon, Earth in the sky, and a chalk outline by the door
  113: () => `<rect width="300" height="400" fill="#030a14"/>${stars(90, 41, 200)}
    <circle cx="225" cy="70" r="36" fill="#13a8c4"/><path d="M200 60q20-10 30 4t20-2" stroke="#b2f2ff" stroke-width="4" fill="none" opacity=".5"/>
    <path d="M0 200q150-30 300 0V400H0z" fill="#6f7b85"/><path d="M0 200q150-30 300 0" stroke="#c5ced6" stroke-width="2" fill="none"/>
    <g fill="#55606a"><ellipse cx="50" cy="230" rx="30" ry="8"/><ellipse cx="250" cy="250" rx="34" ry="9"/></g>
    <path d="M110 192V150l40-30 40 30v42z" fill="#2c3540"/><path d="M104 152l46-36 46 36" stroke="#c5ced6" stroke-width="3" fill="none"/><rect x="142" y="164" width="16" height="28" fill="#ffd27a"/><rect x="120" y="160" width="12" height="12" fill="#ffd27a" opacity=".7"/>
    <path transform="translate(40 -120)" d="M110 330c4-8 14-10 18-4l14-12 6 6-12 12 26 2v8l-26 4 10 18-8 4-14-16-14 10-6-6 10-12-10-8z" fill="none" stroke="#f4f8fb" stroke-width="2.2" stroke-linejoin="round"/>`,

  // Inhumans vs. X-Men: a glowing cloud bank over the city, crackling with energy
  117: () => `<defs>${grad('q17', '#00201a', '#00695c')}${glow('q17g', '#84ffff', .8)}</defs><rect width="300" height="400" fill="url(#q17)"/>
    <ellipse cx="150" cy="130" rx="170" ry="90" fill="url(#q17g)" opacity=".5"/>
    <g fill="#26c6da" opacity=".75"><circle cx="40" cy="140" r="46"/><circle cx="105" cy="105" r="60"/><circle cx="180" cy="95" r="64"/><circle cx="250" cy="125" r="52"/><rect x="0" y="130" width="300" height="50"/></g>
    <g fill="#b2ebf2" opacity=".5"><circle cx="100" cy="80" r="30"/><circle cx="185" cy="70" r="34"/></g>
    <path d="M140 175l-12 34 14-4-16 40M210 175l-8 24 10-2-12 30" stroke="#e0ffff" stroke-width="3" fill="none" stroke-linejoin="round"/>
    ${smoke(17, 230, '#4dd0e1', .25)}${skyline(77, 340, '#00130f', { lit: '#80deea', max: 120 })}`,

  // Secret Empire: a black dome sealing off Manhattan, flying aircraft carriers patrolling overhead
  118: () => `<defs>${grad('q18', '#06180a', '#2e6b33')}</defs><rect width="300" height="400" fill="url(#q18)"/>
    ${[[200, 70, 1.3], [80, 120, .9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#0a1a0b"><path d="M-60 0h120l-12 12H-48z"/><rect x="-10" y="-14" width="20" height="14"/><circle cx="-36" cy="16" r="10"/><circle cx="36" cy="16" r="10"/><path d="M-50 4h100" stroke="#81c784" stroke-width="1.5"/></g>`).join('')}
    <g transform="translate(0 -60)">${skyline(83, 350, '#020803', { lit: '#81c784', max: 80 })}
    <path d="M20 350a130 150 0 0 1 260 0z" fill="#000" opacity=".92"/><path d="M20 350a130 150 0 0 1 260 0" stroke="#a5d6a7" stroke-width="2" fill="none" opacity=".7"/></g><rect y="290" width="300" height="110" fill="#000"/>
    <g fill="#c8e6c9" opacity=".12"><path d="M10 400L-30 120h30z"/><path d="M290 400L330 120h-30z"/></g>`
});

// Star Wars chapters (301 to 312): original space scenes keyed to each stretch of the timeline.
// No characters, ships, helmets, emblems or logos from the films or comics.
const planet = (id, cx, cy, r, a, b, shade = .55) => `<defs><radialGradient id="${id}" cx=".35" cy=".32" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2=".6"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${shade}"/></linearGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}s)"/>`;
const dunes = (y, color, op = 1, amp = 14) => `<path d="M0 ${y}q50 -${amp} 100 0t100 0t100 0V400H0z" fill="${color}" opacity="${op}"/>`;
const streaks = (seed, n, color, op) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) { const x = r() * 300, y = r() * 220, l = 18 + r() * 40; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(l * .6).toFixed(0)} ${(l * .35).toFixed(0)}"/>`; } return `<g stroke="${color}" stroke-width="1.6" stroke-linecap="round" opacity="${op}">${s}</g>`; };
Object.assign(ART, {
  // The High Republic: a gleaming frontier station over a golden world, light pouring off it
  301: () => `<defs>${grad('s1', '#1b1204', '#7a5a12')}${glow('s1g', '#fff2b8', 1)}</defs><rect width="300" height="400" fill="url(#s1)"/>${stars(60, 301, 220, .7)}
    ${planet('s1p', 150, 470, 230, '#f7d77a', '#8a5a10', .35)}
    <circle cx="150" cy="120" r="120" fill="url(#s1g)" opacity=".55"/>${rays(150, 120, 24, 260, '#fff1c2', .12, 8)}
    <g transform="translate(150 120)"><path d="M-6 -95h12l4 170h-20z" fill="#fff6d8"/><path d="M-3 -120l3 -14 3 14z" fill="#fff"/>
    <ellipse rx="64" ry="14" fill="none" stroke="#fff3c4" stroke-width="5"/><ellipse rx="64" ry="14" fill="none" stroke="#d9a93a" stroke-width="1.5" opacity=".8"/>
    <path d="M-22 40h44l-8 30h-28z" fill="#e8c76a"/><circle r="9" cy="-60" fill="#fff"/><g fill="#d9a93a"><rect x="-36" y="-30" width="72" height="5" rx="2"/><rect x="-26" y="10" width="52" height="4" rx="2"/></g></g>`,

  // Fall of the Jedi: a capital city burning at dusk, smoke columns rising over a stepped tower
  302: () => `<defs>${grad('s2', '#0d1a33', '#c2471c')}${glow('s2g', '#ffb36b', .9)}</defs><rect width="300" height="400" fill="url(#s2)"/>${stars(30, 302, 120, .5)}
    <circle cx="210" cy="230" r="120" fill="url(#s2g)" opacity=".6"/>
    <path d="M90 300V238h20v-22h18v-24h16v-26h12v26h16v24h18v22h20v62z" fill="#120a10"/>
    ${smoke(302, 150, '#2a1420', .55)}${smoke(23, 90, '#3a1a22', .35)}
    ${skyline(302, 330, '#0a0610', { lit: '#ff9a4a', max: 120, litOp: .5 })}${spire(240, 330, 190, '#0a0610')}${spire(48, 330, 150, '#0a0610')}
    ${embers(302, 50, '#ffb36b', 140, 330)}`,

  // Reign of the Empire: a gray city-world under a grid of searchlights, a cold moon above
  303: () => `<defs>${grad('s3', '#05070a', '#2b2f36')}</defs><rect width="300" height="400" fill="url(#s3)"/>${stars(70, 303, 200, .6)}
    ${planet('s3m', 230, 80, 34, '#d7dde6', '#5d6673')}
    <g fill="#c9d3e0" opacity=".1"><path d="M40 330L0 60h30z"/><path d="M110 330L90 40h34z"/><path d="M190 330L200 50h30z"/><path d="M260 330L300 80v40z"/></g>
    ${planet('s3p', 150, 560, 300, '#59606b', '#15181d', .4)}
    <g stroke="#9aa4b2" stroke-width=".8" opacity=".35" fill="none">${Array.from({ length: 9 }, (_, i) => `<ellipse cx="150" cy="560" rx="${300 - i * 30}" ry="${300 - i * 4}"/>`).join('')}${Array.from({ length: 13 }, (_, i) => `<path d="M${-30 + i * 30} 400L150 300"/>`).join('')}</g>
    `,

  // Vader Down: a damaged fighter falling toward a jungle world, smoke trailing behind it
  304: () => `<defs>${grad('s4', '#2a0608', '#7c1a14')}${glow('s4g', '#ff8a50', 1)}</defs><rect width="300" height="400" fill="url(#s4)"/>${stars(40, 304, 160, .6)}
    <path d="M40 40Q120 120 190 200" stroke="#3a1a16" stroke-width="26" stroke-linecap="round" opacity=".7"/><path d="M40 40Q120 120 190 200" stroke="#5a2a20" stroke-width="12" stroke-linecap="round" opacity=".6"/>
    <circle cx="196" cy="206" r="40" fill="url(#s4g)"/><g transform="translate(196 206) rotate(42)"><path d="M-16 -6h28l8 6-8 6h-28z" fill="#1a0a08"/><path d="M-8 -6l-6 -14h8l6 14zM-8 6l-6 14h8l6-14z" fill="#1a0a08"/></g>
    <g fill="#0b2410">${Array.from({ length: 16 }, (_, i) => `<circle cx="${i * 21 - 8}" cy="${306 + (i % 3) * 9}" r="${26 + (i * 7) % 16}"/>`).join('')}</g><rect y="330" width="300" height="70" fill="#061a0a"/>
    <g fill="#0f3a18">${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 27} 400l10-70 10 70z"/>`).join('')}</g>${embers(304, 30, '#ffb07a', 150, 280)}`,

  // Screaming Citadel: a jagged fortress on a crag under a violet moon, every window lit
  305: () => `<defs>${grad('s5', '#0e0418', '#3b1450')}${glow('s5g', '#e0b3ff', .9)}</defs><rect width="300" height="400" fill="url(#s5)"/>${stars(70, 305, 220, .7)}
    <circle cx="80" cy="90" r="80" fill="url(#s5g)" opacity=".5"/>${planet('s5m', 80, 90, 40, '#f1dcff', '#7a3fa0', .5)}
    <path d="M70 400L110 270 130 290 150 200 160 120 172 205 190 180 200 260 230 300 260 400z" fill="#12061c"/>
    <g fill="#12061c"><path d="M150 210l-6-90 6-40 6 40-2 90z"/><path d="M124 270l-4-70 6-24 6 26 0 68z"/><path d="M186 250l2-60 6-20 6 22-4 58z"/></g>
    <g fill="#ffcf6a">${[[154, 150], [152, 172], [128, 230], [191, 214], [168, 240], [140, 300], [205, 290]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="5"/>`).join('')}</g>
    <path d="M0 360q150-30 300 0V400H0z" fill="#07020c"/>`,

  // Target Vader: a rust-orange world caught in a hunter's crosshairs
  306: () => `<defs>${grad('s6', '#140402', '#4a1a08')}</defs><rect width="300" height="400" fill="url(#s6)"/>${stars(80, 306, 400, .6)}
    ${planet('s6p', 150, 200, 92, '#ffae6b', '#6b1e06', .65)}
    <g stroke="#6b1e06" stroke-width="2" fill="none" opacity=".5"><path d="M70 170q80 20 160-6M66 214q86 16 166-4M84 254q66 14 132-2"/></g>
    <g stroke="#ffe2c8" fill="none" opacity=".9"><circle cx="150" cy="200" r="120" stroke-width="2"/><circle cx="150" cy="200" r="60" stroke-width="1.5" stroke-dasharray="6 6"/>
    <path d="M150 50v100M150 250v100M0 200h100M200 200h100" stroke-width="2"/></g><circle cx="150" cy="200" r="4" fill="#ff5a36"/>
    <g fill="#ffe2c8" font-family="monospace" font-size="9" opacity=".7"><text x="20" y="40">LOCK</text><text x="236" y="372">RANGE 4.2</text></g>`,

  // War of the Bounty Hunters: hunters' ships converging on a skiff over amber dunes
  307: () => `<defs>${grad('s7', '#2a1806', '#d8a33a')}${glow('s7g', '#fff0c4', 1)}</defs><rect width="300" height="400" fill="url(#s7)"/>
    <circle cx="210" cy="110" r="90" fill="url(#s7g)" opacity=".7"/><circle cx="210" cy="110" r="30" fill="#fff6dc"/>
    ${dunes(300, '#b97a26', 1, 18)}${dunes(330, '#9a5f18', 1, 12)}${dunes(360, '#7a4610', 1, 10)}
    <g transform="translate(150 250)"><path d="M-40 0h80l-10 10h-60z" fill="#2a1806"/><path d="M-34 -8h68" stroke="#2a1806" stroke-width="2"/><g stroke="#2a1806" stroke-width="1.5">${[-30, -18, -6, 6, 18, 30].map(x => `<path d="M${x} -8v8"/>`).join('')}</g><ellipse cy="26" rx="40" ry="4" fill="#5a3410" opacity=".5"/></g>
    <g stroke="#2a1806" stroke-width="1" opacity=".55" stroke-dasharray="3 4">${[[20, 60], [70, 30], [280, 40], [290, 180], [10, 190]].map(([x, y]) => `<path d="M${x} ${y}L150 240"/>`).join('')}</g>
    <g fill="#2a1806">${[[20, 60], [70, 30], [280, 40], [290, 180], [10, 190]].map(([x, y]) => `<path d="M${x - 7} ${y}l7-4 7 4-7 4z"/>`).join('')}</g>`,

  // Crimson Reign: a crimson nebula curling around a thin crescent world
  308: () => `<defs>${grad('s8', '#12010a', '#5c0a1e')}${glow('s8g', '#ff3d6e', .9)}${glow('s8h', '#ffb3c6', .8)}</defs><rect width="300" height="400" fill="url(#s8)"/>${stars(90, 308, 400, .7)}
    <ellipse cx="110" cy="150" rx="180" ry="80" fill="url(#s8g)" opacity=".55" transform="rotate(-25 110 150)"/><ellipse cx="220" cy="280" rx="150" ry="60" fill="url(#s8g)" opacity=".45" transform="rotate(20 220 280)"/>
    <ellipse cx="160" cy="210" rx="70" ry="30" fill="url(#s8h)" opacity=".35"/>
    <circle cx="170" cy="210" r="78" fill="#1a0208"/><path d="M128 146a78 78 0 1 0 104 120a70 70 0 1 1 -104 -120z" fill="#ff5a82"/>
    ${streaks(308, 10, '#ffc2d2', .25)}`,

  // Hidden Empire: a world turned away from its sun, a lit network glowing across the night side
  309: () => `<defs>${grad('s9', '#05030c', '#1a1030')}${glow('s9g', '#8f7bff', .8)}</defs><rect width="300" height="400" fill="url(#s9)"/>${stars(90, 309, 400, .8)}
    <circle cx="150" cy="210" r="140" fill="url(#s9g)" opacity=".35"/><circle cx="150" cy="210" r="104" fill="#0b0716"/>
    <path d="M220 130a104 104 0 0 1 0 160a120 120 0 0 0 0-160z" fill="#b8adff" opacity=".85"/>
    <g stroke="#a99bff" stroke-width="1.2" fill="none" opacity=".75"><path d="M80 180l30 14 22-20 30 18 24-12M90 240l26-8 20 18 28-6 22 16M120 140l10 34 30 10 4 40 24 14M110 290l20-30 34 4 16-30"/></g>
    <g fill="#d6ceff">${[[80, 180], [110, 194], [132, 174], [162, 192], [186, 180], [116, 232], [136, 250], [164, 244], [186, 260], [160, 224], [130, 290], [150, 260], [184, 264]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g>`,

  // Dark Droids: green signal spreading through circuit traces, one scanning eye at the center
  310: () => `<defs>${grad('s10', '#010806', '#0a2a1c')}${glow('s10g', '#3ddc84', 1)}</defs><rect width="300" height="400" fill="url(#s10)"/>
    <g stroke="#1f6b45" stroke-width="2" fill="none" opacity=".8">${Array.from({ length: 14 }, (_, i) => { const y = 20 + i * 28, x = (i * 53) % 220; return `<path d="M0 ${y}H${x}l14 14H300"/>`; }).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M${18 + i * 34} 0V${60 + (i * 47) % 240}l12 12V400"/>`).join('')}</g>
    <g fill="#3ddc84">${Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 67) % 290 + 5}" cy="${(i * 113) % 380 + 10}" r="2.6"/>`).join('')}</g>
    <circle cx="150" cy="200" r="110" fill="url(#s10g)" opacity=".4"/><circle cx="150" cy="200" r="48" fill="#020d08" stroke="#3ddc84" stroke-width="4"/><circle cx="150" cy="200" r="22" fill="#3ddc84"/><circle cx="150" cy="200" r="8" fill="#eafff3"/>`,

  // Shattered Empire: wreckage half buried in desert sand, more of it still falling out of the sky
  311: () => `<defs>${grad('s11', '#1a140c', '#c98b4a')}${glow('s11g', '#ffd9a0', .9)}</defs><rect width="300" height="400" fill="url(#s11)"/>${stars(30, 311, 120, .5)}
    <circle cx="80" cy="150" r="80" fill="url(#s11g)" opacity=".6"/>
    <g stroke="#ffe3b8" stroke-width="1.6" opacity=".7">${[[200, 40], [240, 90], [150, 70], [270, 150]].map(([x, y]) => `<path d="M${x} ${y}l-30 46"/>`).join('')}</g><g fill="#ffcf8a">${[[170, 86], [210, 136], [120, 116], [240, 196]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>
    ${smoke(311, 250, '#3a2a1a', .4)}
    <path d="M60 330L120 190l40 20-20 120zM150 330l40-110 50 30-30 80z" fill="#2a2016"/><path d="M120 190l40 20-6 14-38-18zM190 220l50 30-4 10-48-28z" fill="#5a4630"/>
    ${dunes(320, '#a86b30')}${dunes(350, '#8a5420', 1, 10)}`,

  // Rise of Kylo Ren: a hilltop compound burning under a red storm, sparks blowing off it
  312: () => `<defs>${grad('s12', '#050101', '#2a0606')}${glow('s12g', '#ff2d2d', 1)}</defs><rect width="300" height="400" fill="url(#s12)"/>
    ${smoke(312, 80, '#3a0a0a', .6)}${smoke(31, 140, '#200404', .6)}
    <path d="M180 0l-20 60 14 8-26 70" stroke="#ff8a8a" stroke-width="2.4" fill="none" opacity=".8"/>
    <circle cx="150" cy="270" r="130" fill="url(#s12g)" opacity=".55"/>
    <path d="M0 330q80-60 150-70t150 40V400H0z" fill="#0a0202"/>
    <g fill="#0a0202"><path d="M110 275h80v-30l-10-12h-60l-10 12z"/><path d="M140 233v-30l10-10 10 10v30z"/></g>
    <g fill="#ff5a2d"><path d="M118 250c-6-20 8-28 4-46 14 16 16 30 8 46z"/><path d="M168 246c-6-22 10-30 6-50 14 16 16 34 6 50z"/><path d="M146 200c-4-16 6-22 3-36 10 12 12 24 6 36z"/></g>
    ${embers(312, 70, '#ff8a50', 60, 300)}`
});

// Star Wars Legends chapters (401 to 407): original scenes, same rules as above.
Object.assign(ART, {
  // Before the Republic: ancient temples on a world circled by a ring of moons
  401: () => `<defs>${grad('l1', '#0d0716', '#2b1a3a')}${glow('l1g', '#c9a0ff', .9)}</defs><rect width="300" height="400" fill="url(#l1)"/>${stars(90, 401, 260, .8)}
    <circle cx="150" cy="120" r="120" fill="url(#l1g)" opacity=".45"/>${planet('l1p', 150, 120, 52, '#efe0ff', '#6a3fa0', .5)}
    <g fill="#e4d2ff">${[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i / 7 * Math.PI * 2; return `<circle cx="${(150 + Math.cos(a) * 92).toFixed(0)}" cy="${(120 + Math.sin(a) * 30).toFixed(0)}" r="${4 + i % 3}"/>`; }).join('')}</g>
    <path d="M0 330q75-40 150-20t150-10V400H0z" fill="#120a1c"/>
    <g fill="#120a1c"><path d="M60 320V270h14v-16h12v-14h10v14h12v16h14v50z"/><path d="M190 316v-38h12v-14h10v-12h8v12h10v14h12v38z"/></g>
    <g fill="#c9a0ff" opacity=".8"><rect x="88" y="290" width="6" height="10"/><rect x="214" y="290" width="5" height="9"/></g>`,

  // Old Republic: two fleets of old sailing-shaped starships trading fire over a molten world
  402: () => `<defs>${grad('l2', '#140402', '#3a1206')}${glow('l2g', '#ff8a3d', 1)}</defs><rect width="300" height="400" fill="url(#l2)"/>${stars(60, 402, 400, .6)}
    <circle cx="150" cy="420" r="200" fill="url(#l2g)" opacity=".6"/>${planet('l2p', 150, 470, 210, '#ffb36b', '#5a1604', .3)}
    <g stroke="#ffd2a8" stroke-width="1.4" opacity=".7">${[[70, 120, 220, 170], [90, 180, 210, 140], [60, 220, 230, 230]].map(([a, b, c, d]) => `<path d="M${a} ${b}L${c} ${d}"/>`).join('')}</g>
    <g fill="#1a0602">${[[50, 110, 1], [70, 180, 1], [45, 220, 1], [240, 165, -1], [225, 135, -1], [250, 230, -1]].map(([x, y, f]) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-18 0h30l8-5-8-5h-30z"/><path d="M-6 -10l6-16 4 16z"/></g>`).join('')}</g>`,

  // Rise of the Empire: a temple city at night with a hooded watcher's silhouette in red light
  403: () => `<defs>${grad('l3', '#060a14', '#14223a')}${glow('l3g', '#ff4040', .8)}</defs><rect width="300" height="400" fill="url(#l3)"/>${stars(50, 403, 180, .6)}
    <circle cx="230" cy="90" r="40" fill="#cfd8e6" opacity=".85"/>
    ${skyline(403, 340, '#04070e', { lit: '#8fb3ff', max: 140 })}${spire(150, 340, 230, '#04070e')}
    <circle cx="150" cy="260" r="110" fill="url(#l3g)" opacity=".35"/>`,

  // Rebellion: a battered rebel base carved into an ice ridge, shuttle lights coming in at dusk
  404: () => `<defs>${grad('l4', '#1a0505', '#5a1414')}${glow('l4g', '#ffb0a0', .8)}</defs><rect width="300" height="400" fill="url(#l4)"/>${stars(60, 404, 200, .7)}
    <circle cx="80" cy="100" r="60" fill="url(#l4g)" opacity=".5"/>
    <path d="M0 300L60 220 120 260 190 190 300 280V400H0z" fill="#e9eef5"/><path d="M0 330L80 270 160 300 240 250 300 300V400H0z" fill="#c4ccd8"/>
    
    <g fill="#ffd27a">${[[60, 140], [100, 160], [140, 175]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/><path d="M${x} ${y}l-16 -8" stroke="#ffd27a" stroke-width="1" opacity=".5"/>`).join('')}</g>`,

  // New Republic: a new capital city rising under clear teal skies, one shadowy fleet on the horizon
  405: () => `<defs>${grad('l5', '#06201f', '#4fd1c5')}${glow('l5g', '#eafffb', .9)}</defs><rect width="300" height="400" fill="url(#l5)"/>
    <circle cx="220" cy="110" r="70" fill="url(#l5g)" opacity=".7"/><circle cx="220" cy="110" r="22" fill="#f4fffd"/>
    <g fill="#0a2e2c" opacity=".7">${[[30, 60], [60, 52], [90, 64], [45, 80]].map(([x, y]) => `<path d="M${x} ${y}h20l4 3-4 3h-20z"/>`).join('')}</g>
    ${skyline(405, 330, '#0a2e2c', { lit: '#c8fff7', max: 120, litOp: .5 })}${spire(110, 330, 200, '#0a2e2c')}<rect y="330" width="300" height="70" fill="#062220"/>`,

  // New Jedi Order: living, coral-like invasion ships blooming out of the dark
  406: () => `<defs>${grad('l6', '#060a02', '#1f2a0a')}${glow('l6g', '#a3d14f', .9)}</defs><rect width="300" height="400" fill="url(#l6)"/>${stars(70, 406, 400, .6)}
    <circle cx="150" cy="200" r="150" fill="url(#l6g)" opacity=".3"/>
    <g fill="#3a4a14" stroke="#a3d14f" stroke-width="1.5">${[[150, 190, 60], [70, 290, 34], [240, 110, 28], [230, 300, 22]].map(([x, y, r]) => `<path d="M${x - r} ${y}c0-${r} ${r * .4}-${r * 1.2} ${r}-${r * .9}c${r * .7} ${r * .2} ${r} ${r * .6} ${r} ${r * .9}s-${r * .5} ${r}-${r} ${r}-${r}-${r * .3}-${r}-${r}z"/>`).join('')}</g>
    <g fill="#d8ff8a">${[[150, 190], [70, 290], [240, 110], [230, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`,

  // Legacy: a scarred, red-lit world far in the future with a lone ship running from it
  407: () => `<defs>${grad('l7', '#0c0208', '#2a0a1a')}${glow('l7g', '#ff5fa2', .9)}</defs><rect width="300" height="400" fill="url(#l7)"/>${stars(90, 407, 400, .7)}
    <circle cx="150" cy="300" r="170" fill="url(#l7g)" opacity=".45"/>${planet('l7p', 150, 330, 130, '#ff9cc6', '#4a0a24', .55)}
    <g stroke="#2a0a1a" stroke-width="3" fill="none" opacity=".6"><path d="M50 300l40 10 30-20 40 16 50-12M70 350l50-10 40 14 50-6"/></g>
    <g transform="translate(200 120) rotate(-30)"><path d="M-12 0h20l6 4-6 4h-20z" fill="#ffd6e8"/><path d="M-12 4h-30" stroke="#ff5fa2" stroke-width="2" opacity=".7"/></g>`
});

// Ultimate Universe chapters (501 to 504): original scenes, same rules as above.
Object.assign(ART, {
  // Launch: a walled city sealed under a dome, the rest of the world dark around it
  501: () => `<defs>${grad('u1', '#030812', '#0a1a2e')}${glow('u1g', '#3fb6ff', .9)}</defs><rect width="300" height="400" fill="url(#u1)"/>${stars(60, 501, 200, .6)}
    <circle cx="150" cy="250" r="150" fill="url(#u1g)" opacity=".5"/>
    <path d="M40 300a110 110 0 0 1 220 0z" fill="#3fb6ff" opacity=".12"/><path d="M40 300a110 110 0 0 1 220 0" fill="none" stroke="#9fdcff" stroke-width="2.5" opacity=".8"/>
    <g stroke="#9fdcff" stroke-width="1" opacity=".3" fill="none"><path d="M150 190v110M95 205q15 50 15 95M205 205q-15 50-15 95M62 250h176"/></g>
    ${skyline(501, 300, '#06121f', { min: 30, max: 90, lit: '#bfe9ff', litOp: .6 })}
    <path d="M0 300h300v100H0z" fill="#040a14"/><path d="M0 300h300" stroke="#3fb6ff" stroke-width="2" opacity=".6"/>`,

  // Year One: morning breaking over the skyline, a year on
  502: () => `<defs>${grad('u2', '#1f0d02', '#7a3410')}${glow('u2g', '#ffd08a', 1)}</defs><rect width="300" height="400" fill="url(#u2)"/>
    <circle cx="150" cy="290" r="170" fill="url(#u2g)" opacity=".6"/><circle cx="150" cy="290" r="56" fill="#ffc46b"/>${rays(150, 290, 20, 240, '#ffd9a0', .14, 6)}
    ${skyline(502, 330, '#1a0902', { min: 40, max: 150, lit: '#ffb35c', litOp: .5 })}
    <path d="M0 330h300v70H0z" fill="#120601"/>`,

  // Incursion: two worlds overlapping, a rift of light where they touch
  503: () => `<defs>${grad('u3', '#08020c', '#1a0624')}${glow('u3g', '#e05cff', 1)}${glow('u3h', '#5cc8ff', .9)}</defs><rect width="300" height="400" fill="url(#u3)"/>${stars(90, 503, 400, .7)}
    <circle cx="110" cy="190" r="110" fill="url(#u3g)" opacity=".55"/><circle cx="190" cy="210" r="110" fill="url(#u3h)" opacity=".45"/>
    ${planet('u3a', 110, 190, 70, '#f2b8ff', '#5a1470', .55)}${planet('u3b', 190, 210, 70, '#b8e8ff', '#103a5a', .55)}
    <path d="M150 140q-8 30 4 52t-6 58" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>
    ${embers(503, 40, '#f4c8ff', 120, 300)}`,

  // Endgame: a world cracking apart, shards drifting off into the dark
  504: () => `<defs>${grad('u4', '#0a0102', '#240406')}${glow('u4g', '#ff3b3b', 1)}</defs><rect width="300" height="400" fill="url(#u4)"/>${stars(70, 504, 400, .6)}
    <circle cx="150" cy="200" r="150" fill="url(#u4g)" opacity=".45"/>${planet('u4p', 150, 200, 86, '#ff8a6b', '#4a0808', .6)}
    <g stroke="#ffd0b8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".95"><path d="M108 140l30 40-14 30 30 24 10 46"/><path d="M138 180l46-20 20-36"/><path d="M154 234l40-4 22 22"/></g>
    <g fill="#5a1010"><path d="M244 120l18-8 6 16-16 6z"/><path d="M40 260l14-10 10 12-14 8z"/><path d="M230 300l12-4 2 12-12 2z"/><path d="M58 110l10-6 6 10-10 4z"/></g>
    ${embers(504, 60, '#ff7a5c', 80, 340)}`
});

// DC chapters (601 New 52; 700 to 703 Rebirth): original scenes, same rules as above.
Object.assign(ART, {
  // New 52: a bolt of lightning splits the night over a city, the moment the timeline resets
  601: () => `<defs>${grad('d1', '#040a18', '#0b1c3d')}${glow('d1g', '#7cc0ff', 1)}</defs><rect width="300" height="400" fill="url(#d1)"/>${stars(70, 601, 220, .7)}
    <circle cx="160" cy="150" r="170" fill="url(#d1g)" opacity=".45"/>
    <path d="M176 0l-34 92 26 6-44 96 22 4-40 112 86-136-26-4 46-94-28-6 34-70z" fill="#eaf6ff" opacity=".95"/>
    <path d="M176 0l-34 92 26 6-44 96 22 4-40 112 86-136-26-4 46-94-28-6 34-70z" fill="none" stroke="#7cc0ff" stroke-width="8" opacity=".35"/>
    ${skyline(601, 330, '#06101f', { min: 40, max: 160, lit: '#9fd2ff', litOp: .55 })}
    <path d="M0 330h300v70H0z" fill="#030812"/>${embers(601, 30, '#bfe3ff', 60, 320)}`,

  // Prologue: a farm at the edge of a wheat field under a dusk sky, where a lot of origins start
  700: () => `<defs>${grad('d0', '#2a1608', '#a85a1c')}${glow('d0g', '#ffd27a', 1)}</defs><rect width="300" height="400" fill="url(#d0)"/>${stars(30, 700, 140, .5)}
    <circle cx="150" cy="300" r="190" fill="url(#d0g)" opacity=".55"/><circle cx="150" cy="300" r="46" fill="#ffd894" opacity=".9"/>
    <path d="M0 300q75-14 150-6t150-4v110H0z" fill="#3a1c06"/>
    <g fill="#1c0d03"><path d="M196 300v-44l22-18 22 18v44z"/><path d="M180 300v-30h16v30z"/><path d="M226 238l2-26h6l2 18z"/></g>
    <g stroke="#e0a040" stroke-width="1.4" opacity=".55">${Array.from({ length: 46 }, (_, i) => { const x = i * 6.6 + 2; return `<path d="M${x} 400l${(i % 3) - 1} -${70 + (i * 37) % 40}"/>`; }).join('')}</g>
    <path d="M0 400V340q150-26 300 0v60z" fill="#2a1404" opacity=".75"/>`,

  // Rebirth: gold light breaking through a cracked night sky
  701: () => `<defs>${grad('d2', '#0e0a02', '#2a1e06')}${glow('d2g', '#ffd76a', 1)}</defs><rect width="300" height="400" fill="url(#d2)"/>${stars(60, 701, 400, .6)}
    <circle cx="150" cy="190" r="190" fill="url(#d2g)" opacity=".55"/>${rays(150, 190, 28, 260, '#ffe7a0', .12, 6)}
    <g stroke="#fff3c4" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M150 190l-22-48 10-30-16-40"/><path d="M150 190l40-28 30 6 26-34"/><path d="M150 190l-46 30-34-6-30 28"/><path d="M150 190l26 56-8 40 18 44"/></g>
    <circle cx="150" cy="190" r="22" fill="#fff6d6"/>${embers(701, 50, '#ffd76a', 40, 360)}`,

  // Dark Nights: Metal: jagged mountains of dark metal under a red sky, a black sea below
  702: () => `<defs>${grad('d3', '#120208', '#3a0a14')}${glow('d3g', '#ff3048', .9)}${grad('d3m', '#c8ced8', '#2a2c34')}</defs><rect width="300" height="400" fill="url(#d3)"/>
    <circle cx="150" cy="120" r="150" fill="url(#d3g)" opacity=".45"/><circle cx="150" cy="120" r="34" fill="#1a0206"/><circle cx="150" cy="120" r="34" fill="none" stroke="#ff6070" stroke-width="2" opacity=".8"/>
    <path d="M0 300l30-80 24 40 30-110 26 90 22-60 30 120 24-70 20 40 30-130 30 100 34-40v160H0z" fill="url(#d3m)" opacity=".9"/>
    <path d="M0 300l30-80 24 40 30-110 26 90 22-60 30 120 24-70 20 40 30-130 30 100 34-40" fill="none" stroke="#f2f4f8" stroke-width="1.6" opacity=".7"/>
    <path d="M0 320h300v80H0z" fill="#050104"/><g stroke="#ff3048" stroke-width="1" opacity=".35"><path d="M20 336h60M120 350h90M60 368h50M200 378h70"/></g>`,

  // Heroes in Crisis: a lone retreat house in a field at dusk, rain coming down
  703: () => `<defs>${grad('d4', '#0a1a1f', '#1f4650')}${glow('d4g', '#ffe2a8', 1)}</defs><rect width="300" height="400" fill="url(#d4)"/>
    <path d="M0 290q150-24 300 0v110H0z" fill="#0c2228"/>
    <circle cx="150" cy="262" r="80" fill="url(#d4g)" opacity=".4"/>
    <g fill="#061216"><path d="M110 286v-40l40-34 40 34v40z"/><path d="M98 250l52-46 52 46" stroke="#061216" stroke-width="6"/></g>
    <g fill="#ffd994"><rect x="128" y="254" width="10" height="12"/><rect x="162" y="254" width="10" height="12"/></g>
    <g stroke="#9fd6e0" stroke-width="1" opacity=".35">${Array.from({ length: 60 }, (_, i) => { const x = (i * 53) % 310, y = (i * 97) % 380; return `<path d="M${x} ${y}l-6 18"/>`; }).join('')}</g>`
});

// Absolute Universe chapters (801 to 803): original scenes, same rules as above.
Object.assign(ART, {
  // First Wave: a black sun rising over a burnt-orange wasteland, the world remade harder
  801: () => `<defs>${grad('a1', '#0c0a0a', '#3a1406')}${glow('a1g', '#ff5a1f', 1)}</defs><rect width="300" height="400" fill="url(#a1)"/>${stars(40, 801, 180, .5)}
    <circle cx="150" cy="230" r="170" fill="url(#a1g)" opacity=".55"/><circle cx="150" cy="230" r="58" fill="#0a0606"/><circle cx="150" cy="230" r="58" fill="none" stroke="#ffb07a" stroke-width="3"/>${rays(150, 230, 18, 230, '#ff8a4a', .1, 5)}
    <path d="M0 290l40-18 30 10 40-26 36 20 30-12 44 22 38-14 42 18v110H0z" fill="#140604"/>
    <path d="M0 320h300v80H0z" fill="#0a0303"/>${embers(801, 50, '#ff8a4a', 150, 330)}`,

  // Absolute Evil: a violet storm gathering over a broken city, lightning forking down
  802: () => `<defs>${grad('a2', '#07030a', '#2a0a36')}${glow('a2g', '#c03cff', .9)}</defs><rect width="300" height="400" fill="url(#a2)"/>
    <circle cx="150" cy="120" r="170" fill="url(#a2g)" opacity=".5"/>${smoke(802, 80, '#1a0624', .8)}${smoke(803, 130, '#24082e', .6)}
    <path d="M150 90l-14 50 18 4-22 60" stroke="#f0d0ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    ${skyline(802, 320, '#0c0410', { min: 30, max: 140, lit: '#d88cff', litOp: .45 })}
    <path d="M0 320h300v80H0z" fill="#060208"/>`,

  // Crossroads: two roads of green light crossing on a dark plain under a night sky
  803: () => `<defs>${grad('a3', '#030a06', '#06140c')}${glow('a3g', '#2ee06a', .9)}</defs><rect width="300" height="400" fill="url(#a3)"/>${stars(90, 803, 170, .7)}
    <circle cx="150" cy="180" r="150" fill="url(#a3g)" opacity=".45"/>
    <path d="M0 180h300v220H0z" fill="#041008"/><path d="M0 180h300" stroke="#2ee06a" stroke-width="1.5" opacity=".5"/>
    <path d="M-40 400L196 180h10L10 400z" fill="#2ee06a" opacity=".55"/><path d="M340 400L104 180h-10L290 400z" fill="#9ff5bf" opacity=".4"/>
    <circle cx="150" cy="223" r="6" fill="#eafff0"/><circle cx="150" cy="223" r="26" fill="url(#a3g)" opacity=".8"/>${embers(804, 30, '#9ff5bf', 180, 390)}`
});

// Modern chapters 27 to 29 (added Dec. 7, 2026): original scenes, same rules as above.
Object.assign(ART, {
  // One World Under Doom: an iron citadel on a crag over the city, a ring of green sigils turning in the sky
  127: () => `<defs>${grad('m27', '#020a06', '#0d3b1e')}${glow('m27g', '#69f0ae', .9)}</defs><rect width="300" height="400" fill="url(#m27)"/>${stars(40, 127, 160, .5)}
    <circle cx="150" cy="120" r="130" fill="url(#m27g)" opacity=".45"/>
    <g fill="none" stroke="#b9f6ca" opacity=".55"><circle cx="150" cy="120" r="78" stroke-width="2"/><circle cx="150" cy="120" r="64" stroke-width="1" stroke-dasharray="3 6"/><circle cx="150" cy="120" r="92" stroke-width=".8" stroke-dasharray="14 8"/></g>
    <g stroke="#b9f6ca" stroke-width="1.4" opacity=".5">${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, x = 150 + Math.cos(a) * 71, y = 120 + Math.sin(a) * 71; return `<path d="M${(x - 4).toFixed(1)} ${(y - 4).toFixed(1)}l8 8M${(x + 4).toFixed(1)} ${(y - 4).toFixed(1)}l-8 8"/>`; }).join('')}</g>
    <path d="M60 290L95 205L118 228L150 170L182 228L205 205L240 290Z" fill="#071a0f"/>
    <path d="M118 228V180h10v-12h8v-14h8v-12h12v12h8v14h8v12h10v48z" fill="#0b2415"/><path d="M144 142h12v-22l-6-10-6 10z" fill="#0b2415"/>
    <g fill="#69f0ae" opacity=".75"><rect x="139" y="186" width="4" height="7"/><rect x="157" y="186" width="4" height="7"/><rect x="148" y="160" width="4" height="7"/><rect x="148" y="126" width="4" height="6"/></g>
    ${skyline(127, 400, '#030e07', { min: 30, max: 100, lit: '#69f0ae', litOp: .5 })}
    <g stroke="#69f0ae" stroke-width="1" opacity=".35">${[30, 70, 230, 270].map(x => `<path d="M${x} 400V300"/><path d="M${x} 300h14v10h-14z" fill="#0d3b1e"/>`).join('')}</g>`,

  // New Ultimate: the barrier dome over the city splitting open at dawn
  128: () => `<defs>${grad('m28', '#020812', '#0b2a4a')}${glow('m28g', '#3fb6ff', 1)}${glow('m28d', '#ffd08a', .9)}</defs><rect width="300" height="400" fill="url(#m28)"/>${stars(70, 128, 220, .6)}
    <circle cx="150" cy="300" r="170" fill="url(#m28g)" opacity=".4"/><circle cx="150" cy="300" r="70" fill="url(#m28d)" opacity=".8"/>
    <path d="M20 300a130 130 0 0 1 112-129" fill="none" stroke="#9fdcff" stroke-width="2.5" opacity=".85"/><path d="M168 171a130 130 0 0 1 112 129" fill="none" stroke="#9fdcff" stroke-width="2.5" opacity=".85"/>
    <path d="M20 300a130 130 0 0 1 112-129L150 205L168 171a130 130 0 0 1 112 129z" fill="#3fb6ff" opacity=".08"/>
    <path d="M132 171l10 16-6 8 14 10 4-14 14-20" fill="none" stroke="#fff2c4" stroke-width="2" opacity=".9"/>
    <g fill="#9fdcff" opacity=".7"><path d="M138 150l4-10 3 9z"/><path d="M160 140l5-8 1 9z"/><path d="M150 120l3-7 2 7z"/><path d="M128 132l2-6 3 6z"/></g>
    <g stroke="#ffe3a8" stroke-width="1.2" opacity=".35">${rays(150, 172, 18, 120, '#ffe3a8', .1, 4)}</g>
    ${skyline(128, 300, '#06121f', { min: 25, max: 95, lit: '#bfe9ff', litOp: .6 })}
    <path d="M0 300h300v100H0z" fill="#030a14"/><path d="M0 300h300" stroke="#3fb6ff" stroke-width="2" opacity=".55"/>`,

  // Armageddon: a black sky reaching down in tendrils over a burning horizon, meteors falling
  129: () => `<defs>${grad('m29', '#000000', '#3a0d00')}${glow('m29g', '#ff6d00', 1)}${grad('m29h', '#ff9100', '#4a1200')}</defs><rect width="300" height="400" fill="url(#m29)"/>
    <path d="M0 0h300v120q-30 40-60 10t-50 30-40-20-50 40-50-10-50 20z" fill="#000" opacity=".9"/>
    <g fill="none" stroke="#000" stroke-linecap="round">${[[40, 130, 60, 230, 6], [95, 150, 120, 260, 5], [150, 140, 140, 250, 7], [205, 145, 230, 255, 5], [260, 130, 245, 220, 6]].map(([x, y, x2, y2, w]) => `<path d="M${x} ${y}q${(x2 - x) * 2} ${(y2 - y) / 2} ${x2 - x} ${y2 - y}" stroke-width="${w}"/>`).join('')}</g>
    <circle cx="150" cy="330" r="160" fill="url(#m29g)" opacity=".6"/>
    <g stroke="#ffd180" stroke-linecap="round">${[[60, 40, 1.8], [190, 25, 1.4], [250, 70, 1.1], [120, 80, 1]].map(([x, y, w]) => `<path d="M${x} ${y}l-28 50" stroke-width="${w * 2}" opacity=".85"/><circle cx="${x - 30}" cy="${y + 54}" r="${w * 2.4}" fill="#fff3e0"/>`).join('')}</g>
    <path d="M0 330q75-22 150-6t150-8V400H0z" fill="url(#m29h)" opacity=".5"/>
    ${embers(129, 40, '#ffab40', 220, 400)}
    ${skyline(129, 400, '#0a0200', { min: 25, max: 110, lit: '#ff9100', litOp: .5 })}`,

  // Energon Universe: glowing crystals pushing up through a dead moon, a ringed planet behind them
  901: () => `<defs>${grad('e1', '#0b0418', '#3a1250')}${glow('e1g', '#ff4fc3', 1)}${grad('e1c', '#ffd6f3', '#d01f9c')}${grad('e1d', '#ff8adb', '#6a1476')}${grad('e1p', '#6a4a9c', '#1c0f36', 1, 1)}</defs><rect width="300" height="400" fill="url(#e1)"/>${stars(110, 901, 260, .8)}
    <g transform="rotate(-16 218 92)"><path d="M146 92a72 14 0 0 1 144 0" fill="none" stroke="#c9a7ff" stroke-width="3" opacity=".45"/><circle cx="218" cy="92" r="42" fill="url(#e1p)"/><path d="M146 92a72 14 0 0 0 144 0" fill="none" stroke="#e6d4ff" stroke-width="3" opacity=".85"/></g>
    <path d="M0 262l40-26 34 18 46-40 38 32 44-22 40 26 58-24v174H0z" fill="#1d0a30"/>
    <circle cx="150" cy="300" r="150" fill="url(#e1g)" opacity=".55"/>
    <g><path d="M136 340V196l18-34 18 34v144z" fill="url(#e1c)"/><path d="M154 162l18 34v144h-18z" fill="#a3157c" opacity=".45"/>
    <path d="M96 344l-14-92 10-28 18 24 10 96z" fill="url(#e1d)"/><path d="M92 224l18 24 10 96h-14z" fill="#4d0f5c" opacity=".5"/>
    <path d="M186 344l16-108 16-24 10 30-16 102z" fill="url(#e1d)"/><path d="M218 212l10 30-16 102h-10z" fill="#4d0f5c" opacity=".5"/>
    <path d="M56 348l-10-46 8-16 12 14 8 48zM240 348l12-54 12-12 6 18-14 48z" fill="#b0288f"/></g>
    <path d="M0 338q70-20 150-6t150-10v78H0z" fill="#0d0418"/>${embers(901, 34, '#ffb3e8', 180, 350)}`,

  // Massive-Verse: a tiny black hole hanging over a quiet suburb at night
  911: () => `<defs>${grad('v1', '#04060f', '#122348')}${glow('v1g', '#3ec7ff', 1)}</defs><rect width="300" height="400" fill="url(#v1)"/>${stars(120, 911, 270, .85)}
    <circle cx="150" cy="138" r="130" fill="url(#v1g)" opacity=".45"/>
    <g transform="rotate(-14 150 138)" fill="none"><ellipse cx="150" cy="138" rx="116" ry="20" stroke="#3ec7ff" stroke-width="7" opacity=".35"/><ellipse cx="150" cy="138" rx="98" ry="15" stroke="#c9f1ff" stroke-width="4" opacity=".8"/></g>
    <circle cx="150" cy="138" r="50" fill="none" stroke="#e8faff" stroke-width="5"/><circle cx="150" cy="138" r="47" fill="#000"/>
    <g transform="rotate(-14 150 138)" fill="none"><path d="M52 138a98 15 0 0 0 196 0" stroke="#f2fcff" stroke-width="5"/><path d="M34 138a116 20 0 0 0 232 0" stroke="#3ec7ff" stroke-width="4" opacity=".6"/></g>
    <path d="M132 190h36l46 150H86z" fill="#3ec7ff" opacity=".1"/>
    ${skyline(911, 316, '#0a1430', { min: 10, max: 46, lit: '#ffe2a0', litOp: .4 })}
    <g fill="#050a18"><path d="M-6 400V318l34-28 34 28v82zM74 400v-72l40-32 40 32v72zM168 400v-66l32-26 32 26v66zM238 400v-80l36-30 36 30v80z"/><path d="M132 300h9v22h-9zM44 292h8v20h-8z"/></g>
    <g fill="#ffd98a" opacity=".9"><path d="M18 336h16v16H18zM98 344h13v16H98zM118 344h13v16h-13zM194 346h13v14h-13zM262 338h18v16h-18z"/></g>
    <path d="M0 384h300v16H0z" fill="#02040b"/>`
});
