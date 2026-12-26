# CremaTrace — development list

## State of play, 26 December 2026: version 23.3

**23.3 — partial data is data**

Rex set the rule: *"it should all run without needing to pre configure anything...
Will probably record some shots with no data which will be filed as no data, they
can be buffed later with info added. Needs to still run with partial data not
generating error codes."* Two places broke it, both in `tidy()`.

**A shot with no trace was deleted outright, and silently.** `if(!x||!x.id||
!Array.isArray(x.tr))return null` - a missing or null `tr` meant the whole record
was dropped on load, with nothing said. That is not hypothetical: a scale that
connects but delivers no readings produces exactly that shot, which is what Rex's
phone did at 11:47 on 26 December. Now only a missing `id` disqualifies a record,
and an absent trace becomes `[]`.

**A shot with no grind weight was filed as 18 g.** `ground:n(x.ground)||18` made an
absent measurement indistinguishable from a measured one, and the grinder
statistics are computed from that field. The default is gone.

Letting `ground` be zero exposed three divisions that would then print `NaN`, so
they were fixed in the same change: the ratio shown on every card, the sort by
ratio, and the ratio column in the CSV export. One helper, `ratioOf`, returns
`null` rather than a number when there is nothing to divide, and a card with no
weights shows an en dash.

**And the analysis stopped claiming a result from an absence.** A no-data shot read
*"Landed on target, 0.0 g."* `analyse()` now says no weights were recorded and that
adding them fills it in.

**Tested against records built to be broken:** no trace, `tr:null`, no weights, and
one that is nothing but an id. All five survive, all five list, no `NaN` or
`Infinity`, the detail page opens, replaying an empty trace throws nothing and the
CSV exports. Before this change, three of those five were being deleted on load.

A false alarm worth recording: one check reported `NaN` on the page. It was reading
`document.body.textContent`, which includes the inline script's own source, where
the word appears in the code. The test was wrong, not the app - the correctly
scoped check had already said so.

### Earlier: 26 December 2026, version 23.2

**23.2 — you can see which menu is open**

Rex: *"on the page with all the menus the open and closed are all white. Maybe the
background colour can be different and menus different colour so its clear which
tabs are open."*

The page was `#fff` and so were the menus, which were distinguished from it by a
2 px outline and nothing else. Three changes, no new colours invented - all from
the palette already in the app:

- The page is `#e7ece9`, a soft tint of the app's dark green.
- A menu is `#fff`, so a closed one reads as a card standing on that tint.
- An **open** menu's summary becomes a dark band in `#12201f` with white text,
  spanning the full card width via a negative margin against the card's 13 px
  padding, rounded to match at the top.

The `+` and `\u2212` markers inherit the band's colour, so they stay legible
without a rule of their own.

### Earlier: 26 December 2026, version 23.1

**23.1 — one countdown, not two screens**

Rex: *"the warning is screwed up there's the pause screen with 5 seconds then it
goes to another with more counting bit messy"*. Captured both screens before
touching anything:

| | countdown | pre-infusion |
|---|---|---|
| title | Hands on the levers | Pre-infuse |
| number | **5s**, 90.6 px, at x=168 y=468 | *hidden*; **8 s** small, in the phase bar |

Two countdowns, in different places, at different sizes, with "Hands on the levers"
said twice and **Pause** on both screens.

Now the number counts 5 down and carries straight on from 8 in the same place and
size. **Four separate causes of movement, each found by measuring rather than
reasoning** - the first three fixes each looked right and each left it moving:

1. `$('big').hidden=s==='pre'` hid the number entirely during pre-infusion, and the
   phase bar counted instead. The number now stays and carries the count.
2. `live=['pre','shot','done']` brought in the chart one step too late, so the page
   reflowed at exactly the wrong moment. `count` joins it, and `data-live` with it,
   so the view is already in its running shape when the countdown starts.
3. `pickArt` has no entry for `pre`, so the picture vanished and the number jumped
   up and left. Pre-infusion now keeps the countdown's picture - which is a shot
   glass on the scale, and still true.
4. The basket graphic appears only during pre and shoved the number sideways by
   123 px. Its space is now reserved through the countdown with
   `visibility:hidden` - held open, nothing drawn in it.

Measured drift from the countdown to pre-infusion: **x 0 px, y 17 px, same font
size**, against 154 px across, 291 px down and a size change before. The remaining
17 px is the basket disc being taller than its reserved box; visible in a
side-by-side only if you look for it.

A guess was wrong at step 4 as well - reserving the phase bar's space changed
nothing, and the screenshots showed why. Three of these four would have shipped as
"fixed" on reasoning alone.

### Earlier: 26 December 2026, version 23.0

**23.0 — the connect path stops failing silently**

Rex sent a scale report from his phone on 22.9. It ends like this:

```
connected: no   readings: 0   rate: 0/s
0.26 # storage persistent: true
0.29 # offline copy ready
28.35 # driver Bookoo
```

The scale was found and the Bookoo driver identified. Then nothing. `attach()`
writes `note('driver '+D.n)` and, four statements later, `note('connected '+name)`.
The second never appeared, so the failure is in one of exactly three awaits:
`getCharacteristic(rx)`, `getCharacteristic(tx)`, or `startNotifications()`.

**The report could not say which, because none of them is logged and every caller
of `attach()` throws the error away:** a bare `catch{}` in the five-step retry
loop, a `.catch(()=>{SC.gaveup=true})` on reconnect, and a third that sets a status
line the user sees but writes nothing to the report. A connect that fails after the
driver is named has, until now, been invisible to the one diagnostic built to see
it.

- Each of the three steps now notes itself: `rx found`, `tx found`,
  `notifications on`.
- All three catch sites record the error's name and message.

This distinguishes the two possibilities the current report cannot. A thrown error
now appears with its name. A hung await - the scale sleeping mid-connect, which
Android BLE does without rejecting - shows as a log that stops after `rx found` or
`tx found` with no error at all.

**No part of the scale path had changed** since the three hands-free shots that
worked on 24 December; checked with a diff over every commit since, filtered for
GATT, characteristic, driver and connection code. Whatever this is, my menu work
did not cause it.

### Earlier: 26 December 2026, version 22.9

**22.9 — menu order**

Rex's order: Shot file, Beans and recipe, Shot parameters, Maintenance. The file you
look at most is first; the settings you set once are last.

The whole `#sfile` block moved, not just its summary - the search box, the shot
list, Export, Export curves, Back up and Restore travelled with it, checked before
the move by counting the `<details>` tags inside the block so a nested one could not
be cut in half. Two things stayed where they were: **Version / Check for updates**
is still below all four menus, not stranded in second place behind the one that
moved, and **Close CremaTrace** is still outside them all.

### Earlier: 26 December 2026, version 22.8

**22.8 — Check weights**

Maintenance gets **Check weights**: a button, and the learned dosing-cup and
shot-glass weights appear under it. On demand rather than on display, because a
standing readout of two numbers was what made the old block look purposeless. With
nothing learned yet it says so rather than showing an empty line. The Forget button
does not come back here - it stays at the weighing query, where 22.7 put it.

**A fault this change would otherwise have shipped:** 22.7 guarded `vesselN()` with
`if(!$('ves'))return`, but the line after it still assumed `#fgt` existed. That was
harmless only while `#ves` was also absent. Re-adding `#ves` would have made
`vesselN()` throw on every shot that learns a vessel - and `vesselN()` is called at
the end of a shot, so the first real espresso after this version would have hit it.
Caught before shipping; `#fgt` is now looked up and checked.

**On the accordion test.** The first check of 22.7's accordion appeared to fail,
showing two menus open. It was the test, not the app: the `toggle` event is
asynchronous, and the check read the state in the same tick as the opening. Re-run
with real clicks on the summaries, one menu is open at a time, every time. Recorded
because a wrong test result that is accepted is how 21.7 shipped.

### Earlier: 26 December 2026, version 22.7

**22.7 — one menu at a time, and two buttons that named menus**

- **Browse my shots removed**, for the same reason Settings went in 22.6: the menu
  it jumped to is on screen with its own name on it.
- **The cup and glass weights and their Forget button are off the page
  altogether.** Putting them in Maintenance in 22.6 was the wrong half of what Rex
  said. He had already given the right answer - *"its something which is brought
  up when there is a weighing error"* - and the weighing query is where that
  button now lives, and the only place it lives. `vesselN()` keeps its job but
  returns early when there is nothing to write to, so the display can come back
  later without touching its five call sites.
- **Opening one menu closes the others.** Rex: *"Rather than a long strip can
  opening one menu close any other that is open?"* A `toggle` listener on each,
  scoped to `#more>.in>details` so it cannot reach the shot folders in `#log` or
  the Analysis panel, which are `<details>` too and must stay independent.

Setting `.open` in code fires `toggle`, so the bean jump closes the other three on
its way in, and closing a menu does not reopen anything: the handler only acts when
the menu it belongs to has just opened.

### Earlier: 26 December 2026, version 22.6

**22.6 — things put where they are needed**

Rex, on the panel as it stood: *"Settings in the first menu is redundant. A shot
glass weight sits there with not much purpose. That stuff and forget weight tab
makes no sense there. It could be in maintenance menu but its something which is
brought up when there is a weighing error."*

- **The Settings button is gone.** It jumped to a menu that now names itself on
  screen. Its CSS demo-hiding rule went with it; Browse my shots stays.
- **Cup and glass weights moved into Maintenance**, with their Forget button,
  under a heading of their own. They had been loose at the foot of the page
  between the shot file and Close CremaTrace, belonging to neither.
- **Forget my cup and glasses is now also offered at the weighing query itself.**
  There was already a prompt - *"312.4 g. Is this a new shot glass?"* - with Yes
  and No. The third answer, that none of the saved weights are right, had no
  button and lived three screens away in a part of the page you would only reach
  by scrolling past everything else. `#ask-f` appears only for cup and glass
  queries, not for the grind-heavier-than-beans one. Both buttons now call one
  `forgetV()`.

**The two animation previews became one.** Rex: *"Run animations and no choice
does god then goat."* `#pvrun` plays the god shot, and `$('god').onclose` chains
the goats behind it with a 320 ms gap. Verified: god, then goat, then it stops,
and the shot log is still empty afterwards.

### Earlier: 26 December 2026, version 22.5

**22.5 — the animations have a home, and the simulator stops pretending**

Rex asked whether the animations were visible in the control panel. They were not:
`#shw` was an on/off toggle and nothing else. The only trigger anywhere in the app
was `verdict(x)`, reached by grading a shot — which is why removing grading from
the simulator would have left no way to see them at all before 100 real shots.

- **Shot parameters now has "See an animation": The goats / The god shot.** They
  call `verdict({rate:1,sample:true})` and `verdict({rate:6,sample:true})` — the
  production path, not a copy of it. `sample:true` clears the 100-shot gate, and
  because `put()` is never called, nothing is written: verified, `shot-log` stays
  empty after both.
- **Both grey out when Animations is off**, since `verdict()` returns early on
  `cfg.show===false` and a button that silently does nothing is the exact fault
  this project has just spent two versions paying for.
- **Grading is gone from the simulator.** `#a-q` and `#rate` are hidden whenever
  `demo` is true. `won()` and `put()` already excluded samples, so nothing else
  changes. Confirmed by running the simulator through to its result screen.

The gate stays at 100. A preview found by opening Settings is a surprise the user
chose to spoil; a goat appearing on shot three is not.

### Earlier: 26 December 2026, version 22.4

**22.4 — four menus, and what collapsing them turned out to touch**

Rex: *"shot file and beans and recipes should also close down like shot parameters
and maintenance"*, and *"work out everything that is affected by changes"*. Three
things were affected that the request did not mention.

- **`#set` was not just the bean fields.** It wrapped Shot parameters, Maintenance
  *and* the update check. Collapsing it as written would have hidden all three
  inside a fourth menu - re-burying the update check one version after digging it
  out. `#set` now closes after its own fields; the other two are siblings.
- **Three things jump into these sections and would have landed on a closed menu.**
  `#bean` scrolls to the bean fields, `#tofile` to the file, and the
  out-of-storage warning writes into `#where`. Each now opens its menu first. The
  storage one matters most: a shot that fails to save would otherwise report it
  into a collapsed section nobody is looking at.
- **Close CremaTrace stays outside**, as Rex asked when the panel was first split.
  Export, Export curves, Back up and Restore went *inside* Shot file, where they
  belong.

Also: adding a fourth menu stranded **Version / Check for updates** between
Maintenance and Shot file. It was last when Rex approved it, so it is last again.

**Celebrations is now Animations** - the label on the toggle and the two strings
in `fill()`.

### Earlier: 25 December 2026: version 22.1

**22.1 — the update check answers under its own button**

Rex, on his phone: already on 22.0 when opened, "but check for update no response". On a
phone-sized page the check did run, but its answer went to `#panmsg`, about 200 px above the
button and under the scale report, where it is easily missed or off the screen.

- The answer now sits directly under the button, in `#vmsg`.
- "Checking" shows for at least 0.6 s, so a second press visibly does something.
- A check that hangs gives up after 10 s and says it could not check.

**Tested** in desktop Chrome at phone size, then **run on Rex's phone**, 25 December: 22.1 says "You
are up to date" and he can see it. His first press said "not connected" and the second worked. Not
known whether that was "Could not check" or the scale's own "Not connected" line. Look into it only
if it comes back.

**For when the panel is divided up:** the other buttons in it still answer in `#panmsg`, which can be
well away from the button pressed. Each part needs its own message line.

## Earlier: version 22.0

**22.0 — the update check says you are up to date**

Rex: "If there isn't it should say you are up to date".

- With nothing newer it says "You are up to date. This is 22.0, the latest version."
- **With no connection it used to say there was no newer build.** The offline cache answered the
  check with the saved copy, which always matches. The check now asks for `?check=`, which `sw.js`
  lets through to the site, and it says "Could not check" if the site does not answer.

