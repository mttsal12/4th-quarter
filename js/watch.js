// Turns a game's raw listings into "where to watch" options, and works out
// which ones are right for this viewer from the teams they said are local.

import { SERVICES, CHANNELS, TEAM_LOCAL, TEAM_PAGES, EXCLUSIVE, USUAL, USUAL_SOCCER, USUAL_BY_NAME, NOT_US } from './channels.js';

// Channel names the feed used that channels.js does not know yet.
export const unknownNames = new Set();
try {
  for (const n of JSON.parse(localStorage.getItem('unknownChannels') || '[]')) if (!CHANNELS[n.replace(/ \(\w+\)$/, '')]) unknownNames.add(n);
} catch { /* storage off: the list starts empty */ }

function logUnknown(name, league) {
  const entry = `${name} (${league})`;
  if (unknownNames.has(entry)) return;
  unknownNames.add(entry);
  console.warn('Channel not in channels.js:', entry);
  try { localStorage.setItem('unknownChannels', JSON.stringify([...unknownNames].slice(-100))); } catch { /* storage off */ }
}

// Call letters such as KSBI or WRAL-TV mean a local broadcast station.
const isStation = (name) => /^[KW][A-Z]{2,3}(-TV)?(\b.*)?$/.test(name);

function channelFor(name, league) {
  const known = CHANNELS[name];
  if (known) return { ...known, ...known.byLeague?.[league] };
  if (isStation(name)) return { name, local: true, antenna: true, streams: [], checked: 'feed' };
  logUnknown(name, league);
  return { name, streams: [], checked: 'unknown' };
}

const areaName = (side) => (side.place && side.place !== side.short ? side.place : side.name) + ' area';

// Weekday and hour in New York, which is what TV windows are set by.
const easternSlot = (game) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
  .formatToParts(new Date(game.start)).filter((p) => p.type !== 'literal').map((p) => p.value);

// NFL games on CBS and FOX on Sunday afternoons are split up by region.
function isRegionalNfl(game, name) {
  if (game.league !== 'nfl' || game.seasonType !== 2 || !['CBS', 'Fox'].includes(name)) return false;
  const [day, hour] = easternSlot(game);
  return day === 'Sun' && +hour >= 12 && +hour < 19;
}

// NBC splits its Tuesday NBA games by time zone, and Peacock has them all.
// From nba.com's Coast 2 Coast Tuesday page, checked 2026-12-29. NBC's own
// schedule says December 22 and 29 are the exceptions: shown everywhere.
const isTuesdayNba = (game, name) => game.league === 'nba' && name === 'NBC' && easternSlot(game)[0] === 'Tue' && !['20261222', '20261229'].includes(game.day);

// Teams that share a home area: local to one means local to all of them.
const SHARED = {
  nba: [['LAL', 'LAC'], ['NY', 'BKN']], nhl: [['NYR', 'NYI', 'NJ'], ['LA', 'ANA']], mlb: [['NYY', 'NYM'], ['LAD', 'LAA'], ['CHC', 'CHW']],
};
const localIn = (league, local) => Object.entries(local.teams).filter(([k]) => k.startsWith(league + ':')).map(([, t]) => t.abbr);
function isLocalTo(side, game, local) {
  if (!side) return false;
  if (local.teams[side.key]) return true;
  const mine = localIn(game.league, local);
  return !!SHARED[game.league]?.some((area) => area.includes(side.abbr) && area.some((a) => mine.includes(a)));
}

// Whether we know enough about where they live for this game: a local team is
// in it, they have one in this league, or they said neither team here is theirs.
const knowsArea = (game, local) => game.sides.some((s) => isLocalTo(s, game, local)) || localIn(game.league, local).length > 0
  || (game.sides.length > 0 && game.sides.every((s) => local.not?.[s.key]));

