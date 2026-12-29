// What makes each sport look like itself: which look a league wears, how its games
// are laid out, its drawings, and what flies off when you tap it. The colors and
// playing surfaces are in css/looks.css under the same names.
//
// Everything is drawn from the sport itself (a rink, a hoop, a chequered flag).
// No league logos: those are trademarks. No red accents: red means live here.

const LOOK = {
  nfl: 'nfl', ufl: 'nfl', cfb: 'cfb', fcs: 'cfb',
  nba: 'nba', gleague: 'nba', cbbm: 'cbb', cbbw: 'cbb', wnba: 'wnba',
  nhl: 'nhl', pwhl: 'nhl', chockey: 'nhl',
  mlb: 'mlb', cbase: 'mlb', softball: 'mlb',
  soccer: 'soccer', ufc: 'mma', pfl: 'mma', mma: 'mma', boxing: 'boxing',
  pga: 'golf', lpga: 'golf', tgl: 'golf', atp: 'tennis', wta: 'tennis',
  f1: 'racing', nascar: 'racing', indycar: 'racing', esports: 'esports',
  rugby: 'rugby', cricket: 'cricket', volleyw: 'volley', volleym: 'volley', nll: 'lax', pll: 'lax', afl: 'afl',
};
export const lookOf = (league) => LOOK[league] || 'more';
export const TAB_LOOK = { home: 'home', cbb: 'cbb', ufc: 'mma', more: 'more' };
export const tabLook = (tab) => TAB_LOOK[tab.id] || lookOf(tab.leagues[0]);

// How each look lays out a game. The rest get the scorebug, 'bug'.
export const LAYOUT = { nfl: 'duel', nhl: 'duel', cfb: 'flag', nba: 'cube', wnba: 'cube', mlb: 'line', soccer: 'fixture', rugby: 'fixture', afl: 'fixture' };

// What a tap or a score throws out. kind: how each bit is drawn. fall: how hard it drops.
export const BITS = {
  nfl: { colors: ['#4fd66f', '#2f9e4d', '#ffffff'], kind: 'blade', fall: 1100 },
  cfb: { colors: ['#ffb52e', '#ffe9b8', '#5f8dff'], kind: 'square', fall: 420 },
  nba: { colors: ['#ff8a2b', '#ffb066', '#c9561a'], kind: 'dot', fall: 1300 },
  cbb: { colors: ['#5cc3ff', '#ffffff', '#ff8a2b'], kind: 'square', fall: 420 },
  wnba: { colors: ['#5ff2d5', '#ffd9a0', '#ff8a2b'], kind: 'dot', fall: 1300 },
  nhl: { colors: ['#ffffff', '#c8f4ff', '#8fe2ff'], kind: 'shard', fall: 500 },
  mlb: { colors: ['#d99a6c', '#b9754a', '#ffe3b8'], kind: 'dot', fall: 700 },
  soccer: { colors: ['#37f07f', '#1fae58', '#ffffff'], kind: 'blade', fall: 1100 },
  mma: { colors: ['#ffffff', '#c3cde0', '#8b97ad'], kind: 'spark', fall: 900 },
  boxing: { colors: ['#ff5fd2', '#ffd76b', '#ffffff'], kind: 'spark', fall: 700 },
  golf: { colors: ['#b7f23c', '#7fbf2a', '#fff6cf'], kind: 'blade', fall: 1000 },
  tennis: { colors: ['#e4ff3a', '#f4ffa8', '#ffffff'], kind: 'dot', fall: 1200 },
  racing: { colors: ['#ffffff', '#ffd23c', '#d16bff'], kind: 'spark', fall: 300 },
  esports: { colors: ['#ff4df0', '#2bffe0', '#ffffff'], kind: 'square', fall: 0 },
  rugby: { colors: ['#8ef0b0', '#3f9e63', '#ffffff'], kind: 'blade', fall: 1100 },
  cricket: { colors: ['#f5dfa0', '#c8a862', '#ffffff'], kind: 'dot', fall: 800 },
  volley: { colors: ['#ffb27a', '#5ed6e8', '#ffffff'], kind: 'dot', fall: 1000 },
  lax: { colors: ['#8fb0ff', '#ffffff', '#4b68d6'], kind: 'dot', fall: 1000 },
  afl: { colors: ['#ffd24a', '#4fbf6c', '#ffffff'], kind: 'blade', fall: 1100 },
};

