// Routing, state, refresh timing and clicks. Feed calls are in feed.js,
// streaming facts in channels.js, HTML in ui.js.

import { TABS, LEAGUES, loadDay, loadDetails, findNextDay, today, addDays, searchNames, nextGameOf, nextSoccerDay, findFighter, upcomingBoxing } from './feed.js';
import { SOCCER_ORDER } from './channels.js';
import { unknownNames } from './watch.js';
import { TEAMS } from './teams.js';
import * as ui from './ui.js';
import { startFx, scored, wipe } from './fx.js';
import { SPRITE, lookOf, tabLook } from './looks.js';

const $ = (id) => document.getElementById(id);
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or off: the app still works */ } };

const ctx = {
  local: { teams: {}, not: {}, ...read('local', {}) }, // not: teams they said they don't live near
  favs: read('favs', {}),
  expanded: new Set(),
  teamQuery: '',
  still: read('still', false), // the score line is paused
  search: { q: '', state: 'idle', teams: [], leagues: [], days: [] },
  top: topGames,
};
let route = parseRoute();

// ---------- routes: #/  #/nba  #/nba/20270102  #/game/nba/ID/DAY  #/teams  #/search  #/wall ----------

function parseRoute() {
  const [a, b, c, d] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  if (a === 'game' && b && c) return { page: 'game', league: b, id: c, day: d || today() };
  if (a === 'teams' || a === 'search' || a === 'wall') return { page: a };
  const tab = TABS.find((t) => t.id === a) || TABS[0];
  return { page: 'tab', tab, day: /^\d{8}$/.test(b) ? b : today() };
}

// ---------- scores in memory ----------

const store = new Map(); // "nba|20261229" -> { games, next, at, triedAt, error, fails, loading }
const nextDays = new Map(); // "nfl|20261229" -> day, null (none found) or 'loading'
const details = new Map(); // game id -> { data, at, loading }

function slot(league, day) {
  const key = league + '|' + day;
  if (!store.has(key)) {
    // Start from the last scores seen on this device, so there is something to
    // show straight away and if the feed is down.
    const saved = read('last:' + key, null);
    store.set(key, saved ? { games: saved.games, next: saved.next, at: saved.at } : {});
  }
  return store.get(key);
}

async function refresh(league, day) {
  const s = slot(league, day);
  if (s.loading) return;
  s.loading = true;
  try {
    const { games, next } = await loadDay(league, day);
    Object.assign(s, { games, next, at: Date.now(), error: false, fails: 0 });
    write('last:' + league + '|' + day, { games, next, at: s.at });
  } catch (err) {
    console.warn('Could not load', league, day, err.message);
    s.error = true;
    s.fails = (s.fails || 0) + 1;
  }
  s.triedAt = Date.now();
  s.loading = false;
  queueRender();
}

const FAST = 25e3, STRIP = 60e3, SLOW = 5 * 60e3;

// Live now, or due to start about now.
const isHot = (g) => (g.state === 'in' && !g.paused) || (g.state === 'pre' && Date.parse(g.start) - Date.now() < 5 * 60e3 && Date.now() - Date.parse(g.start) < 3 * 3600e3);

function isDue(s, fast = FAST) {
  if (!s.triedAt) return true;
  const age = Date.now() - s.triedAt;
  if (s.error) return age > Math.min(FAST * s.fails, SLOW);
  // A league with nothing on that day hardly needs asking again.
  return age > (s.games?.some(isHot) ? fast : s.games?.length ? SLOW : SLOW * 6);
}

// The league-days the current screen shows. Nothing else is loaded.
function onScreen() {
  if (route.page === 'game') return [[route.league, route.day]];
  if (route.page === 'search') return ctx.search.days;
  if (route.page === 'wall') return TABS[0].leagues.map((l) => [l, today()]);
  if (route.page !== 'tab') return [];
  const list = route.tab.leagues.map((l) => [l, route.day]);
  for (const l of route.tab.leagues) {
    const next = nextDays.get(l + '|' + route.day);
    if (route.tab.id !== 'home' && next && next !== 'loading') list.push([l, next]);
  }
  return list;
}

