// Every call to an outside score feed lives in this file. If scores stop
// loading, this is the place to look.
//
// ESPN's public JSON feed is unofficial and can change without notice. Whatever
// it returns is turned into one common game format (see toGame) so the rest of
// the app never sees the raw feed. Boxing and small MMA shows aren't in it, so
// those come from TheSportsDB's free feed.

const SITE = 'https://site.api.espn.com/apis/site/v2/sports/';
const WEB = 'https://site.web.api.espn.com/apis/';
const SPORTSDB = 'https://www.thesportsdb.com/api/v1/json/123/'; // 123 is their public test key

// path: ESPN's {sport}/{league}. query: extra parameters every call needs.
// board: a leaderboard (golf, racing) instead of two sides.
// slow: a big download, so live scores refresh every minute instead of 25 s.
export const LEAGUES = {
  nfl: { path: 'football/nfl', name: 'NFL', sport: 'football' },
  cfb: { path: 'football/college-football', query: 'groups=80&limit=300', name: 'College Football', sport: 'football', college: true },
  fcs: { path: 'football/college-football', query: 'groups=81&limit=300', name: 'College Football FCS', sport: 'football', college: true },
  nba: { path: 'basketball/nba', name: 'NBA', sport: 'basketball' },
  cbbm: { path: 'basketball/mens-college-basketball', query: 'groups=50&limit=400', name: "Men's College Basketball", sport: 'basketball', college: true },
  cbbw: { path: 'basketball/womens-college-basketball', query: 'groups=50&limit=400', name: "Women's College Basketball", sport: 'basketball', college: true },
  nhl: { path: 'hockey/nhl', name: 'NHL', sport: 'hockey' },
  soccer: { path: 'soccer/all', query: 'limit=400', name: 'Soccer', sport: 'soccer', homeFirst: true },
  ufc: { path: 'mma/ufc', name: 'UFC', sport: 'mma' },
  pfl: { path: 'mma/pfl', name: 'PFL', sport: 'mma' },
  mma: { name: 'Other MMA', sport: 'mma', load: loadFights },
  boxing: { name: 'Boxing', sport: 'boxing', load: loadFights },
  mlb: { path: 'baseball/mlb', name: 'MLB', sport: 'baseball' },
  wnba: { path: 'basketball/wnba', name: 'WNBA', sport: 'basketball' },
  pga: { path: 'golf/pga', name: 'PGA Tour', sport: 'golf', board: true, slow: true },
  lpga: { path: 'golf/lpga', name: 'LPGA Tour', sport: 'golf', board: true, slow: true },
  tgl: { path: 'golf/tgl', name: 'TGL', sport: 'tgl' },
  atp: { path: 'tennis/atp', name: 'Tennis', sport: 'tennis', slow: true },
  wta: { path: 'tennis/wta', name: 'Tennis', sport: 'tennis', slow: true },
  f1: { path: 'racing/f1', name: 'Formula 1', sport: 'racing', board: true },
  nascar: { path: 'racing/nascar-premier', name: 'NASCAR Cup Series', sport: 'racing', board: true },
  indycar: { path: 'racing/irl', name: 'IndyCar', sport: 'racing', board: true },
  pwhl: { path: 'hockey/pwhl', name: 'PWHL', sport: 'hockey' },
  chockey: { path: 'hockey/mens-college-hockey', name: "Men's College Hockey", sport: 'hockey', college: true },
  gleague: { path: 'basketball/nba-development', name: 'NBA G League', sport: 'basketball' },
  nll: { path: 'lacrosse/nll', name: 'NLL Lacrosse', sport: 'lacrosse' },
  pll: { path: 'lacrosse/pll', name: 'PLL Lacrosse', sport: 'lacrosse' },
  volleyw: { path: 'volleyball/womens-college-volleyball', name: "Women's College Volleyball", sport: 'volleyball', college: true },
  volleym: { path: 'volleyball/mens-college-volleyball', name: "Men's College Volleyball", sport: 'volleyball', college: true },
  cbase: { path: 'baseball/college-baseball', query: 'limit=300', name: 'College Baseball', sport: 'baseball', college: true },
  softball: { path: 'baseball/college-softball', query: 'limit=300', name: 'College Softball', sport: 'baseball', college: true },
  rugby: { path: 'rugby/all', query: 'limit=200', name: 'Rugby', sport: 'rugby', homeFirst: true },
  cricket: { name: 'Cricket', sport: 'cricket', homeFirst: true, load: loadCricket },
  afl: { path: 'australian-football/afl', name: 'AFL', sport: 'afl', homeFirst: true },
  esports: { name: 'Esports', sport: 'esports', load: loadEsports, slow: true },
  ufl: { path: 'football/ufl', name: 'UFL', sport: 'football' },
};

// Turn on once the PANDASCORE_TOKEN secret is set and the "data" branch has esports.json.
const ESPORTS_ON = false;

