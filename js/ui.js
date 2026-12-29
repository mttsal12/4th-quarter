// Templates. Each function takes data and returns HTML text; app.js puts it on
// the page. Everything that came from a feed goes through esc().

import { TABS, LEAGUES, addDays, today } from './feed.js';
import { whereToWatch, shortTag } from './watch.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const icon = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONS = {
  star: icon('<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900L12 16.800l-5.300 2.900 1.100-5.900L3.500 9.700l5.900-.8z"/>'),
  pin: icon('<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>'),
  search: icon('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>'),
  back: icon('<path d="M15 5l-7 7 7 7"/>'),
  wall: icon('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 21h8M8 3l4 3 4-3"/>'),
  pause: icon('<path d="M9 6v12M15 6v12"/>'),
  play: icon('<path d="M8 5.500v13l10-6.500z"/>'),
};

const dark = () => document.documentElement.dataset.theme === 'dark';

// ---------- dates and times, in the viewer's own zone ----------

export const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dayDate = (day) => new Date(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8));
export function dayName(day) {
  const n = { [addDays(today(), -1)]: 'Yesterday', [today()]: 'Today', [addDays(today(), 1)]: 'Tomorrow' }[day];
  return n || dayDate(day).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}
// A golf tournament has dates, not a start time.
function startText(g) {
  if (!g.end) return g.timeKnown ? time(g.start) : 'Time TBD';
  // The feed gives these as midnight Eastern, which is the day before further west.
  const d = (iso) => new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
  return d(g.start) + ' to ' + d(g.end);
}

export const gameUrl = (g) => `#/game/${g.league}/${encodeURIComponent(g.id)}/${g.day}`;

// ---------- small pieces ----------

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// The team's color as a neon tube: the same hue, turned up. Black, grey and white
// teams get white light. In daylight it's the plain color, unless that is near white.
function barColor(s) {
  const colors = [s.color, s.altColor].filter(Boolean);
  if (!dark()) return colors.find((c) => luminance(c) < 0.7) || 'var(--muted)';
  for (const c of colors) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
    const top = Math.max(r, g, b), low = Math.min(r, g, b), span = top - low;
    if (span < 0.16) continue;
    const hue = 60 * (top === r ? ((g - b) / span + 6) % 6 : top === g ? (b - r) / span + 2 : (r - g) / span + 4);
    return `hsl(${Math.round(hue)} 100% ${hue > 205 && hue < 290 ? 68 : 58}%)`;
  }
  return '#e9ecff';
}

// Logos that failed to load. app.js adds to this and draws again.
export const badLogos = new Set();
const logoSrc = (s, onDark) => [onDark && s.logoDark, s.logo].find((u) => u && !badLogos.has(u));

function logo(s, size, onDark = dark()) {
  const src = logoSrc(s, onDark);
  return src
    ? `<img class="logo" src="${esc(src)}" width="${size}" height="${size}" alt="" loading="lazy" decoding="async">`
    : `<span class="logo none" style="width:${size}px;height:${size}px">${esc((s.abbr || s.short || '?').slice(0, 1))}</span>`;
}

const outcome = (g, s) => (g.state !== 'post' ? '' : s.winner ? ' win' : g.sides.some((x) => x.winner) ? ' lose' : '');

function tagHtml(g, local) {
  const t = shortTag(g, local);
  if (!t.text) return '';
  const [lead, ...rest] = t.text.split(' ');
  return `<span class="on">${lead} <b>${esc(rest.join(' '))}</b>${t.more ? ` <i>+${t.more}</i>` : ''}</span>`;
}

function statusHtml(g) {
  if (g.state === 'in') return `<span class="st${g.paused ? '' : ' live'}">${esc(g.label)}</span>`;
  if (g.state === 'pre') return `<span class="st time">${esc(startText(g))}</span>`;
  return `<span class="st">${esc(g.label)}</span>`;
}

// ---------- score rows ----------

