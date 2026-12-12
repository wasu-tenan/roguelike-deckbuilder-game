// Procedural SVG portraits: one silhouette family per foe, drawn from shapes.
// No image files, no emoji — every figure is vector art generated in code.
const E = (x, y, r = 3.4, c = '#ffe9a8') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const BODY = {
  rat: c => `<ellipse cx="60" cy="78" rx="42" ry="24" fill="${c}"/><circle cx="98" cy="66" r="17" fill="${c}"/>
    <circle cx="90" cy="50" r="9" fill="${c}"/><circle cx="90" cy="50" r="4.5" fill="#d9a0a0"/>
    <path d="M20 84 Q-2 70 4 46" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${E(103,62)}<path d="M112 72 l7 3 -7 3z" fill="#e8e0cc"/><path d="M40 100 l-4 8 M78 100 l4 8" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
  bat: c => `<path d="M60 44 L14 22 L26 52 L8 48 L30 76 L52 66z" fill="${c}"/><path d="M60 44 L106 22 L94 52 L112 48 L90 76 L68 66z" fill="${c}"/>
    <ellipse cx="60" cy="64" rx="17" ry="24" fill="${c}"/><path d="M48 44 l-4-14 12 8zM72 44 l4-14-12 8z" fill="${c}"/>
    ${E(54,58,3,'#ff8a7a')}${E(66,58,3,'#ff8a7a')}<path d="M54 70 l3 7 3-7 3 7 3-7" stroke="#fff" stroke-width="2" fill="none"/>`,
  spider: c => `${[0,1,2,3].map(i=>`<path d="M44 ${58+i*9} Q14 ${44+i*16} 8 ${86+i*7}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M76 ${58+i*9} Q106 ${44+i*16} 112 ${86+i*7}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}
    <ellipse cx="60" cy="76" rx="26" ry="24" fill="${c}"/><circle cx="60" cy="50" r="15" fill="${c}"/>
    ${E(53,48,3,'#ff6b6b')}${E(67,48,3,'#ff6b6b')}${E(60,41,2.4,'#ff6b6b')}<path d="M52 60 l4 8 4-8 4 8 4-8" stroke="#d8d8e0" stroke-width="2" fill="none"/>`,
  acolyte: c => `<path d="M60 18 L88 108 L32 108z" fill="${c}"/><circle cx="60" cy="34" r="15" fill="#cfe0da"/>
    <path d="M44 30 a16 16 0 0 1 32 0 l0 6 -32 0z" fill="${c}"/>${E(54,36,2.8,'#17323a')}${E(66,36,2.8,'#17323a')}
    <ellipse cx="60" cy="46" rx="4" ry="6" fill="#17323a"/><path d="M38 78 q22 10 44 0" stroke="#9fd4d8" stroke-width="4" fill="none"/>`,
  cultist: c => `<path d="M60 14 L92 108 L28 108z" fill="${c}"/><circle cx="60" cy="36" r="14" fill="#e6d7bd"/>
    <path d="M42 34 a18 18 0 0 1 36 0 l4 14 -10-6 -12 8 -12-8 -10 6z" fill="${c}"/>${E(54,38,2.8,'#7ad0ff')}${E(66,38,2.8,'#7ad0ff')}
    <path d="M60 62 q-10 14 0 24 q10-10 0-24" fill="#7ad0ff"/>`,
  sister: c => `<path d="M60 12 L94 108 L26 108z" fill="${c}"/><circle cx="60" cy="34" r="15" fill="#f2e3da"/>
    <path d="M43 40 a17 20 0 0 1 34 0 l2 26 -8-4 -11 6 -11-6 -8 4z" fill="#5a2430"/>${E(54,36,2.8,'#40101c')}${E(66,36,2.8,'#40101c')}
    <path d="M60 66 v22 M50 76 h20" stroke="#ffe9a8" stroke-width="4"/><path d="M30 100 q30 10 60 0" stroke="#9fd4d8" stroke-width="4" fill="none"/>`,
  knight: c => `<path d="M34 108 L38 56 L82 56 L86 108z" fill="${c}"/><rect x="42" y="18" width="36" height="40" rx="9" fill="${c}"/>
    <rect x="48" y="36" width="24" height="5" fill="#241a12"/><path d="M60 18 q16-14 26-6 q-14 2-18 12z" fill="#7a3b2e"/>
    <path d="M88 52 l18 44 -14 8 -14-42z" fill="#6e6e78"/><path d="M22 40 l6 52 M16 52 h14" stroke="#c8c8d2" stroke-width="5"/>`,
  wraith: c => `<path d="M38 108 L40 44 a20 22 0 0 1 40 0 L82 108 L70 96 L60 108 L50 96z" fill="${c}" opacity="0.92"/>
    <circle cx="60" cy="40" r="15" fill="#f6ead0"/>${E(54,40,3,'#5a3d08')}${E(66,40,3,'#5a3d08')}
    <path d="M60 14 q7 9 0 16 q-7-7 0-16" fill="#ffb43c"/><circle cx="60" cy="24" r="4" fill="#ffe9a8"/>`,
  ghoul: c => `<path d="M34 108 Q30 58 52 44 L78 50 Q92 74 88 108z" fill="${c}"/><circle cx="72" cy="38" r="16" fill="${c}"/>
    ${E(66,36,3,'#d8ff9a')}${E(79,36,3,'#d8ff9a')}<path d="M60 50 q12 8 24 0 l-4 8 -5-6 -5 6 -5-6z" fill="#e8e4cc"/>
    <path d="M40 66 Q18 78 14 98 M84 70 Q104 84 106 102" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  pigeon: c => `<ellipse cx="58" cy="72" rx="34" ry="28" fill="${c}"/><circle cx="88" cy="42" r="15" fill="${c}"/>
    <path d="M78 30 a14 14 0 0 1 20 4 l-20 6z" fill="#d4a017"/><path d="M101 44 l13 4 -13 5z" fill="#e08a3c"/>
    ${E(90,40,3,'#1c2430')}<path d="M30 60 Q6 44 2 20 L34 40z" fill="${c}"/><path d="M44 98 v10 M66 98 v10" stroke="#e08a3c" stroke-width="4"/>`,
  gargoyle: c => `<path d="M52 52 L10 24 L22 58 L6 56 L34 84zM68 52 L110 24 L98 58 L114 56 L86 84z" fill="${c}"/>
    <path d="M40 108 L44 56 L76 56 L80 108z" fill="${c}"/><circle cx="60" cy="40" r="17" fill="${c}"/>
    <path d="M46 30 l-8-16 14 8zM74 30 l8-16-14 8z" fill="${c}"/>${E(53,40,3,'#ffd23c')}${E(67,40,3,'#ffd23c')}
    <path d="M50 52 q10 6 20 0" stroke="#3a3d42" stroke-width="3" fill="none"/>`,
  thief: c => `<path d="M60 16 L90 108 L30 108z" fill="${c}"/><circle cx="60" cy="38" r="14" fill="#e8cba8"/>
    <path d="M44 34 a16 16 0 0 1 32 0 l0 5 -32 0z" fill="#4a3421"/><rect x="45" y="36" width="30" height="7" rx="3" fill="#2c2015"/>
    ${E(54,39,2.4,'#ffe9a8')}${E(66,39,2.4,'#ffe9a8')}<circle cx="84" cy="78" r="11" fill="#d4a017"/><path d="M78 70 a8 8 0 0 1 12 0" stroke="#8a6410" stroke-width="3" fill="none"/>`,
  husk: c => `<path d="M60 14 L90 108 L30 108z" fill="${c}"/><ellipse cx="60" cy="38" rx="14" ry="18" fill="#e9ddf0"/>
    <ellipse cx="54" cy="34" rx="3.4" ry="5" fill="#2c1836"/><ellipse cx="66" cy="34" rx="3.4" ry="5" fill="#2c1836"/>
    <ellipse cx="60" cy="50" rx="5" ry="8" fill="#2c1836"/><path d="M40 84 q20-12 40 0" stroke="#cdb4dd" stroke-width="4" fill="none"/>`,
  golem: c => `<path d="M34 108 L36 52 L84 52 L86 108z" fill="${c}"/><path d="M44 52 L48 22 a12 10 0 0 1 24 0 L76 52z" fill="${c}"/>
    <rect x="54" y="8" width="12" height="14" rx="3" fill="#8a6410"/>${E(53,38,3.2,'#ffe9a8')}${E(67,38,3.2,'#ffe9a8')}
    <path d="M36 60 Q14 72 12 96 M84 60 Q106 72 108 96" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M46 78 h28" stroke="#7a5510" stroke-width="5"/>`,
  verger: c => `<path d="M60 16 L90 108 L30 108z" fill="${c}"/><circle cx="60" cy="36" r="14" fill="#e8d8bc"/>
    <rect x="44" y="18" width="32" height="9" rx="3" fill="#33402c"/>${E(54,38,2.8,'#22301c')}${E(66,38,2.8,'#22301c')}
    <circle cx="86" cy="72" r="10" fill="none" stroke="#d4a017" stroke-width="4"/>
    <path d="M86 82 v14 M86 90 h8 M86 96 h7" stroke="#d4a017" stroke-width="4"/>`,
  mother: c => `<path d="M34 104 L42 34 a18 16 0 0 1 36 0 L86 104 Q60 94 34 104z" fill="${c}"/>
    <rect x="52" y="6" width="16" height="16" rx="4" fill="#8a6410"/><circle cx="60" cy="104" r="10" fill="#6e4f08"/>
    ${E(50,52,4,'#3a2a04')}${E(70,52,4,'#3a2a04')}<path d="M44 72 q16 10 32 0" stroke="#6e4f08" stroke-width="5" fill="none"/>
    <path d="M40 88 q20 8 40 0" stroke="#8a6410" stroke-width="4" fill="none"/>
    <path d="M22 30 q-8 30 2 58 M98 30 q8 30-2 58" stroke="#d4a017" stroke-width="4" fill="none" opacity="0.7"/>`,
  wren: () => `<path d="M60 30 L86 108 L34 108z" fill="#31556e"/><circle cx="60" cy="30" r="14" fill="#f0d3ae"/>
    <path d="M45 28 a15 15 0 0 1 30 0 l3 10 -9-5 -9 4 -9-4 -9 5z" fill="#274257"/>
    ${E(55,31,2.6,'#1c2c3a')}${E(65,31,2.6,'#1c2c3a')}
    <path d="M84 58 Q102 44 104 26" stroke="#f0d3ae" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M104 26 v34" stroke="#c9a24b" stroke-width="4"/><circle cx="104" cy="66" r="7" fill="#d4a017"/>
    <path d="M48 74 h24" stroke="#d4a017" stroke-width="5"/>`,
};
export function figure(art, color, cls = '') {
  const draw = BODY[art] || BODY.acolyte;
  return `<svg class="fig ${cls}" viewBox="0 0 120 116" aria-hidden="true">${draw(color)}</svg>`;
}
export const INTENT_ICON = {
  atk: '<svg viewBox="0 0 24 24"><path d="M4 20 L16 8 M14 4 l6 6 -3 1 -4-4z M6 14 l4 4" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
  def: '<svg viewBox="0 0 24 24"><path d="M12 3 l7 3 v6 c0 5-3 8-7 9 c-4-1-7-4-7-9 V6z" fill="currentColor"/></svg>',
  buff: '<svg viewBox="0 0 24 24"><path d="M12 20 V6 M6 11 l6-6 6 6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',
  debuff: '<svg viewBox="0 0 24 24"><path d="M12 4 v14 M6 13 l6 6 6-6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',
  poison: '<svg viewBox="0 0 24 24"><path d="M12 3 q7 9 7 13 a7 7 0 1 1-14 0 q0-4 7-13z" fill="currentColor"/></svg>',
  charge: '<svg viewBox="0 0 24 24"><path d="M13 2 L5 13 h5 l-2 9 9-12 h-5z" fill="currentColor"/></svg>',
  summon: '<svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="4" fill="currentColor"/><circle cx="16" cy="9" r="4" fill="currentColor"/><path d="M3 21 q5-6 10 0 M11 21 q5-6 10 0" stroke="currentColor" stroke-width="2.4" fill="none"/></svg>',
};
export const ROOM_ICON = {
  combat: '<svg viewBox="0 0 24 24"><path d="M5 19 L17 7 M15 3 l6 6 -3 1 -4-4z" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  elite: '<svg viewBox="0 0 24 24"><path d="M12 2 l2.6 6.2 L21 9 l-4.8 4.4 L17.6 20 L12 16.8 L6.4 20 L7.8 13.4 L3 9 l6.4-.8z" fill="currentColor"/></svg>',
  rest: '<svg viewBox="0 0 24 24"><path d="M12 3 q6 7 6 11 a6 6 0 1 1-12 0 q0-4 6-11z" fill="currentColor"/></svg>',
  shop: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7 v10 M9 9.5 q3-2 6 0 q0 3-6 3 q-3 0-3 2.5" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
  event: '<svg viewBox="0 0 24 24"><path d="M9 9 a3.4 3.4 0 1 1 4.6 3.2 c-1 .4-1.6 1-1.6 2.3" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="12" cy="19" r="1.8" fill="currentColor"/></svg>',
  boss: '<svg viewBox="0 0 24 24"><path d="M6 19 L8 8 a4 4 0 0 1 8 0 l2 11 q-6-2.4-12 0z" fill="currentColor"/><circle cx="12" cy="20.4" r="1.9" fill="currentColor"/></svg>',
};