// Every way to get one channel: apps, live-TV services, antenna, its own site.
function waysFor(ch, game, side) {
  const ways = [];
  const teamPage = side && (TEAM_PAGES[game.league]?.[side.abbr] || TEAM_PAGES[game.league]?.default);
  for (const s of ch.streams || []) {
    const svc = SERVICES[s.service];
    ways.push({ name: svc.name, kind: 'Streaming', plan: s.plan, url: svc.url, color: svc.color, mark: svc.mark });
  }
  if (ch.app && teamPage) ways.push({ name: ch.app, kind: 'Streaming', plan: ch.name + ' subscription', url: teamPage });
  if (ch.siteName) ways.push({ name: ch.siteName, kind: 'Streaming', plan: 'See the site for plans', url: ch.site });
  for (const [service, plan] of Object.entries(ch.live || {})) {
    const svc = SERVICES[service];
    ways.push({ name: svc.name, kind: 'Live TV', plan, url: svc.url, color: svc.color, mark: svc.mark });
  }
  if (ch.antenna) ways.push({ name: 'Antenna', kind: 'Free over the air', plan: 'Your local ' + ch.name + ' station' });
  if (ch.cable) ways.push({ name: 'Cable or satellite', mark: 'Cable', kind: 'TV', plan: 'If your provider carries ' + ch.name });
  // A channel with nothing to open still gets an official page to check.
  if (!ways.some((w) => w.url)) {
    const url = ch.site || teamPage;
    if (url) ways.push({ name: ch.site ? ch.name : (side.short + ' watch page'), mark: 'Website', kind: 'Official site', plan: 'Shows how to get this channel', url });
  }
  return ways;
}

function makeOption(name, market, game, local, usual) {
  // The NHL's national streaming games are on Hulu and Disney+ too, with no local blackout.
  const national = name === 'ESPN+' && game.listings.some((l) => l.name === 'Hulu' || l.name === 'Disney+');
  const ch = channelFor(name, national ? '' : game.league);
  const side = market === 'home' || market === 'away' ? game.sides.find((s) => s.homeAway === market) : null;
  const known = knowsArea(game, local);
  const playsHere = game.sides.some((s) => isLocalTo(s, game, local));

  let area = 'us';
  if (ch.area === 'outside') area = 'outside';
  else if (side && ch.area !== 'us') area = 'local';
  else if (isRegionalNfl(game, name)) area = 'region';
  else if (isTuesdayNba(game, name)) area = 'zone';

  const opt = {
    channel: ch.name, tag: ch.tag || ch.name, feedName: name, area, side: side?.homeAway, usual: !!usual, checked: ch.checked,
    note: ch.note || '', ways: waysFor(ch, game, side),
  };
  // HBO Max has NASCAR's driver cameras, and the whole race only when TNT does.
  if (ch.partial && !game.listings.some((l) => l.name === 'TNT')) opt.partial = true;
  else if (ch.partial) Object.assign(opt, { channel: CHANNELS[name].name, note: '' });
  if (area === 'us') {
    opt.who = 'Anyone in the US';
    opt.works = true;
  } else if (area === 'local') {
    opt.who = areaName(side);
    opt.works = known ? isLocalTo(side, game, local) : null;
  } else if (area === 'outside') {
    opt.who = 'Outside both teams’ areas';
    opt.works = known ? !playsHere : null;
    if (playsHere) opt.note = 'Blacked out where you live, because your local broadcaster has this game.';
  } else if (area === 'zone') {
    const east = +easternSlot(game)[1] < 22;
    const hoursBehindUtc = new Date(game.start).getTimezoneOffset() / 60;
    opt.who = (east ? 'Eastern and Central' : 'Mountain and Pacific') + ' time zones';
    opt.works = east ? hoursBehindUtc <= 6 : hoursBehindUtc > 6;
    opt.ways = opt.ways.filter((w) => w.name !== 'Peacock');
    opt.note = 'NBC stations split Tuesday games by time zone. Peacock has this one everywhere.';
  } else {
    opt.works = playsHere ? true : null;
    opt.who = opt.works ? 'Your area' : 'Some areas only';
    opt.maybe = !opt.works;
    opt.note = playsHere
      ? 'Your local team is playing, so your ' + ch.name + ' station should have it.'
      : ch.name + ' shows different Sunday games in different cities. Check your local station’s schedule.';
  }
  return opt;
}

// Returns { options, source, sometimes, what }. source: 'feed', 'usual' or 'none'.
// sometimes: services that show part of this competition, when nothing is listed.
// Sites the leagues themselves stream on.
const STREAM_SITES = {
  'twitch.tv': { name: 'Twitch', color: '#6a3fc0' }, 'youtube.com': { name: 'YouTube', color: '#b80000' }, 'kick.com': { name: 'Kick', color: '#1d5c12' },
};

