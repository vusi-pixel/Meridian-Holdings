# The splash films

Code for the splash films. Each film is drawn frame by frame in Google Chrome and turned into a video, so any part of it can be changed and rendered again.

| File | What it is |
| --- | --- |
| `film/meridian.js` | Meridian Holdings: a flight past blades of blue glass at sunrise. They look abstract until the camera reaches the one point where they line up as the logo. The name then slides out from behind it |
| `film/glass.js` | The glass of the Meridian film, calculated ray by ray: how it bends, splits and colours light |
| `film/novaxis.js` | NovAxis: two axes of light turn into the gold X |
| `film/vxcapital.js` | VXCapital: a folded crystal opens into the mark |
| `film/neon.js` | Neon: "one light", followed through real footage from the launch pad to the logo. NASA's engines start in the dark, their fire becomes the flame of a Falcon Heavy, then of a Falcon 9 inside the clouds, then the light in which a lander comes down on the Moon. The edge of the Earth curls up into the circle of the mark, a launch climbs through it and hardens into the needle, and the name glides out from behind |
| `film/footage-neon.mjs` | Prepares the footage of Neon's film and follows the flames and the edge of the Earth through it |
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

Films are rendered in short pieces, kept in `pieces/`. If a render stops, run the same command again and it continues. After changing a film, delete its pieces first (`pieces/<film>-*`), or the old ones are used. Keep `pieces/straton-real` and `pieces/neon-real`: they hold the prepared footage.

The website opens the page at 5.65 seconds of the Meridian film, at 7.05 seconds of Straton's, at 7.4 seconds of Neon's and at 5.2 seconds of the others. Those times are in `site/render.js`. A visitor's connection gets 4 seconds to download the film, so keep each one near 4 MB. `CRF` in `film/make.mjs` sets that for a film with real footage; run the command again after changing it, and the kept pieces are only joined, not rendered.

## The footage of Straton's film