function tick() {
  if (document.hidden) return;
  // Left open overnight: "today" moves on.
  if (route.page === 'tab' && !/\d{8}/.test(location.hash) && route.day !== today()) { route = parseRoute(); render(); }
  const main = onScreen();
  for (const [league, day] of main) if (isDue(slot(league, day), LEAGUES[league].slow ? STRIP : FAST)) refresh(league, day);
  // Live games in the strip keep moving too, a little slower.
  if ($('strip').offsetHeight) {
    for (const [key, s] of store) {
      const [league, day] = key.split('|');
      if (day === today() && !LEAGUES[league].slow && s.games?.some(isHot) && isDue(s, STRIP)) refresh(league, day);
    }
  }
  if (route.page === 'game') tickDetails();
}

async function lookAhead(league, day, hint) {
  const key = league + '|' + day;
  if (nextDays.has(key)) return;
  nextDays.set(key, 'loading');
  try {
    nextDays.set(key, await findNextDay(league, day, hint));
  } catch {
    setTimeout(() => { nextDays.delete(key); queueRender(); }, FAST);
    return;
  }
  tick();
  queueRender();
}

function currentGame() {
  return slot(route.league, route.day).games?.find((g) => g.id === route.id);
}

async function tickDetails() {
  const g = currentGame();
  if (!g) return;
  const d = details.get(g.id) || {};
  const age = Date.now() - (d.at || 0);
  if (d.loading || age < (g.state === 'in' ? FAST : SLOW)) return;
  details.set(g.id, { ...d, loading: true });
  let data = d.data;
  try { data = await loadDetails(g); } catch { data ??= null; }
  details.set(g.id, { data, at: Date.now() });
  queueRender();
}

// ---------- search ----------

let searchTimer;
function setQuery(q) {
  const word = q.trim();
  ctx.search = { q, state: word.length < 2 ? 'idle' : 'loading', teams: [], leagues: [], days: [] };
  clearTimeout(searchTimer);
  if (word.length >= 2) searchTimer = setTimeout(() => runSearch(word), 350);
  render();
}

// Names come from the feed's search; each then gets its live or next game.
async function runSearch(word) {
  const mine = ctx.search;
  const show = (day, league) => { if (!mine.days.some(([l, d]) => l === league && d === day)) mine.days.push([league, day]); };
  const update = () => { if (ctx.search === mine) { tick(); queueRender(); } };
  upcomingBoxing().then((list) => {
    for (const g of list) if (g.day >= today() && g.name.toLowerCase().includes(word.toLowerCase())) show(g.day, 'boxing');
    update();
  }).catch(() => {});
  let found;
  try { found = await searchNames(word); } catch { mine.state = 'error'; mine.settled = true; return update(); }
  if (ctx.search !== mine) return;
  mine.teams = found.teams;
  mine.leagues = found.leagues;
  mine.state = 'done';
  if (found.people.some((p) => p.sport === 'tennis')) for (const l of ['atp', 'wta']) { show(today(), l); show(addDays(today(), 1), l); }
  update();
  const jobs = [
    ...mine.teams.map(async (t) => {
      const next = await nextGameOf(t);
      t.next = next;
      if (next) show(next.day, t.league);
      if (next && t.league === 'cfb') show(next.day, 'fcs'); // the search doesn't say which division
    }),
    ...mine.leagues.map(async (l) => {
      l.day = l.league === 'soccer' ? await nextSoccerDay(l.slug) : await nextLeagueDay(l.league);
      if (l.day) show(l.day, l.league);
    }),
    ...found.people.filter((p) => p.sport === 'mma').slice(0, 3).map(async (p) => {
      const hit = await findFighter(p.name);
      if (hit) { mine.fights = [...(mine.fights || []), hit.id]; show(hit.day, hit.league); }
    }),
  ];
  await Promise.all(jobs.map((j) => j.catch(() => {}).then(update)));
  mine.settled = true;
  update();
}

async function nextLeagueDay(league) {
  const s = slot(league, today());
  if (!s.games) await refresh(league, today());
  if (s.games?.some((g) => g.state === 'in' || g.state === 'pre')) return today();
  return findNextDay(league, today(), s.next);
}

const open = (g) => g.state === 'in' || g.state === 'pre';
// Live first, then soonest.
const soonest = (a, b) => (b.state === 'in') - (a.state === 'in') || a.start.localeCompare(b.start);

const searchKey = (t) => `${t.league === 'soccer' ? 'soccer' : LEAGUES[t.league].path.split('/')[1]}:${t.id}`;