export function row(g, ctx) {
  if (g.kind === 'card') return cardRow(g, ctx);
  if (g.kind === 'board') return boardRow(g, ctx);
  if (g.sport === 'cricket') return cricketRow(g, ctx);
  const wide = g.sport === 'basketball' ? ' wide' : '';
  const team = (s) => `<span class="t${outcome(g, s)}">${logo(s, 26)}<span class="nm">${s.rank ? `<i class="rk">${s.rank}</i>` : ''}${esc(s.short)}</span><span class="rec">${esc(s.record)}</span>${
    g.sport === 'tennis' ? s.lines.map((n, i) => `<b class="set${+n > +g.sides.find((x) => x !== s).lines[i] ? ' up' : ''}">${esc(n)}</b>`).join('')
      : s.score !== '' ? `<b class="sc${wide}">${esc(s.score)}${s.shootout != null ? `<sup>${esc(s.shootout)}</sup>` : ''}</b>` : ''}</span>`;
  const [a, b] = g.sides;
  return `<a class="g ${g.state}" href="${gameUrl(g)}" data-key="${g.league}-${esc(g.id)}" style="--a:${barColor(a)};--b:${barColor(b)}">
    <span class="teams">${team(a)}${team(b)}</span>
    <span class="side">${statusHtml(g)}${g.note && g.state === 'pre' ? `<span class="note">${esc(g.note)}</span>` : ''}${tagHtml(g, ctx.local)}</span></a>`;
}

function cardRow(g, ctx) {
  const main = g.bouts.slice(0, 3).map((b) => `<span class="bt">${esc(b.sides[0]?.short)} vs. ${esc(b.sides[1]?.short)}</span>`).join('');
  return `<a class="g card ${g.state}" href="${gameUrl(g)}" data-key="${g.league}-${esc(g.id)}">
    <span class="teams"><b class="ev">${esc(g.name)}</b>${main}</span>
    <span class="side">${statusHtml(g)}${g.note ? `<span class="note">${esc(g.note)}</span>` : ''}${tagHtml(g, ctx.local)}</span></a>`;
}

// Golf and racing: the event and its first three.
function boardRow(g, ctx) {
  const lead = g.board.slice(0, 3).map((p) => `<span class="ld"><i>${esc(p.pos)}</i>${esc(p.short)}<b>${esc(p.score)}</b></span>`).join('');
  return `<a class="g card ${g.state}" href="${gameUrl(g)}" data-key="${g.league}-${esc(g.id)}">
    <span class="teams"><b class="ev">${esc(g.name)}</b>${g.boardName && g.boardName !== g.note ? `<small class="bn">${esc(g.boardName)} result</small>` : ''}${lead}</span>
    <span class="side">${statusHtml(g)}${g.note ? `<span class="note">${esc(g.note)}</span>` : ''}${tagHtml(g, ctx.local)}</span></a>`;
}

// Cricket scores are long ("186/4 (18.2/20 ov)"), so they get their own line.
function cricketRow(g, ctx) {
  const team = (s) => `<span class="ck${outcome(g, s)}"><b class="nm">${esc(s.short)}</b><span>${esc(s.score)}</span></span>`;
  return `<a class="g card ${g.state}" href="${gameUrl(g)}" data-key="${g.league}-${esc(g.id)}">
    <span class="teams">${g.sides.map(team).join('')}</span>
    <span class="side">${statusHtml(g)}<span class="note">${esc(g.leagueName)}</span>${tagHtml(g, ctx.local)}</span></a>`;
}

const group = (title, games, ctx, extra = '') => `<section class="grp">${title ? `<h3>${esc(title)}</h3>` : ''}<div class="rows">${games.map((g) => row(g, ctx)).join('')}</div>${extra}</section>`;

// Live, then upcoming, then final. `groups` splits a list of games under headings.
export function sections(games, groupsOf, ctx, prefix) {
  const parts = [
    ['live', 'Live', games.filter((g) => g.state === 'in' && !g.paused)],
    ['held', 'Play paused', games.filter((g) => g.state === 'in' && g.paused)], // overnight in golf and cricket
    ['next', 'Upcoming', games.filter((g) => g.state === 'pre')],
    ['done', 'Final', games.filter((g) => g.state === 'post' || g.state === 'off')],
  ];
  return parts.filter(([, , list]) => list.length).map(([id, title, list]) => {
    const body = groupsOf(list).map(({ name, games: all, cap }) => {
      const key = `${prefix}-${id}-${name}`;
      const open = !cap || all.length <= cap + 2 || ctx.expanded.has(key);
      const shown = open ? all : ctx.top(all, cap);
      const more = open ? '' : `<button class="more" data-expand="${esc(key)}">Show all ${all.length} ${esc(name)} games</button>`;
      return group(name, shown, ctx, more);
    }).join('');
    return `<section class="block ${id}"><h2>${title} <span>${list.length}</span></h2>${body}</section>`;
  }).join('');
}

