// All "which service has this channel" facts live in this file. This is the part
// of the app that goes out of date, so every entry has a lastChecked date.
// Fix an entry, then update its date.
//
// checked: 'official' = read on the league's or service's own page
//          'reported' = from news or guides only
//          'feed'     = seen in the score feed, not checked anywhere else

// ---------- services: what the buttons open ----------

export const SERVICES = {
  espn: { name: 'ESPN app', mark: 'ESPN', url: 'https://www.espn.com/watch/', color: '#b3131b', lastChecked: '2026-12-29' },
  foxone: { name: 'FOX One', url: 'https://www.fox.com/', color: '#0b3fa8', lastChecked: '2026-12-29' },
  peacock: { name: 'Peacock', url: 'https://www.peacocktv.com/sports', color: '#1d1d1d', lastChecked: '2026-12-29' },
  paramount: { name: 'Paramount+', url: 'https://www.paramountplus.com/', color: '#0057d9', lastChecked: '2026-12-29' },
  hbomax: { name: 'HBO Max', url: 'https://www.hbomax.com/sports', color: '#1b1b1b', lastChecked: '2026-12-29' },
  prime: { name: 'Prime Video', url: 'https://www.primevideo.com/', color: '#0a6fb8', lastChecked: '2026-12-29' },
  netflix: { name: 'Netflix', url: 'https://www.netflix.com/', color: '#a80710', lastChecked: '2026-12-29' },
  appletv: { name: 'Apple TV', url: 'https://tv.apple.com/', color: '#2a2a2c', lastChecked: '2026-12-29' },
  dazn: { name: 'DAZN', url: 'https://www.dazn.com/en-US/welcome', color: '#0c161c', lastChecked: '2026-12-29' },
  disney: { name: 'Disney+', url: 'https://www.disneyplus.com/', color: '#0b2a6b', lastChecked: '2026-12-29' },
  fandango: { name: 'Fandango at Home', mark: 'Fandango', url: 'https://athome.fandango.com/', color: '#1f4fa3', lastChecked: '2026-12-29' },
  vix: { name: 'ViX', url: 'https://vix.com/en', color: '#c24a00', lastChecked: '2026-12-29' },
  bein: { name: 'beIN SPORTS', mark: 'beIN', url: 'https://www.beinsports.com/en-us', color: '#4a1f5c', lastChecked: '2026-12-29' },
  flo: { name: 'FloSports', url: 'https://www.flosports.tv/', color: '#b01020', lastChecked: '2026-12-29' },
  youtube: { name: 'YouTube', url: 'https://www.youtube.com/', color: '#b80000', lastChecked: '2026-12-29' },
  b1g: { name: 'B1G+', url: 'https://www.bigtenplus.com/', color: '#0a3f7f', lastChecked: '2026-12-29' },
  nflplus: { name: 'NFL+', url: 'https://www.nfl.com/plus', color: '#0b2c5e', lastChecked: '2026-12-29' },
  sundayticket: { name: 'NFL Sunday Ticket on YouTube', mark: 'Sunday Ticket', url: 'https://tv.youtube.com/learn/nflsundayticket/', color: '#b80000', lastChecked: '2026-12-29' },
  leaguepass: { name: 'NBA League Pass', mark: 'League Pass', url: 'https://www.nba.com/league-pass-purchase', color: '#123c7c', lastChecked: '2026-12-29' },
  nbatv: { name: 'NBA TV', url: 'https://www.nba.com/watch/nba-tv', color: '#123c7c', lastChecked: '2026-12-29' },
  mlbtv: { name: 'MLB.TV', url: 'https://www.mlb.com/live-stream-games', color: '#0a2a5e', lastChecked: '2026-12-29' },
  wnbapass: { name: 'WNBA League Pass', mark: 'League Pass', url: 'https://www.wnba.com/leaguepass', color: '#a8400f', lastChecked: '2026-12-29' },
  florugby: { name: 'FloRugby', url: 'https://www.florugby.com/', color: '#b01020', lastChecked: '2026-12-29' },
  willow: { name: 'Willow', url: 'https://www.willow.tv/', color: '#0f5c3a', lastChecked: '2026-12-29' },
  pwhltube: { name: 'PWHL on YouTube', mark: 'YouTube', url: 'https://www.youtube.com/@thepwhlofficial', color: '#b80000', lastChecked: '2026-12-29' },
  gotham: { name: 'MSG+ and YES on DAZN', mark: 'DAZN', url: 'https://gothamsports.com/', color: '#0c161c', lastChecked: '2026-12-29' },

  youtubetv: { name: 'YouTube TV', url: 'https://tv.youtube.com/welcome/', color: '#b80000', lastChecked: '2026-12-29' },
  hulusub: { name: 'Hulu', url: 'https://www.hulu.com/', color: '#0a7a4c', lastChecked: '2026-12-29' },
  hulu: { name: 'Hulu + Live TV', mark: 'Hulu', url: 'https://www.hulu.com/live-tv', color: '#0a7a4c', lastChecked: '2026-12-29' },
  fubo: { name: 'Fubo', url: 'https://www.fubo.tv/welcome', color: '#b5380b', lastChecked: '2026-12-29' },
  directv: { name: 'DirecTV', url: 'https://www.directv.com/', color: '#0f5fa8', lastChecked: '2026-12-29' },
  sling: { name: 'Sling', url: 'https://www.sling.com/', color: '#0b4fb3', lastChecked: '2026-12-29' },
};

// ---------- live-TV carriage ----------
// Which plan of each live-TV service has the channel. Leave a service out when
// it does not carry it. YouTube TV, Hulu and Fubo carriage and the Sling plans
// come from their own pages; DirecTV plans are from guides.

