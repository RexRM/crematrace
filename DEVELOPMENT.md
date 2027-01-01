# CremaTrace

A hands-free shot logger, designed specifically for dual lever espresso machines. It reads a Bluetooth
scale, follows the shot from dose to yield without being touched, and keeps the record.

Live at https://rexrm.github.io/crematrace/

## What it needs

- **Android, in Chrome.** Web Bluetooth is required. No browser on iPhone or iPad can reach
  Bluetooth, so the app cannot run there.
- **A supported scale**: Bookoo, or the Timemore Black Mirror Dot.
- Nothing else. It can also be used with no scale at all, with weights typed in.

Add it to the Home Screen to run it as an app. It works offline once loaded.
The app follows the phone's own rotation. Turned on its side, the shot list names the coffee on
each row. An installed copy keeps the orientation it was installed with, so remove it from the
Home Screen and add it again if it will not turn.

## Getting around

One control, a coffee bean. The front page has **Menu**, which leads to **Brew**, the shot log, shot settings and maintenance.
On a weighing screen, **tap the bean for the menu, hold it to exit**. In the menu, a tap goes back.
Pushing left on the first weighing step goes back to the menu, which is where Brew is reached from. Brew opens the jars on top of the menu, so its back tab returns there too. From there a tap goes to the start page, unless a shot has begun. Leaving the simulator returns to the menu as well.
With a scale connected, putting the dosing cup on it stops the simulator and starts a real shot, beginning with **Are we still brewing ...?**
It is also pushed like a joystick: right goes on, left goes back or out, and up does the useful thing on that
screen. A tap does one thing only: it cannot also press a word on the screen it opens. Anything marked "hold" has to be held. A finished shot is saved whatever you do next, unless you push left
and hold for **Discard**. There is no bean during a shot, so hands stay on the levers.

With the portafilter loaded, place the shot glass or cup on the scale to activate CremaTrace.

Until a scale is connected the weighing screen is dull, apart from the bean, and a panel over the drawn scale says what to do. The
colour comes back when the scale connects. If the scale drops out during weighing, the screen goes dull again.

**Wipe or move scale**, on the weighing screens, stops the weighing while the scale is
wiped, lifted or moved. Press Done when it is back and empty. If the scale's own zero moves without
the app seeing it, a cup of grounds that reads exactly one cup heavy is put right rather than refused.

With **Hands-free brew** on, at the top of Shot settings, zeroing the glass starts one countdown to the first press, with a traffic light: red for
the first five seconds, red and amber together for hands on the levers, green to press. The simulator and a hand-pressed
**Start** show the same order in a shorter countdown. With no pre-infusion, flashing red takes the place of red and amber, because full pressure comes first. **Pause** works throughout, and
changing the pre-infusion or ratio starts it again.

## The first shot

Nothing has to be set up. The first shot teaches the app the weight of the dosing cup and the shot glass. If one
vessel does both jobs, it asks once. If the wrong thing goes on first, swap it before adding beans. If the
weights then do not add up, it offers to start again.

## Cups and glasses

The app remembers the weight of the dosing cup and shot glass. If a different glass appears it asks whether it is
new: **Yes** accepts it, **No** asks for the usual one. **Shot settings** →
**Cups and glasses** lists them. Each can be deleted, and a cup or glass can be added there by weighing it or typing its weight. A photo can be put beside each, to tell them apart.

If a known cup goes on with the beans already in it, the app takes the cup's weight off and shows the dose. If it was
really another cup, **Back** and putting it on again brings up the question. A new cup has to be empty the first time.

Any other weight at this step is taken as probably not a dosing cup: **Restart** asks for the usual one, and **It's a new empty cup** accepts it.

## Too little coffee

A shot needs at least 12 g of beans. If the grounds are over 2 g short of the beans, add more or press **Start again**.

## A ruined shot

If the glass goes, coffee is lost or the shot ends under half way, the app asks whether to keep it. Its beans stay used either way.

## Wiping the scale