// ---------- drawings ----------
// i-: the sport's object, 48 square. b-: what moves across the banner.
// s-: the scenery at the right of a banner, 200 by 100, standing on the bottom edge.

const T = 'style="fill:var(--t)"', TS = 'style="stroke:var(--t)"';
const football = '<g transform="rotate(-28 24 24)"><path d="M2 24C9 10 39 10 46 24 39 38 9 38 2 24z" fill="#9c4a1c"/><path d="M4 22C12 12 36 12 44 22 36 16 12 16 4 22z" fill="#c9713a"/><path d="M11.500 15.300q3.500 8.700 0 17.400M36.500 15.300q-3.500 8.700 0 17.400" stroke="#fff" stroke-width="2.600" fill="none"/><path d="M16 24h16M19 20.500v7M24 20.500v7M29 20.500v7" stroke="#fff" stroke-width="2.200" fill="none"/></g>';
const oval = (fill, band) => `<g transform="rotate(-28 24 24)"><ellipse cx="24" cy="24" rx="22" ry="14" fill="${fill}"/><path d="M10 13q5 11 0 22M38 13q-5 11 0 22" stroke="${band}" stroke-width="4" fill="none"/><path d="M8 18q16-9 32 0" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/></g>`;
const seams = '<path d="M4 24h40M24 4v40M9.500 10.300c8.500 7.700 8.500 19.700 0 27.400M38.500 10.300c-8.500 7.700-8.500 19.700 0 27.400" stroke="#2a0f02" stroke-width="2.200" fill="none"/>';
const shine = '<path d="M11 15a16 16 0 0 1 12-8" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/>';