const tv = (youtubetv, hulu, fubo, directv, sling) =>
  Object.fromEntries(Object.entries({ youtubetv, hulu, fubo, directv, sling }).filter(([, plan]) => plan));

const STD = 'Standard plan';
const CITY = 'Blue plan, some cities only';

// ---------- channels, keyed by the feed's short name ----------
// streams: apps that show the channel, with the plan needed.
// antenna: free over the air where there is a local station.
// area: 'us' forces "anyone in the US" even when the feed calls it home or away;
//       'outside' is an out-of-market package.
// byLeague: changes that apply to one league only.

export const CHANNELS = {
  // Broadcast networks
  ABC: { name: 'ABC', antenna: true, streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: tv(STD, STD, STD, STD, CITY), checked: 'official', lastChecked: '2026-12-29' },
  CBS: { name: 'CBS', antenna: true, streams: [{ service: 'paramount', plan: 'Paramount+ Premium (live CBS station)' }], byLeague: { nfl: { streams: [{ service: 'paramount', plan: 'Any Paramount+ plan' }] }, ufc: { streams: [{ service: 'paramount', plan: 'Any Paramount+ plan' }] } }, live: tv(STD, STD, STD, STD, ''), checked: 'official', lastChecked: '2026-12-29' },
  Fox: { name: 'FOX', antenna: true, streams: [{ service: 'foxone', plan: 'FOX One subscription' }], live: tv(STD, STD, STD, STD, CITY), checked: 'reported', lastChecked: '2026-12-29' },
  NBC: { name: 'NBC', antenna: true, streams: [{ service: 'peacock', plan: 'Peacock Premium or Premium Plus' }], live: tv(STD, STD, STD, STD, CITY), checked: 'reported', lastChecked: '2026-12-29' },
  CW: { name: 'The CW', antenna: true, streams: [], live: tv(STD, STD, STD, STD, ''), checked: 'official', lastChecked: '2026-12-29' },
  ION: { name: 'ION', antenna: true, streams: [], live: tv(STD, '', STD, STD, ''), checked: 'official', lastChecked: '2026-12-29' },
  Tele: { name: 'Telemundo', antenna: true, note: 'In Spanish.', streams: [], live: tv(STD, STD, STD, STD, ''), checked: 'official', lastChecked: '2026-12-29' },
  Univision: { name: 'Univision', antenna: true, note: 'In Spanish.', streams: [], live: tv(STD, STD, '', STD, ''), checked: 'official', lastChecked: '2026-12-29' },
  UniMas: { name: 'UniMás', antenna: true, note: 'In Spanish.', streams: [], live: tv(STD, STD, '', STD, ''), checked: 'official', lastChecked: '2026-12-29' },
  TUDN: { name: 'TUDN', note: 'In Spanish.', streams: [], live: tv(STD, STD, '', STD, ''), checked: 'official', lastChecked: '2026-12-29' },
  Universo: { name: 'Universo', note: 'In Spanish.', site: 'https://www.telemundo.com/deportes', streams: [], live: {}, checked: 'feed', lastChecked: '2026-12-29' },

  // ESPN family
  ESPN: { name: 'ESPN', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: tv(STD, STD, STD, STD, 'Orange plan'), checked: 'official', lastChecked: '2026-12-29' },
  ESPN2: { name: 'ESPN2', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: tv(STD, STD, STD, STD, 'Orange plan'), checked: 'official', lastChecked: '2026-12-29' },
  ESPNU: { name: 'ESPNU', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: tv(STD, STD, STD, STD, 'Orange plan with Sports Extra'), checked: 'official', lastChecked: '2026-12-29' },
  ESPNEWS: { name: 'ESPNEWS', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: tv(STD, STD, STD, STD, 'Orange plan with Sports Extra'), checked: 'official', lastChecked: '2026-12-29' },
  'ESPN Deportes': { name: 'ESPN Deportes', note: 'In Spanish.', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: tv('Spanish Plus add-on', '', '', STD, ''), checked: 'official', lastChecked: '2026-12-29' },
  'ESPN+': {
    name: 'ESPN+', streams: [{ service: 'espn', plan: 'ESPN Select or ESPN Unlimited' }], live: {}, checked: 'official', lastChecked: '2026-12-29',
    byLeague: { nhl: { name: 'NHL games on ESPN+', tag: 'ESPN+', area: 'outside' } },
  },
  'ESPN Unlmtd': { name: 'ESPN Unlimited', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  'SEC Network': { name: 'SEC Network', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: tv(STD, STD, STD, STD, 'Orange plan with Sports Extra'), checked: 'official', lastChecked: '2026-12-29' },
  'SECN+': { name: 'SEC Network+', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  'ACC Network': { name: 'ACC Network', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: tv(STD, STD, STD, STD, 'Orange plan with Sports Extra'), checked: 'official', lastChecked: '2026-12-29' },
  ACCNX: { name: 'ACC Network Extra', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  Hulu: { name: 'Hulu', streams: [{ service: 'hulusub', plan: 'Hulu subscription' }], live: {}, checked: 'feed', lastChecked: '2026-12-29' },
  'Disney+': { name: 'Disney+', streams: [{ service: 'disney', plan: 'Disney+ subscription' }], live: {}, checked: 'feed', lastChecked: '2026-12-29' },

  // FOX, CBS and NBC cable channels, and Versant's
  FS1: { name: 'FS1', streams: [{ service: 'foxone', plan: 'FOX One subscription' }], live: tv(STD, STD, STD, STD, 'Blue plan'), checked: 'official', lastChecked: '2026-12-29' },
  FS2: { name: 'FS2', streams: [{ service: 'foxone', plan: 'FOX One subscription' }], live: tv(STD, STD, STD, 'Ultimate plan or higher', 'Blue plan with Sports Extra'), checked: 'reported', lastChecked: '2026-12-29' },
  'FOX Deportes': { name: 'FOX Deportes', note: 'In Spanish.', streams: [{ service: 'foxone', plan: 'FOX One subscription' }], live: tv('Spanish Plus add-on', '', STD, '', ''), checked: 'reported', lastChecked: '2026-12-29' },
  BTN: { name: 'Big Ten Network', streams: [{ service: 'foxone', plan: 'FOX One subscription' }], live: tv(STD, STD, STD, STD, 'Blue plan with Sports Extra'), checked: 'official', lastChecked: '2026-12-29' },
  'B1G+': { name: 'B1G+', streams: [{ service: 'b1g', plan: 'B1G+ subscription' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  CBSSN: { name: 'CBS Sports Network', site: 'https://www.cbssports.com/watch/cbs-sports-network', streams: [], live: tv(STD, STD, STD, 'Ultimate plan or higher', ''), checked: 'official', lastChecked: '2026-12-29' },
  NBCSN: { name: 'NBCSN', streams: [{ service: 'peacock', plan: 'Peacock Premium or Premium Plus' }], live: tv(STD, '', STD, '', ''), checked: 'official', lastChecked: '2026-12-29' },
  'USA Net': { name: 'USA Network', site: 'https://www.usanetwork.com/', streams: [], live: tv(STD, STD, '', STD, 'Blue plan'), checked: 'official', lastChecked: '2026-12-29' },
  CNBC: { name: 'CNBC', site: 'https://www.cnbc.com/live-tv/', streams: [], live: tv(STD, STD, '', STD, 'Blue plan with News Extra'), checked: 'official', lastChecked: '2026-12-29' },
  'Golf Chnl': { name: 'Golf Channel', site: 'https://www.golfchannel.com/', streams: [], live: tv(STD, STD, '', 'Choice plan or higher', ''), checked: 'official', lastChecked: '2026-12-29' },

  // TNT Sports
  TNT: { name: 'TNT', streams: [{ service: 'hbomax', plan: 'HBO Max Standard or Premium' }], live: tv(STD, STD, '', STD, 'Orange or Blue plan'), checked: 'official', lastChecked: '2026-12-29' },
  TBS: { name: 'TBS', streams: [{ service: 'hbomax', plan: 'HBO Max Standard or Premium' }], live: tv(STD, STD, '', STD, 'Orange or Blue plan'), checked: 'official', lastChecked: '2026-12-29' },
  truTV: { name: 'truTV', streams: [{ service: 'hbomax', plan: 'HBO Max Standard or Premium' }], live: tv(STD, STD, '', STD, 'Blue plan'), checked: 'official', lastChecked: '2026-12-29' },
  'HBO Max': { name: 'HBO Max', streams: [{ service: 'hbomax', plan: 'HBO Max Standard or Premium' }], live: {}, byLeague: { nascar: { name: 'HBO Max driver cameras', tag: 'HBO Max', partial: true, note: 'In-car cameras only. The race itself is on the other channels here.' } }, checked: 'official', lastChecked: '2026-12-29' },

  // League channels
  'NFL Net': { name: 'NFL Network', streams: [{ service: 'espn', plan: 'ESPN Unlimited' }, { service: 'nflplus', plan: 'NFL+, phone and tablet only' }], live: tv(STD, STD, STD, STD, 'Blue plan'), checked: 'official', lastChecked: '2026-12-29' },
  'NBA TV': { name: 'NBA TV', streams: [{ service: 'nbatv', plan: 'NBA TV subscription' }], live: tv(STD, '', 'Elite plan or add-on', 'Choice plan or higher', 'Sports Extra add-on'), note: 'Can be blacked out near either team when a local channel has the game.', checked: 'reported', lastChecked: '2026-12-29' },
  'NBA League Pass': { name: 'NBA League Pass', tag: 'League Pass', area: 'outside', streams: [{ service: 'leaguepass', plan: 'League Pass subscription' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },

  'MLB.TV': { name: 'MLB.TV', area: 'outside', streams: [{ service: 'mlbtv', plan: 'MLB.TV subscription' }], live: {}, checked: 'feed', lastChecked: '2026-12-29' },
  'NHL Net': { name: 'NHL Network', area: 'outside', cable: true, site: 'https://www.nhl.com/nhl-network/', streams: [], live: tv('', '', 'Elite plan or add-on', 'Ultimate plan or higher', 'Sports Extra add-on'), checked: 'reported', lastChecked: '2026-12-29' },
  'MLB Net': { name: 'MLB Network', site: 'https://www.mlb.com/network', streams: [], live: tv('', STD, 'Elite plan', 'Choice plan or higher', 'Sports Extra add-on'), checked: 'reported', lastChecked: '2026-12-29' },
  'WNBA League Pass': { name: 'WNBA League Pass', tag: 'League Pass', area: 'outside', streams: [{ service: 'wnbapass', plan: 'WNBA League Pass subscription' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  'Tennis Channel': { name: 'Tennis Channel', site: 'https://www.tennischannel.com/', streams: [], live: tv('Sports Plus add-on', 'Sports add-on', 'Elite plan', 'Choice plan or higher', 'Sports Extra add-on'), checked: 'reported', lastChecked: '2026-12-29' },
  'NBA App': { name: 'NBA app', area: 'us', site: 'https://gleague.nba.com/', streams: [], live: {}, checked: 'feed', lastChecked: '2026-12-29' },
  'FOX Business Network': { name: 'FOX Business', streams: [{ service: 'foxone', plan: 'FOX One subscription' }], live: {}, checked: 'feed', lastChecked: '2026-12-29' },
  // The PWHL's own page lists its games as "YouTube & thepwhl.com" in the US.
  'PWHL YouTube': { name: 'PWHL on YouTube', streams: [{ service: 'pwhltube', plan: 'Free' }], site: 'https://www.thepwhl.com/en/where-to-watch', live: {}, note: 'Some games are on local TV near the teams too. The PWHL’s watch page lists them.', checked: 'official', lastChecked: '2026-12-29' },
  FloRugby: { name: 'FloRugby', streams: [{ service: 'florugby', plan: 'FloSports subscription' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  Willow: { name: 'Willow', streams: [{ service: 'willow', plan: 'Willow subscription' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  WatchAFL: { name: 'WatchAFL on DAZN', tag: 'DAZN', streams: [{ service: 'dazn', plan: 'WatchAFL plan' }], live: {}, checked: 'reported', lastChecked: '2026-12-29' },
  DAZN: { name: 'DAZN', streams: [{ service: 'dazn', plan: 'DAZN subscription' }], live: {}, checked: 'reported', lastChecked: '2026-12-29' },

  // Streaming only
  Peacock: { name: 'Peacock', streams: [{ service: 'peacock', plan: 'Peacock Premium or Premium Plus' }], live: {}, checked: 'reported', lastChecked: '2026-12-29' },
  'Paramount+': { name: 'Paramount+', streams: [{ service: 'paramount', plan: 'Any Paramount+ plan' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  'Prime Video': { name: 'Prime Video', streams: [{ service: 'prime', plan: 'Amazon Prime' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  Netflix: { name: 'Netflix', streams: [{ service: 'netflix', plan: 'Any Netflix plan' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  'Apple TV': { name: 'Apple TV', streams: [{ service: 'appletv', plan: 'Apple TV subscription' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  Fandango: { name: 'Fandango at Home', streams: [{ service: 'fandango', plan: 'Check the match page for price' }], live: {}, checked: 'official', lastChecked: '2026-12-29' },
  'beIn Sports': { name: 'beIN SPORTS', streams: [{ service: 'bein', plan: 'beIN SPORTS subscription' }], live: {}, checked: 'reported', lastChecked: '2026-12-29' },
  YouTube: { name: 'YouTube', streams: [{ service: 'youtube', plan: 'Free' }], live: {}, checked: 'feed', lastChecked: '2026-12-29' },

  // College conference streams. The feed files some under the home team, but
  // they are not limited to that team's area.
  FloSports: { name: 'FloSports', area: 'us', streams: [{ service: 'flo', plan: 'FloSports subscription' }], live: {}, checked: 'feed', lastChecked: '2026-12-29' },
  'MW+': { name: 'Mountain West Network', site: 'https://themw.com/', siteName: 'Mountain West site', streams: [], live: {}, checked: 'feed', lastChecked: '2026-12-29' },
  'NEC Front Row': { name: 'NEC Front Row', area: 'us', site: 'https://necfrontrow.com/', siteName: 'NEC Front Row', streams: [], live: {}, checked: 'feed', lastChecked: '2026-12-29' },
  'SWAC TV': { name: 'SWAC TV', area: 'us', site: 'https://swac.org/watch', siteName: 'SWAC TV', streams: [], live: {}, checked: 'feed', lastChecked: '2026-12-29' },
  'MEAC Network': { name: 'MEAC Network', area: 'us', site: 'https://meacsports.com/watch', siteName: 'MEAC site', streams: [], live: {}, checked: 'feed', lastChecked: '2026-12-29' },

  // Local NBA and NHL channels. `local: true` ones play only near the team.
  'DAZN SAS': { name: 'DAZN', local: true, streams: [{ service: 'dazn', plan: 'Spurs on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  'DAZN MEM': { name: 'DAZN', local: true, streams: [{ service: 'dazn', plan: 'Grizzlies on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  'DAZN IND': { name: 'DAZN', local: true, streams: [{ service: 'dazn', plan: 'Pacers on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  'DAZN CLE': { name: 'DAZN', local: true, streams: [{ service: 'dazn', plan: 'Cavaliers on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  'DAZN MIN': { name: 'DAZN', local: true, streams: [{ service: 'dazn', plan: 'Timberwolves on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  'DAZN CHA': { name: 'DAZN', local: true, streams: [{ service: 'dazn', plan: 'Hornets on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  'DAZN DET': { name: 'DAZN', local: true, streams: [{ service: 'dazn', plan: 'Pistons on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  'DAZN ORL': { name: 'DAZN', local: true, streams: [{ service: 'dazn', plan: 'Magic on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  'DAZN (YES)': { name: 'YES Network on DAZN', local: true, streams: [{ service: 'gotham', plan: 'YES on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  MSG: { name: 'MSG Network', local: true, cable: true, streams: [{ service: 'gotham', plan: 'MSG+ on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  MSG2: { name: 'MSG 2', local: true, cable: true, streams: [{ service: 'gotham', plan: 'MSG+ on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  MSGSN: { name: 'MSG Sportsnet', local: true, cable: true, streams: [{ service: 'gotham', plan: 'MSG+ on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  MSGB: { name: 'MSG Buffalo', local: true, cable: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'NBC Sports BA': { name: 'NBC Sports Bay Area', local: true, cable: true, site: 'https://www.nbcsportsbayarea.com/', streams: [{ service: 'peacock', plan: 'NBC Sports Bay Area add-on' }], byLeague: { nhl: { streams: [] } }, checked: 'official', lastChecked: '2026-12-29' },
  'NBC Sports CA': { name: 'NBC Sports California', local: true, cable: true, site: 'https://www.nbcsportsbayarea.com/', streams: [{ service: 'peacock', plan: 'NBC Sports California add-on' }], byLeague: { nhl: { streams: [] } }, checked: 'official', lastChecked: '2026-12-29' },
  'NBC Sports Phil': { name: 'NBC Sports Philadelphia', local: true, cable: true, site: 'https://www.nbcsportsphiladelphia.com/', streams: [{ service: 'peacock', plan: 'NBC Sports Philadelphia add-on' }], byLeague: { nhl: { streams: [] } }, checked: 'official', lastChecked: '2026-12-29' },
  'NBC Sports Bos': { name: 'NBC Sports Boston', local: true, cable: true, site: 'https://www.nbcsportsboston.com/', streams: [{ service: 'peacock', plan: 'NBC Sports Boston add-on' }], checked: 'official', lastChecked: '2026-12-29' },
  MNMT: { name: 'Monumental Sports Network', local: true, cable: true, site: 'https://www.monumentalsportsnetwork.com/', siteName: 'Monumental+', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  CHSN: { name: 'Chicago Sports Network', local: true, cable: true, site: 'https://www.chsn.com/', siteName: 'CHSN app', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Space City Home Network': { name: 'Space City Home Network', local: true, cable: true, site: 'https://spacecityhomenetwork.com/', siteName: 'SCHN+', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Altitude Sports': { name: 'Altitude Sports', local: true, cable: true, site: 'https://www.altitudeplus.com/', siteName: 'Altitude+', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Altitude 2 Sports': { name: 'Altitude 2', local: true, cable: true, site: 'https://www.altitudeplus.com/', siteName: 'Altitude+', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  NESN: { name: 'NESN', local: true, cable: true, site: 'https://nesn.com/', siteName: 'NESN', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Spectrum Sports Net': { name: 'Spectrum SportsNet', local: true, cable: true, site: 'https://spectrumsportsnet.com/', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Spectrum Sports Net +': { name: 'Spectrum SportsNet+', local: true, site: 'https://spectrumsportsnet.com/', siteName: 'Spectrum SportsNet+', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  SNP: { name: 'SportsNet Pittsburgh', local: true, cable: true, site: 'https://sportsnetpittsburgh.com/', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  ClipperVision: { name: 'ClipperVision', local: true, app: 'NBA app', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  BlazerVision: { name: 'BlazerVision', local: true, app: 'NBA app', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Bucks App': { name: 'Bucks+', local: true, app: 'NBA app', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Thunder App': { name: 'Thunder+', local: true, app: 'NBA app', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  MavsTV: { name: 'MavsTV+', local: true, app: 'NBA app', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Pelicans.com': { name: 'Pelicans+', local: true, app: 'NBA app', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  GCSEN: { name: 'Gulf Coast Sports & Entertainment Network', local: true, antenna: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Jazz+': { name: 'Jazz+', local: true, site: 'https://www.segplus.com/', siteName: 'SEG+', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Mammoth+': { name: 'Mammoth+', local: true, site: 'https://www.segplus.com/', siteName: 'SEG+', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Suns Live': { name: 'Suns+', local: true, app: "Arizona's Family Sports app", streams: [], checked: 'official', lastChecked: '2026-12-29' },
  "Arizona's Family 3TV": { name: "Arizona's Family 3TV", local: true, antenna: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  "Arizona's Family CBS5": { name: "Arizona's Family CBS 5", local: true, antenna: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  MyMi: { name: 'My24 Milwaukee', local: true, antenna: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'KUNP 16': { name: 'Rip City Television Network (KUNP 16)', local: true, antenna: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Prime Video (Local)': { name: 'Prime Video', local: true, streams: [{ service: 'prime', plan: 'Amazon Prime' }], checked: 'official', lastChecked: '2026-12-29' },
  'Scripps Sports': { name: 'Scripps Sports', local: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'The Spot - MTN': { name: 'Scripps Sports (The Spot)', local: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Utah 16': { name: 'Utah 16', local: true, antenna: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  CARNHL: { name: 'Hurricanes Hockey Network', local: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  CBJNHL: { name: 'Blue Jackets Hockey Network', local: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  MINNHL: { name: 'Wild broadcast network', local: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  DSN: { name: 'Detroit SportsNet', local: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'BN+': { name: 'Blue Note+', local: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Blues App': { name: 'Blues app', local: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  ABTV: { name: 'Angels Broadcast Television', local: true, streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Mariners.TV': { name: 'Mariners.TV', local: true, site: 'https://www.mlb.com/mariners/tv', siteName: 'Mariners.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Padres.TV': { name: 'Padres.TV', local: true, site: 'https://www.mlb.com/padres/tv', siteName: 'Padres.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Twins.TV': { name: 'Twins.TV', local: true, site: 'https://www.mlb.com/twins/tv', siteName: 'Twins.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Tigers.TV': { name: 'Tigers.TV', local: true, site: 'https://www.mlb.com/tigers/tv', siteName: 'Tigers.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Rockies.TV': { name: 'Rockies.TV', local: true, site: 'https://www.mlb.com/rockies/tv', siteName: 'Rockies.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Cardinals.TV': { name: 'Cardinals.TV', local: true, site: 'https://www.mlb.com/cardinals/tv', siteName: 'Cardinals.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Nationals.TV': { name: 'Nationals.TV', local: true, site: 'https://www.mlb.com/nationals/tv', siteName: 'Nationals.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Royals.TV': { name: 'Royals.TV', local: true, site: 'https://www.mlb.com/royals/tv', siteName: 'Royals.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Reds.TV': { name: 'Reds.TV', local: true, site: 'https://www.mlb.com/reds/tv', siteName: 'Reds.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'CLEGuardians.TV': { name: 'Guardians.TV', local: true, site: 'https://www.mlb.com/guardians/tv', siteName: 'Guardians.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Marlins.TV': { name: 'Marlins.TV', local: true, site: 'https://www.mlb.com/marlins/tv', siteName: 'Marlins.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Rays.TV': { name: 'Rays.TV', local: true, site: 'https://www.mlb.com/rays/tv', siteName: 'Rays.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Angels.TV': { name: 'Angels.TV', local: true, site: 'https://www.mlb.com/angels/tv', siteName: 'Angels.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Brewers.TV': { name: 'Brewers.TV', local: true, site: 'https://www.mlb.com/brewers/tv', siteName: 'Brewers.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'DBACKS.TV': { name: 'Dbacks.TV', local: true, site: 'https://www.mlb.com/dbacks/tv', siteName: 'Dbacks.TV', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  BravesVision: { name: 'BravesVision', local: true, site: 'https://www.mlb.com/braves/tv', siteName: 'BravesVision', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  YES: { name: 'YES Network', local: true, cable: true, streams: [{ service: 'gotham', plan: 'YES on DAZN plan' }], checked: 'official', lastChecked: '2026-12-29' },
  SNY: { name: 'SNY', local: true, cable: true, site: 'https://www.sny.tv/', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  MASN: { name: 'MASN', local: true, cable: true, site: 'https://www.masnsports.com/', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Marquee Sports Net': { name: 'Marquee Sports Network', local: true, cable: true, site: 'https://www.marqueesportsnetwork.com/', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'SportsNet LA': { name: 'SportsNet LA', local: true, cable: true, site: 'https://spectrumsportsnet.com/', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Rangers Sports Network': { name: 'Rangers Sports Network', local: true, cable: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Prime Video-Seattle': { name: 'Prime Video', local: true, streams: [{ service: 'prime', plan: 'Amazon Prime' }], checked: 'feed', lastChecked: '2026-12-29' },
  'Merc+': { name: 'Mercury+', local: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Victory+ ATL': { name: 'Victory+', local: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Liberty Live': { name: 'Liberty Live', local: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Atlanta News First': { name: 'Atlanta News First', local: true, antenna: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'NBC Sports BO': { name: 'NBC Sports Boston', local: true, cable: true, site: 'https://www.nbcsportsboston.com/', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'NBC Sports BA +': { name: 'NBC Sports Bay Area Plus', local: true, cable: true, site: 'https://www.nbcsportsbayarea.com/', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Spectrum Sports Net': { name: 'Spectrum SportsNet', local: true, cable: true, site: 'https://spectrumsportsnet.com/', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'DAZN (MSG)': { name: 'MSG+ on DAZN', local: true, streams: [{ service: 'gotham', plan: 'MSG+ on DAZN plan' }], checked: 'feed', lastChecked: '2026-12-29' },
  'Monumental+': { name: 'Monumental+', local: true, site: 'https://www.monumentalsportsnetwork.com/', siteName: 'Monumental+', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'NCHCHockey.com': { name: 'NCHC.tv', area: 'us', site: 'https://nchchockey.com/', siteName: 'NCHC website', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Cozi TV': { name: 'Cozi TV', local: true, antenna: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'MY9 Sports': { name: 'My9', local: true, antenna: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Fox 10+': { name: 'Fox 10 Plus', local: true, antenna: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Twin Cities CW': { name: 'Twin Cities CW', local: true, antenna: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Rock Entertainment Sports Network': { name: 'Rock Entertainment Sports Network', local: true, antenna: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  Roku: { name: 'The Roku Channel', site: 'https://therokuchannel.roku.com/', siteName: 'The Roku Channel', streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  TV32: { name: 'TV32', local: true, antenna: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  MSGSN2: { name: 'MSG Sportsnet 2', local: true, cable: true, streams: [{ service: 'gotham', plan: 'MSG+ on DAZN plan' }], checked: 'feed', lastChecked: '2026-12-29' },
  'Peachtree Sports Network': { name: 'Peachtree Sports Network', local: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Midco Sports Net': { name: 'Midco Sports', local: true, cable: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  // Anyone can subscribe: thesummitleague.org says so and sells it on this site.
  'Midco Sports Plus': { name: 'Midco Sports Plus', area: 'us', site: 'https://www.midcosportsplus.com/', siteName: 'Midco Sports Plus', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  'Summit League Network': { name: 'Summit League Network', area: 'us', site: 'https://www.midcosportsplus.com/', siteName: 'Midco Sports Plus', streams: [], checked: 'official', lastChecked: '2026-12-29' },
  ABC32: { name: 'ABC 32', local: true, antenna: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
  'Fox 11 Plus': { name: 'FOX 11 Plus', local: true, antenna: true, streams: [], checked: 'feed', lastChecked: '2026-12-29' },
};

// ---------- a team's own local channels ----------
// Used, and labeled "Usually on", when the feed lists nothing for a team's area.
// NBA: nba.com/news/local-viewing-options. NHL: nhl.com local broadcaster guide.

export const TEAM_LOCAL = {
  lastChecked: '2026-12-29',
  nba: {
    ATL: ['Prime Video (Local)', 'WANF'], BOS: ['NBC Sports Bos'], BKN: ['DAZN (YES)'], CHA: ['DAZN CHA', 'WAXN'], CHI: ['CHSN'], CLE: ['DAZN CLE'],
    DAL: ['MavsTV'], DEN: ['Altitude Sports'], DET: ['DAZN DET', 'WMYD'], GS: ['NBC Sports BA'], HOU: ['Space City Home Network'], IND: ['DAZN IND'],
    LAC: ['ClipperVision'], LAL: ['Spectrum Sports Net', 'Spectrum Sports Net +'], MEM: ['DAZN MEM'], MIA: ['WPLG'], MIL: ['Bucks App', 'MyMi'], MIN: ['DAZN MIN'],
    NO: ['Pelicans.com', 'GCSEN'], NY: ['MSG'], OKC: ['Thunder App'], ORL: ['DAZN ORL', 'WRDQ'], PHI: ['NBC Sports Phil'],
    PHX: ['Suns Live', "Arizona's Family 3TV"], POR: ['BlazerVision', 'KUNP 16'], SAC: ['NBC Sports CA'], SA: ['DAZN SAS'], UTAH: ['Jazz+'], WSH: ['MNMT'],
  },
  nhl: {
    ANA: ['Prime Video (Local)'], BOS: ['NESN'], BUF: ['MSGB'], CAR: ['CARNHL'], CHI: ['CHSN'], COL: ['Altitude Sports'], CBJ: ['CBJNHL', 'Prime Video (Local)'],
    DAL: ['Prime Video (Local)'], DET: ['DSN'], FLA: ['Scripps Sports'], LA: ['ABTV'], NSH: ['Scripps Sports'], NJ: ['MSGSN'], NYI: ['MSGSN'], NYR: ['MSG'],
    PHI: ['NBC Sports Phil'], PIT: ['SNP'], SJ: ['NBC Sports CA'], STL: ['BN+'], TB: ['The Spot - MTN'], UTA: ['Mammoth+'], VGK: ['Scripps Sports'], WSH: ['MNMT'],
  },
};

// The team's own "how to watch" page, for local channels with no site above.
export const TEAM_PAGES = {
  lastChecked: '2026-12-29',
  nba: {
    ATL: 'https://www.nba.com/hawks/tunein', CHA: 'https://www.nba.com/hornets/watch', CLE: 'https://www.nba.com/cavaliers/broadcast', DAL: 'https://www.nba.com/mavs/tunein',
    DEN: 'https://www.nba.com/nuggets/how-to-watch', HOU: 'https://www.nba.com/rockets/broadcast-information', IND: 'https://www.nba.com/pacers/where-to-watch',
    LAC: 'https://www.nba.com/clippers/watch', MEM: 'https://www.nba.com/grizzlies/watch', MIA: 'https://www.nba.com/heat/wheretowatch', NO: 'https://www.nba.com/pelicans/broadcasting',
    OKC: 'https://www.nba.com/thunder/watch', ORL: 'https://www.nba.com/magic/broadcast', POR: 'https://www.nba.com/blazers/watch', SA: 'https://www.nba.com/spurs/spurs-broadcast',
    UTAH: 'https://www.nba.com/jazz/broadcast', default: 'https://www.nba.com/news/local-viewing-options',
  },
  nhl: {
    ANA: 'https://www.nhl.com/ducks/info/where-to-watch', BUF: 'https://www.nhl.com/sabres/team/tune-in', CAR: 'https://www.nhl.com/hurricanes/team/broadcast-info',
    CBJ: 'https://www.nhl.com/bluejackets/multimedia/tv-broadcast', COL: 'https://www.nhl.com/avalanche/fans/how-to-watch', DAL: 'https://www.nhl.com/stars/multimedia/broadcast',
    FLA: 'https://www.nhl.com/panthers/info/how-to-watch', LA: 'https://www.nhl.com/kings/fans/tune-in', MIN: 'https://www.nhl.com/wild/info/broadcast',
    NSH: 'https://www.nhl.com/predators/multimedia/broadcast', PIT: 'https://www.nhl.com/penguins/fans/how-to-watch-games', SEA: 'https://www.nhl.com/kraken/fans/broadcast-schedule',
    SJ: 'https://www.nhl.com/sharks/team/how-to-watch', STL: 'https://www.nhl.com/blues/fans/where-to-watch', TB: 'https://www.nhl.com/lightning/multimedia/how-to-watch',
    VGK: 'https://www.nhl.com/goldenknights/info/how-to-tune-in', default: 'https://www.nhl.com/info/watch-nhl-zipcode-blackout-lookup',
  },
};

// Channels the feed marks as US but that only show in Canada or Mexico.
export const NOT_US = ['Sportsnet', 'TSN', 'TVA', 'RDS', 'TV Azteca', 'NBATV Canada'];

// National broadcasts that replace the local ones, so a missing local channel
// is expected and not worth a "Usually on".
export const EXCLUSIVE = { nba: ['ABC', 'ESPN', 'NBC', 'NBCSN', 'Peacock', 'Prime Video'], nhl: ['ABC', 'ESPN', 'TNT', 'truTV', 'Hulu', 'Disney+'] };

// ---------- the usual home, when the feed lists nothing at all ----------
// Soccer is keyed by the competition name the feed uses. `some: true` means the
// service shows only part of that competition, so a match with no listing may
// not be on it at all. `what` words that hint when the league's name won't do.

export const USUAL = {
  nba: { channels: ['NBA League Pass'], checked: 'official', lastChecked: '2026-12-29' },
  nhl: { channels: ['ESPN+'], checked: 'official', lastChecked: '2026-12-29' },
  ufc: { channels: ['Paramount+'], checked: 'official', lastChecked: '2026-12-29' },
  mlb: { channels: ['MLB.TV'], checked: 'feed', lastChecked: '2026-12-29' },
  wnba: { some: true, channels: ['ION', 'Peacock', 'Prime Video'], checked: 'official', lastChecked: '2026-12-29' }, // 2026 deal
  pga: { some: true, channels: ['Golf Chnl', 'CBS', 'NBC', 'ESPN+'], checked: 'reported', lastChecked: '2026-12-29' },
  lpga: { some: true, channels: ['Golf Chnl'], checked: 'reported', lastChecked: '2026-12-29' }, // 2027 not announced
  tgl: { channels: ['ESPN'], checked: 'reported', lastChecked: '2026-12-29' },
  atp: { some: true, what: 'tour', channels: ['Tennis Channel'], checked: 'reported', lastChecked: '2026-12-29' },
  wta: { some: true, what: 'tour', channels: ['Tennis Channel'], checked: 'reported', lastChecked: '2026-12-29' },
  f1: { channels: ['Apple TV'], checked: 'official', lastChecked: '2026-12-29' },
  nascar: { some: true, channels: ['Fox', 'FS1', 'Prime Video', 'TNT', 'USA Net', 'NBC'], checked: 'reported', lastChecked: '2026-12-29' },
  indycar: { channels: ['Fox'], checked: 'reported', lastChecked: '2026-12-29' },
  boxing: { some: true, what: 'boxing', channels: ['DAZN'], checked: 'reported', lastChecked: '2026-12-29' },
  pwhl: { channels: ['PWHL YouTube'], checked: 'official', lastChecked: '2026-12-29' },
  nll: { channels: ['FloSports'], checked: 'official', lastChecked: '2026-12-29' }, // nll.com: "every game all season long"
  pll: { some: true, channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  gleague: { some: true, channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  chockey: { some: true, channels: ['ESPN+', 'B1G+'], checked: 'feed', lastChecked: '2026-12-29' },
  volleyw: { some: true, channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  volleym: { some: true, channels: ['ESPN+', 'B1G+'], checked: 'feed', lastChecked: '2026-12-29' },
  cbase: { some: true, channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  softball: { some: true, channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  ufl: { some: true, channels: ['Fox', 'ESPN'], checked: 'feed', lastChecked: '2026-12-29' },
  cricket: { some: true, what: 'international', channels: ['Willow'], checked: 'official', lastChecked: '2026-12-29' },
  afl: { channels: ['WatchAFL'], checked: 'reported', lastChecked: '2026-12-29' },
};

// Usual homes for one event or competition, by a word in its name.
export const USUAL_BY_NAME = [
  { league: 'boxing', match: /Zuffa/, channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  { sport: 'tennis', match: /Australian Open|Wimbledon/, channels: ['ESPN', 'ESPN+'], checked: 'reported', lastChecked: '2026-12-29' },
  { sport: 'tennis', match: /^US Open/, channels: ['ESPN', 'ESPN+'], checked: 'official', lastChecked: '2026-12-29' },
  { sport: 'tennis', match: /Roland Garros|French Open/, channels: ['TNT', 'HBO Max'], checked: 'reported', lastChecked: '2026-12-29' },
  { sport: 'rugby', match: /Gallagher|United Rugby|Top 14/, channels: ['FloRugby'], checked: 'official', lastChecked: '2026-12-29' },
];

export const USUAL_SOCCER = {
  'English Premier League': { channels: ['Peacock', 'USA Net', 'NBC'], checked: 'official', lastChecked: '2026-12-29' },
  'EFL Championship': { some: true, channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  'EFL League One': { some: true, channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  'EFL League Two': { some: true, channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  'Carabao Cup': { some: true, channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  'English FA Cup': { some: true, channels: ['ESPN+'], checked: 'reported', lastChecked: '2026-12-29' },
  "Women's Super League": { channels: ['Paramount+'], checked: 'feed', lastChecked: '2026-12-29' },
  'SPFL Premiership': { some: true, channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  LALIGA: { channels: ['ESPN+'], checked: 'reported', lastChecked: '2026-12-29' },
  'LALIGA 2': { some: true, channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  'Copa del Rey': { some: true, channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  'Serie A': { channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  'Coppa Italia': { channels: ['Paramount+'], checked: 'feed', lastChecked: '2026-12-29' },
  Bundesliga: { channels: ['Fandango', 'USA Net'], checked: 'official', lastChecked: '2026-12-29' },
  'Ligue 1': { channels: ['beIn Sports'], checked: 'reported', lastChecked: '2026-12-29' },
  Eredivisie: { some: true, channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  'UEFA Champions League': { channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  'UEFA Europa League': { channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  'UEFA Conference League': { channels: ['Paramount+'], checked: 'reported', lastChecked: '2026-12-29' },
  'Concacaf Champions Cup': { channels: ['Paramount+'], checked: 'official', lastChecked: '2026-12-29' },
  MLS: { channels: ['Apple TV'], checked: 'reported', lastChecked: '2026-12-29' },
  'Saudi Pro League': { some: true, channels: ['FS2', 'FOX Deportes'], checked: 'reported', lastChecked: '2026-12-29' },
  'A-League Men': { channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  'A-League Women': { channels: ['ESPN+'], checked: 'feed', lastChecked: '2026-12-29' },
  // Liga MX rights are sold club by club, so there is no single usual home.
};

// Competitions people look for first, in order, on the soccer tab and Home.
export const SOCCER_ORDER = ['English Premier League', 'UEFA Champions League', 'MLS', 'Liga MX', 'LALIGA', 'Serie A', 'Bundesliga', 'Ligue 1', 'UEFA Europa League', 'UEFA Conference League', 'English FA Cup', 'Carabao Cup', 'Concacaf Champions Cup', 'NWSL', 'Copa del Rey', 'Coppa Italia', "Women's Super League", 'EFL Championship', 'Eredivisie', 'SPFL Premiership', 'Liga Portugal', 'Saudi Pro League'];
