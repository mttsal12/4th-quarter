# 4th Quarter

Every game, every score, and where to watch it. Plain HTML, CSS and JavaScript: no build step, no server, no keys.

- `js/feed.js`: every call to the score feed.
- `js/channels.js`: which service has which channel. This goes out of date. Each entry has a `lastChecked` date; fix the entry, then update its date.
- `js/watch.js`: turns a game's listings into "works for you" and "other areas".
- `js/fx.js`: the cursor, button and score effects. The Calm switch in My teams turns them off.
- `js/looks.js`: which look, layout and art each sport gets. Their colors and floors are in `css/looks.css`; the spinning emblem is `css/emblem.css`.
- `js/teams.js`: the teams in the local-team picker.
- `sw.js`: lets the app open with no signal.
- `scripts/esports.py`: run by GitHub every 15 minutes to fetch esports, with the key kept as a repository secret. `ESPORTS_ON` in `js/feed.js` turns the tab on.
- `manifest.webmanifest`: the app's name. Change it there and nowhere else.

To run it on this computer: `python -m http.server 8417`, then open http://localhost:8417.

Scores come from ESPN's public scoreboard feed, boxing and small MMA dates from TheSportsDB, and esports from PandaScore. Not affiliated with ESPN, any league or any streaming service.
