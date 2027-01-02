// The Little Games chess pieces and party trick icons, drawn for this site so
// they look the same on every device. Each drawing is a <symbol> on a 100x100
// grid, and pages show one with <svg><use href="#piece-N"></use></svg>.
//
// Load this straight after <body>. Pieces take their colours from the page:
//   --piece-fill, --piece-line, --piece-detail (thin inner lines), --piece-trim
(() => {
  const body = 'fill="var(--piece-fill)" stroke="var(--piece-line)" stroke-width="4.5" stroke-linejoin="round"';
  const trim = 'fill="var(--piece-trim)" stroke="var(--piece-line)" stroke-width="4" stroke-linejoin="round"';
  const detail = 'fill="none" stroke="var(--piece-detail)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  const base = `<rect x="27" y="70" width="46" height="11" rx="4" ${trim}/><rect x="19" y="81" width="62" height="13" rx="6" ${body}/>`;

  const rook = {
    fuse: 'M18 52C17 62 24 68 35 63',
    string: 'fill="none" stroke="var(--piece-line)" stroke-width="4.5" stroke-linecap="round"',
    spark: '<path d="M18 34L21 42L29 40L25 47L30 54L22 53L18 60L14 53L6 54L11 47L7 40L15 42Z" fill="#ffd23f" stroke="#e8871e" stroke-width="2.5" stroke-linejoin="round"/>',
    tube: `<rect x="33" y="32" width="34" height="42" fill="#e3262f"/><path d="M33 49L67 37V46L33 58ZM33 66L67 54V63L33 74Z" fill="#ffc933"/>
      <rect x="33" y="32" width="34" height="42" fill="none" stroke="var(--piece-line)" stroke-width="4.5"/>${base}`,
    tip: `<path d="M26 8H38V16H44V8H56V16H62V8H74V27Q74 34 67 34H33Q26 34 26 27Z" fill="#e3262f" stroke="var(--piece-line)" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M36 26H64" fill="none" stroke="#ffc933" stroke-width="4" stroke-linecap="round"/>`,
  };

  // New Year's bishop: a beer mug on the usual base, with the bishop's hat in the foam.
  const mug = {
    glass: `<path d="M38 48H32Q25 48 25 54V59Q25 65 32 65H38" fill="none" stroke="var(--piece-line)" stroke-width="11"/><path d="M38 48H32Q25 48 25 54V59Q25 65 32 65H38" fill="none" stroke="#ffe9a8" stroke-width="3.5"/>
      <path d="M37 38H63L61 74H39Z" fill="#ffb52e" stroke="var(--piece-line)" stroke-width="4.5" stroke-linejoin="round"/>
      <g fill="#fff3c4"><circle cx="44" cy="65" r="2"/><circle cx="45" cy="53" r="2"/><circle cx="51" cy="59" r="1.8"/><circle cx="56" cy="66" r="2"/></g>${base}`,
    hat: `<path d="M50 9C58 16 63 24 61 31Q59 37 54 37H46Q41 37 39 31C37 24 42 16 50 9Z" ${body}/><circle cx="50" cy="7" r="5" ${trim}/><path d="M54 18L48 26" ${detail}/>`,
    foam: `<path d="M37 43C32 42 32 35 38 35C41 32 46 32 50 34C54 32 59 32 62 35C68 35 68 42 63 43H59C59 50 52 50 52 43Z" fill="#fffdf3" stroke="var(--piece-line)" stroke-width="4" stroke-linejoin="round"/>`,
  };

  // New Year's queen: a red packet crown with stripes. The page adds a bank note to
  // each of its five tips, since those move like cloth.
  const queen = {
    crown: `<path d="M17 37L31 50L34 28L45 46L50 23L55 46L66 28L69 50L83 37L71 72L29 72Z" fill="#c8102e"/><path d="M17 37L18 38L17.5 38.4ZM24.3 43.8L29.4 48.5L31.4 46.9L32.7 37.5L37.6 33.8L41.1 39.7L47.4 34.9L49.6 24.8L50.3 24.3L51.9 31.6L22.7 53.5L20.3 46.7ZM53.8 40.6L55 46L62.1 34.5L66.4 31.2L67.5 38.9L27.8 68.6L25.5 61.9ZM68.8 48.4L69 50L78.8 40.9L82.7 38L78.7 49.5L48.7 72L37.3 72ZM73.9 63.6L71 72L62.7 72Z" fill="#ffd21f"/>
      <path d="M17 37L31 50L34 28L45 46L50 23L55 46L66 28L69 50L83 37L71 72L29 72Z" fill="none" stroke="var(--piece-line)" stroke-width="4.5" stroke-linejoin="round"/>${base}`,
  };

  // A mirror ball seen from the front, built from flat tiles. `turn` is how far
  // it has spun, in radians. The chess page uses this too, to keep one spinning.
  const MIRRORS = {
    silver: ['#f6f9ff', '#c9d6f5', '#a3b5e6', '#ff8fd0', '#e3ebff', '#7fe0ff', '#b7c6ee', '#ffe27a', '#c3a5ff'],
    gold: ['#ffe27a', '#ffc933', '#fff4c2', '#f0a92a', '#ffd75e', '#ff9ec9', '#ffc933', '#ffeea6', '#e8951e'],
  };
  const mirrorBall = (cx, cy, r, { mirrors = 'silver', rows = 6, turn = 0 } = {}) => {
    const around = rows * 2, step = 2 * Math.PI / around, colors = MIRRORS[mirrors], tiles = colors.map(() => '');
    for (let row = 0; row < rows; row++) {
      const [top, bottom] = [row, row + 1].map((k) => Math.PI * (k / rows - 0.5));
      for (let k = 0; k < around; k++) {
        const middle = Math.atan2(Math.sin(turn + k * step), Math.cos(turn + k * step));
        const left = Math.max(-Math.PI / 2, middle - step / 2), right = Math.min(Math.PI / 2, middle + step / 2);
        if (left >= right) continue;   // on the far side
        const at = (up, side) => `${(cx + r * Math.cos(up) * Math.sin(side)).toFixed(1)} ${(cy + r * Math.sin(up)).toFixed(1)}`;
        tiles[(row * 5 + k * 7 + row * k) % colors.length] += `M${at(top, left)}L${at(top, right)}L${at(bottom, right)}L${at(bottom, left)}Z`;
      }
    }
    return tiles.map((d, i) => `<path d="${d}" fill="${colors[i]}" stroke="#4b4673" stroke-width="1.1" stroke-linejoin="round"/>`).join('') +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--piece-line)" stroke-width="4.5"/>`;
  };
  window.mirrorBall = mirrorBall;
  const twinkle = (x, y, r) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff"/>`;

  // The disco queen's crown, with an empty slot for her lightning bolt, and the bolt.
  const rocker = {
    crown: `<g stroke-linejoin="round"><path d="M14 30L32 48L31 20L45 42L50 24L55 42L69 20L68 48L86 30L74 72H26Z" fill="none" stroke="var(--piece-line)" stroke-width="9"/><path d="M14 30L32 48L31 20L45 42L50 24L55 42L69 20L68 48L86 30L74 72H26Z" fill="#1d1a38" stroke="#2fe3ff" stroke-width="3"/></g>
      <path d="M54 37L39 53H48L45 65L61 49H52Z" fill="#0b0918"/>
      <path d="M27 66H73L71 74H29Z" fill="#ffc933"/>
      <circle cx="14" cy="28" r="6" fill="#ffc933" stroke="var(--piece-line)" stroke-width="4"/><circle cx="31" cy="17" r="6" fill="#ffc933" stroke="var(--piece-line)" stroke-width="4"/><circle cx="69" cy="17" r="6" fill="#ffc933" stroke="var(--piece-line)" stroke-width="4"/><circle cx="86" cy="28" r="6" fill="#ffc933" stroke="var(--piece-line)" stroke-width="4"/>
      <circle cx="50" cy="13" r="9.5" fill="#cfd8f2" stroke="var(--piece-line)" stroke-width="4"/><path d="M44 9L54 19M49 5L58 14M56 8L46 18M51 5L42 14" stroke="#7d88b3" stroke-width="1.8"/><path d="M43 23H57" stroke="#ffc933" stroke-width="4.5" stroke-linecap="round"/>`,
    bolt: '<path d="M54 37L39 53H48L45 65L61 49H52Z" fill="#ffe14a"/>',
  };

  // The disco bishop's lava lamp.
  const lamp = `<path d="M39 36H61L68 60L62 74H38L32 60Z" fill="#6a35d9" stroke="var(--piece-line)" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M37 72C34 62 42 62 44 57C46 52 54 53 55 59C56 64 66 63 63 72Z" fill="#ff5fa8"/><ellipse cx="46" cy="47" rx="5" ry="6" fill="#ff8a3c"/><circle cx="56" cy="44" r="3.6" fill="#ff5fa8"/><circle cx="58" cy="54" r="2.6" fill="#ff8a3c"/>
      <path d="M41 42L37 58" stroke="#d9c6ff" stroke-width="3.5" stroke-linecap="round"/>`;

  const drawings = {
    'piece-P': `<path d="M42 48C42 60 34 65 32 72H68C66 65 58 60 58 48Z" ${body}/><circle cx="50" cy="31" r="16" ${body}/>
      <rect x="35" y="45" width="30" height="9" rx="4.5" ${body}/><path d="M42 28Q44 23 49 22" ${detail}/>${base}`,

    // New Year's pawn: a gold coin for a head.
    'piece-P-coin': `<path d="M42 48C42 60 34 65 32 72H68C66 65 58 60 58 48Z" ${body}/><rect x="35" y="45" width="30" height="9" rx="4.5" ${body}/>
      <circle cx="50" cy="28" r="20" fill="#ffc933" stroke="var(--piece-line)" stroke-width="4.5"/>
      <circle cx="50" cy="28" r="14" fill="#ffdf73" stroke="#c98a10" stroke-width="3"/>
      <rect x="45" y="23" width="10" height="10" rx="1.5" fill="#a86d12"/><path d="M37 22Q40 16 46 14" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>${base}`,

    'piece-R': `<path d="M34 38L31 72H69L66 38Z" ${body}/>
      <path d="M25 14H38V23H44V14H56V23H62V14H75V35Q75 41 69 41H31Q25 41 25 35Z" ${body}/><path d="M50 52V61" ${detail}/>${base}`,

    // New Year's rook: a firework rocket on the usual base, with a castle top for a tip.
    // Its parts are also used one by one when the rook shoots.
    'piece-R-firework': `<path d="${rook.fuse}" ${rook.string}/>${rook.spark}${rook.tube}${rook.tip}`,
    'rook-tube': rook.tube,
    'rook-tip': rook.tip,
    'rook-spark': rook.spark,

    'piece-N': `<path d="M34 72C34 59 46 54 48 44C42 49 37 54 30 55C22 56 17 48 20 41C23 33 31 29 34 22L33 8L45 16C64 16 78 32 77 53C77 61 74 67 72 72Z" ${body}/>
      <path d="M53 24C64 29 69 41 67 58" ${detail}/><circle cx="39" cy="30" r="3.6" fill="var(--piece-detail)"/>
      <circle cx="26" cy="45" r="2.2" fill="var(--piece-detail)"/>${base}`,

    // New Year's knight: a fat horse that is also a paper lantern, looking up
    // at the sky. The page can turn its light up with --lantern-light (0 to 1).
    'piece-N-lantern': `<path d="M84 50C97 48 99 62 92 76C91 68 88 64 82 63Z" fill="#e3262f" stroke="var(--piece-line)" stroke-width="4" stroke-linejoin="round"/>
      <path d="M54 87V97M48 86V94M60 86V94" stroke="#e3262f" stroke-width="4" stroke-linecap="round"/>
      <path d="M55 19C69 20 74 32 71 46L55 44Z" fill="#e3262f" stroke="var(--piece-line)" stroke-width="4" stroke-linejoin="round"/>
      <path d="M23 56C24 47 30 42 31 36C25 30 20 22 18 14C16 5 26 2 32 7C37 11 41 14 45 16L55 3L58 22C63 32 62 42 61 50Z" ${body}/>
      <ellipse cx="54" cy="62" rx="35" ry="24" ${body}/>
      <g style="opacity:var(--lantern-light,0.8)"><ellipse cx="54" cy="62" rx="32.5" ry="21.5" fill="#ffb02e"/><ellipse cx="54" cy="63" rx="20" ry="15" fill="#ffd75e"/></g><ellipse cx="54" cy="63" rx="17" ry="14" fill="#fffbe0" style="opacity:calc((var(--lantern-light,0.8) - 0.8) * 4.5)"/>
      <path d="M54 39V85M43 40C30 50 30 74 43 84M65 40C78 50 78 74 65 84" fill="none" stroke="#e3262f" stroke-width="3.5"/>
      <rect x="40" y="35" width="28" height="8" rx="3.5" fill="#ffc933" stroke="var(--piece-line)" stroke-width="4"/><rect x="40" y="81" width="28" height="8" rx="3.5" fill="#ffc933" stroke="var(--piece-line)" stroke-width="4"/>
      <path d="M23 25L38 12M36 41Q43 34 38 12" fill="none" stroke="#e3262f" stroke-width="3.5" stroke-linejoin="round"/><circle cx="47" cy="25" r="3.6" fill="var(--piece-detail)"/><circle cx="25" cy="11" r="2" fill="var(--piece-detail)"/>`,

    'piece-B': `<path d="M42 56C42 64 36 67 33 72H67C64 67 58 64 58 56Z" ${body}/>
      <path d="M50 17C65 27 71 39 67 50Q65 58 57 58H43Q35 58 33 50C29 39 35 27 50 17Z" ${body}/>
      <circle cx="50" cy="12" r="6" ${trim}/><path d="M56 31L47 45" ${detail}/>${base}`,

    'piece-B-beer': mug.glass + mug.hat + mug.foam,
    'mug-glass': mug.glass,
    'mug-hat': mug.hat,
    'mug-foam': mug.foam,

    'piece-Q': `<path d="M17 30L32 48L33 21L45 43L50 16L55 43L67 21L68 48L83 30L71 72H29Z" ${body}/>
      <circle cx="17" cy="28" r="5.5" ${trim}/><circle cx="33" cy="18" r="5.5" ${trim}/><circle cx="50" cy="12" r="6" ${trim}/>
      <circle cx="67" cy="18" r="5.5" ${trim}/><circle cx="83" cy="28" r="5.5" ${trim}/><path d="M38 61H62" ${detail}/>${base}`,

    'queen-crown': queen.crown,

    'piece-K': `<path d="M45 4H55V11H62V20H55V32H45V20H38V11H45Z" ${trim}/>
      <path d="M50 40C53 26 78 24 83 40C86 53 74 60 70 72H30C26 60 14 53 17 40C22 24 47 26 50 40Z" ${body}/>
      <path d="M50 42V60M30 44Q32 53 38 60M70 44Q68 53 62 60" ${detail}/>${base}`,

    // New Year's king: a gold ingot under his cross. The page adds the whirlpool
    // of coins he stands in, since that keeps turning.
    'king-ingot': `<path d="M47.5 2.5H52.5Q56 2.5 56 6V9.5H62.5Q66 9.5 66 13V16Q66 19.5 62.5 19.5H56V34H44V19.5H37.5Q34 19.5 34 16V13Q34 9.5 37.5 9.5H44V6Q44 2.5 47.5 2.5Z" ${body}/>
      <ellipse cx="50" cy="44" rx="23" ry="17" fill="#ffdf73" stroke="var(--piece-line)" stroke-width="4.5"/>
      <path d="M7 44C6 34 16 31 22 38C29 47 38 51 50 51S71 47 78 38C84 31 94 34 93 44C96 70 82 89 50 89S4 70 7 44Z" fill="#ffc933" stroke="var(--piece-line)" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M17 57Q22 71 34 78" fill="none" stroke="#fff3c4" stroke-width="5" stroke-linecap="round"/><path d="M36 40Q40 34 47 33" fill="none" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/>`,

    // Disco pawn: a little mirror ball on a stand.
    'piece-P-disco': `<path d="M42 48C42 60 34 65 32 72H68C66 65 58 60 58 48Z" ${body}/><rect x="35" y="45" width="30" height="9" rx="4.5" ${body}/>${mirrorBall(50, 28, 18.5, { rows: 5, turn: 0.2 })}${twinkle(42, 20, 8)}${base}`,

    // Disco knight: a horse made of mirror tiles, already cut to its outline, with a plain midnight mane.
    'piece-N-disco': `<g stroke="var(--piece-line)" stroke-width="4.5" stroke-linejoin="round"><path d="M42 14C52 3 68 7 76 18C86 29 90 45 87 58Q86 66 82 72L68 72Z" fill="#2f2266"/></g>
      <path d="M58 11Q74 17 80 34M79 24Q86 42 82 64" fill="none" stroke="#4b3b96" stroke-width="3" stroke-linecap="round"/>
      <g stroke="#4b4673" stroke-width="1.1" stroke-linejoin="round"><path d="M42.3 31.8L33.7 31.8L35.3 22.8L43.3 22.8ZM69.7 60.2L60.6 60.2L60.8 50.8L70.2 50.8ZM35.3 69.2L34.3 69.2L34.5 67.5L34.8 66.6Z" fill="#f6f9ff"/><path d="M33.2 10.7L33 8L34.2 8.8ZM51.7 22.8L43.3 22.8L44.5 15.7L45 16L51.9 16.7L52 16.8ZM24.8 41.2L19.9 41.2L20 41L21.3 38.2L23 35.6L25 33.3L25.8 32.4ZM24.8 50.8L20.8 50.8L19.7 48.8L19.2 46.3L19.2 43.7L19.9 41.2L24.8 41.2ZM51.2 50.8L44.9 50.8L45 50.8L46.8 47.5L48 44L45.8 45.9L43.6 47.7L41.8 49.2L41.8 41.2L51.2 41.2ZM70.2 50.8L70.2 41.2L75.7 41.2L76.7 45.4L76.9 50.8ZM25.2 54.4L24.6 54.2L22.5 52.9L20.9 51L20.8 50.8L24.8 50.8ZM36 72L34 72L34.3 69.2L35.3 69.2ZM43.7 72L36 72L35.3 69.2L43.3 69.2ZM51.9 72L43.7 72L43.3 69.2L51.7 69.2ZM60.1 72L51.9 72L51.7 69.2L60.3 69.2ZM68.3 72L60.1 72L60.3 69.2L68.7 69.2ZM68.3 72L68.7 69.2L73.2 69.2L72.8 70.1L72 72Z" fill="#c9d6f5"/><path d="M41.8 41.2L32.9 41.2L33.7 31.8L42.3 31.8ZM60.6 60.2L51.4 60.2L51.2 50.8L60.8 50.8Z" fill="#a3b5e6"/><path d="M37.5 14.7L33.5 14.7L33.2 10.7L34.2 8.8L38.7 11.8ZM69.7 31.8L60.6 31.8L60.3 22.8L64.4 22.8L68.5 26.6L69.3 27.7ZM60.8 41.2L51.2 41.2L51.4 31.8L60.6 31.8Z" fill="#ff8fd0"/><path d="M35.3 22.8L33.6 22.8L34 22L33.5 14.7L37.5 14.7ZM60.3 22.8L51.7 22.8L52 16.8L58.2 18.8L60.1 20ZM51.4 31.8L42.3 31.8L43.3 22.8L51.7 22.8ZM70.2 41.2L69.7 31.8L72.1 31.8L72.3 32.1L75.1 38.4L75.7 41.2ZM41.8 49.2L41.5 49.4L39.6 50.8L32.9 50.8L32.9 41.2L41.8 41.2ZM70.2 50.8L60.8 50.8L60.8 41.2L70.2 41.2ZM51.4 60.2L42.3 60.2L42 54.7L42.7 53.8L44.9 50.8L51.2 50.8ZM68.7 69.2L69.7 60.2L76.2 60.2L75.9 61.2L75.2 63.6L74.5 65.9L73.6 68L73.2 69.2Z" fill="#e3ebff"/><path d="M37.5 14.7L38.7 11.8L43 14.7ZM33.7 31.8L26.4 31.8L27 31.1L29 29L31 26.8L32.7 24.5L33.6 22.8L35.3 22.8ZM68.7 69.2L60.3 69.2L60.6 60.2L69.7 60.2Z" fill="#7fe0ff"/><path d="M32.9 41.2L24.8 41.2L25.8 32.4L26.4 31.8L33.7 31.8ZM41.8 50.8L39.6 50.8L39.4 51L37.2 52.4L34.9 53.6L33.2 54.2L32.9 50.8L41.8 50.8ZM42.3 60.2L37.8 60.2L37.9 60.1L40.2 56.9L42 54.7ZM60.3 69.2L51.7 69.2L51.4 60.2L60.6 60.2Z" fill="#b7c6ee"/><path d="M43.3 22.8L35.3 22.8L37.5 14.7L43 14.7L44.5 15.7ZM60.3 22.8L60.1 20L63.7 22.2L64.4 22.8ZM69.7 31.8L69.3 27.7L72.1 31.8ZM51.2 41.2L41.8 41.2L42.3 31.8L51.4 31.8ZM32.9 50.8L24.8 50.8L24.8 41.2L32.9 41.2ZM60.8 50.8L51.2 50.8L51.2 41.2L60.8 41.2ZM69.7 60.2L70.2 50.8L76.9 50.8L77 53L76.9 55.9L76.5 58.6L76.2 60.2ZM51.7 69.2L43.3 69.2L42.3 60.2L51.4 60.2Z" fill="#ffe27a"/><path d="M60.6 31.8L51.4 31.8L51.7 22.8L60.3 22.8ZM70.2 41.2L60.8 41.2L60.6 31.8L69.7 31.8ZM33.2 54.2L32.5 54.4L30 55L27.2 55L25.2 54.4L24.8 50.8L32.9 50.8ZM43.3 69.2L35.3 69.2L34.8 66.6L35.9 63.5L37.8 60.2L42.3 60.2Z" fill="#c3a5ff"/></g>
      <path d="M34 72C34 59 46 54 48 44C42 49 37 54 30 55C22 56 17 48 20 41C23 33 31 29 34 22L33 8L45 16C64 16 78 32 77 53C77 61 74 67 72 72Z" fill="var(--piece-fill)" opacity="0.28"/><path d="M34 72C34 59 46 54 48 44C42 49 37 54 30 55C22 56 17 48 20 41C23 33 31 29 34 22L33 8L45 16C64 16 78 32 77 53C77 61 74 67 72 72Z" fill="none" stroke="var(--piece-line)" stroke-width="4.5" stroke-linejoin="round"/>
      <circle cx="40" cy="30" r="5.6" fill="#fff"/><circle cx="39.3" cy="30" r="3.9" fill="#1b1533"/><circle cx="38.2" cy="28.6" r="1.3" fill="#fff"/><circle cx="26" cy="45" r="2.4" fill="#1b1533"/>${twinkle(62, 30, 9)}${twinkle(56, 62, 6)}${base}`,

    // Disco bishop: a lava lamp under the bishop's hat.
    'piece-B-disco': lamp + mug.hat + base,
    'disco-flask': lamp + base,   // with its cap off

    // Disco rook: a big speaker with a castle top.
    'piece-R-disco': `<rect x="29" y="32" width="42" height="41" rx="3" fill="#4b34a8" stroke="var(--piece-line)" stroke-width="4.5"/>
      <circle cx="50" cy="53" r="13.5" fill="#1b1533" stroke="#3fe0f5" stroke-width="3.5"/><circle cx="50" cy="53" r="8" fill="none" stroke="#3a2f63" stroke-width="2"/><circle cx="50" cy="53" r="4" fill="#4b34a8"/><path d="M34.5 37.5H34.6M65.4 37.5H65.5M34.5 67H34.6M65.4 67H65.5" stroke="#9a86e8" stroke-width="3" stroke-linecap="round"/>
      <path d="M25 8H38V17H44V8H56V17H62V8H75V27Q75 34 68 34H32Q25 34 25 27Z" ${body}/><path d="M34 26H42M46 26H54M58 26H66" stroke="#ff5fb8" stroke-width="4" stroke-linecap="round"/>${base}`,

    // Disco queen: a rock star's crown. Black steel with a neon edge and a lightning bolt, on a
    // gold band. It keeps a queen's five round tips, so beginners know her; the middle one is a microphone.
    'piece-Q-disco': rocker.crown + rocker.bolt + base,
    'disco-crown': rocker.crown + base,   // while she has the bolt in her hand
    'disco-bolt': rocker.bolt,

    // Disco king: his cross and base. The page adds the big gold mirror ball, since it spins,
    // then his DJ headphones and sunglasses on top, which stay still.
    'king-disco': `<path transform="translate(0 .3)scale(1 .85)" d="M47.5 2.5H52.5Q56 2.5 56 6V8H62.5Q66 8 66 11.5V14Q66 17.5 62.5 17.5H56V30H44V17.5H37.5Q34 17.5 34 14V11.5Q34 8 37.5 8H44V6Q44 2.5 47.5 2.5Z" fill="#ffc933" stroke="var(--piece-line)" stroke-width="4.5" stroke-linejoin="round"/>${base}`,
    'king-disco-gear': `<g transform="translate(50 52) scale(1.17) translate(-50 -50)"><path d="M21 46C21 19 79 19 79 46" fill="none" stroke="var(--piece-line)" stroke-width="12"/><path d="M21 46C21 19 79 19 79 46" fill="none" stroke="#2fe3ff" stroke-width="4.5"/>
      <g fill="#1d1a38" stroke="var(--piece-line)" stroke-width="4.5"><rect x="10" y="37" width="17" height="29" rx="7.5"/><rect x="73" y="37" width="17" height="29" rx="7.5"/></g><path d="M18.5 45V58M81.5 45V58" stroke="#2fe3ff" stroke-width="5" stroke-linecap="round"/>
      <path d="M27 42H73V47Q72 60 62 60Q53 60 51.5 49H48.5Q47 60 38 60Q28 60 27 47Z" fill="#12101f" stroke="#12101f" stroke-width="3.5" stroke-linejoin="round"/><path d="M33 47L39 55M39 47L43 52M58 47L64 55M64 47L68 52" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`,

    // The disco set's icon: a lit mirror ball, with coloured beams shining off it.
    'icon-disco': `${['#ff5fb8', '#ffc933', '#35d6e8', '#9a6bff', '#ff5fb8', '#ffc933', '#35d6e8', '#9a6bff'].map((color, i) => `<path d="M50 54L41 4H59Z" fill="${color}" transform="rotate(${i * 45 + 22.5} 50 54)"/>`).join('')}
      <path d="M50 2V28" stroke="#4b4673" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="54" r="33" fill="#fff6c9"/>
      <g style="--piece-line:#4b4673">${mirrorBall(50, 54, 28, { rows: 5, turn: 0.2 })}</g>${twinkle(39, 42, 13)}${twinkle(62, 63, 8)}`,

    // Party tricks, disco set.
    'trick-crank': `<path d="M20 84A44 44 0 1 1 80 84" fill="none" stroke="#5c1152" stroke-width="18" stroke-linecap="round"/><path d="M20 84A44 44 0 1 1 80 84" fill="none" stroke="#ffe27a" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="54" r="27" fill="#ff4fb0" stroke="#5c1152" stroke-width="6"/><path d="M53 51L67 37" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`,
    'trick-chaos': `<g transform="translate(52 48) rotate(45) scale(0.88) translate(-50 -50)" stroke="#1d2230" stroke-width="5" stroke-linejoin="round"><path d="M63 112Q34 92 35 24H63Z" fill="#eef4fb"/><path d="M63 112Q44 99 38 70Q43 62 48 71Q52 80 56 68Q59 61 63 66Z" fill="#f0142e" stroke-width="3"/><rect x="27" y="15" width="44" height="11" rx="5" fill="#ffc933"/><rect x="38" y="-13" width="23" height="29" rx="8" fill="#5b2a9c"/></g><path d="M40 76Q51 91 40 97Q29 91 40 76Z" fill="#e3142b" stroke="#1d2230" stroke-width="4"/>`,
    'trick-bass': `<circle cx="50" cy="50" r="44" fill="#4b34a8" stroke="#1b1533" stroke-width="6"/><circle cx="50" cy="50" r="28" fill="#1b1533" stroke="#3fe0f5" stroke-width="7"/><circle cx="50" cy="50" r="11" fill="#fff"/>`,
    'trick-lightning': `<path d="M12 78Q4 34 46 10" fill="none" stroke="#0d4f63" stroke-width="15" stroke-linecap="round"/><path d="M12 78Q4 34 46 10" fill="none" stroke="#35d6e8" stroke-width="7" stroke-linecap="round"/><path d="M74 5L26 57H49L38 97L90 41H62Z" fill="#ffe14a" stroke="#1d1a38" stroke-width="6.5" stroke-linejoin="round"/>`,
    'trick-swap': `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 44Q20 14 52 16Q72 18 80 34M84 12V36H60M86 56Q80 86 48 84Q28 82 20 66M16 88V64H40" stroke="#0d4f63" stroke-width="19"/><path d="M14 44Q20 14 52 16Q72 18 80 34M84 12V36H60M86 56Q80 86 48 84Q28 82 20 66M16 88V64H40" stroke="#35d6e8" stroke-width="10"/></g>`,
    'music-note': `<path d="M36 76V20L82 10V66" fill="none" stroke="#2b2420" stroke-width="20" stroke-linejoin="round"/><ellipse cx="25" cy="78" rx="21" ry="17" fill="#2b2420"/><ellipse cx="71" cy="68" rx="21" ry="17" fill="#2b2420"/>
      <path d="M36 76V20L82 10V66" fill="none" stroke="var(--note, #ff5fb8)" stroke-width="10" stroke-linejoin="round"/><ellipse cx="25" cy="78" rx="15" ry="11" fill="var(--note, #ff5fb8)"/><ellipse cx="71" cy="68" rx="15" ry="11" fill="var(--note, #ff5fb8)"/>`,

    // Party tricks, New Year's set. These keep their own colours.
    'trick-firecracker': `<path d="M61 30Q66 12 82 17" fill="none" stroke="#5b4636" stroke-width="6" stroke-linecap="round"/>
      <path d="M84 3L88 12L98 13L90 20L93 30L84 25L75 30L77 20L70 13L80 12Z" fill="#ffd23f" stroke="#e8871e" stroke-width="3" stroke-linejoin="round"/>
      <g transform="rotate(35 45 60)"><rect x="28" y="27" width="34" height="66" rx="7" fill="#e02f2f" stroke="#7d1414" stroke-width="5"/>
      <path d="M29 42H61M29 78H61" stroke="#ffd23f" stroke-width="8"/></g>`,
    'trick-lantern': `<path d="M50 2V12M50 84V90" stroke="#a86d12" stroke-width="5" stroke-linecap="round"/>
      <path d="M43 88V99M50 89V100M57 88V99" stroke="#e8871e" stroke-width="4" stroke-linecap="round"/>
      <path d="M50 15C84 15 94 32 94 48S84 81 50 81S6 64 6 48S16 15 50 15Z" fill="#e3262f" stroke="#7d1018" stroke-width="5"/>
      <path d="M50 16C70 24 72 72 50 80C28 72 30 24 50 16Z" fill="#ff5a3c" stroke="#ffcf4a" stroke-width="4"/><path d="M50 17V79" stroke="#ffcf4a" stroke-width="4"/>
      <rect x="31" y="9" width="38" height="11" rx="4" fill="#ffcf4a" stroke="#a86d12" stroke-width="4"/><rect x="31" y="77" width="38" height="11" rx="4" fill="#ffcf4a" stroke="#a86d12" stroke-width="4"/>`,
    'trick-beer': `<path d="M66 44H78Q90 44 90 56V64Q90 77 78 77H66" fill="none" stroke="#6b4310" stroke-width="16"/><path d="M66 44H78Q90 44 90 56V64Q90 77 78 77H66" fill="none" stroke="#ffe9a8" stroke-width="6"/>
      <rect x="14" y="30" width="54" height="64" rx="7" fill="#ffb52e" stroke="#6b4310" stroke-width="6"/><path d="M31 52V80M50 52V80" stroke="#e08a12" stroke-width="7" stroke-linecap="round"/>
      <path d="M12 36C2 26 12 10 25 15C32 4 48 5 53 14C66 8 80 22 71 35C69 44 60 44 57 37C49 42 41 41 37 37C36 52 20 52 21 38C17 39 14 38 12 36Z" fill="#fffdf3" stroke="#6b4310" stroke-width="5" stroke-linejoin="round"/>`,
    'trick-firework': `<path d="M50 2L60 27L82 12L75 37L99 44L77 57L90 80L65 75L58 98L45 77L22 91L28 66L2 58L24 44L10 21L36 28Z" fill="#ff7a1e" stroke="#b3261e" stroke-width="4" stroke-linejoin="round"/>
      <path d="M50 25L57 41L74 42L62 54L66 71L50 63L34 71L39 54L27 42L44 41Z" fill="#ffe45c"/>`,
    'trick-redpacket': `<rect x="19" y="5" width="62" height="90" rx="8" fill="#d9232e" stroke="#7d1018" stroke-width="5"/>
      <path d="M21 14Q50 56 79 14" fill="none" stroke="#ffcf4a" stroke-width="5"/><circle cx="50" cy="43" r="14" fill="#ffcf4a" stroke="#a86d12" stroke-width="4"/>
      <path d="M50 36L56 43L50 50L44 43Z" fill="#d9232e"/><path d="M35 77H65" stroke="#ffcf4a" stroke-width="6" stroke-linecap="round"/>`,
    // A gold ingot, the boat-shaped kind the God of Fortune carries.
    'trick-ingot': `<ellipse cx="50" cy="42" rx="25" ry="20" fill="#ffdf73" stroke="#a86d12" stroke-width="5"/>
      <path d="M5 30C16 46 32 52 50 52S84 46 95 30C99 62 82 86 50 86S1 62 5 30Z" fill="#ffc933" stroke="#a86d12" stroke-width="5" stroke-linejoin="round"/>
      <path d="M18 56Q24 70 38 75" fill="none" stroke="#fff3c4" stroke-width="5" stroke-linecap="round"/>`,
    coin: `<circle cx="50" cy="50" r="42" fill="#ffc933" stroke="#a86d12" stroke-width="7"/><circle cx="50" cy="50" r="29" fill="#ffdf73" stroke="#c98a10" stroke-width="5"/>
      <rect x="39" y="39" width="22" height="22" rx="3" fill="#a86d12"/>`,
    // The God of Fortune's hat, sized to sit on the king.
    'fortune-hat': `<path d="M30 30C16 22 4 24 3 31S16 41 31 37ZM70 30C84 22 96 24 97 31S84 41 69 37Z" fill="#ffc933" stroke="#7d1018" stroke-width="4" stroke-linejoin="round"/>
      <path d="M29 42V22Q29 14 37 14Q39 0 50 0T63 14Q71 14 71 22V42Z" fill="#e3262f" stroke="#7d1018" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M27 33H73V43Q50 49 27 43Z" fill="#ffc933" stroke="#7d1018" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="20" r="7" fill="#ffdf73" stroke="#a86d12" stroke-width="3"/>`,
    flame: `<path d="M50 4C56 24 84 36 80 66C78 86 64 96 50 96C36 96 22 86 20 66C18 48 34 42 36 26C44 32 48 20 50 4Z" fill="#ff7a1e"/>
      <path d="M50 38C54 50 68 56 66 73C65 86 58 92 50 92C42 92 35 86 34 73C33 60 46 54 50 38Z" fill="#ffe45c"/>`,
    moon: '<path d="M62 8A44 44 0 1 0 92 66A36 36 0 0 1 62 8Z" fill="#ffe9a8" stroke="#c98a10" stroke-width="5" stroke-linejoin="round"/>',
  };

  const symbols = Object.entries(drawings).map(([id, art]) => `<symbol id="${id}" viewBox="0 0 100 100">${art}</symbol>`);
  document.body.insertAdjacentHTML('afterbegin', `<svg hidden style="display:none" aria-hidden="true">${symbols.join('')}</svg>`);
})();
