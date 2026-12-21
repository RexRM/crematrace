# CremaTrace — development list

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

## Roast presets
Light, medium and dark keys setting the ratio and pre-infusion defaults.
Light: longer pre-infusion, wider ratio. Dark: the opposite.

## Pressure and puck feedback
- Pressure profiling via the BOOKOO Espresso Monitor.
- Ease-off and push-harder prompts derived from puck resistance.

## Shot analysis
Comment on a finished shot against its target, with a store of remarks
for the bad ones.

## Scales
- Use the Timemore Dot's hardware flow rate. Parser written as
  `DRV.dot.flow`, not yet wired in.
- Acaia support.

## Hardware
A 3D-printed phone cradle for the Robot.

## Known unverified
Timemore Dot support has never run against real hardware. The protocol
work is tested end to end against a mock, including the weight-scaling
auto-detection, but the Dot only streams over a bonded link and whether
Android establishes that bonding through Web Bluetooth without
intervention is untested. The scale report button will show what it does.