const ICON = {
  home: '<path d="M24 4a20 20 0 0 1 20 20h-7A13 13 0 0 0 24 11z" fill="#22e6ff"/><path d="M44 24a20 20 0 0 1-20 20v-7a13 13 0 0 0 13-13z" fill="#9b5cff"/><path d="M24 44A20 20 0 0 1 4 24h7a13 13 0 0 0 13 13z" fill="#ff2d95"/><path d="M4 24A20 20 0 0 1 24 4v7a13 13 0 0 0-13 13z" fill="#ffe11a"/><circle cx="24" cy="24" r="6" fill="#fff"/>',
  nfl: football,
  cfb: '<path d="M8 5v39" stroke="#f3e2b4" stroke-width="3.500" stroke-linecap="round"/><path d="M10 7l36 12L10 32z" fill="#ffb52e"/><path d="M10 7l9 3v19l-9 3z" fill="#fff4d6"/><path d="M23 19.500h12M26 16.700v5.600M30 17.700v3.600" stroke="#1a2a66" stroke-width="2.200"/>',
  nba: `<circle cx="24" cy="24" r="20" fill="#ff7f22"/>${seams}${shine}`,
  cbb: '<rect x="5" y="4" width="38" height="25" rx="3" fill="#0b2238" stroke="#fff" stroke-width="2.500"/><rect x="17" y="12" width="14" height="11" fill="none" stroke="#5cc3ff" stroke-width="2.500"/><path d="M13 29h22" stroke="#ff7f22" stroke-width="4.500" stroke-linecap="round"/><path d="M15 32l4 13h10l4-13M20 32l7 13M28 32l-7 13M16.500 38h15" stroke="#fff" stroke-width="1.700" fill="none"/>',
  wnba: `<circle cx="24" cy="24" r="20" fill="#ffdcab"/><path d="M24 4v20H4A20 20 0 0 1 24 4zM24 44V24h20a20 20 0 0 1-20 20z" fill="#ff7f22"/>${seams}${shine}`,
  nhl: '<path d="M7 4l23 33h12" stroke="#ffd79a" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M41 4L18 37H6" stroke="#f0b96a" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M31 37h11M17 37H6" stroke="#10131c" stroke-width="4.500" stroke-linecap="round"/><ellipse cx="24" cy="43" rx="8" ry="3.500" fill="#10131c" stroke="#a5ecff" stroke-width="1.500"/>',
  mlb: '<circle cx="24" cy="24" r="20" fill="#fffaf0"/><path d="M11 8.700c7.500 8.500 7.500 22 0 30.600M37 8.700c-7.500 8.500-7.500 22 0 30.600" stroke="#d8293e" stroke-width="5" stroke-dasharray="1.800 2.700" fill="none"/><path d="M11 8.700c7.500 8.500 7.500 22 0 30.600M37 8.700c-7.500 8.500-7.500 22 0 30.600" stroke="#d8293e" stroke-width="1.300" fill="none"/>',
  soccer: '<circle cx="24" cy="24" r="20" fill="#fff"/><path d="M24 15l8.600 6.200-3.300 10h-10.600l-3.300-10z" fill="#12171f"/><path d="M24 15V6M32.600 21.200l8.800-3M29.300 31.200l5.400 7.600M18.700 31.200l-5.400 7.600M15.400 21.200l-8.800-3" stroke="#12171f" stroke-width="2"/><path d="M17.500 5.200h13L24 9.500zM43.500 17l.300 9.500-4.500-5.500zM4.500 17l-.300 9.500L8.700 21zM35 40.500l5-6-6.500 1zM13 40.500l-5-6 6.500 1z" fill="#12171f"/>',
  mma: '<path d="M15.500 4h17L44 15.500v17L32.500 44h-17L4 32.500v-17z" fill="#12151c" stroke="#e6ebf5" stroke-width="3.500" stroke-linejoin="round"/><path d="M14 10l24 24M10 14l24 24M24 8l16 16M8 24l16 16M34 10L10 34M38 14L14 38M24 8L8 24M40 24L24 40" stroke="#8b97ad" stroke-width="1.500"/>',
  boxing: '<path d="M13 32c0-4-6-6-6-13C7 9 14 4 24 4c11 0 18 7 18 16 0 6-4 8-4 12z" fill="#ff5fd2"/><path d="M12 20c0-4 4-6 8-5 5 1 7 5 6 9-1 3-4 4-7 3" stroke="#8a1468" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M14 9a14 14 0 0 1 14-1" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/><rect x="12" y="33" width="27" height="11" rx="2.500" fill="#ffd76b"/><path d="M18 38.500h15" stroke="#8a5a00" stroke-width="2"/>',
  golf: '<ellipse cx="22" cy="41" rx="19" ry="5" fill="#4f9a1f"/><ellipse cx="22" cy="41" rx="6" ry="2" fill="#0a2406"/><path d="M22 41V4" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M23.500 5l20 7.500-20 8z" fill="#ffd23c"/><circle cx="36" cy="39" r="3.500" fill="#fff"/>',
  tennis: `<circle cx="24" cy="24" r="20" fill="#dcf83a"/><path d="M7.500 12.500c10 5 10 18 0 23M40.500 12.500c-10 5-10 18 0 23" stroke="#fff" stroke-width="3" fill="none"/>${shine}`,
  racing: '<path d="M8 4v41" stroke="#cfd4de" stroke-width="3.500" stroke-linecap="round"/><path d="M10 6c11-5 21 5 34 0v24c-13 5-23-5-34 0z" fill="#fff"/><path d="M10 6c3-1.300 5.700-1.500 8.500-1.200v8C15.700 12.500 13 12.700 10 14zM27 7c3 .8 5.700 1.400 8.500 1.200v8c-2.800.2-5.500-.4-8.500-1.200zM18.500 12.800c2.800.3 5.500 1.300 8.500 2.200v8c-3-.9-5.700-1.900-8.500-2.200zM35.500 16.200c2.800-.2 5.500-.9 8.500-2.200v8c-3 1.300-5.700 2-8.500 2.200zM10 22c3-1.300 5.700-1.500 8.500-1.200v8C15.700 28.500 13 28.700 10 30zM27 23c3 .8 5.700 1.400 8.500 1.200v8c-2.800.2-5.500-.4-8.500-1.200z" fill="#12141b"/>',
  esports: '<path d="M14 12h20c8 0 11 9 12 18 .6 6-6 8-9 3l-3-5H14l-3 5c-3 5-9.600 3-9-3 1-9 4-18 12-18z" fill="#ff4df0"/><path d="M15 17v8M11 21h8" stroke="#fff" stroke-width="3.500"/><circle cx="31" cy="23" r="2.500" fill="#2bffe0"/><circle cx="36" cy="18.500" r="2.500" fill="#fff"/>',
  rugby: oval('#f2ead6', '#2e9e63'),
  cricket: '<path d="M30 4l6 5-19 24-7-6z" fill="#e9c98a"/><path d="M10 27l7 6-6 8c-3 3-8-1-6-5z" fill="#d9b36c"/><path d="M33 2.500l5 4" stroke="#333b52" stroke-width="5" stroke-linecap="round"/><circle cx="35" cy="35" r="9" fill="#fff"/><path d="M29 29c5 3 5 9 1 13" stroke="#8a6b2c" stroke-width="2" fill="none"/>',
  volley: '<circle cx="24" cy="24" r="20" fill="#fff"/><path d="M24 24C22 14 26 7 33 6A20 20 0 0 1 43 18C36 14 28 17 24 24zM24 24c10 3 14 10 11 17a20 20 0 0 1-16 2c7-4 9-12 5-19zM24 24C17 31 9 31 4.500 26A20 20 0 0 1 10 10c0 8 6 14 14 14z" fill="#ff9f5a"/><path d="M24 24C22 14 26 7 33 6M24 24c4-7 12-10 19-6M24 24c10 3 14 10 11 17M24 24c4 7 2 15-5 19M24 24C17 31 9 31 4.500 26M24 24c-8 0-14-6-14-14" stroke="#1b4a5c" stroke-width="2" fill="none"/>',
  lax: '<path d="M7 43L25 23" stroke="#cfd8f2" stroke-width="4.500" stroke-linecap="round"/><path d="M23 25c-4-10 3-19 13-21 6-1 9 3 8 9-2 9-11 16-21 12z" fill="#2a3a86" stroke="#8fb0ff" stroke-width="3"/><path d="M28 21l11-13M25 16l14 5M31 9l9 8M29 25L42 12" stroke="#fff" stroke-width="1.400"/>',
  afl: oval('#ffd24a', '#2c5fd0'),
  more: '<path d="M4 17h23l15-6v9l-8 3a13 13 0 1 1-24.500 0L4 23z" fill="#ffe11a"/><circle cx="21" cy="28" r="6" fill="#1a1030"/><path d="M20 4v7M12 6l3 6M29 6l-3 5" stroke="#22e6ff" stroke-width="3" stroke-linecap="round"/>',
};

