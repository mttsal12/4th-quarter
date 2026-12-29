// Every call to an outside score feed lives in this file. If scores stop
// loading, this is the place to look.
//
// ESPN's public JSON feed is unofficial and can change without notice. Whatever
// it returns is turned into one common game format (see toGame) so the rest of
// the app never sees the raw feed.

const SITE = 'https://site.api.espn.com/apis/site/v2/sports/';

// path: ESPN's {sport}/{league}. query: extra parameters every call needs.
// yearly: asking for one day is not enough to find the next event, a year is.
export const LEAGUES = {
  nfl: { path: 'football/nfl', name: 'NFL', sport: 'football' },
  cfb: { path: 'football/college-football', query: 'groups=80&limit=300', name: 'College Football', sport: 'football', college: true },
  fcs: { path: 'football/college-football', query: 'groups=81&limit=300', name: 'College Football FCS', sport: 'football', college: true },
  nba: { path: 'basketball/nba', name: 'NBA', sport: 'basketball' },
  cbbm: { path: 'basketball/mens-college-basketball', query: 'groups=50&limit=400', name: "Men's College Basketball", sport: 'basketball', college: true },
  cbbw: { path: 'basketball/womens-college-basketball', query: 'groups=50&limit=400', name: "Women's College Basketball", sport: 'basketball', college: true },
  nhl: { path: 'hockey/nhl', name: 'NHL', sport: 'hockey' },
  soccer: { path: 'soccer/all', query: 'limit=400', name: 'Soccer', sport: 'soccer', homeFirst: true },
  ufc: { path: 'mma/ufc', name: 'UFC', sport: 'mma', yearly: true },
};

export const TABS = [
  { id: 'home', name: 'Home', leagues: ['nfl', 'nba', 'cfb', 'nhl', 'cbbm', 'cbbw', 'soccer', 'ufc'] },
  { id: 'nfl', name: 'NFL', leagues: ['nfl'] },
  { id: 'cfb', name: 'College Football', leagues: ['cfb', 'fcs'] },
  { id: 'nba', name: 'NBA', leagues: ['nba'] },
  { id: 'cbb', name: 'College Basketball', leagues: ['cbbm', 'cbbw'] },
  { id: 'nhl', name: 'NHL', leagues: ['nhl'] },
  { id: 'soccer', name: 'Soccer', leagues: ['soccer'] },
  { id: 'ufc', name: 'UFC', leagues: ['ufc'] },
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
  const data = await getJson(scoreboardUrl(lg, 'dates=' + day));
  return {
    games: (data.events || []).map((ev) => toGame(ev, leagueKey, day)).filter(Boolean),
    next: nextCalendarDay(data.leagues?.[0], day),
  };
}

// First day after `day` that has an event, for "nothing today" screens.
export async function findNextDay(leagueKey, day, hint) {
  if (hint) return hint;
  const lg = LEAGUES[leagueKey];
  const later = (data) => (data.events || [])
    .map((ev) => easternDay(new Date(ev.date))).filter((d) => d > day).sort()[0];
  if (lg.yearly) {
    const year = +day.slice(0, 4);
    return later(await getJson(scoreboardUrl(lg, 'dates=' + year)))
      || later(await getJson(scoreboardUrl(lg, 'dates=' + (year + 1))));
  }
  // Without a date the feed returns the current week (football) or slate.
  const now = later(await getJson(scoreboardUrl(lg, '')));
  if (now) return now;
  for (let i = 1; i <= 7; i++) {
    const d = addDays(day, i);
    if ((await getJson(scoreboardUrl(lg, 'dates=' + d))).events?.length) return d;
  }
  return null;
}

// Most leagues publish the list of days that have games.
function nextCalendarDay(info, day) {
  if (info?.calendarType !== 'day' || !info.calendarIsWhitelist) return null;
  return (info.calendar || []).map((d) => String(d).slice(0, 10).replaceAll('-', '')).find((d) => d > day) || null;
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
    const full = comp.altGameNote || (ev.season?.slug || '').replace(/^[\d-]+/, '').replaceAll('-', ' ');
    const [league, ...stage] = full.split(', ');
    game.leagueName = league || 'Soccer';
    game.leagueId = (ev.uid?.match(/l:(\d+)/) || [])[1];
    game.note = stage.join(', ') || game.note;
  }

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
    logoDark: https(t.logoDark) || https(t.logo),
    homeAway: c.homeAway,
    score: state === 'in' || state === 'post' ? String(c.score ?? '') : '',
    shootout: c.shootoutScore ?? null,
    winner: c.winner === true,
    rank: lg.college && rank > 0 && rank <= 25 ? rank : null,
    record: c.records?.find((r) => r.type === 'total')?.summary || c.records?.[0]?.summary || '',
    lines: (c.linescores || []).map((l) => l.displayValue ?? String(l.value ?? '')),
  };
}

