#!/usr/bin/env python3
"""Standalone smoke-test for the 'happy' emotion action.

Talks ONLY to the already-running web-servo-control Flask API (the exact same
/api/emotion/* endpoints the dashboard and /emotion-tuner page use) — it never opens the
serial port itself. That's deliberate: app.py is the single owner of /dev/ttyACM0 while it's
running; a second process opening that same serial device and writing to it at the same time
would interleave raw bytes on one physical UART and could send the servos a corrupted
position command. Going through the HTTP API instead means there's still only ever one
writer, and you get the same MIN_POSITION/clamp_position safety net the dashboard has.

This is a NEW file — nothing in app.py or templates/ was touched to make this work.

Requires app.py to already be running (it does not start or stop that service for you).

Usage:
    python3 test_happy.py                       # animation-only preview, 8s
    python3 test_happy.py --drive --seconds 15  # actually moves the real servos
    python3 test_happy.py --host http://192.168.100.9:5000
"""
import argparse
import http.cookiejar
import json
import sys
import time
import urllib.error
import urllib.request


def build_opener():
    jar = http.cookiejar.CookieJar()
    return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))


def call(opener, host, path, payload=None, method=None):
    url = host.rstrip('/') + path
    data = json.dumps(payload if payload is not None else {}).encode() if method == 'POST' else None
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'}, method=method or 'GET')
    try:
        with opener.open(req, timeout=5) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.URLError as e:
        print(f"\nCouldn't reach {url}: {e}\nIs app.py running? (this script never starts it)")
        sys.exit(1)


def print_happy_params(opener, host):
    """Fetch the current 'happy' joint config (amp/freq/phase/speed/accel per servo) from
    /api/emotion/config — the same source of truth the /emotion-tuner page edits — and print
    it, so a run of this script always shows exactly what parameters it's about to test."""
    config = call(opener, host, '/api/emotion/config')
    happy = config.get('actions', {}).get('happy')
    if not happy:
        print("Couldn't fetch 'happy' config from /api/emotion/config.")
        return
    labels = config.get('servo_labels', {})
    print(f"\n'{happy['name']}' — {happy['description']}")
    print(f"  {'sid':>3} {'joint':<12} {'amp':>6} {'freq':>6} {'phase':>7} {'shape':>6} {'speed':>6} {'accel':>6}")
    for sid in sorted(happy['joints'], key=int):
        j = happy['joints'][sid]
        print(f"  {sid:>3} {labels.get(sid, sid):<12} "
              f"{j.get('amp', ''):>6} {j.get('freq', j.get('base_freq', '')):>6} "
              f"{j.get('phase', ''):>7} {j.get('shape', ''):>6} "
              f"{j.get('speed', ''):>6} {j.get('accel', ''):>6}")
    inactive = [sid for sid in labels if sid not in happy['joints']]
    if inactive:
        names = ', '.join(f"{sid} ({labels[sid]})" for sid in sorted(inactive, key=int))
        print(f"  deactivated (not in this action, held at home): {names}")
    print()


def main():
    ap = argparse.ArgumentParser(description="Trigger and monitor the 'happy' emotion action via the running web-servo-control API.")
    ap.add_argument('--host', default='http://localhost:5000')
    ap.add_argument('--username', default='admin')
    ap.add_argument('--password', default='admin123')
    ap.add_argument('--seconds', type=float, default=8.0, help='how long to preview before stopping')
    ap.add_argument('--drive', action='store_true', help='actually move the real servos (default: animation-only)')
    args = ap.parse_args()

    opener = build_opener()

    print(f"Logging in to {args.host} as {args.username}...")
    login = call(opener, args.host, '/api/auth/login', {'username': args.username, 'password': args.password}, method='POST')
    if not login.get('success'):
        print(f"Login failed: {login.get('message')}")
        sys.exit(1)

    print_happy_params(opener, args.host)

    mode = 'DRIVING REAL SERVOS' if args.drive else 'animation-only preview'
    print(f"Starting 'happy' ({mode}) for {args.seconds:.0f}s...")
    result = call(opener, args.host, '/api/emotion/start', {'action': 'happy', 'drive_robot': args.drive}, method='POST')
    if not result.get('success'):
        print(f"Failed to start: {result.get('message')}")
        sys.exit(1)
    print(f"  {result.get('message')}")

    start = time.time()
    try:
        while time.time() - start < args.seconds:
            status = call(opener, args.host, '/api/emotion/status')
            pos = status.get('positions', {})
            joints_str = ' '.join(f"{sid}:{pos[sid]}" for sid in sorted(pos, key=int))
            print(f"\r  t={time.time() - start:4.1f}s  {joints_str}", end='', flush=True)
            time.sleep(0.25)
    except KeyboardInterrupt:
        pass
    finally:
        print()
        print("Stopping...")
        stop = call(opener, args.host, '/api/emotion/stop', {}, method='POST')
        print(f"  {stop.get('message')}")


if __name__ == '__main__':
    main()
