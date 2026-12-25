// Flight phases: name, who it was with, what I did, and an optional [entry folder, link text]
export const PHASES = [
  ['Pad', 'Othsis Systems', 'A state machine steps the flight through its phases. It saves its place as it goes, so the computer can pick up again after losing power.'],
  ['Boost', 'Othsis Systems', 'Before anything burned for real, I built simulation tools to study propulsion and flight performance.'],
  ['Coast', 'Othsis Systems', 'The motor is out and the rocket is still climbing. I wrote the filtering that finds the top, by comparing windows of altitude readings.', ['finding-apogee', 'Read how it works']],
  ['Apogee', 'Team Antariksh', '997.77 m, aiming for 1 km. I lead avionics for the team, which placed first nationally at the ISRO Rocketry Competition.'],
  ['Descent', 'Team Antariksh', 'On the same flight, the rocket deployed its payload in midair.'],
  ['Landed', 'Othsis Systems', 'Next problem: landing the rocket itself. I supported early work on a reusable one that takes off and lands upright.'],
];