const BALL = {
  puck: '<ellipse cx="24" cy="30" rx="20" ry="8" fill="#05070c"/><ellipse cx="24" cy="24" rx="20" ry="8" fill="#1d222e" stroke="#a5ecff" stroke-width="1.500"/>',
  golf: '<circle cx="24" cy="24" r="17" fill="#fff"/><path d="M16 18h.1M24 15h.1M32 18h.1M19 25h.1M28 25h.1M23 33h.1" stroke="#b9c4b0" stroke-width="3.500" stroke-linecap="round"/>',
  car: '<path d="M1 30h9l5-7h9l4-6h7l2 6h8l2 7v3H1z" style="fill:var(--t)"/><path d="M1 21h7v9H1zM28 17h7v4h-9z" fill="#12141b"/><circle cx="12" cy="34" r="6.500" fill="#12141b" stroke="#fff" stroke-width="2"/><circle cx="38" cy="34" r="6.500" fill="#12141b" stroke="#fff" stroke-width="2"/>',
  cricket: '<circle cx="24" cy="24" r="16" fill="#fff"/><path d="M14 12c8 6 8 18 0 24M18 9c9 8 9 22 0 30" stroke="#8a6b2c" stroke-width="1.800" fill="none"/>',
  lax: '<circle cx="24" cy="24" r="14" fill="#fff"/><path d="M15 18a11 11 0 0 1 8-6" stroke="#8fb0ff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  flash: '<path d="M24 2l4 18 18 4-18 4-4 18-4-18L2 24l18-4z" fill="#fff"/>',
  bug: '<path d="M14 8h4v4h12V8h4v4h4v6h4v12h-4v-6h-4v10h-6v-6h-8v6h-6V24h-4v6H6V18h4v-6h4zM16 18v5h4v-5zM28 18v5h4v-5z" style="fill:var(--t2)"/>',
};
// Which one crosses the banner, and how (the moves are in css/looks.css).
const FLY = {
  nfl: ['i-nfl', 'toss'], cfb: ['i-nfl', 'toss'], rugby: ['i-rugby', 'toss'], afl: ['i-afl', 'toss'],
  nba: ['i-nba', 'shoot'], cbb: ['i-nba', 'shoot'], wnba: ['i-wnba', 'shoot'],
  nhl: ['b-puck', 'slide'], mlb: ['i-mlb', 'pitch'], soccer: ['i-soccer', 'kick'], golf: ['b-golf', 'putt'], tennis: ['i-tennis', 'rally'],
  racing: ['b-car', 'drive'], mma: ['b-flash', 'flash'], boxing: ['b-flash', 'flash'], esports: ['b-bug', 'march'],
  volley: ['i-volley', 'spike'], lax: ['b-lax', 'slide'], cricket: ['b-cricket', 'pitch'],
};