**Tested** in desktop Chrome on a local copy: same version, site down, site down and reopened, and
21.9 finding and loading 22.0. **Not run on a phone.** Updating Rex's phone from 21.9 to 22.0
is the real test.

## Earlier: version 21.9

**21.9 — it knows your cup and glass, and asks when a weight cannot be right**

From Rex's scale report of 25 December (21.8, Bookoo, Android). The shot glass, 111.7 g, went on
when the cup of grounds was wanted, and was saved as 32.8 g of grounds from 18.9 g of beans. The
21.7 warning came only after it was saved. Rex put it right with Back. Rules as he set them:

- **Cup and glass weights are remembered** (`cfg.cups`, `cfg.glasses`, up to 8 each, within 2 g).
  Learned from a finished shot, or from a Yes. With none learned yet, the first is taken without asking.
- **A weight it does not know** asks "Is this a new dosing cup?" or "a new shot glass?" Yes
  remembers it and carries on; No starts that step again. Lifting it off counts as No.
- **The known glass in the wrong place** is named, nothing is saved, and it waits for the cup.
- **Beans stop at 23 g** (`MAXB`). Above that it says how much to take out, and lifting the cup
  does not save the dose. A typed weight is not limited.
- **Grounds more than 0.5 g over the beans** (`MAXG`) asks "Is this correct?" Lifting the cup
  leaves the question up and saves nothing until it is answered or the cup is weighed again.
  Replaces the 10% warning from 21.7. Not asked when the beans were typed.
- **Forget my cup and glasses** is above Close CremaTrace, for a breakage or a wrong Yes.

**Tested** in desktop Chrome on the real page with a stand-in clock and scale: that log replayed
with and without the glass known (18.9, 19.0 and 49.0 g both times), made-up weighings for each
rule, and one full simulator shot. **Not run on a phone or a real scale.**

**Known and left**
- A cup and a glass within 2 g of each other cannot be told apart.
- More than 2 g of water or old coffee in a known glass makes it look new.
- Entering the simulator within about a second of opening throws a harmless error: the cover's
  timer fires after the cover has gone. It was there before 21.9.
- A page left mid-pour is paused by Android. From reading the code: come back before lifting the
  glass and the yield is right but the curve has a hole; lift it while away and the yield reads low.

**Check for an update** was tried in desktop Chrome on a local copy: 21.8 found 21.9, the button
loaded it, saved data was kept, and it still opened with no connection.

**The control panel has too much in it** (Rex, 25 December). He is thinking about how to divide it
up. Do not rearrange it until he has said how.

**Ease-off alert: leave it off by default.** Rex does not like it. He watches the ratio and stops
when he is happy with it, so running past the target is a choice, not a fault. "No cue at the
target", listed under 21.8, is not something to fix for him.

## Earlier: version 21.8

**21.8 — the scale report says where it went**

A reviewer's comment, passed on by Rex: a web page cannot send anything to Claude. The
panel said to "send it to Claude", which means nothing to a tester, and on a computer the
"Send" button could save a file without a word.