// ---------- page furniture ----------

// The score line along the bottom. It goes round, so the list is there twice; the
// copy is out of reach of the keyboard and screen readers.
export function strip(groups, ctx) {
  if (!groups.length) return '';
  const cell = (g) => {
    const side = (s) => `<span class="${outcome(g, s).trim()}">${logo(s, 20, true)}<i>${esc(s.abbr || s.short)}</i> <b>${esc(s.score)}</b></span>`;
    return `<a class="cell ${g.state}" href="${gameUrl(g)}" data-key="s-${g.league}-${esc(g.id)}">${g.sides.map(side).join('')}<small>${esc(g.state === 'pre' ? startText(g) : g.label)}</small>${tagHtml(g, ctx.local)}</a>`;
  };
  const list = groups.map(({ name, games }) => `<b class="lg" data-key="lg-${esc(name)}">${esc(name)}</b>${games.map(cell).join('')}`).join('');
  const n = groups.reduce((sum, x) => sum + x.games.length, 0);
  const copies = Math.ceil(12 / n); // enough to fill a wide screen
  return `<button class="key" data-ticker aria-pressed="${ctx.still}" aria-label="Pause the moving scores">${ctx.still ? ICONS.play : ICONS.pause}<span>Scores</span></button>
    <div class="belt" style="--n:${n * copies}"><div class="run">${list}</div>${`<div class="run copy" aria-hidden="true" inert>${list}</div>`.repeat(copies * 2 - 1)}</div>`;
}

// ---------- the big screen and the TV wall ----------

// One game, large enough to read from across the room.
export function tile(g, ctx) {
  const [a, b] = g.sides;
  const team = (s) => `<span class="tt${outcome(g, s)}">${logo(s, 56)}<span class="nm">${s.rank ? `<i class="rk">${s.rank}</i>` : ''}${esc(s.short)}</span>${
    s.score !== '' ? `<b class="tsc">${esc(s.score)}</b>` : `<span class="rec">${esc(s.record)}</span>`}</span>`;
  return `<a class="tile ${g.state}" href="${gameUrl(g)}" data-key="w-${g.league}-${esc(g.id)}" style="--a:${barColor(a)};--b:${barColor(b)}">
    ${team(a)}${team(b)}<span class="tb">${statusHtml(g)}<i>${esc(g.leagueName)}</i>${tagHtml(g, ctx.local)}</span></a>`;
}

export const bigScreen = (g, ctx) => `<section class="big"><header><h2>On the big screen</h2><a class="btn" href="#/wall">${ICONS.wall} TV wall</a></header>${tile(g, ctx)}</section>`;

export function wallPage(games, ctx, waiting) {
  const cols = games.length < 2 ? 1 : games.length < 5 ? 2 : 3;
  return `<header class="wh"><h1 class="ph">TV wall</h1><p class="quiet">${games.some((g) => g.state === 'in') ? 'Live games' : 'Next up'}. The screen stays on while this is open.</p>${
    document.fullscreenEnabled ? `<button class="btn" data-full>${document.fullscreenElement ? 'Leave full screen' : 'Full screen'}</button>` : ''}</header>${
    games.length ? `<div class="wall" style="--cols:${cols}">${games.map((g) => tile(g, ctx)).join('')}</div>` : waiting ? loading() : '<p class="empty">No more games today. <a href="#/">See the scores</a>.</p>'}`;
}

export const tabs = (current) => TABS.map((t) => `<a href="#/${t.id === 'home' ? '' : t.id}"${t.id === current ? ' aria-current="page"' : ''}>${esc(t.name)}</a>`).join('');

export function dayPicker(tab, day) {
  const now = today();
  const base = day < addDays(now, -1) || day > addDays(now, 6) ? addDays(day, -1) : addDays(now, -1);
  const days = Array.from({ length: 8 }, (_, i) => addDays(base, i));
  if (!days.includes(now)) days.unshift(now);
  const href = (d) => `#/${tab === 'home' ? (d === now ? '' : 'home') : tab}${d === now ? '' : '/' + d}`;
  return `<nav class="days" aria-label="Day">${days.map((d) => {
    const dt = dayDate(d);
    const top = d === now ? 'Today' : dt.toLocaleDateString([], { weekday: 'short' });
    return `<a href="${href(d)}"${d === day ? ' aria-current="date"' : ''} data-key="d${d}"><b>${top}</b><span>${dt.toLocaleDateString([], { month: 'short', day: 'numeric' })}</span></a>`;
  }).join('')}</nav>`;
}