export function whereToWatch(game, local) {
  const listings = game.listings.filter((l) => !NOT_US.includes(l.name));
  if (listings.some((l) => isTuesdayNba(game, l.name)) && !listings.some((l) => l.name === 'Peacock')) listings.push({ name: 'Peacock', market: 'national' });
  const options = listings.map((l) => makeOption(l.name, l.market, game, local));
  let source = 'feed';
  let sometimes = [];

  // Esports matches come with links to their own official broadcasts.
  for (const [host, s] of new Map((game.streams || []).map((s) => [new URL(s.url).hostname.replace(/^(www|m)\./, ''), s]))) {
    const site = STREAM_SITES[host];
    if (site) options.push({
      channel: site.name, tag: site.name, feedName: site.name, area: 'us', who: s.lang === 'en' ? 'Anyone' : 'Anyone, not in English', note: '', checked: 'official',
      works: true, maybe: false, ways: [{ name: site.name, kind: 'Streaming', plan: 'Free, the event’s official stream', url: s.url, color: site.color }],
    });
  }

  if (options.some((o) => o.area === 'region')) {
    const svc = SERVICES.sundayticket;
    options.push({
      channel: 'NFL Sunday Ticket', tag: 'Sunday Ticket', feedName: 'Sunday Ticket', area: 'outside', who: 'Where your local station isn’t showing it', note: '', checked: 'official',
      works: null, maybe: true, ways: [{ name: svc.name, kind: 'Streaming', plan: 'NFL Sunday Ticket subscription', url: svc.url, color: svc.color, mark: svc.mark }],
    });
  }

  // The feed sometimes skips a team's own channel. Fill it in, clearly labeled.
  const exclusive = game.listings.some((l) => l.market === 'national' && EXCLUSIVE[game.league]?.includes(l.name));
  if (!exclusive && TEAM_LOCAL[game.league]) {
    for (const side of game.sides) {
      if (options.some((o) => o.area === 'local' && o.side === side.homeAway)) continue;
      for (const name of TEAM_LOCAL[game.league][side.abbr] || []) options.push(makeOption(name, side.homeAway, game, local, true));
    }
  }

  let what = game.leagueName;
  if (!listings.length && !(game.sport === 'esports' && options.length)) {
    const named = USUAL_BY_NAME.find((u) => (u.league === game.league || u.sport === game.sport) && u.match.test(`${game.name} ${game.note}`));
    const usual = named || (game.sport === 'soccer' ? USUAL_SOCCER[game.leagueName] : USUAL[game.league]);
    what = usual?.what || what;
    if (usual?.some) sometimes = usual.channels.map((name) => CHANNELS[name].name);
    else for (const name of usual?.channels || []) {
      if (!options.some((o) => o.feedName === name)) options.push({ ...makeOption(name, 'national', game, local, true), checked: usual.checked });
    }
    source = options.length ? 'usual' : 'none';
  }

  // Best first: works for you, then may work, then national, local, packages.
  const rank = (o) => (o.works ? 0 : o.maybe ? 10 : 20) + { us: 0, region: 1, zone: 1, local: 2, outside: 3 }[o.area] + (o.usual ? 5 : 0) + (o.partial ? 6 : 0);
  options.sort((a, b) => rank(a) - rank(b));
  return { options, source, sometimes, what, known: knowsArea(game, local), hasLocal: options.some((o) => o.area === 'local' || o.area === 'outside') };
}

// The short "on ESPN" tag for a score row.
export function shortTag(game, local) {
  const { options, source, known } = whereToWatch(game, local);
  if (source === 'none') return { text: '', more: 0 };
  // If we know where they live, only name channels they can actually use.
  const usable = options.filter((o) => !o.partial).filter((o) => (known || o.works === false ? o.works || o.maybe : true));
  const list = usable.length ? usable : known ? options.filter((o) => o.works) : options;
  if (!list.length) return { text: '', more: 0 };
  // It depends on where you live and we don't know yet, so say both.
  if (!known && list.some((o) => o.area === 'outside') && !list.some((o) => o.works)) {
    const near = [...new Set(list.filter((o) => o.area === 'local').map((o) => o.tag))];
    const far = list.find((o) => o.area === 'outside').tag;
    if (near.length) return { text: `on ${near.length === 1 && near[0].length < 17 ? near[0] : 'local TV'} or ${far}`, more: 0 };
  }
  const names = [...new Set(list.map((o) => o.tag))];
  return { text: (source === 'usual' || list[0].usual ? 'usually ' : 'on ') + names[0], more: names.length - 1 };
}