// state: pre (not started), in (live), post (finished), off (postponed or canceled).
function readStatus(status, sport) {
  const type = status?.type || {};
  const out = { state: type.state || 'pre', label: '', detail: type.detail || '' };
  if (/POSTPONED|CANCELED|ABANDONED|FORFEIT/.test(type.name || '') || (/SUSPENDED/.test(type.name || '') && out.state !== 'in')) {
    out.state = 'off';
    out.label = type.description || 'Postponed';
  } else if (out.state === 'in') {
    out.label = liveLabel(type.shortDetail || type.description || 'Live', sport);
  } else if (out.state === 'post') {
    out.label = sport === 'mma' ? 'Final' : (type.shortDetail || 'Final').replace(/^FT$/, 'Final');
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
const hex = (c) => (/^[0-9a-f]{6}$/i.test(c || '') ? '#' + c : null);
const https = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : '');

function venueText(v) {
  if (!v) return '';
  const place = [v.address?.city, v.address?.state || v.address?.country].filter(Boolean).join(', ');
  return [v.fullName || v.displayName, place].filter(Boolean).join(', ');
}

// ---------- game page ----------

// Which stats to show, in order, by sport. The first name found is used.
const STATS = {
  basketball: [['fieldGoalsMade-fieldGoalsAttempted', 'Field goals'], ['fieldGoalPct', 'Field goal %'], ['threePointFieldGoalsMade-threePointFieldGoalsAttempted', '3-pointers'], ['threePointFieldGoalPct', '3-point %'], ['freeThrowsMade-freeThrowsAttempted', 'Free throws'], ['totalRebounds', 'Rebounds'], ['assists', 'Assists'], ['steals', 'Steals'], ['blocks', 'Blocks'], ['totalTurnovers', 'Turnovers'], ['pointsInPaint', 'Points in the paint'], ['largestLead', 'Largest lead']],
  football: [['totalYards', 'Total yards'], ['netPassingYards', 'Passing yards'], ['rushingYards', 'Rushing yards'], ['firstDowns', 'First downs'], ['thirdDownEff', 'Third downs'], ['turnovers', 'Turnovers'], ['totalPenaltiesYards', 'Penalties'], ['possessionTime', 'Possession']],
  hockey: [['shotsTotal', 'Shots'], ['powerPlayGoals', 'Power-play goals'], ['powerPlayOpportunities', 'Power plays'], ['faceoffPercent', 'Faceoff %'], ['hits', 'Hits'], ['blockedShots', 'Blocked shots'], ['takeaways', 'Takeaways'], ['giveaways', 'Giveaways'], ['penaltyMinutes', 'Penalty minutes']],
  soccer: [['possessionPct', 'Possession %'], ['totalShots', 'Shots'], ['shotsOnTarget', 'Shots on target'], ['wonCorners', 'Corners'], ['foulsCommitted', 'Fouls'], ['offsides', 'Offsides'], ['yellowCards', 'Yellow cards'], ['redCards', 'Red cards'], ['saves', 'Saves']],
};
const SEASON_STATS = [['avgPoints', 'Points per game'], ['avgPointsAgainst', 'Points allowed'], ['totalPointsPerGame', 'Points per game'], ['totalPointsPerGameAllowed', 'Points allowed'], ['yardsPerGame', 'Yards per game'], ['yardsPerGameAllowed', 'Yards allowed'], ['fieldGoalPct', 'Field goal %'], ['threePointFieldGoalPct', '3-point %'], ['avgRebounds', 'Rebounds per game'], ['avgAssists', 'Assists per game'], ['streak', 'Streak'], ['Last Ten Games', 'Last 10 games']];

// Stats and leaders for one game. UFC has no summary in the feed.
export async function loadDetails(game) {
  const lg = LEAGUES[game.league];
  if (lg.sport === 'mma') return null;
  const data = await getJson(SITE + lg.path + '/summary?event=' + encodeURIComponent(game.id));
  const order = game.sides.map((s) => s.id);
  const teams = order.map((id) => data.boxscore?.teams?.find((t) => String(t.team?.id) === id));
  const pick = (list) => list.map(([name, label]) => {
    const values = teams.map((t) => t?.statistics?.find((s) => s.name === name)?.displayValue);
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