function drawSearch() {
  const { q, teams, leagues, fights = [] } = ctx.search;
  const word = q.trim().toLowerCase();
  const loaded = [...store.values()].flatMap((s) => s.games || []);
  const used = new Set();
  const teamHits = teams.map((t) => {
    const key = searchKey(t);
    const sources = t.league === 'cfb' ? ['cfb', 'fcs'] : [t.league];
    const game = loaded.filter((g) => sources.includes(g.league) && g.day >= today() && open(g) && (g.id === t.next?.id || g.sides.some((s) => s.key === key))).sort(soonest)[0];
    if (game) used.add(game.id);
    const looking = t.next ? sources.some((l) => { const s = slot(l, t.next.day); return !s.games && !s.error; }) : t.next === undefined && !ctx.search.settled;
    return { ...t, key, game, looking };
  });
  const leagueHits = leagues.map((l) => ({ ...l, games: l.day ? slot(l.league, l.day).games?.filter((g) => open(g) && (l.league !== 'soccer' || g.leagueId === l.id)).sort(soonest).slice(0, 4) : [] }));
  leagueHits.forEach((l) => l.games?.forEach((g) => used.add(g.id)));
  // Anything already loaded that has the word in it: fighters, players, golfers, events.
  const has = (g) => [g.name, ...g.sides.map((s) => s.name), ...(g.bouts || []).flatMap((b) => b.sides.map((s) => s.name)), ...(g.board || []).map((p) => p.name)].some((n) => n.toLowerCase().includes(word));
  const games = word.length < 2 ? [] : [...new Map(loaded.filter((g) => !used.has(g.id) && g.day >= today() && open(g) && (fights.includes(g.id) || has(g))).map((g) => [g.id, g])).values()].sort(soonest).slice(0, 8);
  const tabHits = word.length < 2 ? [] : TABS.filter((t) => t.id !== 'home' && t.name.toLowerCase().includes(word));
  return ui.searchPage(ctx.search, { teamHits, leagueHits, games, tabHits }, ctx);
}

// ---------- order and grouping ----------

const soccerRank = (name) => { const i = SOCCER_ORDER.indexOf(name); return i < 0 ? 99 : i; };
const isFav = (g) => g.sides.some((s) => ctx.favs[s.key]);
const bestRank = (g) => Math.min(...g.sides.map((s) => s.rank || 99), 99);

// The most-wanted few from a long list: favorites, ranked teams, big
// competitions, then games on national TV.
function topGames(games, n) {
  const weight = (g) => (isFav(g) ? 0 : 1000) + (g.sport === 'soccer' ? soccerRank(g.leagueName) * 5 : bestRank(g)) + (g.listings.some((l) => l.market === 'national' && l.type === 'TV') ? 0 : 20);
  const keep = new Set([...games].sort((a, b) => weight(a) - weight(b)).slice(0, n));
  return games.filter((g) => keep.has(g));
}

// The order for the big screens: live, favorites, national TV, then the sports in tab order.
const LEAGUE_ORDER = Object.keys(LEAGUES);
const billing = (g) => (g.state === 'in' ? 0 : 1000) + (isFav(g) ? 0 : 200) + (g.listings.some((l) => l.market === 'national' && l.type === 'TV') ? 0 : 100) + LEAGUE_ORDER.indexOf(g.league);
const byBilling = (a, b) => billing(a) - billing(b) || byStart(a, b);

const byStart = (a, b) => a.start.localeCompare(b.start) || bestRank(a) - bestRank(b);

function groupsOf(games, home) {
  const map = new Map();
  for (const g of games) {
    const name = ['soccer', 'tennis', 'esports'].includes(g.sport) && !home ? g.leagueName : LEAGUE_NAMES[g.league] || g.leagueName;
    if (!map.has(name)) map.set(name, []);
    map.get(name).push(g);
  }
  const oneLeague = !home && route.tab.leagues.length === 1 && !['soccer', 'esports'].includes(games[0]?.sport);
  const groups = [...map].map(([name, list]) => ({ name: oneLeague ? '' : name, games: list.sort(byStart), cap: home ? (innerWidth < 700 ? 4 : 6) : route.tab?.id === 'more' ? 8 : games[0]?.sport === 'tennis' ? 12 : 0 }));
  if (!home && games[0]?.sport === 'soccer') groups.sort((a, b) => soccerRank(a.name) - soccerRank(b.name));
  return groups;
}
const LEAGUE_NAMES = { soccer: 'Soccer', atp: 'Tennis', wta: 'Tennis', cricket: 'Cricket', esports: 'Esports' };

// ---------- drawing ----------

let queued = false;
function queueRender() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; render(); });
}