- It now asks for the report to go to **the app designer** (Rex's wording). **To do:** put
  in the project's own email address once Rex has set one up. Do not use a personal one.
- **Save the scale report** says what happened: shared, not shared, or saved and where.
- **Copy the scale report** is new. If the clipboard is refused it saves the file.
- **The app never started Bluetooth.** Rex: "its a problem of the app no initiating a
  devices bluetooth". Nothing searched until Connect scale was found below the first step.
  **Connect scale is now on the cover** and opens the browser's list. Enter App still asks
  for nothing, which was a deliberate choice in 9.x: the shot file may be all that is
  wanted. With Bluetooth off the page says so, and says when it comes back. A page cannot
  switch Bluetooth on.
- **iPhone, through Bluefy.** Other projects report that it lacks
  `writeValueWithoutResponse` and refuses short Bluetooth numbers. `send()` now falls back
  and `uid()` writes the numbers in full. A whole shot ran on a stand-in with both limits.
  **Not run on an iPhone.**

**Two outside reviews of 21.7, 25 December.** Each item below was reproduced before it was
changed. `spill()`, the late top-up and `smooth()` as shipped in 21.7 could make a right
weight wrong; 21.6 got these right:
- A tray wiped about a second before the cup came back: 18 g of grounds became 16.
- A mat lifted, or a lid put down, just after the cup: 18 g became 24 or 13. `spill()` now
  only takes off, never adds, and ignores anything put down after the lift.
- A cup zeroed by hand that was not the saved one: out by the difference between them.
- Something rested on the scale and removed before the lift: counted as a top-up.
- The step could move on with no weight at all, and the export then failed.
- A glass lifted while still pouring fast could lose up to 3 g.
Older faults, also fixed:
- **The dropout rescue never worked.** A 12 s timer saved the part shot behind the dialog,
  and the typed weight was thrown away.
- **Two open copies overwrote each other's shots.**
- **Continue without a scale could never be seen**: its hiding rule matched every state.

**Known and left**
- Water left behind by a wet cup looks the same as spilt beans, and is taken off. The
  screen now says when anything has been taken off.
- If the scale itself restarts mid-pour, the yield is wrong and nothing says so.
- No cue at the target unless the ease-off alert is on. On a laptop the grades are below
  the screen after a real shot. Photo tests sit among the settings. Close CremaTrace talks
  about Android on every device.

## Earlier: version 21.8

**21.7 — weighing artefacts**

Rex: "tidy all the remainder of the artefact stuff especially resistance to
artefacts during weighing". Diagnosed from his scale report of 25 December, the
first from a Mac (Chrome). The pour was water, not coffee; the beans were real,
some were spilt and more were put back.

- **A late top-up was missed.** `moving()` distrusts everything for about two
  seconds after a jolt. The cup went from 23.8 to 26.9 g with a spike to 49 g and was
  lifted 1.5 s later, so 23.8 was kept in nine sampling offsets out of ten. A higher
  weight that has been still for six readings is now a candidate (`M.cand`), used only
  if the cup leaves the scale within two seconds.
- **A spill was counted as beans.** What is on the tray as the cup comes off was being
  weighed with it. `spill()` takes it off the weight just recorded, measured against
  the empty reading before the cup went on (`M.base`). Between 0.35 and 8 g only: less
  is drift. That log now gives 24.9 g at all ten offsets.
- **Knocks and hands on the curve.** `smooth()` takes out a jump that falls straight
  back, and a dip that comes back within two seconds. Closes the spike left open in
  19.1. The live graph shows a knock for about half a second, then loses it.
- **Grounds more than 10% over the beans** now says so on the glass step. It does not
  block anything.

Rex asked whether Bluetooth could be switched off once a weight is taken. No: the
cup leaving the scale is what moves the app on, so it has to keep listening.

**Tested** by replaying that log and made-up weighings through the old and new step
logic, and a full simulator run. **Run on the Bookoo**, 25 December, Mac and
Chrome: beans 20.6 and grounds 20.6 g with 0.6 g left on the tray, and a tap reading
197 g taken off the curve. The late top-up rule did not come into play in that run, so it
is still only checked by replay. A spill picked up off
the tray and put in the grinder is not added back.

- **Connect did nothing on an iPhone.** `iOS()` was declared inside a block in
  `choose()` and called above it, so with no Web Bluetooth it threw before showing the
  Bluefy message. Moved out of the function. Checked with an iPhone user agent and Web
  Bluetooth removed; not on an iPhone.

- **The simulator hid its own grades.** The finished screen scrolled to the graph with
  the grades above it, off the top at all four sizes tried. They now sit under the
  graph and both are in view: checked at six sizes from 375 x 560 to 1440 x 789, and a
  plain mouse click on 1 or 6 played its show at each.

- **The first shot counted as two.** `bump()` added one to a total that already
  included the new shot. Goat and goddess would have unlocked one early.

**Open, not changed**
- The live graph is short on laptop windows (173 px of 789). Rex said leave it.
- Rex: grades 1 and 6 play nothing after a simulation on his Mac. **Not reproduced**:
  both play in desktop Chrome at 1440 x 789. Still possible: Reduce Motion, which makes
  both a still that closes after 4 s, or a real shot, where they stay locked until 100.

## Earlier: version 21.8

**21.8 — the control panel split in two**

Rex: "lets shrink the control panel into two menu components with just exit app
left out. First menu is shot parameters. Second maintenance."

One long `<details>` became two, cut where the settings end and the housekeeping
begins:

- **Shot parameters** - countdown, guide flow, the still-for-seconds stop, and the
  seven toggles (guide tone, sound, ease-off alert, guide lines, auto start,
  celebrations, view).
- **Maintenance** - scale check with its live readings, the sound and photo-picker
  tests, save and copy the scale report, grinder performance, and the version
  check. Nothing in it changes how a shot runs, which is what the summary says.

**Close CremaTrace stays outside both**, where it already was, in the shot file
section.

The card styling was bound to `#panel` by id, so the new menu came out as bare
text with no border. Every one of those eight rules now covers `#maint` too.
Checked that both render identically closed, that all fourteen controls are still
reachable, and that `quit` is inside neither.

**One mismatch left, for Rex to judge**: the jump button at the top of the app
still reads "Control panel" and now opens "Shot parameters", with Maintenance
directly below it.

**22.3 — repairing what 21.7 and 21.8 broke, and how they broke it**

**The root fault was mine and it was a process one.** I worked from a copy I
believed was at 21.6. The repo was at **22.1** - 21.9, 22.0 and 22.1 had shipped
in between, two of them about the update check itself. I ran `git pull` but never
read the version back, and relied on memory of my own last build.

Worse, the version bumps used `str.replace("const VER='21.6'", ...)`, which
**silently does nothing when it finds no match**. Same for the `sed` on the cache
name. So two changes went live with the version still reading 22.1 and the cache
still `v150`:

- **"Check for an update says you are up to date" was literally true and useless.**
  `checkUpdate()` compares `VER` on the live page with the running one. I had
  changed the page without changing `VER`, so there was nothing for it to see.
- The cache name never moved, so the service worker had no reason to reinstall.

Every version bump from here asserts both values before and after. A replace that
can no-op is not a version bump.

**Two faults of judgement in the split itself**, both reported by Rex within
minutes:

- The jump button still read **"Control panel"** and opened a menu called **"Shot
  parameters"**. Pressing it appeared to do nothing, because the thing it opened
  was not the thing it named. Renamed to **Settings**.
- **Check for an update was buried inside the collapsed Maintenance menu.** It is
  the control used every time a build ships. It now sits below both menus, always
  visible, labelled **Check for updates** as Rex called it.

The code itself was sound throughout: the build opens, the splash completes and
there were no page errors at any point. What failed was the version it claimed to
be and where things were put.

**21.7 — no way out of a shot but deleting it**

Rex: "if you browse a recorded shot there's no way back other than deleting the
shot."

`#d-bar`, which holds the star and the close cross, had no `position`. It scrolled
away with the content. A shot is long - chart, country and roaster, eight figures,
the taste row, notes, Use this recipe, Analysis - so by the time you have scrolled
to the notes the cross is off the top of the screen, and the only control left in
view is **Delete this shot** at the foot.

So the app offered exactly one obvious way out of a shot, and it destroyed the
shot. Nothing was broken in the sense of throwing an error, which is why neither
the reviews nor any of my testing found it: every test clicked `#d-close`
programmatically, which works perfectly whether or not it is on the screen.

The bar is now `position:sticky;top:0` with the dialog's own background and a soft
shadow. Verified by scrolling to the very bottom: the cross sits at y=8 with
"Delete this shot" also in view.

**21.6 — a close tile, with an honest fallback**

Rex: "Also needed somewhere is a close app exit tile. The command isn't native to
Google phone."

**Close CremaTrace** now sits at the foot of the control panel, below the backup
row.

The constraint worth recording: **a page cannot reliably close itself.**
`window.close()` is specified for windows opened by script, and an installed PWA
may or may not be granted it - `display` is `standalone` here, which Chrome
sometimes allows and sometimes does not, and that cannot be tested from this
container. So the tile tries, waits 450 ms, and if the page is still running says
what to do instead: swipe up and flick the card away. It is never a tile that does
nothing, which is the fault Rex raised about the simulator's dead tabs one version
ago.

**It refuses to close during a shot.** `pre` or `shot` gets "There is a shot
running. Finish it or lift the glass first, or it will be lost." - closing mid-pour
would discard the trace exactly as a dropout does.

**Tested** in a desktop browser, where the close is refused and the fallback
message appears. Whether Chrome on Rex's phone grants the close is unknown here;
either way the tile says something true.

**21.5 — the replay stops giving orders**

Rex: "In the shot replay file there is the full pressure icon yellow bar at the
top when pulling a shot it's a command but here without a pressure trace it's
redundant."

Right on both counts. "Light pressure", "Full pressure" and "Ease off" are
instructions to someone with their hands on the levers - useless to someone
watching a shot that finished hours ago - and they name a pressure **this app has
never measured**. There is no pressure sensor; the words were always a cue, not a
reading, and in a replay they read as data.

The replay bar now says **Pre-infusion** and **Pouring**, which is what the
recorded trace actually distinguishes. The seconds stay: the elapsed time appears
nowhere else in the replay panel, so removing the bar outright would have cost it.
The live shot keeps its commands, where they are commands.

**Left alone deliberately**: `said` in `replay()` is now unused, since the beeps
were removed from the replay earlier and it only fed the old "Ease off" label. The
two assignments are inert. Not removed, because the aim here was to change the
words and nothing else.

**21.4 — dead controls removed from the simulator**

Rex: "Control pannel and browse my shots dont work in simulation mode. No need for
them to but remove non functional tabs."

They were never visible during a running simulation - `data-demo=run` hides the
whole control row - but they reappeared on the **simulator's own done screen**
(`data-demo=on`), sitting next to the rating buttons, where neither does anything
useful: the panel's settings do not apply to a sample shot and the file holds no
simulated shots to browse.

Both are now hidden for `data-demo=on` and `run`. The done screen offers the
rating, Connect scale, Enter Simulation and Watch it again - all of which work.
Checked that normal mode still offers both.

**21.3 — closing the gap before the sick goat**

Rex: "the pause before the green goat appears is too long now. When you reduce it
Move puddle and everything else on diffefent timers."

Removing the herd in 19.9 left nothing happening between the splat settling at
about 3.4 s and the sick goat arriving at 7.2 s. Everything from the goat onward
moved **2.6 s earlier**: he now enters at 4.6 s, the cup shatters at 11.15 s, and
the scene runs **20.9 s** instead of 23.5.

**39 values across both clocks**, the CSS rules and `GOATS()`, moved together.
Checked afterwards that no rule outside `#god` had changed - the mistake 19.7 made.
The three JS-generated `animation-delay` values still in the file were examined and
left alone: they belong to the twinkling stars, the hopping beans and the falling
beans, none of which is in this scene.

**A new way to get this wrong, found by checking rather than by Rex.** The
shorthand pattern that rewrites delays matches **one animation per declaration**,
and three rules now carry several: `.lf` runs `grise`, `gopen` and `glf` in a
single `animation:` list, and `.brn` runs `gdraw` and `grise`. The first delay in
each moved and the rest did not, which would have left the lowest leaf unfolding
2.6 s after the plant it belongs to. Three stale values, fixed, and then the whole
`#god` block was swept for any time still at the old scale. A rule with several
animations needs every delay checked, not the first.

**21.2 — the dropout rescue**

The first of the reviews' open items, and the only one that could cost a shot
somebody cared about.

`finish()` builds its record from `M.trace`, so a scale that stops reporting
mid-pour left nothing to save: the shot was pulled, watched, and then gone.
`dropped()` retried for about eleven seconds and, when that failed, only put a
message on the status line.

Now, when the retries give up and a shot was running with at least 2 g in the
glass, a dialog offers it back: **"The scale dropped out"**, prefilled with the
last weight the scale reported, with **Save the shot** and **Throw it away**. The
trace up to the dropout is intact - only the yield is missing - so the typed
figure is appended as a final point and `finish()` runs as it always does. The
record, the chart and the file entry are the ordinary ones.

**Tested** by calling `rescue()` directly during a simulated shot, since this
container cannot produce a real Bluetooth dropout: the dialog opened mid-pour
prefilled with the last reading, and typing 37.4 g produced the done screen with
the chart drawn and the ratio reading 1:2.1, which is 37.4 against 18 g ground.
**Not tested against an actual disconnect** - the trigger inside `dropped()` is
one line on the give-up branch, which previously did nothing but set a status.

**21.1 — Back one step did not abort the auto start**

Rex, checking the 21.0 change: "Just checking that back a step and enter manually
dont abort auto start seqUence." They did not, and that was a real fault.

`backTo` maps `count` to `ready`, and the handler did `if(b==='ready')return
go(b)` - which resets `M.since` without setting the hold. So with Start on zero
enabled, pressing **Back** during the countdown dropped to ready and then **re-armed
and started again two seconds later**: the same dropped-cup problem as 21.0, by a
different route. Back now sets `M.hold` when it lands on ready.

**Manual entry needed no change.** `#man` always finishes with `go('glass')` or
`go('grind')`, never straight to ready, so the glass still has to be placed and
zeroed before anything can start by itself. Checked rather than assumed.

**A note on testing this.** The path is invisible in the simulator -
`body[data-demo=run] #back{display:none}` hides Back there - so it had to be forced
visible to exercise it. With the fix, pressing Back during a countdown holds at
"Tap Start, then hands on the levers" for over three seconds, well past the two
second trigger it would otherwise have fired on. The simulator's own script resumes
the sequence at about 3.6 s, so an indefinite hold cannot be observed there; what
can be shown is that it did not fire when it previously would have.

**21.0 — Pause instead of a Start you do not need**

Rex: "The press to start button is still present it would be better as a pause
button just in case on drops the cup after starters orders."

The real fault was worse than a redundant label: `$('go').hidden=s!=='ready'`
meant the button **disappeared the moment the countdown began**. Once the shot had
started by itself there was nothing on screen to stop it.

- The button now stays up through `count` as well as `ready`.
- With Start on zero enabled it reads **Pause** while waiting; pressing it sets
  `M.hold` and it becomes Start.
- During the countdown it always reads **Pause**; pressing it cancels back to
  `ready` and holds, so it does not immediately re-arm two seconds later.
- A fresh glass clears the hold, so it can never get stuck off.
- With Start on zero off, nothing changes in `ready`: the button still says Start.

**Tested** in the simulator: Pause during the countdown returns to ready with the
hint back to "Tap Start, then hands on the levers", and Start then runs a normal
shot. The ordinary Start path - the one that ran three shots on hardware this
morning - is unchanged.

**20.9 — control panel text spilling out of the buttons**

Rex: "On the control pannel the text is all over the buttons."

My regression, from adding two toggles last night. `.row` wraps, but flex items
**shrink before they wrap**: six buttons in one row were squeezed to 46 px wide and
115 px tall, with each label stacked a letter or two per line. "Celebrations on
(0/100)" needed 121 px in a 46 px box.

`.row>button{flex:1 1 148px;min-width:148px}` gives them a floor, so they wrap two
to a line instead of being crushed. Checked: no button's content now exceeds its
box, and the six toggles sit in a tidy 2x3 grid.

**Open, from the two outside reviews — not yet done**

Recorded 24 December. These came out of the reviews on 22 December and had been
sitting only in the chat, which is how things get lost on this project. None of
them is started.

- **A scale dropout mid-pour loses the shot entirely.** `finish()` builds its
  record from `M.trace`, so if the scale stops reporting there is nothing to save
  and the shot is gone - after it has been pulled and watched. Proposed fix: a
  **type-the-yield rescue**, offering the final weight as a typed entry so the
  shot is still recorded. This is the open item most likely to cost a shot the
  user cared about.
- **Shots live in `localStorage`**, photographs in IndexedDB. Shots should move
  too: `localStorage` has no quota headroom worth relying on, and the whole log is
  rewritten on every save.
- **No undo on delete.** A single-slot undo was suggested.
- **`tidy()` drops malformed records silently.** A corrupt row vanishes on load
  with nothing said to anyone.
- **Storage failures are not surfaced where the user is standing.**

**What is saved today**, since it comes up: a shot ended by lifting the glass is
**saved** if 2 g or more came out, with the last 0.6 s trimmed off the trace so
the lift does not pollute it; under 2 g nothing is saved and it returns to the
glass step; simulator shots are never saved; and a dropout saves nothing, as above.

**Hardware confirmation, 24 December — Start on zero works**

Rex ran **three hands-free shots** on the Robot with the Bookoo, using **Start on
zero** rather than pressing Start. All three worked.

This is the first confirmation on real hardware since the 20.x changes, which
touched `glass()` and therefore the live shot path and not only the simulator.

More importantly it closes the gap the adversarial reviewer identified. The review
noted that the app's own central claim was not quite met in code: `$('go').onclick`
meant a tap was still needed to begin, and pre-infusion was configured rather than
measured. Since 18.3 the countdown starts two seconds after the glass is zeroed and
steady, and that path is now **tested on a device, not reasoned about**. There is no
tap anywhere in the sequence.

What remains unverified on hardware: the **Timemore Dot driver**, which has still
never run against a scale by anyone.

**20.8 — a second view: plunger and glass**

Rex asked for a selectable screen that is not specific to the Robot and would suit
any plunger: two halves, the plunger going down and the shot glass filling up, with
millilitres, millilitres a second and the ratio.

**Control panel: View: lever / plunger.** Both views are driven by the same
`glass()` call, so whichever is chosen appears in a real shot exactly as it does in
the simulator.

**This is the view that tells the truth about travel.** The lever drawing sweeps
its arms the full 120 degrees over one shot, which overstates the real movement
about threefold. The plunger is scaled to the actual geometry instead: `BORE=57.8`
gives `MMG=0.3811` mm per millilitre against `STROKE=40` mm of usable travel, so a
34 ml shot moves it 30 per cent of the way down - measured in the run, and matching
13 mm of 40 by hand. The water below the piston shrinks by the same amount it
leaves, because it is the same liquid.

**Already live, and not new.** `#sg` was never demo-gated: the lever graphic has
always appeared during a real shot. It does not appear during **pre-infusion** -
`glass()` shows it only for `shot` and `done` - which may be what Rex is missing.
Worth confirming with him rather than changing on a guess.

**Tested** through the simulator: ml 3 to 34, flow tracking, ratio 1:0.2 to 1:1.9,
plunger 22.9 to 55.9 units, water height falling 110 to 77, glass rising 4.4 to
55.7 - all monotonic and in step. **Not tested against a connected scale**, which
this container cannot do.

**A harness failure worth recording.** Three test runs reported the view appearing
but every number stuck at zero, and I began looking for a fault in the feature.
There was none: the button that starts the simulator is `#play`, and I had been
clicking `#sim`, which does not exist. The clicks hit nothing, no shot ever ran,
and the zeros were correct. Listing the actual visible buttons found it in one
call. **A test that exercises nothing reports no failures.**

**20.7 — the glass and the levers move together**

Rex: "Assuming liquids dont compress then volume in g/s is directly proportional
to plunger movement... The volume and ratio of coffee filling up the glass must be
same as linear displacement of piston."

**The fault.** The level ran on `Math.min(1.12, w/full)` and the arms on
`Math.min(1, w/full)`. Identical until the target was reached, then they parted:
on any overshoot the arms stopped dead while the glass carried on filling. One
fraction now drives both, and the ratio between them is constant at every point.

**The arithmetic, for the record.** A 57.8 mm bore gives 2624 mm2, so one gram of
liquid is **0.381 mm of piston travel** and a 40 g shot moves the piston 15.2 mm.
The glass and the cylinder have different cross-sections, so the level rises a
different distance from the same volume - the constants differ, the proportionality
does not, and that is what the drawing now honours.

**An open question for Rex, not decided here.** Published figures for the Robot
conflict: the basket is given as 57.5 mm diameter and about 145 mL for coffee and
water together, while some sellers list an 80 ml reservoir. The most useful number
is an owner's measurement on home-barista: the portafilter is just under 60 mm
deep and the piston bottoms out around 18 mm from the bottom, so usable travel is
roughly 40 mm. **At 0.381 mm per gram a 40 g shot therefore uses about a third of
the available stroke, not all of it.** The drawing still sweeps the arms their full
120 degrees over one shot, which overstates the real movement roughly threefold.
Making it true would be a one-line change and a much less expressive animation.

**20.6 — a deeper wilt, and a grinder that settles**

- **The plant gives up further.** `scaleY(.82)` and 12 degrees against `.9` and 7,
  with the leaves drooping 30 degrees instead of 20.
- **The grinder stops shaking.** Rex: "good grinders dont vibrate that much.
  Maybes a second on starting only." The buzz ran `.12s` for **58 iterations** -
  just under seven seconds of continuous vibration through the whole grind. Now 8
  iterations, about a second, and the amplitude dropped from 1.2 px to 0.8. A
  decent grinder shakes as it spins up and then settles, which is what a Mazzer
  actually does.

**20.5 — the bean is visibly spat out**

Rex: "cant see the last bean actually leave the goats mouth. It shoud spit it out."

It left at `scale(.085)` - about eight pixels on a phone - so the moment of
ejection was a dot nobody could follow. It now leaves at `scale(.3)`, roughly
30 px, is held at the mouth for a beat, gets kicked up and outward before it
falls, and tumbles a full turn on the way down, landing upright so the split still
works. It still grows to full size as it lands, which is a cartoon cheat but the
one that lets a bean small enough to come out of a mouth become a bean big enough
to crack open and sprout.

**20.4 — the internodes elongate**

Rex: "It elongates central stem. Branches muve further appart and grow outwards...
Virtical distance between branches increases."

20.3 drew the stem correctly but left every node at its final height, so the
branches and leaves simply appeared where they would end up. Real growth separates
them: the stem lengthens between the nodes and the gaps open.

Each node now starts bunched near the base and rises as the stem draws - 26 px for
the lowest branch, 40 for the next, up to 58 for the top leaf, so the distance
between the branches opens out rather than being fixed. Measured across the draw:
the gap between the two branches goes from 3 px to 13 px.

**The technique that made this possible.** Each leaf needs three movements that
overlap - rise with the stem, unfold from its joint, then droop in the wilt - and
all three would be fighting over `transform`, which is what caused 20.3's leaves to
hang in mid-air. They are now split across the individual properties: `translate`
for the rise, `scale` for the unfold, `transform` for the droop. Three animations
compose instead of overwriting each other, and no fill-mode trickery is needed.

**20.3 — the stem extends, it does not swing**

Rex: "The stem should rize up and the leaves fold out. Its stem should lengthen
not swing upwards... plants dont swing the stem extends."

Correct, and the old growth was the wrong mechanism entirely. The whole `.bsh`
group was scaled on Y from `center bottom`, which stretches everything inside it -
the leaves grew tall and thin and then relaxed - and carried a rotation, so the
plant swung up like a lever arm.

Now:
- **The stem draws itself.** `pathLength="100"` on the stem and both branches
  normalises each path, so `stroke-dasharray:100` with `stroke-dashoffset` running
  100 to 0 extends the line from its base to its tip with no measuring. The
  branches follow as the stem passes them.
- **Each leaf unfolds from where it joins.** `transform-box:view-box` lets the
  transform-origin be given in viewBox coordinates, so every leaf scales up from
  its own attachment point rather than from its bounding box - 231,462 for the
  right leaf, 175,447 for the left, and so on. They open in sequence from the
  bottom up.
- **The group keeps only the wilt.** No growth scaling at all; `gbsh` is now just
  the droop.

**One fault on the way, caught by rendering rather than by measuring.** The leaves
carry two animations, the unfold and the droop. Both were given `both` fill, so
during the droop's delay it painted its own from-frame - full size, no rotation -
straight over the unfold's `scale(.04)`. Every leaf hung at full size in mid-air
while the stem was still half drawn. The droop is now `forwards`, which applies
nothing before it starts. Verified by leaf width: 2 px while the stem draws,
opening progressively, full size once it arrives.

**20.2 — the puddle, finally on the floor**

Two further faults, both created by 20.0's fix.

**20.1 — it vanished completely.** Rex: "No vomit at all on the ground." The
`.messw` wrapper held only an absolutely-positioned child, so it collapsed to zero
height, while `.sick` is 184 px tall from the goat image it contains. `top:195px`
then measured from a box 184 px lower down and put the puddle at **y=896 on an
844 px screen** - off the bottom of the phone. Fixed with `height:184px` on the
wrapper. Measured against the previous version: should be y=713, was y=896, now
y=712.

**20.2 — it sat on the caption.** Once visible and stationary it ran 712-740 with
"1 out of 5" starting at 727. That overlap was always there; it had simply never
been seen, because the puddle used to slide off before anyone could look at it.
Raised to `top:158px`, which puts it at the goat's hind feet and clear of the text.

**How 20.1 got shipped.** The 20.0 test printed the puddle's x position and its
opacity, and both were right: it had stopped travelling with the goat and it faded
on cue. It never printed **y**, and it never rendered a picture. An element can be
stationary, opaque and completely off the screen. The check matched the thing I had
changed rather than the thing that mattered, which is the same fault as 19.7's
scope and 18.8's single frame.

**20.0 — the vomit left with the goat**

Rex: "The vomit runs off with the green goat! Thats not very good."

`.mess` - the puddle on the floor - was a child of `.sick`, the goat's own
container, which slides off screen from 76% of its animation. So the puddle
inherited the exit and skated away with him. It had always done this; the herd
running past made it easy to miss.

The mess is now in its own fixed wrapper, `.messw`, which reproduces `.sick`'s
resting geometry exactly (`left:0;bottom:17%;width:230px` with the goat's standing
`translateX(calc(50vw - 150px))` applied statically and no animation). The puddle
keeps its original `position:absolute;left:173px;top:195px`, so it lands in
precisely the same spot and then stays there. Verified: the goat travels from
x=45 to x=420 while the mess holds at x=218.

**A second fault, created by fixing the first.** Standing still, the puddle now
faded out at 12.6 s while the goat was still halfway through walking off - which
only looked acceptable before because it was leaving with him. The fade was
extended from 80% to 96% of the sequence, so it now empties as he goes rather
than in front of him.

That is Rex's own observation operating again: correcting one thing altered the
program and created another. Caught here only because the test printed the mess's
opacity alongside its position, rather than just checking it had stopped moving.

**19.9 — the running herd is gone**

Rex: "Id get rid of all the running goats except the one that goes green. If you
do dont forget alu the timers alter."

The eleven running goats were `<div class="run">` elements built by `herd()` from
a `HERD` array. The goat that shakes, spits and stains the cup is part of the main
drawing, not one of the runners, so removing the herd leaves the spit, the stain,
the crack and the sick goat untouched. Removed: the call, the array, the builder,
and the herd's own sounds - six bleats and the hooves.

**A fault found while reading, not by testing.** The herd's timings were inline
styles written from a JS array (`animation-delay:${d}s`), so **19.7's retime never
touched them**. The runners were still scheduled 4.8 s to 10.5 s against a sick
goat that had moved to 7.2 s, and had been overlapping him since that version
shipped. Removing them settles it, but the lesson is 19.7's again, one layer
further out: the scene's timings live in CSS rules, in `GOATS()`, **and** in inline
styles generated by JavaScript. Three places, and 19.7 checked one.

**And an error made during this change.** The regex that removed the `HERD` array
cut from `HERD=[` rather than from `const HERD=[`, leaving a dangling `const` in
front of the next declaration. The entire script stopped parsing. Caught by the
syntax check before it was committed, but the app was broken on disk for a couple
of minutes.

Two consequences for Rex to judge: the scene now opens with about 1.5 s of still
picture before the first event, which the runners used to fill, and the hooves and
herd bleats are gone from the soundtrack.

**19.8 — the sound did not move with the pictures**

Rex, straight after 19.7: "the vomitting sound isnt synced to the green goat."

19.7 retimed the CSS and nothing else. The goat scene's sound is scheduled
separately, on the Web Audio clock, as absolute offsets in `GOATS()` - so every
cue stayed where it was while the animation moved three seconds earlier. The
vomit was the obvious one; the shake bleat, the splat and the cup smash were all
adrift too.

Each cue pairs with a CSS rule, and the pairs are now back together:

| cue | picture | was | now |
|---|---|---|---|
| bleat | `.shk` | 3.10 | 1.80 |
| splat | `.spat` | 4.35 | 3.05 |
| vomit | 2.55 s into `.sick` | 12.75 | 9.75 |
| smash | `.cupg` + 0.02 | 16.77 | 13.77 |

The herd bleats moved with the opening, and the two that would have landed on
top of the sick goat were dropped rather than shifted into his scene. The hooves
were shortened from 5.6 s to 3.7 s so they stop when the herd does.

**The lesson is the scope one again, a step further out.** 19.7 asserted that
only `#god` CSS rules had changed, and that was true and not sufficient: the
scene is driven by two clocks, and only one of them was in the file I checked.
Retiming the goat scene means retiming `GOATS()` in the same change.

**19.7 — three seconds out of the front of the goat scene**

The scene ran 26.5 s and most of the slack was at the start. Two quiet stretches
carried nothing but the herd looping on the spot: 0 to 2.85 s before the first
event, and **7.9 to 10.2 s, completely dead**, between the splash settling and
the sick goat arriving.

- the opening incident pulled 1.3 s earlier, so it starts at 1.55 s
- everything from the sick goat onward pulled 3 s earlier, closing the dead
  patch but keeping a 0.6 s breath before he appears
- 29 delays moved; the sick goat's own 6.4 s is untouched, and so is the whole
  cup-to-wilt sequence

**26.5 s to 23.5 s, with nothing removed.**

**One mistake, caught by checking rather than by luck.** The rewrite was done
with a regex over `animation:` shorthands, and it matched the whole file rather
than the `#god` rules - it moved `#art .fade` from 4 s to 2.7 s, which has
nothing to do with the goat scene. Restored, and then every changed rule was
diffed against the previous file to confirm that only `#god` selectors moved.
A bulk edit over a stylesheet needs its scope asserted, not assumed.

**19.6 — the bean sits in the puddle**

Rex: "the bean should be in the puddle or else its floating on air."

It was landing with its underside at about y562 while the puddle's top edge is
near y571 - a nine-unit gap, enough to read as hovering. The landing drops 16 px
further, so the lower half rests in the pool. The stem start moved down with it,
from y548 to y562, to stay inside the lower half and hidden until it rises
through the split.

Terminology, Rex's point and he is right: **the goat scene**, not "a grade 1
scene" - the latter reads as though the scene carries a grade. A **1** is the
rating on a shot.

**19.5 — the bean is a seed**

Rex: "the bean has to fall all the way down to the point where it cracks open and
the coffee plant grows out of the bean through the crack... beans are seeds for
new plants."

Which is simply true, and it makes the sequence correct rather than decorative.

- **It falls the whole way.** The landing moved 26 px further down, onto the
  ground above the puddle, instead of stopping in mid-air.
- **It splits along its own fold.** The bean is now two paths meeting at the
  seam that was already drawn on it - the line real beans split along. At 18.5 s
  the upper half tips up and to the left and the lower half settles; both stay.
- **The plant comes up through the gap.** The stem starts at y548, inside the
  lower half, so it is hidden until it rises between the two pieces. The bean no
  longer fades out: it is the seed, so it remains.

**One retime.** The plant first started at 18.95 s while the halves were still
parting (18.5-19.7 s), and the two movements read as a single muddle - leaves
coming through a bean that was still opening. The seed now finishes opening and
the sprout follows at 19.65 s. Two events in sequence are legible; the same two
overlapping are not.

A grade 1 scene now runs 26.5 s.

**19.4 — the brown disc flying out of the cup**

Rex: "theirs a weird brown disc from the cup above the plant when it breaks up."

The shatter had eight shards. Seven were cup wall in `#b8a78c` and `#a8977c`.
The eighth was the **coffee surface**, `#4b4a26`, kept as one intact lens shape
and thrown **upward** - `--y:-40px` against the others' +96 to +210 - with only
26 degrees of spin. So the liquid left the cup as a rigid plate and hung in the
air above the plant. Removed. The surface inside `.cupg` still fades with the
cup, and the puddle and drips below already carry the spill.

Worth noting how long it survived: the shatter was built at 16.6, the goat scene
has been looked at dozens of times since, and two outside reviewers watched the
animation. Nobody caught it. Rex did, on a phone, at a glance.

Also a note on diagnosing it. `.cupg` reported `opacity: 0` while the disc was
plainly on screen, which looked impossible and cost two wrong turns. The trap:
`getBoundingClientRect()` returns geometry for elements that are not painted at
all, so a "visible" test built on box height is worthless. `elementFromPoint`
down a vertical line through the artefact named the culprit in one call.

**19.3 — the disc behind the plant**

Rex: "the circle around the coffee plant is a different green to the areas
around it."

The glow under the bean and bush was a flat circle - `#a8bf6e` at `opacity .16`,
hard edge, 74 units. The goat scene's background is a radial gradient from
`#5d6a4d` to `#1f2719`, so a flat wash could only match it at one radius and
showed its outline everywhere else. Nothing was going to fix that by picking a
better single colour.

It is now a radial gradient of its own, `#ggp`, from 20 per cent at the centre to
fully transparent at the rim, widened to 96 units so the fade has room. No edge
at any radius, and it no longer depends on what is behind it.

**19.2 — Auto start says what it is**

The 18.3 option to begin without a tap was there but hard to find: its button
read "Press start to begin" when off, and with it on the ready screen still said
"Tap Start". No change to how it works, and it is still off by default.
- The control panel button now reads **Auto start: yes / no**.
- With it on, the ready screen says "Starting by itself. Hands on the levers."
  Start stays as **Start now**, in case the glass does not settle on nought.
- **Tested by replay, not yet live**: two real shots from Rex's log of
  23 December ran back to back from dosing cup to saved shot with no taps, on a
  stand-in scale that zeroes when told. Connecting the scale is still a tap.
- **Countdown length matters more with it on.** In both shots a small knock came
  9 to 10 s after the glass was zeroed. If that is hands taking the levers, 8 s
  suits better than 5 s. Two shots only, cause not confirmed.

**19.1 — the black box over the graph, and two false readings**

All three diagnosed by replaying Rex's own scale log, reading for reading,
through the app in a headless browser with a stand-in Bluetooth scale. 19.0
reproduced each fault at the same logged second.

- **The menu panel covered the graph during every real shot.** 17.9 made `#sim`
  sticky while a shot is live, believing Finish and save was inside it. It is
  not: `#fin` is in `#app`. So the change pinned Browse my shots and Control
  panel over the chart and left Finish below the edge, the reverse of its
  purpose. `#sim` is now hidden while live, the chart takes the remaining
  height, and Finish sits under it on screen (checked at 412 x 760 and 660).
  Scale trouble, which that panel used to report, now shows in the phase band.
- **Save and start next shot is no longer sticky** on the finished screen. It
  covered the same graph. It is now below the grade and comments.
- **A knock on the levers ended a shot at 5.3 g.** A bump in pre-infusion read
  as about 7 g and set `M.top`; the real pour sat below that false peak, so the
  moment it passed 5 g the app decided nothing had risen for 3 s and finished.
  The pour went on to 52.8 g. A weight that falls back by more than 1 g now
  resets the peak, and one that falls back to nought clears the first drip.
- **Lifting the cup before the beans added a second cup.** About 4 g was left on
  the tray, and with the cup off that passed for "zeroed by hand, beans in", so
  83.2 g was added to every later reading. It now also needs the display itself
  to be above nought, which it cannot be with a zeroed cup lifted off.
- Not yet run on the real phone. The knock still showed as a spike on the graph
  until 21.7.

## Earlier: version 19.0, 22 December 2026

**14.3 — pre-infusion could not be escaped, and could not end**
Rex found the simulator stuck in pre-infusion, the countdown frozen at 7 s,
with no way to reach anything else on the screen. Two separate faults.
- **No exit.** `back` is hidden during `cup`, `pre` and `shot`, and `fin` only
  showed in `shot`. So `pre` had no control at all: if the state stalls there,
  the only way out is reloading the page. Finish and save now shows during
  pre-infusion too.
- **The end of pre-infusion was timed off the scale.** The transition fired
  from `t` on the last point of the trace, and the on-screen countdown and
  seconds read from the same point — so if the trace stopped arriving, the
  countdown froze and pre-infusion never ended, which is exactly what the
  screenshot showed. A watchdog in the tick now moves to full pressure from
  the wall clock, `cfg.pre + 0.6 s` after `M.t0`, whatever the scale is doing.
- Root cause of the stalled trace still unknown. The watchdog makes the
  symptom survivable rather than explaining it.
- **Correction, 22 Dec, 22:55.** The claim that a headless browser stalls the
  simulator at Grind, which stood here all day, is wrong. Headless Chromium
  drives the simulator the whole way to Full pressure and on to a finished
  shot; it was done repeatedly through the 16.x and 17.x work to time the
  animations and measure the pour. An outside reviewer read this line, took it
  at its word and read the source instead of running the app, which cost that
  review its hands-on half. A note saying something cannot be tested has to be
  retested before it is trusted, or it quietly decides what nobody checks.

**19.0 — the Ge'ez vanished after the first viewing**

Rex: "The ethiopean for Kaldi has gone!" He was right, and it was mine.

The goat art is injected fresh every time the dialog opens. `setKaldi` latched a
`geezSet` flag the first time it ran, so the **first** viewing got ካልዲ and every
later one got a brand new element that nothing ever touched - showing the Latin
fallback. Reproduced before fixing: viewing 1 ካልዲ, viewing 3 KALDI.

Now only the font test is cached, since that cannot change within a session, and
the text is applied on every opening. Verified across repeated viewings.

**This is the third bug of the same shape in this project**: `pickGhost` threw
and left Restore silently dropping photographs; `setKaldi` first marked itself
done before the element existed; and now a latch that assumed the element
persists. All three were silent - nothing errored, the feature was simply absent,
and in two of the three the first run worked, which is the worst case for
noticing. When something is applied to injected markup, test it twice.

**18.9 — the plant takes its time giving up**

The wilt had 1.25 s of the bush's 3.3 s, which read as a snap rather than a
collapse. The bush animation is now 5 s: the growth keyframes were re-timed as
percentages of the longer run so they still land at the same wall-clock moments,
and the collapse gets 2.9 s. The leaves droop over 2.9 s instead of 1.5 s.

It also bends further than before - 8 degrees and `scaleY(.88)` against 4 and
`.94`, with the leaves at 22 degrees. That was unsafe at 18.6 because a deep
wilt folded the plant behind the bean and it vanished; since 18.8 the bean fades
out before the wilt starts, so there is nothing left for it to hide behind.

A grade 1 scene now runs **24 s** rather than 22, because the dialog has to stay
open long enough to see it happen. Rex: "I dont care about length pressing it is
voluntary."

**18.8 — the bean hands over to the plant, and the writing gets a clear band**

- **The bean is much smaller and plainer.** Scale 1.18 down to 0.66, and the
  highlight ellipses, speckles and shine are gone - at the size it is now the
  detail was mud. Outline, the fold along its length, one bite, one drip.
- **It fades out as the bush grows**, from 18.8 s over 1.5 s, shrinking slightly
  as it goes. The bean becomes the plant rather than sitting under it. A separate
  wrapper group carries the fade, because the bean already has its sway
  animation and one element cannot run two animations on the same property.
- **The stem now reaches the puddle.** With the bean faded out the stem began in
  mid-air where the bean used to be.
- **The writing was unreadable.** Both cracks and all three drip stains crossed
  the band the name sat in. The stains are shortened, the two pooled marks moved
  up, the cracks pulled to the sides and shortened, and the name dropped to
  y532 - the lower face of the cup, below everything. Checked at 8 s, when the
  cracks and stains are fully drawn, not just at the start when the cup is clean.

**18.7 — Kaldi on the cup**

The cup now carries the goatherd's name incised in its face, between the stains,
inside the group that shatters - so it is readable for the first sixteen seconds
and goes with the cup.

It is written in **Ge'ez**, the writing system of Ethiopia, where the legend is
set: the three characters ka-l-di. Two things about that:
- **If the device has no Ethiopic font it falls back to "KALDI" in Latin.** The
  element ships with the Latin spelling and is only swapped if the glyphs are
  proven present, so an empty tofu box can never reach a user.
- **The detector took two attempts.** Comparing one Ge'ez character against a
  private-use code point was wrong: a tofu box and a real glyph can be the same
  width by chance, and here they nearly were. It now measures three characters
  and checks that they differ from each other - tofu boxes are all identical.
- **The call ran too early.** The goat art is injected when the dialog opens, so
  the first version looked for an element that did not exist yet and, worse,
  marked itself done so it never retried. It now only latches once it has found
  the element.

**Verified, 23 December**: an Ethiopian national read it and confirmed the
spelling is correct, and recognised it independently - Kaldi's Coffee is a
well known chain in Ethiopia, so the name is in everyday commercial use there.

Historical note for the instructions, since the story is going there: the
goatherd is **unnamed in the earliest account**. "Kaldi" appears to be a
twentieth-century invention propagated by William Ukers, and the tale itself was
first written down by Antoine Faustus Nairon centuries after the supposed events.
Different tellings make him Ethiopian or Arab.

**18.6 — the spat bean grows something**

The sick goat's chewed green bean lands at about 18.1 s. From 18.45 s a stunted
coffee bush now grows out of it - yellow-green going brown at the leaf edges,
two cherries that never ripened, dripping the same slime as the bean - and from
20.3 s it wilts. All of it fits inside the scene's existing 22 s, so the
animation is no longer than it was.

Three passes to get it right, each caught by rendering frames rather than by
reasoning:
- **It grew into the goat's tongue.** The first stem reached y390 and the goat's
  head hangs directly above. Shortened to y416, which suits "stunted" anyway.
- **The side leaves hid behind the bean.** The bean's top edge is near y473 after
  its 1.18 scale; leaves below that line are occluded, so the bush read as
  sprouting from behind the bean rather than out of it. Every leaf now clears it.
- **The wilt was a collapse.** `scaleY(.84)` with 26 degrees of leaf rotation
  folded the whole plant flat into the bean and it disappeared. Rex asked for
  "wilts a bit": now `scaleY(.94)` and 15 degrees, which droops and stays visible.

The `both` fill-mode trap applies here as it did to the shards: the 0% frame is
painted through the whole delay, so the bush starts at `opacity:0` and jumps
visible at 2%.

**Who hands-free is actually for** (Rex, 23 December, and it settles the build order)

A **twin-arm** lever occupies **both hands** at once. That is the only common
lever form that does. A single-post lever takes one hand, and so does a spring
lever - the other hand is free to touch a phone.

So the app's central feature is not a convenience on a twin-arm machine, it is a
necessity: there is no hand left to tap with. On every other form the honest
answer to "why not just tap the screen" is that you could. Both outside reviewers
raised that objection and neither of us had this answer to it; it holds exactly
for twin-arm and nowhere else.

Two consequences:
- The audience is narrower and much better defined than "lever users".
- The **single-post graphic is the expensive one to draw and the least useful**,
  because its owners need the feature least. Build the cheap twin-arm variant
  (knobs off, arms convex outwards, silver - reuses the existing geometry and the
  existing 120 degree sweep) and a neutral option. Defer single-post until
  somebody asks.

**18.5 — the animation is earned**
- A one or a six shows its animation on **your own shots only after 100 logged
  shots**. The simulator shows it any time, to anyone, from the first minute.
- The count only goes up. `cfg.tot` is incremented on every real save and seeded
  from the length of the log, so deleting shots does not undo the progress and
  nobody already using the app is sent back to zero.
- The switch reads `Celebrations on (37/100)` until it opens, so there is
  something to reach. What unlocks is never named - an incentive needs a number,
  a surprise needs the rest kept back.
- Why it is right rather than merely cautious: a beginner grading their own early
  shots badly never meets the goat, which was the whole of the manufacturer
  objection, and anyone evaluating the app meets it in the simulator by choosing
  to. It is also, in the app's own terms, about the **beans** - the sick goat
  chews and spits a diseased green bean. A one is bad coffee, not a bad barista,
  and the animation always depicted it that way.
- **Tested**: 3 logged (hidden), 99 (hidden), 100 (shown), and 5 logged with a
  carried count of 140 (shown). The simulator stays reachable with an empty log.

**18.4 — what to tell an iPhone or iPad owner**
- No browser on iOS or iPadOS has Web Bluetooth. Safari does not, and Chrome and
  Edge there are WebKit underneath, so they inherit the gap. Safari on **macOS**
  has none either - a Mac needs Chrome. The old message said "Use Chrome on
  Android or on a computer", which is true and useless to someone holding an
  iPhone.
- The message now names **Bluefy** (a free App Store browser that carries its own
  Bluetooth stack) on iOS and iPadOS, and warns that shots logged there stay
  there, because its storage is its own and not Safari's. The `iOS()` test is a
  user-agent check plus touch points, since an iPad reports itself as a Mac.
- Our `requestDevice` filters are `namePrefix` and `services`, which is the form
  Bluefy handles; the known Bluefy filter bug is with `manufacturerData`, which
  we do not use. Not proven on a device - nobody has run this on an iPhone.
- **Tested**: the detection only, across four user agents (iPhone true, iPad
  posing as a Mac true, real Mac false, Android false). The message itself is a
  string swap inside a branch I can read but could not drive from the test
  harness - `$('con')` consumes its first click leaving demo mode, and the
  branch did not fire on the second either. Unverified end to end.

**18.3 — two switches the outside reviews asked for**
- **Starts on zero.** Off by default. With it on, the countdown begins two
  seconds after the glass is zeroed and steady, with nothing to press - the
  only tap in the whole sequence goes. It is a choice rather than the default
  because starting on its own takes away the moment you pick, and 14.3's note
  records why the tap was wanted: getting from a zeroed glass to pressure takes
  longer than the countdown.
- **Celebrations off.** A one or a six is still recorded and still carries its
  stamp in the file; it simply does not take the screen for twenty seconds. A
  reviewer playing a lever manufacturer's product lead would not co-brand
  anything that animates a drooling goat at a customer who has just rated their
  own shot badly, and said so at length.
- **A bug in my own first attempt**: `cfg.show` does not exist until the switch
  is first touched, and `!undefined` is true, so the first tap turned
  celebrations **on** rather than off. On is now anything that is not an
  explicit `false`. Checked through a full cycle: default on and the animation
  plays, one tap and it does not, tapped back and it does, with the grade
  recorded every time.

**18.2 — an untimed shot no longer invents a second**
Found by an outside reviewer playing a lever manufacturer's product lead, and
confirmed here. Saving a by-hand shot without running the timer stored
`time:Math.max(1,Math.round(mnEl))` - and with `mnEl` at 0 that is **1 second**.
The record then headlined **36.0 g/s** for an 18 g to 36 g shot, a physically
impossible flow rate shown as a headline figure, which also fed the sorting and
the grinder statistics.
- `time` is now 0 when the timer was never run. The record shows **"not timed"**
  instead of a fabricated duration, and the average flow shows a dash rather
  than a number derived from a time that does not exist.
- A by-hand shot that *was* timed is unchanged; checked both in the same run.
- The reviewer also reported the Restore button clipped at 390 px. Not
  reproduced: with four buttons in that row its right edge is 372 against a
  390 px screen. Left alone.

**18.1 — the curve can leave the app**
The CSV export had seventeen columns and not one of them was the trace, so the
shape of a pull could only leave inside `crematrace-backup-*.json`, which nothing
but this app reads. Both outside reviewers raised it independently.
- **Export curves** writes `crematrace-curves.csv`: one row per reading, with
  Shot, Date, Started, Coffee, Grind, Seconds, Grams and Flow g/s. A 30 s shot
  is about 300 rows. It opens in any spreadsheet.
- Shots typed by hand have no trace and are skipped, with a message saying so
  rather than writing an empty file.
- A separate button rather than two downloads from one tap, which browsers block.
- **Caught while testing: the two files could not actually be joined.** The main
  export had no shot id at all - its first column is the date - so the curve
  file's `Shot` column pointed at nothing and the message promising a join was
  wrong. The id is now the **last** column of the main export: appended, not
  inserted, so every one of the seventeen existing columns keeps its position.
- Verified: main export unchanged at 17 original columns in their original order
  plus Shot at the end, curve file 300 rows for a 300-point trace, and the two
  ids matching across the files.

**18.0 — two promises the app was not keeping**
- **The simulator could write a real shot.** It says "Nothing is saved here",
  and "Continue without a scale" was never added to the list of controls hidden
  under `body[data-demo]`. Tapping it from the demo opened the hand-shot dialog
  and saved a genuine record into the real file. Now hidden in both demo states.
  Measured: not visible during the run or at the finish screen, and a full
  simulated shot leaves the file with nothing in it.
  - Only `#noscale` is hidden, not `#tofile` and `#topanel` as the review
    suggested. Those two only navigate; hiding them would take away the way out
    of the demo for no safety gain.
- **The coffee-name bar was live during a pull.** `#bean` was
  `pointer-events:none` only under `body[data-demo]`, never in the real app, so
  during a shot a full-width button sat across the top of the screen whose
  action is to scroll 1,500 px away to a form. An accidental palm could do the
  one thing the app exists to prevent. `body[data-live]`, added in 17.9, now
  covers it too. Measured: `auto` with no shot running, `none` while one is live.

The reviewer had filed the second of these as speculation and hedged it, then
withdrew the hedge; the first it had ranked below a layout complaint. Both were
real, and both were one line.

**17.9 — the screen irritations**
From the outside review, after its own re-examination narrowed two of them.
- **Finish and save is on the screen during a shot.** It measured 818-866 px in
  an 844 px viewport, so the lower half of the only control was below the edge
  and `#back` is hidden in `pre` and `shot`. `#sim` is now sticky to the bottom
  while a shot is live (`body[data-live]`, set in `picture()`), and the button
  measures 648-696. This matters more since 17.8, not less: the button now
  actually does something in pre-infusion.
- **The splash no longer holds the way in for 4.2 s.** 1.2 s, measured at 1.6 s
  to usable against 4.7 s before. There was nothing on screen saying a tap would
  skip it.
- **Every weighing step shows its own instruction again.** `picture()` hid the
  hint on any step that had artwork, so screen one was a heading, a drawing and
  nothing that said what to do - "It zeroes itself when the weight settles" was
  written and never shown. The hint now hides only while the shot is running,
  where looking at the screen is the thing to avoid. Checked across all six
  weighing steps.
- **The covered chart was the simulator only, and the reviewer withdrew it.**
  `#sim` is sticky under `data-demo=on` and an ordinary static block otherwise,
  so nothing overlaps in the real app; verified. It had been ranked 4th of 30,
  above the undo data loss. Rex said at the time he did not think it was a
  problem and he was right. Reserving the bar's measured height did not raise
  the chart either, so the demo now simply scrolls to the chart when the shot
  finishes.

**17.8 — Restore was destroying every photograph**
Found by an outside review, confirmed here before changing anything.

`pickGhost()` was deleted when ghosting became opt-only. **Three calls to it
survived and it is defined nowhere**, so each one threw a `ReferenceError`.
- The worst is `$('rsf').onchange`, **Restore**. The throw landed between
  `cache()` and the loop that reads photographs out of the backup. So shots were
  written to storage, the screen never redrew, no message appeared, and **every
  photograph in the backup was silently discarded**. `$('bk')` base64s each one
  into the file; restore never reached them. The backup was honest and the
  restore threw them away, on the one path a user only reaches when something
  has already gone wrong.
- The same throw fired on `bin()` when deleting the shot currently ghosted, and
  on simply typing a coffee name into Beans and recipe, which skipped `list()`.
- Fixed by removing all three calls, since the behaviour they served was
  deliberately retired; the `bin()` site now clears the ghost directly.
- Proved by running it: wiped `localStorage` and deleted the IndexedDB store,
  restored a backup holding 2 shots and 1 photograph, and got "Restored 2 shots
  and 1 photo", two cards, the picture back in the database and back on its shot,
  with no page errors.

**Finish and save during pre-infusion**, written up as done in 14.3 and never
done. The visibility changed; `$('fin').onclick` still read `if(M.s==='shot')`.
Now `'shot'||'pre'`. Verified by reading, not by running: exercising it needs the
real scale path. Note that with under 2 g in the glass `finish()` returns to the
glass step rather than saving, which is the sensible outcome but is not what the
button says.

The lesson both of these share: a line in this file saying something was fixed is
not evidence that it was. 14.3 recorded a fix that was half-applied, and nine
versions shipped over a `ReferenceError` on the recovery path because the testing
was all in the simulator and none of it in the file.

**17.7 — a halo you can actually see**
17.6's halo was invisible on the phone, confirmed on 17.6 rather than a stale
cache. A 1 px ring at 38% and a 9 px glow at 22% read on a desktop screenshot
and vanish in the hand.
- Now a 2 px ring at 50% and a 14 px glow at 55%, going to 90% and 75% when six
  is the chosen grade, with the border and the numeral itself in gold. Still only
  a warmth around an ordinary button, but one that survives daylight.
- A lesson for anything subtle: a screenshot at device-scale 3 flatters a faint
  effect. If it is meant to be noticed on a phone, it has to be stronger than it
  looks right on a monitor.

**17.6 — the sixth grade keeps its secret**
The sixth button carried a small picture of the chalice, so anyone could see the
goddess before ever earning her. It is now an ordinary **6**, the same size as
the rest of the row, with a subtle gold halo: a one-pixel ring at 38% and a 9 px
glow at 22%, both brightening when it is the chosen grade. Nothing on the button
says what happens when you press it.
- The record is where the pictures live now, and both stamps are unchanged: the
  chalice on a six, "Blessed by the goddess", and the horned goat head on a one,
  "Rejected by the goats". Checked both still render on a graded shot.
- The grade row is six equal buttons again; the sixth used to be 1.15 times the
  width to fit the picture.

**17.5 — the goat spits the bean out**
The bean is no longer simply revealed where the cup stood. It leaves the goat's
mouth as a speck, falls the ninety-eight units to the floor, lands flat, and
then swells to full size.
- The reveal group is split in two. `.pud` holds the halo, the pool, the drool
  and the slime, and fades in once the bean has landed. `.fly` holds the bean
  itself and carries the whole journey in one `gfly` keyframe set: tiny and
  invisible at the mouth, visible as it drops, squashed to a fifth of its height
  on impact, a small bounce, then out to full size.
- The geometry is measured, not guessed: the mouth sits at y 384 in the frame
  and the bean's resting centre at y 482 after the 30-unit lift from 17.4, so
  the travel is exactly 98 units.
- The slime and the rocking now wait until it has swollen - 18.3 s rather than
  17.8 s - and the show runs to 22 s.
- Measured through one run, timed from the dialog opening: height 6 px at the
  mouth at 16.74 s, falling through y 484 and y 523, flat at 5 px on landing at
  17.64 s, 17 px at 17.80 s, full 75 px by 18.12 s, with the pool fading in
  behind it from 18.12 to 18.60 s.
- Worth remembering for the next one of these: the first attempt looked like
  nothing had changed because the test clock started after a retry loop, about
  1.4 s late, so the flight had already finished before the first sample. The
  pool's own fade gave the offset away.

**17.4 — the slime runs**
- **Goats quieter again**: bus gain 0.53 to 0.35, roughly a third of the
  original.
- **The drips run more than twice as far**, 19 px to 42 px, and stretch while
  they do it: the keyframes now pull them to two and a third times their height
  on the way down and let them flatten as they land, which is what makes it read
  as slime rather than water. The whole reveal is lifted 30 units so there is
  frame to run into, and the pool below it moved down with it and widened.
- Checked that nothing is cut off: the slime reaches screen y 611 against a
  frame bottom at y 719, 108 px clear.

**17.3 — the pour stops when the flow does**
- **The pour was never allowed to go quiet.** Its level was
  `0.62 + flow x 0.14`, so with no flow at all it still sat at 62% - which is
  why the pouring carried on after the shot had stopped running. It is now
  `0.3 + flow x 0.54`, forced to zero below 0.08 g/s, and `pourVol`'s 80 ms ramp
  takes it down rather than cutting. Measured through a simulated shot: 0.11 at
  1.3 g/s and above, 0.051 at 0.3 g/s, 0 when the flow stops.
- The same curve now applies to the pour under a **replay**, driven from the
  replayed flow, so it dies with the trace instead of stopping dead.
- **Goats quieter again**: bus gain 0.8 to 0.53, a third off what 17.2 played
  and a little under half the original.
- **Dripping pinned to three seconds.** The drops were on an infinite loop and
  ran for 4.1 s until the dialog closed. The first now runs twice and the other
  two once, from 17.8 s, all landing by 20.8 s; the show closes at 21.5 s so the
  bean sits still for a moment at the end. Measured: 2.7 s of visible dripping.

**17.2 — smaller bean, drips, quieter goats, a softer cue**
- **Bean down from 1.32 to 1.18 scale**, and three yellow-green drops now form
  on its underside, swell, stretch and fall into the puddle, staggered about a
  second apart on a 2.8 s loop. They sit outside the `.bn2` group so they do not
  rock with the bean.
- **The goat run is a fifth quieter.** Its output bus gain is multiplied by 0.8
  at the point the show starts; the goddess is untouched, since they share
  `bus()` and only the goat branch is scaled.
- **The end-of-pre-infusion cue is no longer piercing.** `BEEPX` multiplies every
  beep by three to get above a phone speaker's weak end, which put that cue at
  **3750 Hz** - squarely where a beep hurts. `beep()` now takes a `soft` flag:
  the pitch multiplier drops to 1.08, so the same call lands at **1350 Hz**; the
  attack lengthens from 12 ms to 50 ms, the tail becomes an exponential decay
  rather than a hard ramp, the level drops to 85%, and the whole thing goes
  through a low-pass at 1.7 times the fundamental. Applied to the real cue and
  to the watchdog that stands in for it. Every other beep is unchanged.

**17.1 — the goddess works the levers**
Both of her arms, with the coffee branch in each hand, now rise and fall about
the shoulder on a 3.6 s cycle, five degrees either way, eased at the turns. They
move together rather than alternately, which is how a lever machine is actually
pulled.
- **SMIL, not CSS.** She lives inside the `#chal` symbol, which is drawn through
  `<use>`. CSS cannot reach into a `<use>` shadow tree for a non-inheritable
  property like `transform`, so a class on the arms would have done nothing. An
  `<animateTransform>` placed inside the symbol is cloned into every instance
  and runs. The mirrored arm carries the same values: mirroring the rotation
  about the mirrored centre makes both hands rise together.
- It therefore animates wherever `#chal` is drawn, the small stamp beside a
  six-rated shot included. At that size it is barely perceptible and does no
  harm.
- Checked by injecting a bare `<use href="#chal">` into the page and sampling
  four frames across one cycle: every pair of frames differs, and the branch
  tips visibly rise and fall.

**17.0 — a seamless pour, and a quiet replay**
- **No beeps on a replay.** Watching a shot back is not pulling one, so the
  three cues are gone from `replay()`: the pre-infusion double, the ease-off
  triple, and the single at the end. The phase label still changes at exactly
  the same moments, and the pour still plays underneath. Checked by reading the
  function: no `beep` call remains anywhere in it.
- **The pour loops inside its own body.** An `<audio loop>` wraps to 0, back
  through the clip's fade-out and fade-in, so it dipped to near silence every
  38 s. The clip is now decoded once into an `AudioBuffer` and played through
  an `AudioBufferSourceNode` with `loopStart` and `loopEnd`, which loops sample
  for sample with no gap. The `<audio>` element remains as the fallback if the
  decode fails, and the flow-following volume is mirrored into a `GainNode`.
  - **Loop points were chosen by measuring, and the first pair were wrong.**
    1.2 s and 36.8 s looked sensible, but a per-second profile shows the clip is
    strong to about 14 s, tapers, and fades from 28 s - so 36.8 s sat at an RMS
    of 0.0015 against a body of 0.0136, deep in the fade. Searching for the
    best-matched pair inside the strong region gives **1.7 s to 12.3 s**: 0.0177
    either side of the join, 0.1% apart, and a splice step of 174 against the
    clip's own median step of 126. Nothing to hear.
  - A 10.6 s loop of pouring water has no audible period.
  - `fetch` is blocked under `file://`, so the first test could not exercise this
    at all and quietly fell back to the element. Verified over a local HTTP
    server instead: the audio element stays paused through the shot while the
    pour plays, which is only possible via the buffer source.

**16.9 — chewed and spat out**
The bean is no longer merely diseased: it has been in the goat's mouth. One
deep bite out of the right end, the body pushed out of shape and lopsided, the
fold running the length of it, bruise blotches, dark specks, and a shallow wet
puddle under it with a drool strand running off to one side.
- Three rounds to get there, drafted on a standalone page rather than by sitting
  through the eighteen-second goat run each time.
  - Sawtooth edges read as a cartoon mouth, not a bite.
  - A nick off the top read as an apple stalk, and a crease across the middle
    split the body into two lobes: the whole thing became a bitten apple core.
  - Bean proportions, wider than tall, with the fold along its length and a
    single concave bite, read as a chewed coffee bean. That is the one in.

**16.8 — four corrections**
- **The goat's cup was in pieces from the first frame.** The shard group runs
  with `animation-fill-mode: both` and a 16.75 s delay, so the backwards fill
  painted its 0% keyframe - `opacity:1` - for the whole wait, straight over the
  intact cup. The CSS `opacity:0` on the class never stood a chance against it.
  0% is now `opacity:0` with a step to 1 at 0.1%. The cup is whole until the
  shards are thrown, and the cracks draw in as they always did.
- **The bean lies on its side and looks ill.** Redrawn horizontal, on a lumpy
  outline rather than a clean ellipse, with olive and khaki blotches, four dark
  specks and a wavering crease. Scaled up by a third so the crease reads as a
  bean rather than a blob, with the halo widened to match.
- **The pour stopped before the shot did.** `loopSnd` passed `k!=='pour'`, so
  the pour was the one looping sound not allowed to loop, and the clip is 38.0 s
  against shots that run longer. It now loops like the others; `loopSnd(null)`
  and `stopAllSnd` already stop it.
- **The drops land on the yellow prompt.** The fall distance is now measured
  from the basket's bottom to the top of `#phase` at spawn time, and the run is
  a fraction of the prompt's own height, so each drop lands on it and streaks
  down it rather than past it. They also hold off until the last 3.2 s of
  pre-infusion instead of starting at the first trace of liquid.
  Measured: prompt spans y 333-399, first drop with 4 s left on the clock, and
  10 of 15 sampled positions on the prompt itself.

**16.7 — the first drops leave the drawing**
In the simulator's pre-infusion, drops now fall out of the bottom of the basket,
land on the banner and the numbers below it, flatten, and run down the screen
before fading. They are real DOM elements over the page, not part of the SVG,
which is what lets them cross onto the interface.
- Spawn point is read from `#pf`'s own rectangle each time, so they leave the
  basket wherever it sits, not a hard-coded position.
- **Rate follows the simulated flow**: chance per 300 ms tick is
  `0.07 + flow x 0.85`, capped at 0.72, with at most six on screen. One bead at
  first, a patter by the end.
- Simulator only (`demo`). On a real shot the instruction is hands on the levers
  and listen, so there is nothing to be gained by giving the eye something to
  watch.
- Stopped and cleared by `go()` on any step that is not `pre`, and by the
  spawner itself if the step changes under it.
- **Two wrong hooks before the right one.** First attached to `M.drip`, which
  needs 0.5 g: simulated pre-infusion only reaches about 0.1 g, so it never
  fired at all. Then attached to any liquid with a flat 78% chance: nine drops
  at once, a downpour rather than first drips. The flow-proportional rate is
  the third attempt, measured at one to two on screen through pre-infusion.
- Measured positions: drops leave the basket at y=246 with its bottom at 254,
  and were seen at 311, 405 and 438 - the gap, the banner, and the numbers.

**16.6 — the cup shatters, and the bean was never roasted**
At the end of the goat show the cup breaks apart and a single **green,
unroasted bean** is revealed where the coffee should have been. The goddess
turns green beans brown; a one out of five gets the one she never touched.
- Eight shards, each with its own `--x`, `--y` and `--r`, thrown out and down
  over 1.5 s while the intact cup group is switched off in a 0.14 s step. The
  rim goes with them.
- The bean springs in on an overshoot curve, with a soft halo behind it, and
  then rocks three degrees either way on a slow loop so the frame is not dead
  while the dialog waits.
- `smash()` joins the goat's sound cues: a half-second noise burst swept from
  2.6 kHz down to 900 through a bandpass, with three short triangle rings
  falling behind it.
- **Timing, which took two goes.** First attempt fired at 10.6 s, reading "the
  last green goat" as the last of the running herd, whose final member leaves
  at 10.5 s. The screenshots showed the reveal happening underneath a goat:
  the green goat is the *sick* one, `.sick`, which walks on at 10.2 s and is on
  screen for 6.4 s. The shatter is now at 16.75 s and the bean at 17.3 s, just
  after it leaves, and the show runs to 21 s instead of 17 s to hold the ending.
  Verified by sampling the sick goat's position: x=367 of 390 as the cup is
  still whole, off screen by the time the shards fall.
- A one out of five now runs four seconds longer. Tap to skip is unchanged.

**16.5 — a camera inside the page**
The fault was at the start of the chain, not the end. Android's file picker
launches the camera app in capture-for-result mode and backgrounds Chrome; on a
phone short of memory the page is discarded while the shot is framed, so the
picture comes back to a page that no longer exists. It is not saved to the
gallery either, because capture-for-result never writes there. `onchange` never
fires, which is why nothing in 16.1 to 16.3 could have helped: all three were
downstream of a picker that returns nothing.
- **Take a photo** now opens a `#cam` dialog with a live `getUserMedia` preview,
  rear camera preferred, and one shutter button. The frame is drawn to a canvas
  at the same 1600 px limit and saved through the ordinary `addPics` path. The
  page is never left, so nothing can be lost.
- The gallery button stays, renamed **Add a photo from the gallery**, since
  picking an existing picture was never broken.
- Permission, no camera, and a failed start each get their own message, naming
  the padlock in the address bar for the permission case.
- The stream is stopped on Close, on taking a picture, and on `onclose`.
  Verified: tracks `live` while open, `srcObject` null and no tracks after both
  exits — a camera left running would be a battery and privacy fault of its own.
- Checked end to end with a fake capture device: preview 1920x1920, shutter,
  dialog closes, "Photo added", stored as image/jpeg against the right shot id,
  thumbnail appears, both buttons then hide.

**16.4 — stop guessing: ask the phone**
16.1, 16.2 and 16.3 were three fixes shipped without evidence, aimed at
decode, at `display:none` and at a lost target. None of them was the fault:
on the phone `onchange` never fires at all, so nothing downstream of the
picker can be the cause. This version collects evidence instead.

Control panel, under the sound test:
- **Test the photo picker** — opens `#pin` as it is, `accept="image/*"`.
- **Test it again, any file** — opens `#pin2`, which has no `accept` at all.
  Some Android builds narrow the chooser badly on `accept`; this isolates it.
- Both report into a `<pre>` on the page, and into `note()` so the scale
  report carries it: how many files came back, each one's name, MIME type and
  size, and whether `createImageBitmap` can decode it. A 90-second timeout
  writes "nothing came back", which distinguishes a picker that never opened
  from one that returned empty.

Three outcomes and what each would mean:
- nothing comes back from either → the picker itself is blocked, and no
  amount of work on this side of it will help
- image/* returns nothing but "any file" works → `accept` is the fault
- both return a file, and it cannot be decoded → the format, as 16.3 assumed

Caught while testing this: the diagnostic swallowed real photos. The first
version routed `#pin` into the test handler whenever a stale timer id was
still set, so Add a photo reported nothing and attached nothing. A single
`picTest` flag, set by a test button and cleared the moment it is used,
replaced it. Both paths are now checked in the same run — the diagnostic, and
a real add immediately after it and on a clean load.

**16.3 — a chosen picture is never lost in silence**
The wall said "No photos yet", so nothing was reaching the database at all. Three
ways that could happen quietly, all now closed.
- **It always speaks.** `addPics` only ever wrote a message on failure, into
  `#d-pmsg`, which sits inside a dialog that may be shut. It now reports success
  too, into both `#d-pmsg` and `#hint`, and opens the shot so the picture is seen
  to land.
- **HEIC is named.** `shrink()` calls `createImageBitmap`, which throws on HEIC —
  what many phones save by default, and Chrome on Android cannot decode it. The
  failure used to read "may not be a picture this phone can read". It now says
  HEIC, and what to do: set the camera to JPEG, or share it out of Google Photos.
- **A picture the canvas cannot shrink is kept anyway.** If `createImageBitmap`
  fails but the file is a jpeg, png, webp or gif under 8 MB, the original blob is
  stored unshrunk rather than dropped. Losing a picture to the resize step is
  worse than storing it at full size.
- **The target survives the picker.** Android can restart the page while the file
  picker is open, which left `pinFor` null, and `onchange` then dropped the chosen
  file without a word. The shot id is now written to `shot-pin` when the picker is
  opened, and `onchange` falls back to it, then to `M.rec`, then to the newest
  shot — and says so if there is no shot at all.
- Checked all four: a HEIC gets the HEIC message, an undecodable jpeg is stored
  anyway, a good one reports "Photo added", and a pick after a full page reload
  still lands and opens its shot.

**16.2 — the photo input is no longer display:none**
`#pin` carried the HTML `hidden` attribute, so it was `display:none`. Android
pickers are known to behave oddly with a file input that is not in the layout,
and the gallery can be missing from the chooser. It is now hidden the accessible
way instead — one pixel, transparent, clipped, still laid out (`.ff`).
- It has no `capture` attribute, which is right: `capture` would send Android
  straight to the camera with no gallery at all. Confirmed absent.
- Checked here that the chooser still opens, still accepts several files, and
  that the input does not disturb the layout.
- **Not verified**: whether this is actually what was blocking the gallery on
  the phone. Headless Chromium has no Android picker to reproduce, so this is a
  known-good fix for a known-bad pattern, not a confirmed diagnosis. The other
  candidate is Chrome's own Photos permission on the device, which no page can
  change.

**16.1 — a picture that lost its shot is no longer lost**
A photograph is stored against a shot id. If that shot never reached the file —
a simulated shot, one deleted afterwards, a finish screen abandoned — the
picture stayed in the database and appeared **nowhere in the app**, because
`wall()` walked the shot list and asked each shot for its pictures. Nothing
walked the pictures.
- `lostPics()` now finds any picture whose shot id matches nothing in the file,
  and the Photo wall shows them in their own strip under the rest: "One picture
  is not with any shot."
- Opening one offers **Put with &lt;coffee&gt;, &lt;date&gt;** — the shot nearest it in
  time, named, not a blind move. It re-keys the picture in memory and in the
  database and opens that shot.
- The wall click handler used to find a picture by looking up its shot first,
  which could never reach an orphan. It now looks the picture up directly
  (`anyPic`).
- Checked by orphaning a real picture in the database and putting it back: the
  wall found it, the offer named the right shot, and after the move the shot
  showed its thumbnail and the stored record pointed at the right id.

**16.0 — a library that survives three shots a day**
Three a day is a thousand a year, so a flat month was never going to hold.
- **By week** joins By month in the group list.
- Both now hold **day folders**, so a month opens as "Tuesday 22 December,
  2 shots, best 1:2.1" rather than sixty cards in a heap. The month summary
  counts days as well as shots: "61 shots over 22 days".
- Inside a day folder a card shows the **time** instead of the date — the date
  is the folder it is sitting in. Everywhere else the date stays.
- Day folders only appear under Newest first, and never during a search.
  Asking for shots by rating and then cutting them into days is two orderings
  fighting each other; a search wants every hit visible at once.
- Closing a folder is now remembered (`shutF`) as well as opening one. The newest
  month and its newest day open themselves, and before this they reopened on
  every redraw however often you shut them.
- Fixed with it: `#log details[open] summary i` was a descendant selector, so
  opening a month turned the arrow on every shut day folder inside it. Now
  `details[open] > summary i`.

**15.9 — the picture is the control, and the replay pours**
- A shot with a photograph on it no longer carries an "Add photo" button. The
  picture shows itself, in the panel and as a thumbnail beside the title, and
  tapping it opens the viewer, where removing already lived. The button appears
  only on a shot that has no picture. One fewer control on the shot that most
  often has one, and the old Add/Remove toggle is gone with it.
  - Consequence worth knowing: there is now no route to a *second* picture on a
    shot from the panel. Remove the first, or add both at the finish.
- Replay now plays the pour underneath it, quietly — 0.044 against the 0.11 the
  simulator uses — starting at the first real flow rather than at the top of the
  pre-infusion, looping, and stopping when the replay ends or the dialog closes.
  It only sounds if the sound switch is on, and it leaves the shared volume as it
  found it. Replay now sounds like the shot as well as looking like it.
  - It does not use `playSnd`, which is deliberately gated on `demo` so simulator
    noises can never leak into a real shot. The replay drives the element itself.

**15.8 — a shot by hand, for anyone without a scale**
"Continue without a scale" now sits on the connect screen, under the scale
list. It opens a small dialog: ground weight and yield typed, and a single
large button that starts and stops a timer. Saving files it in the ordinary
file with everything a scale shot has except the curve — date, time, both
weights, grade, notes, photographs, the recipe, and the part of the analysis
that compares it with your other shots at that grind. `typed` reads "by hand".
- The chart hides itself when a shot has no trace, rather than drawing an
  empty pair of axes, and the comparison line goes with it.
- The shape-of-the-pour half of the analysis needs eight trace points, so it
  stays silent on these without any special handling.
- Checked end to end: the button appears, the timer runs and stops, the record
  saves with the right weights and time, the shot opens, the chart is hidden,
  and notes and photographs are both there.

**15.7 — Enter App**
"Activate CremaTrace" said the name two lines below where the cover already
says it in bold, and "Activate" meant nothing. It is "Enter App" now, which
also puts it in step with "Enter Simulation" beside it: one verb, two doors.

**15.6 — the top row goes**
"Back to file" and "Favourite" were a full-width pair at the top of every
shot, costing a band of screen before the name. They are now two 42 px
controls on one thin right-aligned line: a star that fills in when the shot is
a favourite, and a cross. The dialog opens on the name and the chart.
A tap outside closes it too, where there is an outside — the dialog is
full-bleed on a phone, so in practice the cross and Escape are the ways out.

**15.5 — an Analysis panel, and the dialog back to five buttons**
A shot's dialog had grown to nine buttons in a day. Replay, the comparison
line, photos, share, print and the analysis text now sit inside a folding
Analysis panel, the same pattern the control panel uses. Outside it: Back to
file, Favourite, the photo thumbnail, Use this recipe, Delete this shot.
A rule to work to, because that growth happened without anyone deciding: new
things go in the fold by default and earn a place on the surface only by being
used nearly every shot.

**15.3 — shot analysis**
A line under the chart in a shot's dialog, reading the trace and this coffee's
own history. See the Shot analysis section below for what it will and will not
say. Checked against seven contrived shots: four ordinary ones, a fast loose
one over target with early drips and a climbing flow, an unsteady pour, and a
lone shot at its own grind. Each drew the right remark.

**15.2 — watch a saved shot again**
"Watch it again" in a shot's dialog replays that shot from its stored trace:
the recorded weight and flow drive the chart and the three numbers, so the
line draws itself exactly as it did on the day. The cues land where they
actually landed — the double beep at the end of pre-infusion, three beeps when
the yield comes within reach of target — and the banner counts pre-infusion
down and then the seconds up, as the live screen does.
- Only the pull. The weighing steps were never recorded as traces and faking
  them would be a different thing.
- Deliberately bare: the chart at 40svh and weight, flow and ratio. No levers,
  no basket, nothing to read but the shot.
- `plot()` gained an `xf` option for a fixed horizontal axis, or the chart
  would rescale under itself as the line grew.
- At the end: "Again", beside Close.
- Checked against a 44 s trace: countdown, phase change, numbers and ratio all
  tracked, no page errors.

**15.1 — the pictures catch up with the sounds**
The grinder clip and the grind step both run 7 s since 13.4, but the picture
was still timed for the four-second version: the burrs stopped shaking at
4.3 s, the ground coffee finished rising at 5.1, and the falling beans
vanished at 5.4 — so the last two seconds were a silent-looking grinder making
a 7 s noise. Buzz now runs 58 iterations (6.96 s), the rise 6 s after its 0.9 s
delay, and the beans fade at 6.4 to 6.9 s.
The other way round for the beans step: the drops fell for the whole 5.6 s
dwell while the three pours are heard over 3.95 s, so they now run six
iterations (4.2 s) and stop. Checked by watching the grind step at 0.8, 3.3,
5.8 and 7.0 s — the burrs are still moving at 7.0 and the beans go then.

**15.0 — the goat's cup starts sound**
The cup was drawn cracked from the first frame, which gave away the verdict
before the goat delivered it. It now starts whole. The crack draws itself over
0.55 s from 4.4 s, as the spit lands, with a second shorter crack at 5 s, and
five stains — three dribbles from the rim and two blotches — run down from
4.7 s to settle at 62% opacity. Checked by screenshotting four moments: clean,
cracking, stained, done.

**14.9 — two more verdicts**
- Two new lines, Rex's, one at each end of the scale.

**14.6 to 14.8 — two dates, no arithmetic**
"Roasted 11 days before" read as a statement about the pull; "Beans 11 days
off roast" was jargon; "Roasted 11 days ago" was better but still a number the
app had worked out. A shot now carries both dates plainly and lets the reader
subtract: "Tuesday, 22 December 2026, 15:21. Roasted 11 December." The year
appears only when the roast fell in a different one from the shot.
The bag button is a different case and keeps its relative figure — "roasted 11
days ago, grind 4", with "roasted today" and "roasted yesterday" — because
that one is about now and is meant to move with the day.

**14.5 — a photo beside the name**
- The newest photo of a shot now shows as a 72 px thumbnail floated to the
  right of the coffee name in its dialog, so a shot is recognised by its puck
  rather than read. Tapping it opens the viewer. Floated rather than in a flex
  row, so a long name wraps around it instead of every line being narrowed.
- `Add photos` becomes `Remove photo` when the shot has one, with the same
  tap-again confirmation the viewer's delete uses. It removes the newest.
- Known consequence, worth a decision: with a photo present there is no longer
  an add button in that dialog, so a second photo can only be added from the
  finish screen. Fine if a shot usually has one picture; wrong if it does not.
- Checked by adding a real file through the chooser and removing it again.

**14.4 — the watchdog says when it fired**
Rex ran the simulator again and it completed. That is consistent with the
stall not recurring and equally consistent with 14.3's watchdog quietly
covering it, and there was no way to tell which. The watchdog now writes a
line into the scale report when it fires: the wall clock, the timestamp of
the last trace point, how many points there were, and whether it was a
simulation. If the stall is still happening, that line is its footprint.

**14.2 — into the scale's register, but not its voice**
- `BEEPX` 2 to 3. The family now runs 1560 to 3750 Hz with the common cue at
  2640, inside the 2 to 4 kHz band a piezo buzzer resonates in, which is also
  where a small speaker is loudest.
- Deliberately *not* matched to the scale beyond that. The timbre stays a sine
  with a little second harmonic rather than a buzzer's square wave, because the
  app and the scale say different things — the scale tares and auto-starts, the
  app calls pre-infusion, full pressure and ease off — and a barista with both
  hands on the levers needs to know which box is talking.
- The pitch figure is unverified. 2 to 4 kHz is the right band for a piezo but
  nobody has published what a Bookoo actually does. Measurement still wanted.

**14.1 — quieter, with a little room behind**
- Peak gain halved, 0.2 to 0.1, as `BEEPV`.
- A short feedback delay on the beep bus: 70 ms, 26% feedback, 30% wet. A pip
  that short sounds like a fault on its own; a little tail makes it read as a
  signal. The nodes are disconnected once the run has decayed.
- Still unknown: what frequency a Bookoo's own pips are. Searched twice —
  Acaia's and Bookoo's manuals cover the buzzer's on/off and its four volume
  levels and nothing about pitch, no teardown or measurement turned up, and
  nothing from Hoffmann. It wants measuring: record one and run an FFT.

**14.0 — the beeps get out of the way**
- They were being doubled and floored at 0.34 s, which is a long time to listen
  to a cue you have already understood. The floor is gone and a second
  constant, `BEEPD` (0.55), scales what the caller asks for: the ordinary beep
  is now 66 ms rather than 340. The attack shortens with the beep, since a
  fixed 50 ms rise on a 45 ms note is all rise and no note, and the gap in a
  run of beeps closed from 100 ms to 70.

**13.9 — beeps, and the goddess**
- **Every beep is an octave up.** They sat where a phone speaker is weakest. One
  constant, `BEEPX`, scales them all, so the intervals between them are
  unchanged; set it to 4 for two octaves. The scales' own beep frequency is not
  published by Acaia or Bookoo and nobody appears to have measured it — worth
  recording one and matching it, so the app and the hardware agree.
- **The goddess no longer ends in a slurp.** It ends in light: a long run of
  high twinkles and a last soft gong.
- **The gold pours for longer and sparkles as it falls.** Stream and chalice
  animations run 10.4 s rather than 7.6, the stream holds to 86% instead of
  79%, and six new sparks come up over the falling stream and the pool between
  5.4 and 7.4 s. The dialog now closes at 11.2 s.
- **The chalice arrives rather than appears.** It fades up from 72% scale at
  almost triple brightness, overshoots very slightly, and settles.
- **The six is dull until it is won.** It had a gold gradient, which gave the
  surprise away before anyone pressed it. Now it looks like the other grades,
  with the chalice at 40% opacity, and only lights up once chosen.

**13.8 — photos become findable**
- **Photo wall.** A fifth arrangement in the file's group selector, beside By
  coffee, country, roaster and month. It lays every photo out newest first,
  each captioned with its coffee. Tapping one opens the viewer; the viewer
  gained a "See the shot" button that closes it and opens that shot's detail.
  The button hides itself when the viewer was opened from inside a shot, where
  it would only lead back where you came from.
- **A prompt about what is worth photographing.** A shot with no photos now
  says so where the thumbnails would be: the spent puck, the bag and its label,
  the grind, the crema as it falls. Left to themselves people photograph the
  full glass, which tells them nothing a month later.
- Checked by adding real files through the chooser, then walking the wall,
  the viewer and the jump back into the shot.

## Earlier: version 13.7
What changed in the bug-hunting session of 22 December (12.0 to 13.7), for
whoever picks this up next. Rex asked for these; each was checked by replaying
his real scale logs through the app, except where noted.

**Scale and steps**
- One tap, "Save and start next shot", ends a shot. It is already saved by
  then. Putting the empty dosing cup back on does the same.
- Wiping the drip tray was the root of the wrong coffee weights. A tray lifted,
  wiped, wetted or put back while grinding, or before the glass, now resets the
  empty reading. Still not handled: wiping while a cup or glass is on the scale.
- "Type the weight" on the first screen goes straight to the glass. It used to
  wait for a cup, and took the shot glass for one.
- A glass added late at Ready is zeroed. If something was on the scale when it
  was switched on, the hint says to lift it off and put it back.
- Reports now log photos saved, typed weights and the Back button.

**Finish screen**
- Comments box under the grade, saved as it is typed.
- Grades 1 to 5, then a chalice icon with no words, stored as 6.
- The chalice plays Crema, the app's own invented goddess: golden bean, choir,
  gong, liquid gold, slurp. A 1 plays Kaldi's goats. Ten random lines each.
  Full screen, tap to skip, then back to the comments.
- A real chalice or 1 puts a stamp by the notes: icon, date, time and recipe,
  worked out from the saved grade. The icon also shows in the shot list.
- Finished simulated shots can be graded too, with nothing saved, so nobody has
  to fib in their own log to see the show.

**Look and sound**
- Version and copyright on the opening screen. Silver basket with finer holes.
  Stream leaves the spout.
- Beeps are longer and softer. In the simulator, beans pour three times, each
  shorter than the last, and the grinder runs twice as long.

**Control panel**
- Grinder performance: grounds out against beans in, as a percentage, from every
  shot where both were weighed. Typed weights and anything over 10% adrift are
  left out. With two or more named grinders it covers only the one in use.

**Releasing**
- Each release bumps VER in index.html and the cache name in sw.js together.

**Not yet confirmed on the real phone and scale**
- The tray fix, and how the new sounds actually sound.

---

Ideas noted but not built, roughly in order of appeal.

## Bean labels with recipes
Peelable QR label applied by the roaster, carrying the bean data and a
suggested starting recipe. Scanned in CremaTrace it loads dose, ratio,
pre-infusion and grind into a new shot. The bag gets thrown away; the
label lives on the grinder.

Encode as a URL with the recipe in the query string, not raw text, so an
ordinary phone camera opens a readable page rather than showing gibberish.
Reading needs no library: Android Chrome has `BarcodeDetector` built in,
and it works offline.

The same URL serves every channel: printed on a peelable label, linked in
a roaster's newsletter, on a web page, in a message. Written once, parsed
once. On Android a link inside the app's scope opens the installed app
directly, so a tap in an email leaves the recipe waiting.

No server and no data collection: everything travels in the link and is
parsed on the phone. Worth saying plainly to a roaster.

The payload can carry a flow profile as well as a recipe — a handful of
time-and-flow pairs. That needs no new display: it replaces the user's own
previous shot as the source of the ghost line, which is a better target
than a shot that may have been a poor one.

An arriving recipe should be offered, not applied. A newsletter link gets
tapped casually and must not overwrite a grind setting silently.

### Check first: this partly exists
Beanconqueror already runs a roaster QR scheme — roasters enter bean data
in a backend and generate a code, and some already print them on bags.
Bean data on a label is therefore solved, by an app with far more users.
Do not invent a competing bean format. Read theirs so a roaster's label
works here too, and extend it.

### The part nobody does
A flow profile. Every existing scheme carries what the coffee is, none
carries how to pull it as a curve followed in real time, because no other
logging app shows a live target to track. That is this app's ground.

Profile-capable machines (Decent, Meticulous, Gaggiuino) are the other
reader: they execute the curve where a lever app coaches hands through
it. A Decent profile is frames with pressure or flow targets, transitions
and temperature, so the payload should not try to be one. Carry the bean
data and a simple curve, plus an optional link to a machine-native profile
file. That asks nothing of any manufacturer.

Offer a profile as a suggested starting point, never a prescription: a
curve assumes a basket, puck prep and water temperature, and travels far
less well than a ratio does.

OCR of a roaster's own printed bag stays a separate, harder problem.

## Comparing grinders
Once there is enough data, set shots from different grinders side by side:
retention, how much it varies, and how the shots flowed and tasted.
From 13.7 each shot records its grinder, from an optional box beside the grind
setting. Blank is fine and must stay fine: no prompts, no warnings. Older shots
are blank: set one from its own page, or all the blank ones at once from the
Control panel, which has an undo. Shots already labelled are never changed.

## Roast presets
Light, medium and dark keys setting the ratio and pre-infusion defaults.
Light: longer pre-infusion, wider ratio. Dark: the opposite.

## Pressure and puck feedback
- Pressure profiling via the BOOKOO Espresso Monitor.
- Ease-off and push-harder prompts derived from puck resistance.

### Puck resistance
Flow already arrives at 10 Hz from the scale. Add pressure and the puck's
resistance to water falls out of the two, and that is worth more than either
alone: it is a property of the coffee bed, not of how hard the arm pushed. A
48 s shot cannot tell a fine grind from a gentle pull. Resistance can.

Not a plain ratio of the two. Flow through a packed bed at espresso
pressures is not linear, so pressure over flow drifts with how hard you are
pulling, which defeats the whole point. The settled form is

    R = sqrt(P) / Q

Decent displays the square of it, P over Q squared. Worth using the same
form so a reading here can be set beside a Decent's.

Shape over the shot reads the bed. Flat is a stable puck. Rising is fines
migrating and the bed tightening. Falling mid-shot is a channel opening.

Two things to get right:
- Ignore it below about 0.3 g/s. Through pre-infusion and first drips the
  divide explodes and the curve is noise.
- Align the signals. Pressure is at the puck, weight lands in the cup a
  fraction of a second later. Unaligned, the ratio is worst exactly where
  the shot is changing fastest. The offset has to be measured, not assumed.

Hardware for the Robot exists: BOOKOO sell a Robot tee that threads into the
bleed-valve port and runs the EM sensor alongside the mechanical gauge. It
needs the Barista gauge port; a regular Robot takes the gauge kit first.

### Check first: this is well occupied
Puck resistance is not new. Decent added it in March 2020 on Collin
Arneson's suggestion, first as pressure over flow, then rebased on flow
squared within a day for the reason above. Gagne published a full study of
it in January 2021. BOOKOO advertise it today as a headline feature of the
Espresso Monitor whenever a scale is paired, and it reaches Beanconqueror.
Pressensor and the Smart Espresso Profiler cover levers. A patent family
(US 11006779, 11839326, 12042087) claims flow control against puck
permeability.

So the number itself is a commodity. What is not: nobody turns it back on
the arm. Every one of these draws a curve to read afterwards, or hands it
to a machine that acts on it. On a lever the human is the pump, so
resistance is the only honest basis for saying ease off or push harder
while the shot is still running.

## A picture of the right machine
The device drawn on the shot screen is a Robot, with two arms sweeping 120
degrees in time with the yield. A Flair owner, or a Pavoni owner, opens the
app and sees somebody else's machine — a small thing that quietly says this
was not built for them.

It should be a choice, set once in the control panel: Robot, Flair, ROK,
Pavoni, a spring lever, and a plain fallback for anything else.

Not simply a swap of drawings. The arms are animated, and the sweep is tied
to the geometry — `transform-origin` on each lever, a 120 degree rotation
driven by the yield, and the glass and basket positioned around them. A
single-lever machine rotates one arm through a different arc from a different
pivot; a spring lever barely moves at all once it is released, which is itself
worth showing. So each machine needs its own geometry and its own sweep, not
just its own outline. Perhaps three or four done properly rather than eight
done badly.

## Shot analysis
Built in 15.3. A line of plain English under a shot's chart, in its dialog.
What it says, in the order it says it:
- **Against the target.** On target within 0.8 g, or how far over or under.
- **Against his own shots of the same coffee at the same grind**, once there
  are three or more: how far the time sits from the median, and first drips
  against their median when they differ by 2 s or more. This is the strongest
  reading in the function because it needs no theory — only enough shots. With
  fewer than three it says so rather than guessing.
- **The shape of the pour**, described and not diagnosed. Mean flow in the
  second half against the first: climbing is the bed opening, falling away is
  the bed tightening *or the arm easing*, and it says both because without a
  pressure reading the two cannot be separated.
- **Steadiness.** Coefficient of variation above 0.28 earns a remark, with the
  same caveat: on a lever an unsteady pour is as likely to be the hand.

Deliberately not: a score, a verdict, or advice on what to change. The chalice
and the goats are the fun; this is the instrument.

Still wanted: the same line on the finish screen, not only in the file.

## Scales
- Use the Timemore Dot's hardware flow rate. Parser written as
  `DRV.dot.flow`, not yet wired in.
- Acaia support: see below.

### Acaia: moderate to write, hard to prove without one
Looked into 25 December 2026 with a few web searches. Nothing written, nothing tested, and Acaia
not asked.

- **What helps.** Each scale's code is separate (`DRV`), so the steps, curves and shot file should not
  need to change. Other people's code exists: pyacaia and aioacaia (Python), btscale (JavaScript,
  older). Home Assistant lists the Lunar and Pyxis as tested. Check each licence before using any code.
- **No official protocol found.** Bookoo and Timemore publish theirs.
- **More talking than the Bookoo.** It needs a sign-in message and a regular heartbeat. The timer the
  Dot uses (`poll`, `SC.ka`) may do for the heartbeat, but runs every 20 s, so check the interval.
- **Older and newer models use different Bluetooth addresses**, so treat them as two versions.
- **Tare.** pyacaia says a 2021 Lunar needs its firmware updated or commands such as tare do not
  work. CremaTrace depends on tare to zero the cup and the glass.
- **To finish it**: a real Lunar or Pyxis, and scale reports from it.
- **Order**: the Timemore Dot first. Its protocol is published.
- **Before advertising it**: ask Acaia whether they allow or support other apps.

## Hardware
A 3D-printed phone cradle for the Robot.

## Known unverified
Timemore Dot support has never run against real hardware. The protocol
work is tested end to end against a mock, including the weight-scaling
auto-detection, but the Dot only streams over a bonded link and whether
Android establishes that bonding through Web Bluetooth without
intervention is untested. The scale report button will show what it does.