const W = 'stroke="#fff" fill="none"';
const posts = (x) => `<path d="M${x} 100V62M${x - 26} 62h52M${x - 26} 62V6M${x + 26} 62V6" ${TS} stroke-width="5" fill="none" stroke-linecap="round"/>`;
const hoop = '<path d="M176 100V38h14v62" fill="#1a1a22" opacity=".8"/><rect x="164" y="8" width="7" height="48" rx="2" fill="#fff" opacity=".95"/><path d="M171 44h8" stroke="#1a1a22" stroke-width="5"/><path d="M130 48h34" stroke="#ff6a13" stroke-width="5" stroke-linecap="round"/><path class="net" d="M132 51l7 28h18l6-28M139 51l12 28M147 51l-6 28M156 51l1 28M135 62h26M137 71h22" stroke="#fff" stroke-width="1.800" fill="none"/>';
const goal = (x, w, h) => `<path d="M${x} 100V${100 - h}h${w}V100" ${W} stroke-width="5" stroke-linejoin="round"/><path d="${Array.from({ length: 7 }, (_, i) => `M${x + ((i + 1) * w) / 8} ${100 - h}V100`).join('')}${Array.from({ length: 4 }, (_, i) => `M${x} ${100 - h + ((i + 1) * h) / 5}h${w}`).join('')}" ${W} stroke-width="1.200" opacity=".65"/>`;
const SCENE = {
  nfl: `<text x="14" y="86" font-size="58" fill="#fff" opacity=".5" class="paint">50</text>${posts(150)}`,
  cfb: `<path d="M4 100V52l22 8-22 8M38 100V46l22 8-22 8M72 100V52l22 8-22 8" fill="#fff" opacity=".85"/><path d="M4 100V52M38 100V46M72 100V52" ${W} stroke-width="3"/>${posts(150)}`,
  nba: hoop, cbb: hoop, wnba: hoop,
  nhl: `<circle cx="58" cy="58" r="32" ${W} style="stroke:#4c93ff" stroke-width="3.500" opacity=".9"/><circle cx="58" cy="58" r="6" fill="#4c93ff"/><path d="M58 18v12M58 86v12" stroke="#4c93ff" stroke-width="3.500"/>${goal(122, 72, 56)}`,
  mlb: '<path d="M120 100a62 62 0 0 1 80-60v60z" fill="#2f8f45"/><path d="M150 22l44 40-44 40-44-40z" fill="#c07a4c" stroke="#fff" stroke-width="3"/><path d="M150 40l24 22-24 22-24-22z" fill="#2f8f45"/><path d="M144 18h12v9h-12zM189 57h10v10h-10zM101 57h10v10h-10z" fill="#fff"/><circle cx="150" cy="62" r="5" fill="#ffe3b8"/>',
  soccer: goal(96, 100, 66),
  mma: `<path d="M20 100V20l30-14h100l30 14v80" ${W} style="stroke:#e6ebf5" stroke-width="5" stroke-linejoin="round"/><path d="${Array.from({ length: 12 }, (_, i) => `M${20 + i * 14} 100l60-94M${180 - i * 14} 100L${120 - i * 14} 6`).join('')}" ${W} stroke-width="1" opacity=".38"/><path d="M50 6v94M100 6v94M150 6v94" stroke="#0d1016" stroke-width="7"/><path d="M50 6v94M100 6v94M150 6v94" ${W} style="stroke:#8b97ad" stroke-width="2"/>`,
  boxing: '<path d="M0 34h176M0 54h176M0 74h176" stroke="#ffd76b" stroke-width="4"/><path d="M0 34h176" stroke="#ff5fd2" stroke-width="4"/><path d="M0 74h176" stroke="#7ad7ff" stroke-width="4"/><path d="M176 100V20" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M168 34h16M168 54h16M168 74h16" stroke="#5a1450" stroke-width="7"/><path d="M40 34v40M100 34v40" stroke="#fff" stroke-width="3" opacity=".7"/>',
  golf: '<path d="M40 100c30-30 100-36 160-20v20z" fill="#5fae27"/><ellipse cx="150" cy="84" rx="9" ry="3" fill="#0a2406"/><path d="M150 84V12" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><path class="wave" d="M152 13l38 13-38 14z" fill="#ffd23c"/>',
  tennis: `<path d="M100 100V44M196 100V44" stroke="#fff" stroke-width="5"/><path d="M100 48h96" stroke="#fff" stroke-width="7"/><path d="${Array.from({ length: 11 }, (_, i) => `M${108 + i * 8} 50V100`).join('')}M100 62h96M100 74h96M100 86h96" ${W} stroke-width="1.200" opacity=".6"/>`,
  racing: `<path d="M20 100V22h170v78" fill="none" stroke="#aeb6c6" stroke-width="5"/><rect x="28" y="24" width="154" height="24" fill="#fff"/><path d="${Array.from({ length: 14 }, (_, i) => `M${28 + i * 11} ${i % 2 ? 36 : 24}h11v12h-11z`).join('')}" fill="#0f1117"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${61 + i * 22}" cy="62" r="7" fill="#7dff5a"/>`).join('')}`,
  esports: `<path d="M100 14h86v52h-86zM128 66v16M158 66v16M112 84h62" ${W} ${TS} stroke-width="5"/><path d="M112 30h20M112 42h44M112 54h30" ${W} style="stroke:var(--t2)" stroke-width="4"/>`,
  rugby: `<path d="M118 100V4M176 100V4M118 56h58" ${W} stroke-width="5" stroke-linecap="round"/><path d="M118 100V78M176 100V78" ${TS} stroke-width="13" stroke-linecap="round"/>`,
  cricket: '<path d="M60 100l24-34h92l24 34z" fill="#d8bd7c"/><path d="M132 84V30M144 84V30M156 84V30" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M131 28h12M145 28h12" stroke="#ffd23c" stroke-width="4" stroke-linecap="round"/>',
  volley: `<path d="M128 100V14" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M60 20h68v26H60z" ${W} stroke-width="3"/><path d="M71 20v26M82 20v26M93 20v26M104 20v26M115 20v26M60 29h68M60 38h68" ${W} stroke-width="1.200" opacity=".7"/>`,
  lax: `<circle cx="158" cy="92" r="40" ${W} stroke-width="3" opacity=".6"/>${goal(130, 56, 54)}`,
  afl: `<path d="M96 100V44M126 100V6M156 100V6M186 100V44" ${W} stroke-width="5.500" stroke-linecap="round"/>`,
  more: `<path d="M20 100h36V62H20zM64 100h36V36H64zM108 100h36V76h-36z" fill="#fff" opacity=".9"/><path d="M36 88V74M78 88c8-6 8-14 0-14s-6 6 2 8M120 92l8-6" stroke="#1a1030" stroke-width="4" fill="none"/><path d="M70 28h24l-4 6H74z" ${T}/>`,
};

const symbols = (kind, set, box) => Object.entries(set).map(([k, d]) => `<symbol id="${kind}-${k}" viewBox="${box}"${kind === 's' ? ' preserveAspectRatio="xMaxYMax meet"' : ''}>${d}</symbol>`).join('');
export const SPRITE = `<svg class="sprite" aria-hidden="true" width="0" height="0">${symbols('i', ICON, '0 0 48 48')}${symbols('b', BALL, '0 0 48 48')}${symbols('s', SCENE, '0 0 200 100')}</svg>`;

export const sportIcon = (look, size) => `<svg class="ic" width="${size}" height="${size}" aria-hidden="true"><use href="#i-${look}"/></svg>`;

// The scenery and the thing that flies through it.
export function scene(look) {
  const [ball, move] = FLY[look] || [];
  return `${SCENE[look] ? `<svg class="art" aria-hidden="true"><use href="#s-${look}"/></svg>` : ''}${
    ball ? `<span class="fly ${move}" aria-hidden="true">${`<i><svg><use href="#${ball}"/></svg></i>`.repeat(move === 'flash' ? 4 : 1)}</span>` : ''}`;
}
