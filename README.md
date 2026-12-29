# Where's It On

Every game, every score, and where to watch it. Plain HTML, CSS and JavaScript: no build step, no server, no keys.

- `js/feed.js`: every call to the score feed.
- `js/channels.js`: which service has which channel. This goes out of date. Each entry has a `lastChecked` date; fix the entry, then update its date.
- `js/watch.js`: turns a game's listings into "works for you" and "other areas".
- `js/teams.js`: the teams in the local-team picker.
- `manifest.webmanifest`: the app's name. Change it there and nowhere else.

To run it on this computer: `python -m http.server 8417`, then open http://localhost:8417.

Scores come from ESPN's public scoreboard feed. Not affiliated with ESPN, any league or any streaming service.
