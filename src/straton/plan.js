// When things happen in the scene of one system, in hundredths of a screen scrolled. The words (index.js) and the drawing (blueprint.js) share it.
export const SCAN = [206, 250];         // a gold line crosses the film and leaves a drawing behind it
export const OPEN = [290, 346];         // the machine comes apart
export const STOPS = [360, 406, 452];   // a note about one part, which turns from a drawing into the real thing meanwhile
export const STAY = 41;                 // how long each note stays
export const ALL = [494, 520];          // every other part turns real
export const SHUT = [522, 560];         // it goes back together
export const LATER = 170;               // how much later than in the first version the gold bar opens into the system at work
export const LONG = 640 + LATER;        // the whole scene
