// Fizzwick the moth tailor and the tent. The dragon stands on the round stage in front of the mirror.
const ink = '#2b0d16';
const keeper = `<g class="keeper"><path class="wingL" d="M-30 -96Q-104 -168 -112 -84Q-110 -40 -34 -52Z" fill="#c9a6ff"/><path class="wingL" d="M-30 -58Q-92 -40 -76 6Q-52 18 -26 -28Z" fill="#a67fe8"/><path d="M30 -96Q104 -168 112 -84Q110 -40 34 -52Z" fill="#c9a6ff"/><path d="M30 -58Q92 -40 76 6Q52 18 26 -28Z" fill="#a67fe8"/>${[-1, 1].map(s => `<circle cx="${s * 78}" cy="-92" r="13" fill="#ffd34d"/><circle cx="${s * 78}" cy="-92" r="6" fill="${ink}"/>`).join('')}
  <path d="M-30 0Q-46 -70 -26 -104H26Q46 -70 30 0Q0 10 -30 0Z" fill="#fff1dc"/><path d="M-37 -52Q0 -42 37 -52L30 0Q0 10 -30 0Z" fill="#35b0a0"/><path d="M-14 -38H14V-18Q0 -8 -14 -18Z" fill="#2a8d80"/>
  <path d="M-34 -78Q-62 -70 -60 -44M34 -78Q66 -86 72 -112" stroke="#8a6a9e" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-30 -52Q-50 -40 -44 -20M30 -52Q54 -44 48 -22" stroke="#8a6a9e" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M70 -116L92 -146M74 -112L60 -146" stroke="#c3cad8" stroke-width="6" stroke-linecap="round"/><circle cx="68" cy="-106" r="7" fill="none" stroke="#e8452f" stroke-width="4"/><circle cx="80" cy="-108" r="7" fill="none" stroke="#e8452f" stroke-width="4"/>
  <path d="M-26 -96Q-34 -40 -20 -26M26 -96Q32 -60 22 -34" stroke="#ffe14d" stroke-width="8" fill="none" stroke-linecap="round"/>
  ${[-34, -20, -6, 8, 22, 34].map((x, i) => `<circle cx="${x}" cy="${-102 + (i % 2) * 6}" r="13" fill="${i % 2 ? '#fff' : '#f1e4ff'}"/>`).join('')}
  <path d="M-14 -166Q-20 -208 -52 -212M14 -166Q20 -208 52 -212" stroke="#8a6a9e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-52 -212Q-30 -216 -20 -194M52 -212Q30 -216 20 -194" stroke="#ffd34d" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="-140" rx="38" ry="35" fill="#8a6a9e"/><circle cx="-17" cy="-144" r="17" fill="#fff" stroke="#d98a1f" stroke-width="4"/><circle cx="19" cy="-144" r="17" fill="#fff" stroke="#d98a1f" stroke-width="4"/><g class="look"><circle cx="-11" cy="-143" r="8" fill="${ink}"/><circle cx="25" cy="-143" r="8" fill="${ink}"/><circle cx="-8" cy="-146" r="2.500" fill="#fff"/><circle cx="28" cy="-146" r="2.500" fill="#fff"/></g><path d="M-10 -119Q2 -109 14 -120" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
const bulbs = Array.from({ length: 9 }, (_, i) => { const x = 60 + i * 72.500, y = 58 + Math.sin(i / 8 * Math.PI) * 26; return `<circle cx="${x}" cy="${y + 10}" r="8" fill="${['#ffe14d', '#ff9dc6', '#9ff0d8'][i % 3]}" class="bulb" style="animation-delay:${i * .17}s"/>`; }).join('');
// The dragon goes in as a finished SVG, 480 by 300
export const room = dragon => `<svg class="tent" viewBox="0 0 700 520" role="img" aria-label="Fizzwick's Swag Shop. Your dragon is trying on clothes.">
  <path d="M50 58Q350 118 650 58" stroke="${ink}" stroke-width="3" fill="none"/>${bulbs}
  <ellipse cx="440" cy="268" rx="212" ry="190" fill="#d98a1f"/><ellipse cx="440" cy="268" rx="198" ry="176" fill="#bfe9ee"/><path d="M300 330L470 110M350 372L560 142" stroke="#fff" stroke-width="16" opacity=".5" stroke-linecap="round"/>
  <path d="M-900 440H0Q350 400 700 440H1600V1200H-900Z" fill="#6b2a3c"/>
  <path d="M212 448V474Q440 520 668 474V448Z" fill="#a5152a"/><ellipse cx="440" cy="448" rx="228" ry="34" fill="#e8452f"/><ellipse cx="440" cy="446" rx="196" ry="26" fill="#ffd98a"/>
  <g transform="translate(118 476) scale(1.12)">${keeper}</g>
  <g class="model" data-act="twirl"><rect x="240" y="150" width="400" height="300" fill="transparent"/>${dragon.replace('<svg ', '<svg x="222" y="154" width="478" height="299" ')}</g></svg>`;
