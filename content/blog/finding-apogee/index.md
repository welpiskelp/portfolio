---
title: Finding the top of a flight
description: A rocket has to know when it stops climbing. Its sensors would rather argue.
topic: Avionics
draft: true
---
![Sketch of a rocket hanging under an open parachute](images/parachute.svg#right "The part that has to happen on time.")

At the top of its flight, a rocket is barely moving. That is the moment to release a parachute, and the flight computer has to spot it on its own.

It sounds like one line of code: if this altitude is lower than the last one, you’ve started falling.

## One line of code, one early parachute

Altitude readings are noisy. Near the top, real altitude changes by centimetres between samples, while the noise can be metres. A single low reading looks exactly like falling, and it can turn up while you’re still climbing hard.

## Compare windows, not samples

Instead, average the last few readings and compare them with the few before that. Noise mostly cancels out. The trend doesn’t.

![Altitude readings near the peak, with two neighbouring groups of four shaded](images/two-windows.svg "Four readings against the four before them. When the newer group averages lower, the rocket is falling.")

[figure:apogee]

Set the window to 1 and you get the one-line version. Widen it and the false alarm goes away, but the answer arrives later, because the window has to fill with falling samples first.

## Late is a choice too

That is the real design decision: how late can you afford to be? Around the peak a rocket loses little height in the first second, so a short, predictable delay is a much better problem than an early guess.
