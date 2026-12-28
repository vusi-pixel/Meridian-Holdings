# The splash films

Code for the splash films. Each film is drawn frame by frame in Google Chrome and turned into a video, so any part of it can be changed and rendered again.

| File | What it is |
| --- | --- |
| `film/meridian.js` | Meridian Holdings: a flight past blades of blue glass at sunrise. They look abstract until the camera reaches the one point where they line up as the logo. The name then slides out from behind it |
| `film/glass.js` | The glass of the Meridian film, calculated ray by ray: how it bends, splits and colours light |
| `film/novaxis.js` | NovAxis: two axes of light turn into the gold X |
| `film/vxcapital.js` | VXCapital: a folded crystal opens into the mark |
| `film/neon.js` | Neon: a sunrise becomes the circle of the logo |
| `film/vantage.js` | Vantage Properties: "topping out": the V is drawn as a blueprint, built floor by floor in brass, and completed by its spire |
| `film/terra.js` | Terra Systems: "contour": a white relief of land under a low sun; its contour lines flow into circles, the ring swells out of one of them, the leaf grows through its gaps and the name slides out from behind the ring |
| `film/straton.js` | Straton Technologies: real footage of F-35s, cut by light. The sun flares in the canopy, two aircraft roll away over the clouds, one climbs into the night on its burner, and the streak of the burner becomes the gold bar of the mark. The name glides out from behind it |
| `film/footage.mjs` | Prepares the footage of Straton's film: smooths it to 60 pictures a second and follows the sun, the two aircraft and the burner through it |
| `film/engine.js`, `film/kit.js` | Camera, light, materials and the parts the films share |
| `film/points.json` | How the moments of one frame are spread over the lens, so blur stays smooth. `node film/points.mjs` makes it again |
| `film/logos.json`, `film/type.json` | Outlines of the logos and of the small line of text under them |

## Set up

You need Node 22 or newer, Google Chrome and a computer with a graphics chip. In this folder, run:

```
npm install
```

If Chrome is not in its usual place, put the full path to it in the `CHROME` environment variable.

## Look at a few moments

Saves one picture with the film at 0.5, 1, 2, 3, 4 and 5.5 seconds, three to a row:

```
node film/render.mjs sheet novaxis 1280 720 12 3 look.jpg 0.5,1,2,3,4,5.5
```

To save one clean picture, for a page or a cover (here second 3.34 at 1800 x 1013):

```
node film/photo.mjs straton 1800 1013 32 3.34 cover.png
```

## Make the videos

```
node film/make.mjs novaxis          all three versions of one film
node film/make.mjs novaxis phone    one version: web, phone or 4k
```

| Version | Size | Saved as |
| --- | --- | --- |
| `web` | 1920 x 1080 | `public/media/splash/novaxis.mp4`, plus a still of the last frame |
| `phone` | 1080 x 1920 | `public/media/splash/novaxis-phone.mp4`, plus a still of the last frame |
| `4k` | 3840 x 2160 | `brand/novaxis-splash.mp4` |

On a laptop without a separate graphics card, allow about 5 minutes for `web` or `phone` and 10 to 15 for `4k`. Meridian takes about twice as long because its glass is calculated ray by ray. Keep the computer awake and plugged in while it runs.

Films are rendered in short pieces, kept in `pieces/`. If a render stops, run the same command again and it continues. After changing a film, delete its pieces first (`pieces/<film>-*`), or the old ones are used. Keep `pieces/straton-real`.

The website opens the page at 5.65 seconds of the Meridian film, at 7.05 seconds of Straton's and at 5.2 seconds of the others. Those times are in `site/render.js`. A visitor's connection gets 4 seconds to download the film, so keep each one near 4 MB. `CRF` in `film/make.mjs` sets that for a film with real footage; run the command again after changing it, and the kept pieces are only joined, not rendered.

## The footage of Straton's film

The film needs a folder with three clips from dvidshub.net, named by their numbers: `952445.mp4`, `849966.mp4` and `857533.mp4` (https://www.dvidshub.net/video/952445 and so on). Then:

```
node film/footage.mjs <folder with the clips>
node film/make.mjs straton
```

# Straton's page

Everything flying, standing, sailing or diving on the page is real. Nothing on it was drawn or generated to look like a machine.

| File in `public/media/straton` | Where it comes from |
| --- | --- |
| `f35` | DVIDS video 983383: F-35As over the Pacific |
| `hawk` | DVIDS video 691381: an RQ-4 Global Hawk |
| `four` | DVIDS video 943290: two F-35s and two T-38Cs over Oklahoma, 31 October 2024 |
| `post`, `field` | DVIDS video 865615: an AN/TPS-80 radar in Lithuania, 12 March 2022 |
| `ranger` | DVIDS video 897709: the crewless ship Ranger in the Pacific, 15 September 2023 |
| `line`, `row` | DVIDS video 839665: 42 F-35As at Eielson Air Force Base, 25 March 2022 |
| `vehicle`, `ledge` | NOAA Ocean Exploration, "Engineering for Discovery", Gulf of Mexico, 2017 |
| `apart/` | Photographs of F-35s from dvidshub.net, cut along the aircraft's own panel lines by `f35/prepare.mjs`. `radar.webp`: "AN-APG-81 Antenna, 2005", Wikimedia Commons, by Daderot, CC0. `still.webp`: the page's own 3D scene without its text, for browsers that cannot draw it |
| `cover`, `card`, `slide`, `image`, `work-cover` | Stills from the same footage, made by `f35/stills.mjs` |
| `hero`, `snow`, `wake`, `coast`, `dishes` | Mixkit 4695, 3371, 40071, 44395 and 5287, Mixkit Free License |
| `region` | NASA: city lights at night, cropped |

## Conditions

Films and photographs from DVIDS are in the public domain and may be used commercially, on conditions (https://www.dvidshub.net/about/copyright):

- The page must show this sentence, word for word: "The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement." It stands under "About the pictures".
- Unit markings, tail numbers, insignia and service names are to be made unreadable.
- Nothing may suggest that the military, or anyone in a picture, supports the company. No recognisable faces.
- Straton must never be described as the maker of a machine that is shown. "F-35" and "Lightning II" are names of Lockheed Martin: have their use in advertising checked before launch.

The paths followed through the films (the lines that stay on an aircraft, the ship or the lamps) were measured picture by picture and are kept in `src/straton/paths.js`. Measure them again if a film is ever cut differently.