function render() {
  const onGame = route.page === 'game';
  document.body.dataset.page = route.page;
  document.body.dataset.look = onGame ? lookOf(route.league) : route.page === 'tab' ? tabLook(route.tab) : 'home';
  patch($('tools'), `<a class="wl" href="#/wall"${route.page === 'wall' ? ' aria-current="page"' : ''}>${ui.ICONS.wall}<span>TV wall</span></a><a href="#/search"${route.page === 'search' ? ' aria-current="page"' : ''}>${ui.ICONS.search}<span>Search</span></a><a href="#/teams"${route.page === 'teams' ? ' aria-current="page"' : ''}>${ui.ICONS.star}<span>My teams</span></a>`);
  patch($('tabs'), ui.tabs(route.page === 'tab' ? route.tab.id : ''));

  const inMemory = [...store].filter(([k, s]) => k.endsWith('|' + today()) && s.games && Date.now() - s.at < SLOW * 2).flatMap(([, s]) => s.games);
  const order = { in: 0, pre: 1, post: 2 };
  const matches = inMemory.filter((g) => g.kind === 'match' && !['tennis', 'cricket', 'esports'].includes(g.sport) && g.state !== 'off');
  const lines = new Map([['My teams', []], ...Object.keys(LEAGUES).map((l) => [l, []])]);
  for (const g of topGames(matches, 40).sort((a, b) => order[a.state] - order[b.state] || byStart(a, b))) lines.get(isFav(g) ? 'My teams' : g.league).push(g);
  patch($('strip'), ui.strip([...lines].filter(([, games]) => games.length).map(([l, games]) => ({ name: LEAGUE_NAMES[l] || LEAGUES[l]?.name || l, games })), ctx));
  $('strip').toggleAttribute('data-still', ctx.still);

  let html;
  if (onGame) html = drawGame();
  else if (route.page === 'teams') html = ui.teamsPage(TEAMS, ctx, [...unknownNames]);
  else if (route.page === 'search') html = drawSearch();
  else if (route.page === 'wall') html = drawWall(matches);
  else html = drawTab();
  patch($('main'), html);
}

// Live games for the bar's TVs, best first. With none on, the next ones up.
function drawWall(matches) {
  const live = matches.filter((g) => g.state === 'in');
  const games = live.length ? live.sort(byBilling).slice(0, 9) : matches.filter((g) => g.state === 'pre').sort(byStart).slice(0, 6);
  return ui.wallPage(games, ctx, onScreen().some(([l, d]) => !slot(l, d).triedAt));
}

// Joint tournaments are in both the ATP and WTA lists.
const unique = (games) => [...new Map(games.map((g) => [g.id, g])).values()];

function drawTab() {
  const { tab, day } = route;
  const home = tab.id === 'home';
  const slots = tab.leagues.map((l) => slot(l, day));
  const games = unique(slots.flatMap((s) => s.games || []));
  let html = (home ? '' : ui.arena(tab, games)) + ui.dayPicker(tab.id, day) + feedNotice(slots.filter((s, i) => !home || tab.leagues[i] !== 'boxing'));

  if (home && day === today()) {
    const teams = games.filter((g) => g.kind === 'match' && !['tennis', 'cricket', 'esports'].includes(g.sport));
    const [star] = teams.filter(open).sort(byBilling);
    if (star) html += ui.bigScreen(star, ctx);
  }

  const mine = home ? games.filter(isFav) : [];
  if (mine.length) html += ui.sections(mine, (list) => groupsOf(list, home), ctx, 'fav').replace(/^/, '<div class="mine"><h2 class="mt">My teams</h2>') + '</div>';
  const rest = home ? games.filter((g) => !isFav(g)) : games;
  html += ui.sections(rest, (list) => groupsOf(list, home), ctx, tab.id + day);

  if (tab.main && games.length && !games.some((g) => g.league === tab.main) && slot(tab.main, day).games) html += drawNext(tab, day, [tab.main]);

  const waiting = slots.some((s) => !s.games && !s.error);
  if (!games.length && waiting) return html + ui.loading();
  if (!games.length && !slots.every((s) => s.error && !s.games)) html += home ? `<p class="empty">Nothing on ${ui.dayName(day).toLowerCase()}. Try another day.</p>` : drawNext(tab, day);
  return html;
}