export const loading = () => `<div class="rows skeleton" aria-label="Loading games">${'<div class="g"></div>'.repeat(6)}</div>`;

// ---------- where to watch ----------

function wayHtml(w) {
  const mark = `<span class="bug" style="--c:${w.color || 'var(--board)'}">${esc(w.mark || w.name)}</span>`;
  const text = `<span class="wt"><b>${esc(w.name)}</b><small>${esc(w.kind)}${w.plan ? `: ${esc(w.plan)}` : ''}</small></span>`;
  return w.url
    ? `<li><a class="way" href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">${mark}${text}<span class="go">Open</span></a></li>`
    : `<li><span class="way flat">${mark}${text}</span></li>`;
}

const CHECKED = { reported: 'Plan details are from news guides, not confirmed on an official page.', feed: 'Listed by the score feed. We have not checked it elsewhere.', unknown: 'We don’t have details for this channel yet.' };

function optionHtml(o) {
  return `<article class="opt ${o.area}">
    <header><h4>${esc(o.channel)}</h4><span class="who">${o.usual ? 'Usually on. ' : ''}${esc(o.who)}</span></header>
    ${o.note ? `<p class="onote">${esc(o.note)}</p>` : ''}
    ${o.ways.length ? `<ul class="ways">${o.ways.map(wayHtml).join('')}</ul>` : ''}
    ${CHECKED[o.checked] ? `<p class="src">${CHECKED[o.checked]}</p>` : ''}
  </article>`;
}

const THINGS = { soccer: ['match', 'matches'], esports: ['match', 'matches'], tennis: ['match', 'matches'], rugby: ['match', 'matches'], cricket: ['match', 'matches'], boxing: ['fight', 'fights'], mma: ['event', 'events'], golf: ['tournament', 'tournaments'], racing: ['race', 'races'] };
const thing = (g, one) => (THINGS[g.sport] || ['game', 'games'])[one ? 0 : 1];

export function watchSection(g, local) {
  const { options, source, sometimes, what, hasLocal, known } = whereToWatch(g, local);
  const head = '<h2>Where to watch</h2>';
  if (source === 'none') {
    return `<section class="watch">${head}<p class="nolist"><b>No US listing found</b> for this ${thing(g, true)}.${
      sometimes.length ? ` ${esc(new Intl.ListFormat('en').format(sometimes))} ${sometimes.length > 1 ? 'show' : 'shows'} some ${esc(what)} ${thing(g)}, so it’s worth a look there.` : ''}</p></section>`;
  }
  const list = (title, opts) => (opts.length ? `<h3>${title}</h3>${opts.map(optionHtml).join('')}` : '');
  let body, ask = '';
  if (!known) {
    const not = esc(g.sides.map((s) => s.key).join(' '));
    const teams = g.sides.filter((s) => s.place);
    if (hasLocal && teams.length) {
      ask = `<div class="ask"><p><b>Which one works for you?</b> Local games stream in different places. Do you live near either team?</p><div class="btns">${
        teams.map((s) => `<button data-local="${esc(s.key)}" data-not="${not}">${esc(s.place)} area</button>`).join('')}<button data-local="" data-not="${not}">Neither</button></div></div>`;
    }
    body = list(options.every((o) => o.area === 'us') ? 'Works for anyone in the US' : options.every((o) => o.works) ? 'Works for you' : 'All the ways to watch', options);
  } else {
    const names = Object.entries(local.teams).filter(([k]) => k.startsWith(g.league + ':')).map(([, t]) => t.name);
    ask = hasLocal ? `<p class="basis">${names.length ? 'Based on your local teams: ' + esc(names.join(', ')) + '.' : 'You said you don’t live near either team.'} <a href="#/teams">Change</a></p>` : '';
    body = (options.some((o) => o.works || o.maybe) ? '' : '<p class="nolist"><b>Nothing listed for your area.</b> These are the listings for everyone else.</p>')
      + list('Works for you', options.filter((o) => o.works))
      + list('May be on where you live', options.filter((o) => !o.works && o.maybe))
      + list('Other areas', options.filter((o) => !o.works && !o.maybe));
  }
  return `<section class="watch">${head}${source === 'usual' ? `<p class="usual"><b>The feed has no listing for this one.</b> This is where ${esc(g.leagueName)} ${thing(g)} are usually shown.</p>` : ''}${ask}${body}</section>`;
}

