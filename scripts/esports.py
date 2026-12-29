"""Writes the esports matches the app shows: yesterday to a week ahead, top tiers only.

Usage: PANDASCORE_TOKEN=... python3 scripts/esports.py out/esports.json
"""
import json
import os
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

API = 'https://api.pandascore.co/matches/'
TIERS = {'s', 'a', 'b'}  # c, d and unranked are small online cups


def get(path, **params):
    matches = []
    for page in range(1, 6):
        query = urllib.parse.urlencode({**params, 'per_page': 100, 'page': page})
        req = urllib.request.Request(f'{API}{path}?{query}', headers={'Authorization': 'Bearer ' + os.environ['PANDASCORE_TOKEN'], 'Accept': 'application/json'})
        with urllib.request.urlopen(req, timeout=30) as res:
            batch = json.load(res)
        matches += batch
        if len(batch) < 100:
            break
    return matches


def trim(m):
    scores = {r.get('team_id') or r.get('player_id'): r['score'] for r in m['results']}
    teams = [o['opponent'] for o in m['opponents']]
    # Only the broadcasts PandaScore marks as official; English ones if there are any.
    official = [s for s in m['streams_list'] if s['official'] and s['raw_url']]
    streams = [s for s in official if s['language'] == 'en'] or official
    return {
        'id': m['id'], 'game': m['videogame']['name'], 'league': m['league']['name'], 'event': m['serie']['full_name'] or '',
        'stage': m['tournament']['name'], 'start': m['begin_at'] or m['scheduled_at'], 'status': m['status'], 'bestOf': m['number_of_games'],
        'teams': [{'id': t['id'], 'name': t['name'], 'short': t.get('acronym') or t['name'], 'logo': t['image_url'], 'score': scores.get(t['id'], 0), 'won': t['id'] == m['winner_id']} for t in teams],
        'streams': [{'url': s['raw_url'], 'lang': s['language']} for s in sorted(streams, key=lambda s: not s['main'])][:4],
    }


def main():
    now = datetime.now(timezone.utc)
    span = lambda a, b: f'{a:%Y-%m-%dT%H:%M:%SZ},{b:%Y-%m-%dT%H:%M:%SZ}'
    found = (get('past', **{'range[begin_at]': span(now - timedelta(hours=48), now), 'sort': '-begin_at'})
             + get('running') + get('upcoming', **{'range[begin_at]': span(now - timedelta(hours=12), now + timedelta(days=8)), 'sort': 'begin_at'}))
    matches = {m['id']: trim(m) for m in found if m['tournament'].get('tier') in TIERS and len(m['opponents']) == 2}
    with open(sys.argv[1], 'w', encoding='utf-8') as f:
        json.dump({'updated': f'{now:%Y-%m-%dT%H:%M:%SZ}', 'matches': list(matches.values())}, f, ensure_ascii=False, separators=(',', ':'))
    print(len(matches), 'matches')


main()