export const TABS = [
  { id: 'home', name: 'Home', leagues: Object.keys(LEAGUES).filter((l) => l !== 'fcs' && l !== 'mma' && (ESPORTS_ON || l !== 'esports')) },
  { id: 'nfl', name: 'NFL', leagues: ['nfl'] },
  { id: 'cfb', name: 'College Football', leagues: ['cfb', 'fcs'] },
  { id: 'nba', name: 'NBA', leagues: ['nba'] },
  { id: 'cbb', name: 'College Basketball', leagues: ['cbbm', 'cbbw'] },
  { id: 'nhl', name: 'NHL', leagues: ['nhl'] },
  { id: 'mlb', name: 'MLB', leagues: ['mlb'] },
  { id: 'soccer', name: 'Soccer', leagues: ['soccer'] },
  { id: 'ufc', name: 'UFC and MMA', leagues: ['ufc', 'pfl', 'mma'], main: 'ufc' }, // always says when the next UFC card is
  { id: 'boxing', name: 'Boxing', leagues: ['boxing'] },
  { id: 'wnba', name: 'WNBA', leagues: ['wnba'] },
  { id: 'golf', name: 'Golf', leagues: ['pga', 'lpga', 'tgl'] },
  { id: 'tennis', name: 'Tennis', leagues: ['atp', 'wta'] },
  { id: 'racing', name: 'Racing', leagues: ['f1', 'nascar', 'indycar'] },
  ...(ESPORTS_ON ? [{ id: 'esports', name: 'Esports', leagues: ['esports'] }] : []),
  { id: 'more', name: 'More', leagues: ['pwhl', 'chockey', 'gleague', 'nll', 'pll', 'volleyw', 'volleym', 'cbase', 'softball', 'rugby', 'cricket', 'afl', 'ufl'] },
];

// ---------- days ----------

const etFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });

// The feed files games under the US Eastern day, as YYYYMMDD.
export const easternDay = (date) => etFormat.format(date).replaceAll('-', '');

// "Today" runs until 4 AM Eastern, so a late West Coast game is still today's.
export const today = () => easternDay(new Date(Date.now() - 4 * 3600e3));

export function addDays(day, n) {
  const d = new Date(Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8) + n));
  return d.toISOString().slice(0, 10).replaceAll('-', '');
}

// ---------- fetching ----------

