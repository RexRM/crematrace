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