The app recognises a wipe while it waits for the dosing cup: let the scale settle, then put the cup on. At any
step up to the shot, **Wipe scale** stops all weighing until **Done** is pressed, then takes the empty tray as
nought and carries on from the same step. **Go back** leaves without changing anything. If a weight does not add up, the app says so and points to it.

## Two views of a shot

**Shot settings** → **Graphics** → **Colours** sets the colour scheme. The fonts are open licensed: see `fonts/LICENSES.txt`.

**Shot settings** → **Graphics** → **View** switches between the lever drawing and the plunger. The plunger view is drawn to scale: the levers,
plunger and water move with the coffee that has come out, and the shot glass is marked at 30, 45 and 60 ml. Its level is the
weight on the scale, which is the flow added up over the time, taking 1 g as 1 ml. Crema is not counted.

## What it is

One HTML file, no framework and no build step, served as a static page. A service worker keeps
an offline copy. Shots and settings are kept in the browser on the device; photos are kept in
IndexedDB. Nothing is sent anywhere.

- `index.html` — the whole app
- `sw.js` — offline copy; its cache name changes with every release
- `ocr/` — the label reader, Tesseract.js, under the Apache 2.0 licence
- `manifest.json`, `icon.png`, `snd/` — Home Screen app and sounds

## Straight on to the next shot

If anything is still on the scale, **Next shot** asks for it to be lifted off and the scale wiped, then goes on
when **Done** is pressed. Then the pantry opens to choose the coffee. Putting the dosing cup on an empty scale starts the next shot, with the same coffee, without pressing anything.

## The bean pantry

**Brew** and **Next shot** open the pantry, so every brew starts by choosing a coffee. **Tap a jar to pick it, and tap it again to open it.
Hold the name under it to edit it.** Putting the dosing cup on without choosing carries on with the last coffee, so nothing has to be touched. The pantry is
also in the menu, and behind the coffee's name on a weighing screen.

**Add a jar** opens the form for a new coffee, which is folded away otherwise. Closing it without a name leaves things as they were.

**Bag Reader** takes one photograph of the whole label and fills in what it can clearly read: name, roaster, country and roast date. Anything
unclear is left blank. If anything is missing, **Photograph the other side** adds what that side says. **Try again** photographs the
same side once more: anything read this time is used, and anything it misses is kept from before. A photo already on
the phone can be used instead. A label for something else is refused, and one that never mentions coffee is
queried. It shows what it read and asks **Add to the pantry?**
**Yes** makes the jar and opens it for checking. If the coffee already has a jar, it offers to put the new roast date on that one instead.

The reading is done on the phone. The reader, in `ocr/`, is about 7 MB and is fetched the first time it is used, then kept, so it works offline after that.
The photo is not kept or sent. A QR code in the picture is read too where Chrome can do it, and remembered against the jar. Its link is never opened.

Beans in the bag can be given in g or kg. A number of 5 or less is taken as kilograms.

The pantry has its own bean, which acts on the jar picked out: right is **Let's brew**, up **Add another**, left **Store jar**, and down, held,
**Delete jar**. A tap in the middle goes back to the screen the pantry was opened from. Just after a jar is stored, **Undo** or a tap in the middle goes back to the same place on the shelf. The dosing cup going on closes the pantry
and shows the weighing, with the jar picked, or the last coffee if none was.
It closes the menu too, if that was open first. Any other page stays open, and closing it goes to the weighing.

If no coffee has been chosen for this shot, the cup going on brings up **Are we still brewing ...?** **Yes** carries on. **No, select beans**
opens the pantry, and **Let's brew** there goes straight back to the weighing. Only a tap answers it. Beans poured in meanwhile are weighed as
usual, and the question stays up until the shot glass is zeroed.
If the answer is neither, the bean under the question has **Back**, a tap for the menu, and a hold to exit.

**None of these**, picked and brewed, goes straight to weighing with a coffee that has no name yet. It is logged as, for example, "Unnamed, 29 Dec", and has no
jar. Give it a name, by tapping it at the top of the weighing screen or from one of its shots, and it gets a jar: its shots follow, and if the
name is one already in the pantry they join that jar. While it is in use a button in the pantry deletes it; its shots stay in the file.