async function getJson(url) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 15000);
  try {
    const res = await fetch(url, { signal: stop.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const scoreboardUrl = (lg, params) =>
  SITE + lg.path + '/scoreboard?' + [params, lg.query].filter(Boolean).join('&');

// All games for one league on one Eastern day.
export async function loadDay(leagueKey, day) {
  const lg = LEAGUES[leagueKey];
  if (lg.load) return lg.load(leagueKey, day);
  const data = await getJson(scoreboardUrl(lg, 'dates=' + day));
  const convert = lg.board ? toBoard : lg.sport === 'tennis' ? toTennis : toGame;
  return {
    games: (data.events || []).flatMap((ev) => convert(ev, leagueKey, day)).filter(Boolean),
    next: nextCalendarDay(data.leagues?.[0], day),
  };
}

// First day after `day` that has an event, for "nothing today" screens.
export async function findNextDay(leagueKey, day, hint) {
  if (hint) return hint;
  const lg = LEAGUES[leagueKey];
  if (leagueKey === 'boxing') {
    return (await upcomingBoxing()).map((g) => g.day).filter((d) => d > day).sort()[0] || null;
  }
  if (!lg.path) return null;
  const later = (data) => (data.events || [])
    .map((ev) => easternDay(new Date(ev.date))).filter((d) => d > day).sort()[0];
  // Without a date the feed returns the current week (football) or slate.
  const now = later(await getJson(scoreboardUrl(lg, '')));
  if (now) return now;
  // Then month by month, which is a small download for games not played yet.
  for (let i = 0; i < 6; i++) {
    const month = new Date(Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1 + i, 1)).toISOString().slice(0, 7).replace('-', '');
    const found = later(await getJson(scoreboardUrl(lg, 'dates=' + month)));
    if (found) return found;
  }
  return null;
}

// Most leagues publish the list of days that have games.
function nextCalendarDay(info, day) {
  if (!info?.calendarIsWhitelist) return null;
  // Golf, racing and fighting list whole events; football lists weeks and the off-season, which don't help.
  const days = info.calendarType === 'day'
    ? info.calendar.map((d) => String(d).slice(0, 10).replaceAll('-', ''))
    : (info.calendar || []).filter((c) => c.startDate && c.event).map((c) => easternDay(new Date(c.startDate)));
  return days.filter((d) => d > day).sort()[0] || null;
}

// ---------- one common game format ----------

function toGame(ev, leagueKey, day) {
  const comp = ev.competitions?.[0];
  if (!comp) return null;
  const lg = LEAGUES[leagueKey];
  const game = {
    id: String(ev.id),
    league: leagueKey,
    day,
    sport: lg.sport,
    leagueName: lg.name,
    kind: 'match',
    name: ev.name || '',
    start: ev.date,
    timeKnown: comp.timeValid !== false,
    ...readStatus(ev.status || comp.status, lg.sport),
    venue: venueText(comp.venue || ev.venues?.[0] || ev.venue),
    note: comp.notes?.[0]?.headline || '',
    seasonType: ev.season?.type,
    listings: readListings(comp),
  };

  if (lg.sport === 'soccer') {
    // The combined soccer feed names the competition per match.
    const full = comp.altGameNote || slugName(ev);
    const [league, ...stage] = full.split(', ');
    game.leagueName = league || 'Soccer';
    game.leagueId = (ev.uid?.match(/l:(\d+)/) || [])[1];
    game.note = stage.join(', ') || game.note;
  }

  if (lg.sport === 'rugby') game.note = slugName(ev);

  if (lg.sport === 'mma') {
    game.kind = 'card';
    // The feed lists the first prelim first; people want the main event first.
    game.bouts = ev.competitions.map((c) => toBout(c)).reverse();
    game.start = ev.date;
    // Different parts of a card can be on different channels.
    const seen = new Map();
    for (const c of ev.competitions) for (const l of readListings(c)) seen.set(l.name + l.market, l);
    game.listings = [...seen.values()];
    game.sides = game.bouts[0]?.sides || [];
    return game;
  }

  game.sides = (comp.competitors || []).map((c) => toSide(c, lg, game.state));
  game.sides.sort((a, b) => (a.homeAway === 'home') - (b.homeAway === 'home'));
  if (lg.homeFirst) game.sides.reverse();
  settleWinner(game);
  return game.sides.length === 2 ? game : null;
}

function toBout(comp) {
  const st = readStatus(comp.status, 'mma');
  return {
    id: String(comp.id),
    weight: comp.type?.abbreviation || '',
    ...st,
    result: comp.status?.result?.displayName || '',
    sides: (comp.competitors || []).sort((a, b) => a.order - b.order).map((c) => ({
      name: c.athlete?.displayName || 'TBD',
      short: c.athlete?.shortName || 'TBD',
      logo: https(c.athlete?.flag?.href),
      record: c.records?.[0]?.summary || '',
      winner: !!c.winner,
    })),
  };
}

// Tennis: one tournament holds hundreds of matches; keep this day's.
function toTennis(ev, leagueKey, day) {
  const named = (c) => c.competitors?.some((p) => ![undefined, 'TBD'].includes((p.athlete || p.roster)?.displayName));
  const onDay = (ev.groupings || []).map((gr) => ({ gr, list: gr.competitions.filter((c) => easternDay(new Date(c.date)) === day) }));
  // Before the draw every player is "TBD", so show the tournament once instead.
  if (onDay.some((x) => x.list.length) && !onDay.some((x) => x.list.some(named))) {
    return [{
      id: String(ev.id), league: leagueKey, day, sport: 'tennis', leagueName: ev.name || 'Tennis', kind: 'card', name: ev.name || '',
      start: onDay.find((x) => x.list.length).list[0].date, timeKnown: false, state: 'pre', label: '', detail: '', venue: ev.venue?.displayName || '',
      note: 'Players not set yet', listings: [], sides: [], bouts: [],
    }];
  }
  return onDay.flatMap(({ gr, list }) => list.filter(named)
    .map((c) => ({
      id: String(c.id),
      league: leagueKey,
      day,
      sport: 'tennis',
      leagueName: ev.name || 'Tennis',
      kind: 'match',
      name: ev.name || '',
      start: c.date,
      timeKnown: c.timeValid !== false,
      ...readStatus(c.status, 'tennis'),
      venue: [c.venue?.court, c.venue?.fullName].filter(Boolean).join(', '),
      note: [gr.grouping?.displayName, c.round?.displayName].filter(Boolean).join(', '),
      listings: readListings(c),
      sides: [...c.competitors].sort((a, b) => a.order - b.order).map((p) => toPlayer(p)),
    })));
}

function toPlayer(p) {
  const who = p.athlete || p.roster || {};
  const flag = https(p.athlete?.flag?.href);
  const seed = p.curatedRank?.current;
  const sets = p.linescores || [];
  return {
    key: 'tennis:' + p.id, id: String(p.id), name: who.displayName || 'TBD', short: who.shortName || who.shortDisplayName || who.displayName || 'TBD',
    place: '', abbr: '', color: null, altColor: null, logo: flag, logoDark: flag, homeAway: p.homeAway,
    score: sets.length ? String(sets.filter((s) => s.winner).length) : '',
    shootout: null, winner: p.winner === true, rank: seed > 0 && seed <= 32 ? seed : null, record: '',
    lines: sets.map((s) => String(s.value ?? '')),
  };
}

// Golf tournaments and race weekends: a leaderboard, not two sides.
const SESSIONS = { FP1: 'Practice 1', FP2: 'Practice 2', FP3: 'Practice 3', SS: 'Sprint qualifying', SR: 'Sprint race', Qual: 'Qualifying', Race: 'Race' };

function toBoard(ev, leagueKey, day) {
  const lg = LEAGUES[leagueKey];
  const golf = lg.sport === 'golf';
  const parts = (ev.competitions || []).map((c) => ({
    name: SESSIONS[c.type?.abbreviation] || '', start: c.date, ...readStatus(c.status || ev.status, lg.sport), comp: c,
  }));
  // A race weekend has several sessions; show the one that matters on this day.
  const here = parts.length > 1 ? parts.filter((p) => easternDay(new Date(p.start)) === day) : parts;
  const now = here.find((p) => p.state === 'in') || here.find((p) => p.state === 'pre') || here.at(-1);
  if (!now) return null;
  const scored = now.state === 'pre' ? here.filter((p) => p.state === 'post').at(-1) : now;
  const seen = new Map();
  for (const p of parts) for (const l of readListings(p.comp)) seen.set(l.name + l.market, l);
  return {
    id: String(ev.id), league: leagueKey, day, sport: lg.sport, leagueName: lg.name, kind: 'board', name: ev.name || '',
    start: now.start, end: golf ? ev.endDate : null, timeKnown: !golf && now.comp.timeValid !== false,
    state: now.state, label: now.label, detail: now.detail, paused: now.paused,
    venue: venueText(ev.circuit || now.comp.venue || ev.courses?.[0]),
    note: now.name,
    listings: [...seen.values()],
    sides: [],
    boardName: scored?.name || '',
    board: scored ? readBoard(scored.comp, golf, scored.state) : [],
    sessions: parts.length > 1 ? parts.map(({ name, start, state, label }) => ({ name, start, state, label })) : [],
  };
}

function readBoard(comp, golf, state) {
  const list = [...(comp.competitors || [])].sort((a, b) => a.order - b.order);
  const rounds = Math.max(0, ...list.map((c) => c.linescores?.length || 0));
  // Golfers level on score share a place, except that a finished event has one winner.
  const tied = (c) => golf && !(state === 'post' && c.order === 1) && list.filter((x) => x.score === c.score && !(state === 'post' && x.order === 1)).length > 1;
  const place = (c) => (golf ? list.findIndex((x) => x.score === c.score && (state !== 'post' || c.order === 1 || x.order !== 1)) + 1 : c.order);
  return list.map((c) => {
    const lines = (c.linescores || []).filter((l) => l.displayValue && l.displayValue !== '-').map((l) => l.displayValue);
    const out = golf && rounds > 2 && lines.length < Math.min(rounds, 3);
    return {
      pos: out ? '' : (tied(c) ? 'T' : '') + place(c),
      name: c.athlete?.displayName || c.team?.displayName || 'TBD',
      short: c.athlete?.shortName || c.team?.displayName || 'TBD',
      logo: https(c.athlete?.flag?.href),
      score: golf ? String(c.score ?? '') : '',
      winner: state === 'post' && c.order === 1,
      lines: golf ? lines : [],
    };
  });
}

function toSide(c, lg, state) {
  const t = c.team || {};
  const rank = c.curatedRank?.current;
  return {
    key: lg.sport === 'soccer' ? 'soccer:' + t.id : lg.path.split('/')[1] + ':' + t.id,
    id: String(t.id || ''),
    name: t.displayName || t.name || 'TBD',
    short: t.shortDisplayName || t.displayName || 'TBD',
    place: t.location || '',
    abbr: t.abbreviation || '',
    color: hex(t.color),
    altColor: hex(t.alternateColor),
    logo: https(t.logo),
    // Soccer has dark-background logos too, but the feed doesn't mention them.
    logoDark: https(t.logoDark) || https(t.logo)?.replace('/soccer/500/', '/soccer/500-dark/'),
    homeAway: c.homeAway,
    score: state === 'in' || state === 'post' ? String(c.score ?? '') : '',
    shootout: c.shootoutScore ?? null,
    winner: c.winner === true,
    rank: lg.college && rank > 0 && rank <= 25 ? rank : null,
    record: c.records?.find((r) => r.type === 'total')?.summary || c.records?.[0]?.summary || '',
    lines: (c.linescores || []).map((l) => l.displayValue ?? String(l.value ?? '')),
    hits: c.hits ?? null,
    errors: c.errors ?? null,
  };
}

// state: pre (not started), in (live), post (finished), off (postponed or canceled).
function readStatus(status, sport) {
  const type = status?.type || {};
  const out = { state: type.state || 'pre', label: '', detail: type.detail || '' };
  if (/POSTPONED|CANCELED|ABANDONED|FORFEIT/.test(type.name || '') || (/SUSPENDED/.test(type.name || '') && out.state !== 'in')) {
    out.state = 'off';
    out.label = type.description || 'Postponed';
  } else if (out.state === 'in' && sport === 'golf') {
    out.paused = /COMPLETE|SUSPENDED/.test(type.name || '');
    out.label = 'Round ' + (status.period || 1) + (out.paused ? (/SUSP/.test(type.name) ? ' suspended' : ' complete') : '');
  } else if (out.state === 'in') {
    out.label = liveLabel(type.shortDetail || type.description || 'Live', sport);
  } else if (out.state === 'post') {
    out.label = sport === 'mma' ? 'Final' : (type.shortDetail || 'Final').replace(/^(FT|Complete)$/, 'Final');
  }
  return out;
}

// "4:21 - 3rd" reads better as "3rd 4:21".
function liveLabel(text) {
  const m = text.match(/^(\d*:?[\d.]+) - (.+)$/);
  if (!m) return text;
  return /^0?:?0+(\.0)?$/.test(m[1]) || m[1] === '0:00' ? 'End ' + m[2] : m[2] + ' ' + m[1];
}

function settleWinner(game) {
  if (game.state !== 'post' || game.sides.some((s) => s.winner)) return;
  const [a, b] = game.sides;
  if (!a || !b) return;
  const x = +a.score, y = +b.score;
  if (x > y) a.winner = true;
  if (y > x) b.winner = true;
}

// `broadcasts` and `geoBroadcasts` each miss things the other has (NBA League
// Pass is only in the first), so read both and merge them by name and market.
function readListings(comp) {
  const found = new Map();
  const add = (name, market, type) => {
    if (!name || !market || type === 'Radio') return;
    const key = name + '|' + market;
    const old = found.get(key);
    if (!old) found.set(key, { name, market, type: type || '' });
    else if (!old.type && type) old.type = type;
  };
  for (const g of comp.geoBroadcasts || []) {
    if (g.region && g.region !== 'us') continue;
    add(g.media?.shortName, g.market?.type?.toLowerCase(), tidyType(g.type?.shortName));
  }
  for (const b of comp.broadcasts || []) {
    if (b.names) for (const n of b.names) add(n, b.market?.toLowerCase());
    // The game page's copy of the same list has the other shape.
    else add(b.media?.shortName, b.market?.type?.toLowerCase(), tidyType(b.type?.shortName));
  }
  return [...found.values()];
}

const tidyType = (t) => (/^stream/i.test(t || '') ? 'Streaming' : t || '');
// "202526-gallagher-premiership" is the only name some competitions have.
const slugName = (ev) => (ev.season?.slug || '').replace(/^[\d-]+/, '').replaceAll('-', ' ').replace(/(^|\s)[a-z]/g, (m) => m.toUpperCase());
const hex = (c) => (/^[0-9a-f]{6}$/i.test(c || '') ? '#' + c : null);
const https = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : '');

function venueText(v) {
  if (!v) return '';
  const place = [v.address?.city, v.address?.state || v.address?.country].filter(Boolean).join(', ');
  return [v.fullName || v.displayName, place].filter(Boolean).join(', ');
}

// ---------- cricket ----------

// Cricket has no single scoreboard, but this list has every match worldwide.
async function loadCricket(leagueKey, day) {
  // Its days run on another clock, so an evening match here can be in tomorrow's list.
  const lists = await Promise.all([day, addDays(day, 1)].map((d) => getJson(WEB + 'v2/scoreboard/header?sport=cricket&dates=' + d)));
  const read = (data) => (data.sports?.[0]?.leagues || []).flatMap((l) => (l.events || []).map((ev) => {
    const type = ev.fullStatus?.type || {};
    const state = type.state || ev.status || 'pre';
    const g = {
      id: String(ev.id), league: leagueKey, day, sport: 'cricket', leagueName: l.name, leagueId: String(l.id), kind: 'match', name: ev.name || '',
      start: ev.date, timeKnown: ev.timeValid !== false, state, detail: '',
      label: state === 'in' ? [ev.fullStatus?.session, type.description].filter((t) => t && t !== 'Live').join(', ') || 'Live' : state === 'post' ? 'Final' : '',
      paused: /stumps|lunch|tea|break|delay/i.test(type.description || ''),
      venue: ev.location || '', note: [l.name, ev.title].filter(Boolean).join(', '), result: state === 'pre' ? '' : ev.fullStatus?.longSummary || '',
      listings: readListings(ev),
      sides: (ev.competitors || []).map((c) => toSide({ ...c, team: { ...c, logo: c.logo || c.logos?.[0]?.href } }, { sport: 'cricket', path: 'cricket/cricket' }, state)),
    };
    if (/abandon|cancel|postpone/i.test(type.description || '')) { g.state = 'off'; g.label = type.description; }
    if (g.sides[0]?.homeAway === 'away') g.sides.reverse();
    return g.sides.length === 2 ? g : null;
  })).filter(Boolean);
  const [own, after] = lists.map(read);
  const startDay = (g) => easternDay(new Date(g.start));
  // A match of several days stays on the page while it is being played.
  const games = [...own.filter((g) => startDay(g) === day || (startDay(g) < day && (g.state === 'in' || startDay(g) < addDays(day, -1)))), ...after.filter((g) => startDay(g) === day)];
  return { games: [...new Map(games.map((g) => [g.id, g])).values()], next: null };
}

// ---------- esports, from PandaScore ----------

// PandaScore needs a private key, so a GitHub Action fetches it every 15 minutes
// (.github/workflows/esports.yml) and leaves this small file on the "data" branch.
const ESPORTS_FILE = 'https://raw.githubusercontent.com/mttsal12/wheres-it-on/data/esports.json';

let esports = { at: 0 };
async function esportsMatches() {
  if (Date.now() - esports.at > 60e3) esports = { at: Date.now(), list: getJson(ESPORTS_FILE).then((d) => {
    if (Date.now() - Date.parse(d.updated) > 3600e3) throw new Error('esports file is old'); // the GitHub job stopped
    return d.matches.map(toEsports);
  }) };
  try { return await esports.list; } catch (err) { esports = { at: 0 }; throw err; }
}

function toEsports(m) {
  const state = { running: 'in', finished: 'post', canceled: 'off', postponed: 'off' }[m.status] || 'pre';
  return {
    id: String(m.id), league: 'esports', day: easternDay(new Date(m.start)), sport: 'esports', leagueName: m.game, kind: 'match', name: m.teams.map((t) => t.name).join(' vs. '),
    start: m.start, timeKnown: true, state, detail: '', label: { in: 'Live', post: 'Final', off: m.status === 'canceled' ? 'Canceled' : 'Postponed', pre: '' }[state],
    venue: '', note: [`${m.league} ${m.event}`.trim(), m.stage, m.bestOf ? 'Best of ' + m.bestOf : ''].filter(Boolean).join(', '), listings: [], from: 'PandaScore',
    streams: m.streams.filter((s) => https(s.url)),
    sides: m.teams.map((t) => ({
      key: 'esports:' + t.id, id: String(t.id), name: t.name, short: t.name, place: '', abbr: t.short, color: null, altColor: null, logo: https(t.logo), logoDark: https(t.logo),
      homeAway: '', score: state === 'in' || state === 'post' ? String(t.score) : '', winner: t.won, rank: null, record: '', lines: [],
    })),
  };
}

async function loadEsports(leagueKey, day) {
  const all = await esportsMatches();
  return { games: all.filter((g) => g.day === day), next: all.map((g) => g.day).filter((d) => d > day).sort()[0] || null };
}

// ---------- boxing and small MMA shows, from TheSportsDB ----------

// These are listings only: a name, a date, a place and sometimes a start time.
const WRESTLING = /WWE|AEW|GCW|NXT|ROH|TNA|NJPW|Wrestl/i;

// The free key allows 30 calls a minute, so keep each answer for 10 minutes.
const fightDays = new Map();
async function fightDay(day, filter) {
  const url = `${SPORTSDB}eventsday.php?d=${day.replace(/(....)(..)(..)/, '$1-$2-$3')}&${filter}`;
  const old = fightDays.get(url);
  if (old && Date.now() - old.at < 10 * 60e3) return old.data;
  const data = await getJson(url);
  fightDays.set(url, { data, at: Date.now() });
  return data;
}

// Free lists: the year's first 15 fight nights, plus the very next one.
let boxingList;
export function upcomingBoxing() {
  boxingList ||= Promise.all([`eventsseason.php?id=4445&s=${addDays(today(), 7).slice(0, 4)}`, 'eventsnextleague.php?id=4445'].map((p) => getJson(SPORTSDB + p)))
    .then((lists) => lists.flatMap((l) => l.events || []).map((e) => toFight(e, 'boxing')))
    .catch((err) => { boxingList = null; throw err; });
  return boxingList;
}

async function loadFights(leagueKey, day) {
  const boxing = leagueKey === 'boxing';
  const on = (d) => fightDay(d, boxing ? 'l=4445' : 's=Fighting');
  // Their days are UTC, so a US evening show can be filed under the next day.
  const data = await Promise.all([on(day), on(addDays(day, 1))]);
  const games = data.flatMap((d) => d.events || [])
    .filter((e) => boxing || !(['4443', '4445'].includes(e.idLeague) || WRESTLING.test(e.strLeague) || /PFL|Professional Fighters/.test(e.strLeague)))
    .map((e) => toFight(e, leagueKey))
    .filter((g) => g.day === day);
  return { games, next: null };
}

function toFight(e, leagueKey) {
  const timeKnown = !!e.strTime && e.strTime !== '00:00:00';
  const start = timeKnown ? e.strTimestamp + 'Z' : e.dateEvent + 'T17:00:00Z';
  const day = timeKnown ? easternDay(new Date(start)) : e.dateEvent.replaceAll('-', '');
  // No live status here, so only say it's over once it must be.
  const over = timeKnown ? Date.now() - Date.parse(start) > 6 * 3600e3 : day < today();
  const off = e.strPostponed === 'yes';
  return {
    id: String(e.idEvent), league: leagueKey, day, sport: LEAGUES[leagueKey].sport, leagueName: leagueKey === 'boxing' ? 'Boxing' : e.strLeague, kind: 'card',
    name: e.strEvent || '', start, timeKnown, state: off ? 'off' : over ? 'post' : 'pre', label: off ? 'Postponed' : over ? 'Finished' : '', detail: '',
    venue: [e.strVenue, e.strCity, e.strCountry].filter(Boolean).join(', '), note: '', listings: [], sides: [], bouts: [], from: 'TheSportsDB',
  };
}

// ---------- game page ----------

// Which stats to show, in order, by sport. The first name found is used.
const STATS = {
  basketball: [['fieldGoalsMade-fieldGoalsAttempted', 'Field goals'], ['fieldGoalPct', 'Field goal %'], ['threePointFieldGoalsMade-threePointFieldGoalsAttempted', '3-pointers'], ['threePointFieldGoalPct', '3-point %'], ['freeThrowsMade-freeThrowsAttempted', 'Free throws'], ['totalRebounds', 'Rebounds'], ['assists', 'Assists'], ['steals', 'Steals'], ['blocks', 'Blocks'], ['totalTurnovers', 'Turnovers'], ['pointsInPaint', 'Points in the paint'], ['largestLead', 'Largest lead']],
  football: [['totalYards', 'Total yards'], ['netPassingYards', 'Passing yards'], ['rushingYards', 'Rushing yards'], ['firstDowns', 'First downs'], ['thirdDownEff', 'Third downs'], ['turnovers', 'Turnovers'], ['totalPenaltiesYards', 'Penalties'], ['possessionTime', 'Possession']],
  hockey: [['shotsTotal', 'Shots'], ['powerPlayGoals', 'Power-play goals'], ['powerPlayOpportunities', 'Power plays'], ['faceoffPercent', 'Faceoff %'], ['hits', 'Hits'], ['blockedShots', 'Blocked shots'], ['takeaways', 'Takeaways'], ['giveaways', 'Giveaways'], ['penaltyMinutes', 'Penalty minutes']],
  baseball: [['batting.hits', 'Hits'], ['batting.homeRuns', 'Home runs'], ['batting.walks', 'Walks'], ['batting.strikeouts', 'Strikeouts'], ['batting.stolenBases', 'Stolen bases'], ['batting.runnersLeftOnBase', 'Left on base'], ['fielding.errors', 'Errors']],
  afl: [['disposals', 'Disposals'], ['marks', 'Marks'], ['tackles', 'Tackles'], ['inside50s', 'Inside 50s'], ['contestedPossessions', 'Contested possessions']],
  soccer: [['possessionPct', 'Possession %'], ['totalShots', 'Shots'], ['shotsOnTarget', 'Shots on target'], ['wonCorners', 'Corners'], ['foulsCommitted', 'Fouls'], ['offsides', 'Offsides'], ['yellowCards', 'Yellow cards'], ['redCards', 'Red cards'], ['saves', 'Saves']],
};
const SEASON_STATS = [['avgPoints', 'Points per game'], ['avgPointsAgainst', 'Points allowed'], ['totalPointsPerGame', 'Points per game'], ['totalPointsPerGameAllowed', 'Points allowed'], ['yardsPerGame', 'Yards per game'], ['yardsPerGameAllowed', 'Yards allowed'], ['fieldGoalPct', 'Field goal %'], ['threePointFieldGoalPct', '3-point %'], ['avgRebounds', 'Rebounds per game'], ['avgAssists', 'Assists per game'], ['streak', 'Streak'], ['Last Ten Games', 'Last 10 games']];

// Baseball files its stats under batting, pitching and fielding.
function statValue(team, name) {
  const [set, stat] = name.split('.');
  const s = team?.statistics?.find((x) => x.name === set);
  return stat ? s?.stats?.find((x) => x.name === stat)?.displayValue : s?.displayValue;
}

// Stats and leaders for one game. These have none in the feed.
const NO_DETAILS = ['mma', 'boxing', 'golf', 'racing', 'tennis', 'cricket', 'tgl', 'esports'];
export async function loadDetails(game) {
  const lg = LEAGUES[game.league];
  if (NO_DETAILS.includes(lg.sport)) return null;
  const data = await getJson(SITE + lg.path + '/summary?event=' + encodeURIComponent(game.id));
  const order = game.sides.map((s) => s.id);
  const teams = order.map((id) => data.boxscore?.teams?.find((t) => String(t.team?.id) === id));
  const pick = (list) => list.map(([name, label]) => {
    const values = teams.map((t) => statValue(t, name));
    return values.every((v) => v != null && v !== '') ? { label, values } : null;
  }).filter(Boolean);
  const started = game.state === 'in' || game.state === 'post';
  const leaders = order.map((id) => data.leaders?.find((t) => String(t.team?.id) === id));
  return {
    started,
    stats: started ? pick(STATS[lg.sport] || []) : pick(SEASON_STATS),
    leaders: (leaders[0]?.leaders || []).map((cat) => ({
      label: cat.displayName,
      players: leaders.map((t) => {
        const top = t?.leaders?.find((c) => c.name === cat.name)?.leaders?.[0];
        return top ? { name: top.athlete?.shortName || top.athlete?.displayName || '', value: top.displayValue || '' } : null;
      }),
    })).filter((c) => c.players.some(Boolean)),
    goals: (data.keyEvents || []).filter((e) => e.scoringPlay && !e.shootout).map((e) => ({
      clock: e.clock?.displayValue || '',
      side: order.indexOf(String(e.team?.id)),
      who: e.participants?.[0]?.athlete?.displayName || '',
      kind: e.type?.text || 'Goal',
    })),
    attendance: data.gameInfo?.attendance || 0,
    listings: readListings({ broadcasts: data.header?.competitions?.[0]?.broadcasts }),
  };
}

// ---------- search ----------

const byPath = new Map(Object.entries(LEAGUES).filter(([k, l]) => l.path && k !== 'fcs').map(([k, l]) => [l.path, k]));

// Teams, leagues and fighters whose name matches, in leagues the app covers.
export async function searchNames(query) {
  const data = await getJson(WEB + 'search/v2?limit=10&query=' + encodeURIComponent(query));
  const list = (type) => data.results?.find((r) => r.type === type)?.contents || [];
  const key = (c) => (c.sport === 'soccer' ? 'soccer' : byPath.get(c.sport + '/' + c.defaultLeagueSlug));
  const image = (c) => ({ logo: https(c.image?.default), logoDark: https(c.image?.defaultDark) || https(c.image?.default) });
  return {
    teams: list('team').filter(key).slice(0, 6).map((c) => ({ league: key(c), slug: c.defaultLeagueSlug, id: c.uid?.match(/t:(\d+)/)?.[1], name: c.displayName, sub: c.subtitle || '', ...image(c) })).filter((t) => t.id),
    leagues: list('league').filter(key).slice(0, 4).map((c) => ({ league: key(c), slug: c.defaultLeagueSlug, id: c.uid?.match(/l:(\d+)/)?.[1], name: c.displayName, ...image(c) })),
    people: list('player').filter((c) => c.sport === 'mma' || c.sport === 'tennis').slice(0, 5).map((c) => ({ sport: c.sport, name: c.displayName })),
  };
}

// The league day of a team's live or next game, or null.
export async function nextGameOf(team) {
  // The schedule, because browsers are refused the team page itself.
  const path = team.league === 'soccer' ? 'soccer/all' : LEAGUES[team.league].path;
  const data = await getJson(`${SITE}${path}/teams/${team.id}/schedule${team.league === 'soccer' ? '?fixture=true' : ''}`);
  const ev = (data.events || []).find((e) => e.competitions?.[0]?.status?.type?.state !== 'post' && Date.parse(e.date) > Date.now() - 8 * 3600e3);
  if (!ev) return null;
  return { id: String(ev.id), day: easternDay(new Date(ev.date)) };
}

// The next UFC or PFL card with this fighter on it, looking four months ahead.
const cards = new Map();
export async function findFighter(name) {
  const from = today();
  for (const league of ['ufc', 'pfl']) {
    for (let i = 0; i < 4; i++) {
      const month = new Date(Date.UTC(+from.slice(0, 4), +from.slice(4, 6) - 1 + i, 1)).toISOString().slice(0, 7).replace('-', '');
      const key = league + month;
      if (!cards.has(key)) cards.set(key, (await getJson(scoreboardUrl(LEAGUES[league], 'dates=' + month))).events || []);
      const ev = cards.get(key).find((e) => e.status?.type?.state !== 'post' && e.competitions?.some((c) => c.competitors?.some((p) => p.athlete?.displayName === name)));
      if (ev) return { league, id: String(ev.id), day: easternDay(new Date(ev.date)) };
    }
  }
  return null;
}

// A soccer competition's next day with matches.
export async function nextSoccerDay(slug) {
  const from = today();
  const days = (data) => (data.events || []).map((ev) => easternDay(new Date(ev.date))).filter((d) => d >= from).sort()[0];
  const data = await getJson(`${SITE}soccer/${slug}/scoreboard`);
  const soon = days(data) || nextCalendarDay(data.leagues?.[0], addDays(from, -1));
  if (soon) return soon;
  // A long break, such as between Champions League rounds: look month by month.
  for (let i = 0; i < 4; i++) {
    const month = new Date(Date.UTC(+from.slice(0, 4), +from.slice(4, 6) - 1 + i, 1)).toISOString().slice(0, 7).replace('-', '');
    const found = days(await getJson(`${SITE}soccer/${slug}/scoreboard?dates=${month}`));
    if (found) return found;
  }
  return null;
}