// An empty tab says when the next event is, and shows it.
function drawNext(tab, day, leagues = tab.leagues) {
  const word = day === today() ? 'today' : 'on ' + ui.dayName(day).replace(/^(Yesterday|Tomorrow)$/, (m) => m.toLowerCase());
  const lead = `<p class="empty">No ${ui.esc(leagues.length === 1 ? LEAGUES[leagues[0]].name : tab.name)} ${word}.`;
  leagues.forEach((l) => lookAhead(l, day, slot(l, day).next));
  const found = leagues.map((l) => [l, nextDays.get(l + '|' + day)]);
  if (found.some(([, d]) => d === 'loading' || d === undefined)) return lead + ' Looking for the next one…</p>';
  const next = found.map(([, d]) => d).filter(Boolean).sort()[0];
  if (!next) return lead + ' No upcoming events are listed yet.</p>';
  const games = unique(found.filter(([, d]) => d === next).flatMap(([l]) => slot(l, next).games || []));
  return lead + ` The next is <a href="#/${tab.id}/${next}">${ui.esc(ui.dayName(next))}</a>.</p>` + ui.sections(games, (list) => groupsOf(list, false), ctx, tab.id + next);
}

// One line that says how old the scores are, when the feed can't be reached.
function feedNotice(slots) {
  const bad = slots.filter((s) => s.error);
  if (!bad.length) return '';
  const some = bad.length < slots.length ? 'Some scores' : 'Scores';
  const old = Math.min(...bad.map((s) => s.at || Infinity));
  return `<p class="notice" role="status"><b>Can’t reach the score feed.</b> ${old < Infinity ? `${some} below are from ${new Date(old).toDateString() === new Date().toDateString() ? '' : new Date(old).toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', '}${ui.time(old)}.` : `${some} can’t be shown yet.`} Trying again on its own.</p>`;
}

function drawGame() {
  const s = slot(route.league, route.day);
  const g = currentGame();
  if (!g) {
    if (!s.games && !s.error) return ui.loading();
    return feedNotice([s]) + '<p class="empty">This game isn’t in the feed any more. <a href="#/">See today’s games</a>.</p>';
  }
  const d = details.get(g.id);
  // The game page's own listing can name channels the scoreboard left out.
  const extra = (d?.data?.listings || []).filter((l) => !g.listings.some((x) => x.name === l.name));
  return feedNotice([s]) + ui.gamePage(extra.length ? { ...g, listings: [...g.listings, ...extra] } : g, d && 'data' in d ? d.data : undefined, ctx);
}

// Update only what changed, so scroll, focus and taps survive a refresh.
function patch(el, html) {
  if (el._html === html) return;
  el._html = html;
  const t = document.createElement('template');
  t.innerHTML = html;
  morph(el, t.content);
}

function morph(from, to) {
  const want = [...to.childNodes];
  // Drop what is gone first, so the rows that stay don't have to move and lose focus.
  const stays = new Set(want.map((w) => w.dataset?.key).filter(Boolean));
  for (const n of [...from.children]) if (n.dataset?.key && !stays.has(n.dataset.key)) n.remove();
  const keyed = new Map([...from.children].filter((n) => n.dataset?.key).map((n) => [n.dataset.key, n]));
  want.forEach((w, i) => {
    let have = from.childNodes[i];
    const match = w.dataset?.key && keyed.get(w.dataset.key);
    if (match && match !== have) { from.insertBefore(match, have || null); have = match; }
    if (!have) return from.append(w);
    if (have.nodeType !== w.nodeType || have.nodeName !== w.nodeName || (have.dataset?.key || '') !== (w.dataset?.key || '')) return from.insertBefore(w, have);
    if (have.nodeType !== 1) {
      if (have.nodeValue === w.nodeValue) return;
      const was = have.nodeValue;
      have.nodeValue = w.nodeValue;
      if (from.matches?.('.sc, .hsc, .tsc')) scored(from, was, w.nodeValue);
      return;
    }
    for (const { name } of [...have.attributes]) if (!w.hasAttribute(name)) have.removeAttribute(name);
    for (const { name, value } of [...w.attributes]) if (have.getAttribute(name) !== value) have.setAttribute(name, value);
    morph(have, w);
  });
  while (from.childNodes.length > want.length) from.lastChild.remove();
}

// ---------- clicks ----------

const allTeams = new Map(TEAMS.flatMap(({ league, list }) => list.map((t) => [`${league}:${t.id}`, t])));

function teamInfo(key) {
  if (allTeams.has(key)) return allTeams.get(key);
  const s = [...store.values()].flatMap((x) => x.games || []).flatMap((g) => g.sides || []).find((x) => x.key === key)
    || ctx.search.teams.find((t) => searchKey(t) === key);
  return s && { name: s.name, short: s.short, abbr: s.abbr, logo: s.logo, logoDark: s.logoDark };
}