An open jar shows when it was roasted and how many days ago, what is left, and the best and latest shots from that bag.
It is locked, so a stray touch cannot change it. **Edit**, at the bottom with Remove and Delete, opens everything on it to change, and **Done** locks it again: name, roast date, roaster, country, grind, ratio, pre-infusion, beans left and grinder. The
roaster and country go to all of that coffee's shots. If a new roast date could be either a correction or a new bag, it asks.

**Let's brew**, on the bean or in an open jar, goes to weighing with everything changed: name, roaster, country, roast date, grind, ratio,
pre-infusion, guide flow and the line on the graph, and says what to set the grinder to. The recipe is one
typed in since the last shot, if there is one. After that it is the coffee's signature recipe, if one is saved from a shot's
page, or else the best-scoring shot from this bag. The jar says which.

Give the weight of beans in the bag and the jar empties as they are weighed for each shot. It is optional, and can be
corrected at any time with **Edit**. A label shows the name and roaster. A jar stays on the shelf for a month after its last
use, or until it is removed. Its shots stay in the file.

An open jar has two ways to clear it. **Remove, store label** takes it off the shelf and keeps the label under **Stored labels**.
**Delete**, tapped twice, gets rid of the jar, label and settings for good. Neither touches its shots.

When there are too few beans left for a shot, the jar is stored as empty: it goes to **Stored labels**, with no leftover grams kept.
Its recipe can still be brewed and the shots are logged, but the jar stays off the shelf until the new beans are entered. If beans
are not being counted, the open jar has a button to put it back.

## The shot log

It opens to **Shots**, with a tab for each month, **Grinder**, **Brews per day** and **Consistency**. A search looks through every month.

With a shot open, swipe sideways or use the arrows at the top to turn to the next one. The order is the
file as it was arranged when the shot was opened. Tap a photo to open it, and tap it again to enlarge it.

There is no favourites mark. Sort by **Best taste first** to bring the best shots to the top.

**Back up** saves every shot and photo to one file. **Restore** puts back any that are missing, and leaves
the ones already there alone. It says so first, then opens the phone's own file chooser.

## Closing the app

Hold the bean still on any screen, or push to **Exit** on the start page and hold. A finished shot is saved first. Chrome only lets a page close itself while its history has one entry, so
menus must not add to the history; they use `CloseWatcher` to hear the phone's back button.

Exit lets go of the scale first, then tries to close. If Android keeps the window open, the app reloads
itself, so the next connection starts clean either way, and says to swipe up to leave.

## Updating

Maintenance → **Check for updates**. If there is a new version, the button to load it appears there.

The app asks the site for the newest version as it opens, but waits no more than 2.5 seconds before
opening the saved copy.

## Grinder

**Shot log → Grinder** shows how much of the beans' weight comes out as grounds, with the history below, for the grinder named in the Bean
pantry. Each grinder has its own figures. Shots with no grinder named are not counted.

## Scale battery

At 20% or less, a reminder to recharge appears once the scale connects. Tap it to put it away.

## Reporting a problem

Maintenance → **Measuring scales** → **Save the scale report**. It writes a text file holding the version, the browser, the
scale, and a timestamped log of the session, including every weight reading. Send that file
with a line about what you saw and what you expected. It is far more use than a description
on its own.

The last few sessions are kept on the device and included, so it still helps after the app has been closed or updated.

The report contains no personal information beyond the shot settings in use at the time.

## Troubleshooting

**The scale drops out while it is being cleaned.** Heavy wiping or pressing on the scale may break its Bluetooth
link. Use a light, damp cloth. The weighing screen says "Lost the scale. Trying to get it back." and the
app reconnects by itself. After a big disruption, switch the scale off and on, and restart the app.

## Known limits

- iPhone and iPad cannot run it, for the reason above.
- Timemore Dot support has never been run against real hardware.
- A connect can need more than one attempt. If it does not connect at all, turn the phone's
  Bluetooth off, count to five, turn it on, and try again.

© 2026 Rex R Marks