The film needs a folder with three clips from dvidshub.net, named by their numbers: `952445.mp4`, `849966.mp4` and `857533.mp4` (https://www.dvidshub.net/video/952445 and so on). Then:

```
node film/footage.mjs <folder with the clips>
node film/make.mjs straton
```

## The footage of Neon's film

All of it comes from NASA's own library (https://images.nasa.gov/details/ followed by the name below), filmed by NASA's own cameras. The addresses of the originals are `https://images-assets.nasa.gov/video/<name>/<name>~orig.mp4`; most are very large, and ffmpeg can fetch only the seconds it needs (`-ss <from> -t <length>` before `-i`).

| Folder | Name in NASA's library | From second, length | What it shows |
| --- | --- | --- | --- |
| `artemis` | `KSC-20260401-MH-AJN01-0001-Artemis_II_Launch_Mobile_Launcher_High_Speed-M19183` | 920, 92 | The engines and boosters of NASA's Artemis II start, in high speed |
| `ucs7` | `KSC-20260830-MH-AJN01-0001-Roman_Space_Telescope_Isolated_Launch_and_Landing_Views-M26246` | 620, 42 | SpaceX's Falcon Heavy climbs with NASA's Roman telescope |
| `crew2clouds` | `KSC-20210423-MH-AJW01-0001-SpaceX_Crew_2_Isolated_Launch_Views_Broll_String_4K-3273128` | 448, 34 | SpaceX's Falcon 9 with Crew-2 in the clouds, from NASA's Vehicle Assembly Building |
| `crew2plume` | the same | 524, 60 | The same launch, high above the coast: the blue fan |
| `moon` | `Final_Out_CRF35` | all | Firefly Aerospace's Blue Ghost comes down on the Moon, seen by NASA's cameras under the lander |
| `earth` | `jsc2022m000172_Earth_in_4K_Expedition_65_Edition` | 2950, 24 | Cities at night and a sunrise, from the International Space Station |

Put each clip in its own folder as `clip.mp4` (`<folder>/artemis/clip.mp4` and so on). Then:

```
node film/footage-neon.mjs <folder>
node film/make.mjs neon
```

NASA's footage may be used on a commercial site, on conditions (https://www.nasa.gov/nasa-brand-center/images-and-media/): nothing may suggest that NASA supports the company, NASA's logos may not be used, and no recognisable person may appear. So the emblem and the flag on the nose of the Falcon Heavy are painted over, and the credit on Neon's page (`credit` in `site/content.js`) names whose vehicles are shown and says that Neon did not build or launch them. Films that belong to SpaceX, Rocket Lab, Blue Origin or Firefly themselves are not used: their owners have not given permission. "Falcon", "Falcon Heavy" and "Blue Ghost" are names of their makers: have their use checked before launch.

# Straton's page

Everything flying, standing, sailing or diving on the page is real footage or a real photograph. Only the blueprints are drawn: the lines on them, and what they show inside the machines.

| File in `public/media/straton` | Where it comes from |
| --- | --- |
| `f35` | DVIDS video 983383: F-35As over the Pacific |
| `hawk` | DVIDS video 691381: an RQ-4 Global Hawk |
| `four` | DVIDS video 943290: two F-35s and two T-38Cs over Oklahoma, 31 October 2024 |
| `post`, `field` | DVIDS video 865615: an AN/TPS-80 radar in Lithuania, 12 March 2022 |
| `ranger` | DVIDS video 897709: the crewless ship Ranger in the Pacific, 15 September 2023 |
| `line`, `row` | DVIDS video 839665: 42 F-35As at Eielson Air Force Base, 25 March 2022 |
| `vehicle`, `ledge` | NOAA Ocean Exploration, "Engineering for Discovery", Gulf of Mexico, 2017 |
| `apart/` | The F-35 that comes apart, cut along its own panel lines by `f35/prepare.mjs`. The aircraft: U.S. Air Force photograph 130516-F-XL333-450. Inside it: the engine "Sdd f135 018" (U.S. Air Force, 2003), and bare frames and a wing in primer (090831-D-7203C-028 and 090831-D-7203C-024, by Cherie Cullen, U.S. Department of Defense, 2009), all from Wikimedia Commons; pipes in a bay from DVIDS photograph 9879420 (U.S. Navy). All of these are in the public domain. `radar.webp`: "AN-APG-81 Antenna, 2005", Wikimedia Commons, by Daderot, CC0. `lines.webp`: the aircraft's panel lines as a drawing, made by `parts/lines.mjs` |
| `parts/` | The five other machines that come apart, each cut from one photograph on dvidshub.net by `parts/cut.mjs`. `high`: 7857370, an RQ-4 Global Hawk, by Bryce Bennett. `team`: 6054347, an XQ-58A Valkyrie, U.S. Air Force. `post`: 8564895, an AN/TPS-80 radar, by Lance Cpl. Matthew Morales. `sea`: 7286070, the ship Ranger, by Tyler R. Fraser. `deep`: 1868255, a crewless submarine, Office of Naval Research |
| `still.webp`, `*-still.webp` | The page's own 3D scenes without their text, for browsers that cannot draw them |
| `cover`, `card`, `slide`, `image`, `work-cover` | Stills from the same footage, made by `f35/stills.mjs` |
| `hero`, `snow`, `wake`, `coast`, `dishes` | Mixkit 4695, 3371, 40071, 44395 and 5287, Mixkit Free License |
| `region` | NASA: city lights at night, cropped |

## The machines that come apart

Each machine is one photograph, cut into its parts. The parts lie exactly on the photograph until the visitor scrolls, so the picture seems to open. Every part exists twice: as the photograph and as a blueprint of it. What the camera could not see (what is under a wing, the far side of a panel) is filled in from its surroundings, and what is inside the machine is drawn.

| File | What it is |
| --- | --- |
| `src/straton/drawings/<machine>.js` | The outline of every part, in pixels of the photograph, where each part goes, what the notes point at, and how the picture is framed on wide and upright screens. The entries are explained in `shapes.js` |
| `src/straton/blueprint.js` | Builds the scene from that file |
| `src/straton/plan.js` | The scroll positions at which things happen, the same for all five machines |
| `parts/cut.mjs` | Cuts the photograph and draws the blueprint. It writes `public/media/straton/parts` and `src/straton/drawings/<machine>.sheet.js` |

After changing an outline, or with a new photograph, run this in `brand/source`:

```
node parts/cut.mjs high <the photograph, in its original size>
```

Set `LOOK` to a file name ending in `.jpg` to get all the parts on one picture for checking. Names and texts of the parts are in `site/content.js`, under `drawing`.

## Conditions

Films and photographs from DVIDS are in the public domain and may be used commercially, on conditions (https://www.dvidshub.net/about/copyright):

- The page must show this sentence, word for word: "The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement." It stands under "About the pictures".
- Unit markings, tail numbers, insignia and service names are to be made unreadable.
- Nothing may suggest that the military, or anyone in a picture, supports the company. No recognisable faces.
- Straton must never be described as the maker of a machine that is shown. "F-35" and "Lightning II" are names of Lockheed Martin: have their use in advertising checked before launch.

The paths followed through the films (the lines that stay on an aircraft, the ship or the lamps) were measured picture by picture and are kept in `src/straton/paths.js`. Measure them again if a film is ever cut differently.