function toggle(map, key) {
  if (map[key]) delete map[key];
  else if (teamInfo(key)) map[key] = teamInfo(key);
}

document.addEventListener('click', (e) => {
  if (e.target.closest('.skip')) { e.preventDefault(); $('main').focus(); return; } // not a page of its own
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('fav' in d) { toggle(ctx.favs, d.fav); write('favs', ctx.favs); }
  else if ('toglocal' in d) { toggle(ctx.local.teams, d.toglocal); delete ctx.local.not[d.toglocal]; write('local', ctx.local); }
  else if ('local' in d) {
    if (d.local) ctx.local.teams[d.local] = teamInfo(d.local);
    for (const k of d.not.split(' ')) if (k !== d.local) ctx.local.not[k] = 1;
    write('local', ctx.local);
  }
  else if ('expand' in d) ctx.expanded.add(d.expand);
  else if ('back' in d) { if (history.length > 1) history.back(); else location.hash = '#/'; return; }
  else if ('themeSet' in d) keep('theme', d.themeSet);
  else if ('fxSet' in d) keep('fx', d.fxSet);
  else if ('ticker' in d) { ctx.still = !ctx.still; write('still', ctx.still); }
  else if ('full' in d) { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); return; }
  else return;
  render();
});

// Not every team has a logo, or one for dark backgrounds.
document.addEventListener('error', (e) => {
  if (e.target.tagName !== 'IMG' || ui.badLogos.has(e.target.src)) return;
  ui.badLogos.add(e.target.src);
  queueRender();
}, true);

document.addEventListener('input', (e) => {
  if (e.target.id === 'find') return setQuery(e.target.value);
  if (e.target.id !== 'teamFind') return;
  ctx.teamQuery = e.target.value;
  render();
});

// Lights and effects. index.html reads them back before the first paint.
function keep(name, value) {
  document.documentElement.dataset[name] = value;
  try { localStorage.setItem(name, value); } catch { /* it lasts until the page closes */ }
}
document.addEventListener('fullscreenchange', render);

// The TV wall keeps the screen from going to sleep.
let awake = null;
async function stayAwake() {
  const want = route.page === 'wall' && !document.hidden;
  try {
    if (want && !awake) {
      awake = await navigator.wakeLock.request('screen');
      awake.onrelease = () => { awake = null; };
    } else if (!want) await awake?.release();
  } catch { /* not every browser can */ }
}

// ---------- start ----------

// Bring the chosen tab and day into view in their sideways-scrolling bars.
function showCurrent() {
  for (const el of document.querySelectorAll('.tabs [aria-current], .days [aria-current]')) {
    el.parentNode.scrollLeft = el.offsetLeft - (el.parentNode.clientWidth - el.offsetWidth) / 2;
  }
}

const scrolls = new Map();
let lastHash = location.hash;
addEventListener('hashchange', () => {
  scrolls.set(lastHash, scrollY);
  lastHash = location.hash;
  route = parseRoute();
  wipe(() => {
    render();
    scrollTo(0, scrolls.get(lastHash) && route.page === 'tab' ? scrolls.get(lastHash) : 0);
    showCurrent();
    if (route.page === 'search') $('find')?.focus();
  });
  tick();
  stayAwake();
});
document.addEventListener('visibilitychange', () => { tick(); stayAwake(); });
addEventListener('online', () => { for (const s of store.values()) if (s.error) s.triedAt = 0; tick(); });
setInterval(tick, 5000);

navigator.serviceWorker?.register('sw.js').catch(() => { /* private windows refuse it: the app still works */ });

// Scores from before yesterday are no use offline.
try {
  for (const k of Object.keys(localStorage)) if (k.startsWith('last:') && k.split('|')[1] < addDays(today(), -1)) localStorage.removeItem(k);
} catch { /* storage off */ }

fetch('manifest.webmanifest').then((r) => r.json()).then(({ name, short_name: short }) => {
  $('brandName').textContent = name;
  document.title = name;
  const m = document.createElement('meta');
  m.name = 'apple-mobile-web-app-title';
  m.content = short;
  document.head.append(m);
}).catch(() => {});

document.body.insertAdjacentHTML('afterbegin', SPRITE);
$('emblem').innerHTML = ui.emblem();
$('sign').innerHTML = ui.emblem('xl');
startFx();
render();
showCurrent();
tick();
stayAwake();
