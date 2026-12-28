# CremaTrace: bean test copy

A test of a new way round the app. It keeps its own shot file, separate from the live app.

A hands-free shot logger for manual lever espresso machines. It reads a Bluetooth scale,
follows the shot from dose to yield without being touched, and keeps the record.

The live app is at https://rexrm.github.io/crematrace/

## The bean

Push right to go on, left to go back or out, up for the useful thing on that screen, and down for
the menus. Tap to go to the start page. Anything marked hold has to be held.

## What it needs

- **Android, in Chrome.** Web Bluetooth is required. No browser on iPhone or iPad can reach
  Bluetooth, so the app cannot run there.
- **A supported scale**: Bookoo, or the Timemore Black Mirror Dot.
- Nothing else. It can also be used with no scale at all, with weights typed in.

Add it to the Home Screen to run it as an app. It works offline once loaded.

## What it is

One HTML file, no framework and no build step, served as a static page. A service worker keeps
an offline copy. Shots and settings are kept in the browser on the device; photos are kept in
IndexedDB. Nothing is sent anywhere.

- `index.html` — the whole app
- `sw.js` — offline copy; its cache name changes with every release
- `manifest.json`, `icon.png`, `snd/` — Home Screen app and sounds

## Reporting a problem

Maintenance → **Send scale report**. It writes a text file holding the version, the browser, the
scale, and a timestamped log of the session, including every weight reading. Send that file
with a line about what you saw and what you expected. It is far more use than a description
on its own.

The report contains no personal information beyond the shot settings in use at the time.

## Known limits

- iPhone and iPad cannot run it, for the reason above.
- Timemore Dot support has never been run against real hardware.
- A connect can need more than one attempt. If it does not connect at all, turn the phone's
  Bluetooth off, count to five, turn it on, and try again.

© 2026 Rex R Marks
