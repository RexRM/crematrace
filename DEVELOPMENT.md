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