// ---------- game page ----------

export function gamePage(g, details, ctx) {
  const when = g.end ? startText(g) : (g.timeKnown ? new Date(g.start) : dayDate(g.day)).toLocaleString([], { weekday: 'long', month: 'long', day: 'numeric', ...(g.timeKnown ? { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' } : {}) }) + (g.timeKnown ? '' : ', time TBD');
  const facts = [when, g.venue, details?.attendance ? details.attendance.toLocaleString() + ' in attendance' : ''].filter(Boolean);
  const top = `<div class="crumb"><button class="back" data-back>${ICONS.back} Back</button><span>${esc(g.leagueName)}${g.note ? ', ' + esc(g.note) : ''}</span></div>`;

  if (g.kind === 'board') {
    return `${top}<header class="hero card"><h1>${esc(g.name)}</h1><p class="hst ${g.state}${g.paused ? ' paused' : ''}">${esc(g.state === 'pre' ? (g.end ? startText(g) : `${dayName(g.day)}, ${startText(g)}`) : g.label)}</p></header>
      <div class="cols"><div>${watchSection(g, ctx.local)}</div><div>${factsHtml(facts)}${sessionsHtml(g)}${boardHtml(g, ctx)}</div></div>`;
  }

  if (g.kind === 'card') {
    return `${top}<header class="hero card"><h1>${esc(g.name)}</h1><p class="hst ${g.state}">${esc(g.state === 'pre' ? `${dayName(g.day)}, ${startText(g)}` : g.label)}</p></header>
      <div class="cols"><div>${watchSection(g, ctx.local)}</div><div>${factsHtml(facts)}${g.bouts.length ? `<section class="panel"><h2>Fight card</h2><ol class="bouts">${g.bouts.map(boutHtml).join('')}</ol></section>` : `<p class="quiet">${g.from ? `Dates and places for this one come from ${esc(g.from)}. It has no fight card, live scores or results.` : 'The matches show here once the players are set.'}</p>`}</div></div>`;
  }

  const side = (s) => {
    const c = s.color || '#33443f';
    const onDark = luminance(c) < 0.4;
    const fav = !!ctx.favs[s.key];
    return `<div class="hs${outcome(g, s)}" style="--tc:${c};--ti:${onDark ? '#fff' : '#0c1f1a'}">
      <button class="fav" data-fav="${esc(s.key)}" aria-pressed="${fav}" aria-label="${fav ? 'Remove' : 'Add'} ${esc(s.name)} ${fav ? 'from' : 'to'} my teams">${ICONS.star}</button>
      ${logoSrc(s, onDark) ? `<img src="${esc(logoSrc(s, onDark))}" width="72" height="72" alt="">` : ''}
      <b class="hn">${s.rank ? `<i class="rk">${s.rank}</i>` : ''}${esc(s.short)}</b><small>${esc(s.record)}</small></div>`;
  };
  const [a, b] = g.sides;
  const score = (s) => `<b class="hsc${outcome(g, s)}">${esc(s.score)}${s.shootout != null ? `<sup>${esc(s.shootout)}</sup>` : ''}</b>`;
  const mid = g.state === 'pre' || g.state === 'off'
    ? `<div class="mid ${g.state}"><p class="hst">${esc(g.state === 'pre' ? startText(g) : g.label)}</p><small>${esc(dayName(g.day))}</small></div>`
    : `<div class="mid ${g.state}${g.paused ? ' paused' : ''}${g.sport === 'cricket' ? ' long' : ''}">${score(a)}${score(b)}<p class="hst">${esc(g.label)}</p>${g.result ? `<small>${esc(g.result)}</small>` : ''}</div>`;
  return `${top}<header class="hero" data-key="h-${esc(g.id)}" style="--a:${barColor(a)};--b:${barColor(b)}"><h1 class="vh">${esc(a.name)} and ${esc(b.name)}</h1>${side(a)}${mid}${side(b)}</header>
    <div class="cols"><div>${watchSection(g, ctx.local)}</div><div>${factsHtml(facts)}${linesHtml(g)}${detailsHtml(g, details)}</div></div>`;
}

// Each part of a race weekend, with its own start time.
const sessionsHtml = (g) => (g.sessions.length ? `<section class="panel"><h2>Schedule</h2><ul class="sess">${g.sessions.map((s) => `<li class="${s.state}"><b>${esc(s.name)}</b><span>${esc(new Date(s.start).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</span><span>${esc(s.state === 'pre' ? '' : s.label)}</span></li>`).join('')}</ul></section>` : '');

function boardHtml(g, ctx) {
  if (!g.board.length) return `<p class="quiet">${g.sport === 'golf' ? 'The leaderboard shows here once play starts.' : 'Results show here once the cars are running.'}</p>`;
  const key = 'board-' + g.id;
  const open = ctx.expanded.has(key) || g.board.length <= 25;
  const rounds = Math.max(...g.board.map((p) => p.lines.length));
  const head = rounds ? `<thead><tr><td></td><td></td>${Array.from({ length: rounds }, (_, i) => `<th scope="col">R${i + 1}</th>`).join('')}<th scope="col">Total</th></tr></thead>` : '';
  const title = g.sport === 'golf' ? 'Leaderboard' : `${g.boardName || 'Race'} ${g.state === 'in' ? 'order' : 'result'}`;
  return `<section class="panel"><h2>${esc(title)}</h2><div class="scroll"><table class="board">${head}<tbody>${(open ? g.board : g.board.slice(0, 20)).map((p) => `<tr${p.winner ? ' class="win"' : ''}><td>${esc(p.pos)}</td><th scope="row">${p.logo ? `<img src="${esc(p.logo)}" width="20" height="20" alt="" loading="lazy">` : ''}${esc(p.name)}</th>${Array.from({ length: rounds }, (_, i) => `<td>${esc(p.lines[i] ?? '')}</td>`).join('')}${g.sport === 'golf' ? `<td><b>${esc(p.score)}</b></td>` : ''}</tr>`).join('')}</tbody></table></div>${open ? '' : `<button class="more" data-expand="${esc(key)}">Show all ${g.board.length}</button>`}</section>`;
}

const factsHtml = (facts) => `<ul class="facts">${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;

function boutHtml(b) {
  const f = (s) => `<span class="f${s?.winner ? ' win' : b.state === 'post' ? ' lose' : ''}">${s?.logo ? `<img src="${esc(s.logo)}" width="20" height="20" alt="">` : ''}<b>${esc(s?.name)}</b><small>${esc(s?.record)}</small></span>`;
  const st = b.state === 'in' ? `<em class="st live">${esc(b.label)}</em>` : b.state === 'post' ? esc(b.result || b.detail || 'Final') : '';
  return `<li><small class="wc">${esc(b.weight)}${st ? ' ' + st : ''}</small>${f(b.sides[0])}${f(b.sides[1])}</li>`;
}

function linesHtml(g) {
  const n = Math.max(...g.sides.map((s) => s.lines.length));
  if (!n || ['soccer', 'cricket', 'tgl'].includes(g.sport) || g.state === 'pre') return '';
  const reg = { basketball: g.league === 'cbbm' ? 2 : 4, football: 4, hockey: 3, lacrosse: 4, afl: 4 }[g.sport] || n;
  const runs = g.sport === 'baseball';
  const head = Array.from({ length: n }, (_, i) => `<th scope="col">${i < reg ? i + 1 : 'OT' + (i - reg || '')}</th>`).join('');
  const title = { baseball: 'By inning', tennis: 'By set', volleyball: 'By set', football: 'By quarter', lacrosse: 'By quarter', afl: 'By quarter', rugby: 'By half' }[g.sport] || 'By period';
  return `<section class="panel"><h2>${title}</h2><div class="scroll"><table class="lines"><thead><tr><td></td>${head}<th scope="col">${runs ? 'R</th><th scope="col">H</th><th scope="col">E' : { tennis: 'Sets', volleyball: 'Sets' }[g.sport] || 'T'}</th></tr></thead><tbody>${
    g.sides.map((s) => `<tr><th scope="row">${esc(s.abbr || s.short)}</th>${Array.from({ length: n }, (_, i) => `<td>${esc(s.lines[i] ?? '')}</td>`).join('')}<td><b>${esc(s.score)}</b></td>${runs ? `<td>${esc(s.hits)}</td><td>${esc(s.errors)}</td>` : ''}</tr>`).join('')}</tbody></table></div></section>`;
}

function detailsHtml(g, d) {
  if (g.sport === 'esports') return '<p class="quiet">Source: PandaScore. These scores update about every 15 minutes.</p>';
  if (['tennis', 'cricket', 'tgl'].includes(g.sport)) return '';
  if (d === undefined) return '<p class="quiet">Loading stats…</p>';
  if (!d) return '<p class="quiet">No stats for this game yet.</p>';
  const [a, b] = g.sides;
  const goals = d.goals.length ? `<section class="panel"><h2>Scoring</h2><ul class="goals">${d.goals.map((e) => `<li><b>${esc(e.clock)}</b> ${esc(e.who)} <small>${esc(g.sides[e.side]?.short || '')}${/penalty|own/i.test(e.kind) ? ', ' + esc(e.kind.toLowerCase()) : ''}</small></li>`).join('')}</ul></section>` : '';
  const head = `<thead><tr><th scope="col">${esc(a.abbr || a.short)}</th><td></td><th scope="col">${esc(b.abbr || b.short)}</th></tr></thead>`;
  const stats = d.stats.length ? `<section class="panel"><h2>${d.started ? 'Team stats' : 'This season'}</h2><table class="cmp">${head}<tbody>${
    d.stats.map((s) => `<tr><td>${esc(s.values[0])}</td><th scope="row">${esc(s.label)}</th><td>${esc(s.values[1])}</td></tr>`).join('')}</tbody></table></section>` : '';
  const person = (p) => (p ? `<b>${esc(p.name)}</b><br>${esc(p.value)}` : '');
  const lead = d.leaders.length ? `<section class="panel"><h2>${d.started ? 'Leaders' : 'Season leaders'}</h2><table class="cmp">${head}<tbody>${
    d.leaders.map((l) => `<tr><td>${person(l.players[0])}</td><th scope="row">${esc(l.label)}</th><td>${person(l.players[1])}</td></tr>`).join('')}</tbody></table></section>` : '';
  return goals + stats + lead || '<p class="quiet">No stats for this game yet.</p>';
}

// ---------- search ----------

export function searchPage(search, { teamHits, leagueHits, games, tabHits }, ctx) {
  const rows = (list) => `<div class="rows">${list.map((g) => row(g, ctx)).join('')}</div>`;
  // Rows elsewhere sit under a day; here the day has to be said.
  const on = (day) => (day === today() ? 'Today' : dayName(day));
  const team = (t) => `<section class="grp hit" data-key="t${esc(t.key)}"><h3>${logo(t, 26)}<span>${esc(t.name)}</span><small>${esc(t.sub)}${t.game ? ', ' + esc(on(t.game.day).toLowerCase() === 'today' ? 'today' : on(t.game.day)) : ''}</small>
    <button data-fav="${esc(t.key)}" aria-pressed="${!!ctx.favs[t.key]}" aria-label="Favorite ${esc(t.name)}">${ICONS.star}</button></h3>${
    t.game ? rows([t.game]) : `<p class="quiet">${t.looking ? 'Looking for the next game…' : 'No upcoming game listed yet.'}</p>`}</section>`;
  const league = (l) => `<section class="grp hit" data-key="l${esc(l.league + l.id)}"><h3>${logo(l, 26)}<span>${esc(l.name)}</span><small>${l.day ? esc(on(l.day)) : ''}</small></h3>${
    l.games?.length ? rows(l.games) : `<p class="quiet">${(l.day === undefined && !search.settled) || (l.day && !l.games) ? 'Looking for the next games…' : 'No upcoming games listed yet.'}</p>`}</section>`;
  const loose = games.map((g) => `<section class="grp hit" data-key="g${esc(g.id)}"><h3><span>${esc(g.leagueName)}</span><small>${esc(on(g.day))}</small></h3>${rows([g])}</section>`).join('');
  const any = teamHits.length || leagueHits.length || games.length || tabHits.length;
  return `<h1 class="ph">Search</h1>
    <input class="find" type="search" id="find" data-key="find" placeholder="Team, league or fighter" aria-label="Team, league or fighter" autocomplete="off" enterkeyhint="search" value="${esc(search.q)}">
    ${search.state === 'error' ? '<p class="notice" role="status"><b>Can’t reach search right now.</b> Games already loaded still show below.</p>' : ''}
    ${tabHits.length ? `<p class="btns">${tabHits.map((t) => `<a class="btn" href="#/${t.id}">All ${esc(t.name)}</a>`).join('')}</p>` : ''}
    <div class="hits">${loose}${teamHits.map(team).join('')}${leagueHits.map(league).join('')}</div>
    ${any ? '' : search.state === 'idle' ? '<p class="quiet">Type a name to see its live or next game and where to watch it.</p>' : search.state === 'error' ? '' : search.state === 'loading' || !search.settled ? '<p class="quiet">Searching…</p>' : `<p class="quiet">Nothing coming up for “${esc(search.q.trim())}”.</p>`}`;
}

// ---------- my teams ----------

export function teamsPage(teams, ctx, unknown) {
  const q = ctx.teamQuery.trim().toLowerCase();
  const groups = teams.map(({ league, name, list }) => {
    const hits = list.filter((t) => !q || t.name.toLowerCase().includes(q));
    if (!hits.length) return '';
    return `<section class="grp"><h3>${esc(name)}</h3><ul class="picks">${hits.map((t) => {
      const key = `${league}:${t.id}`;
      const lc = !!ctx.local.teams[key], fv = !!ctx.favs[key];
      return `<li data-key="${key}">${logo(t, 26)}<span>${esc(t.name)}</span>
        <button data-toglocal="${key}" aria-pressed="${lc}">${ICONS.pin}<i>Local</i></button>
        <button data-fav="${key}" aria-pressed="${fv}">${ICONS.star}<i>Favorite</i></button></li>`;
    }).join('')}</ul></section>`;
  }).join('');
  const others = Object.entries(ctx.favs).filter(([k]) => !teams.some((t) => k.startsWith(t.league + ':')));
  const pick = (attr, now, list) => `<div class="seg">${list.map(([id, name]) => `<button ${attr}="${id}" aria-pressed="${id === now}">${name}</button>`).join('')}</div>`;
  const { theme, fx } = document.documentElement.dataset;
  return `<h1 class="ph">My teams</h1>
    <p class="lead"><b>Local</b> teams are the ones whose area you live in. Their games stream in different places near home, so this decides what “Works for you” shows. <b>Favorite</b> teams go to the top of Home. Both stay on this device.</p>
    <input class="find" type="search" id="teamFind" data-key="teamFind" placeholder="Find a team" aria-label="Find a team" value="${esc(ctx.teamQuery)}">
    ${others.length && !q ? `<section class="grp"><h3>Other favorites</h3><ul class="picks">${others.map(([k, t]) => `<li data-key="${esc(k)}">${logo(t, 26)}<span>${esc(t.name)}</span><button data-fav="${esc(k)}" aria-pressed="true">${ICONS.star}<i>Favorite</i></button></li>`).join('')}</ul></section>` : ''}
    ${groups || '<p class="quiet">No team by that name here. For college teams and soccer clubs, use <a href="#/search">Search</a> and tap the star.</p>'}
    <section class="grp"><h3>Lights</h3>${pick('data-theme-set', theme, [['dark', 'Neon night'], ['light', 'Daylight']])}</section>
    <section class="grp"><h3>Effects</h3>${pick('data-fx-set', fx, [['full', 'Full'], ['calm', 'Calm']])}<p class="quiet">Calm stops the moving scores, sparks and leaning cards. It’s also easier on an older phone.</p></section>
    ${matchMedia('(display-mode: standalone)').matches || navigator.standalone ? '' : '<section class="grp"><h3>Put it on your home screen</h3><p class="quiet">On an iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android or a computer, open the browser’s menu and choose Install or Add to Home screen.</p></section>'}
    ${unknown.length ? `<section class="grp"><h3>Channels to add</h3><p class="quiet">The feed used these names and the app doesn’t know them yet: ${esc(unknown.join(', '))}.</p></section>` : ''}`;
}

export { LEAGUES };
