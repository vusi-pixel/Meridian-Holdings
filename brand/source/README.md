# The splash films

Code for the four splash films. Each film is drawn frame by frame in Google Chrome and turned into a video, so any part of it can be changed and rendered again.

| File | What it is |
| --- | --- |
| `film/meridian.js` | Meridian Holdings: a flight past blades of blue glass at sunrise. They look abstract until the camera reaches the one point where they line up as the logo. The name then slides out from behind it |
| `film/glass.js` | The glass of the Meridian film, calculated ray by ray: how it bends, splits and colours light |
| `film/novaxis.js` | NovAxis: two axes of light turn into the gold X |
| `film/vxcapital.js` | VXCapital: a folded crystal opens into the mark |
| `film/neon.js` | Neon: a sunrise becomes the circle of the logo |
| `film/vantage.js` | Vantage Properties: "topping out": the V is drawn as a blueprint, built floor by floor in brass, and completed by its spire |
| `film/terra.js` | Terra Systems: "contour": a white relief of land under a low sun; its contour lines flow into circles, the ring swells out of one of them, the leaf grows through its gaps and the name slides out from behind the ring |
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

Films are rendered in short pieces, kept in `pieces/`. If a render stops, run the same command again and it continues. After changing a film, delete `pieces/` first, or the old pieces are used.

The website opens the page at 5.65 seconds of the Meridian film and at 5.2 seconds of the others. Those times are in `site/render.js`.
