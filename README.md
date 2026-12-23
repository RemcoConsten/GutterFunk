<p align="center"><img src="logo.png" alt="Gutter Funk" width="520"></p>

<p align="center"><b>Bowling with real physics. And a chair in the way.</b><br>
Runs in your browser, on a computer or a phone. Free, no account, no ads, one duck.</p>

<p align="center"><img src="preview.webp" alt="A chair gets bowled over, fireworks go off above the lane, pins regret everything" width="720"></p>

## Play

**[Play Gutter Funk](https://remcoconsten.github.io/GutterFunk/)**

It starts as a Christmas card. The switch in the corner turns it back into a normal bowling alley, or as normal as it gets.

| | How to throw |
|---|---|
| **Mouse** | Point to aim, press and hold for power, slide sideways for curve, let go |
| **Phone** | Set the curve bar, then swipe up the lane. Or hold the power bar and let go |
| **Moving over** | Drag the ball sideways |

## Install it as an app

Gutter Funk is a web app you can install. It gets its own icon, fills the screen and also works without internet.

- **Android, Chrome or Edge:** press **Install the game** on the website, or choose *Install app* in the browser menu
- **iPhone and iPad:** open the website in Safari, tap *Share*, then *Add to Home Screen*
- **Mac, Safari:** *File*, then *Add to Dock*

Open it once while you are online. After that the train tunnel is no longer an excuse.

## Download it

You never have to: the website is the whole game. If you like files, everything is in the [`standalone`](standalone) folder.

| You have | Take this |
|---|---|
| **Windows** | [`GutterFunk.exe`](standalone/GutterFunk.exe). One file, works offline. Uses the Edge or Chrome you already have |
| **Mac or Linux** | [`gutter-funk.html`](standalone/gutter-funk.html). Open it in your browser. Needs internet when it starts. For offline, install the web app above |
| **Trust issues** | Build the exe yourself, see below. We understand |

On a file's page, press the **download** icon at the top right.

Windows may say *"Windows protected your PC"*, because the exe is home-made and not signed. Choose *More info*, then *Run anyway*. Or build it yourself.

### Build the exe yourself

1. Download this repository: green **Code** button, then **Download ZIP**, and unzip it
2. Open the `standalone` folder and double-click **`make-gutter-funk-exe.bat`**
3. Wait for *Done*. It replaces `GutterFunk.exe` with your own fresh one

There is nothing to install: the compiler is part of Windows. You need internet once, while it builds. More in the [standalone README](standalone/README.md).

## Watch the trailers

- [The Christmas trailer](trailers/gutter-funk-christmas-trailer.mp4): the official rules of a quiet Christmas
- [The original trailer](trailers/gutter-funk-trailer.mp4): the official rules of bowling

Press **Download** (or *View raw*) if GitHub does not play them.

## What is in the box

- **Three modes.** Turf War against 8 rivals, 43 Dares, and 2 Players on one screen
- **Five lanes.** The street, an ice rink, a windy rooftop, supermarket aisle 7 and the moon. Each has its own trouble
- **A shop.** 22 balls, 10 trails, outfits for the pins, and power-ups to go. You pay in empty cans
- **65 side quests** and 11 power-ups
- **Things in the way.** You will find out
- **Christmas mode.** For every lane, with its own music. Also works in July

<p align="center"><img src="lane-ice.jpg" width="19%" alt="Ice rink"> <img src="lane-roof.jpg" width="19%" alt="Rooftop"> <img src="lane-market.jpg" width="19%" alt="Supermarket"> <img src="lane-moon.jpg" width="19%" alt="Moon"> <img src="xlane-street.jpg" width="19%" alt="The street at Christmas"></p>

## If it is too much

| Button | What it does |
|---|---|
| **Chaos** | Off gives you plain bowling |
| **Picture** | Auto, high, medium or low. Pick a lower one if your phone gets warm |
| **Rays** | Ray traced reflections, for computers with a good graphics card |
| **Lane** | Your rival picks, you pick, or it is a surprise |
| **Start over** | Wipes your progress. It asks first |

Progress is saved in your own browser and is not sent anywhere.

## Shortcuts for links

`play.html` opens the game directly. You can add:

- `?xmas=1` or `?xmas=0` for Christmas or not
- `?lane=STREET`, `ICE`, `ROOF`, `MARKET` or `MOON` to start on that lane
- `?go=turf`, `dare` or `duel` to start in that mode

For example: `play.html?xmas=0&lane=MOON`

## Under the lane

- [three.js](https://threejs.org) draws it, [cannon-es](https://github.com/pmndrs/cannon-es) helps with the physics. Both are included, both are MIT licensed, see [lib/LICENSES.txt](lib/LICENSES.txt)
- The friction is its own code: the ball skids on the oil, grips, hooks and then rolls, like a real one
- All models, textures, sounds and songs of the game are made with code. There are no downloaded 3D models
- The font is Bangers, under the SIL Open Font License
- The website needs no building. To run it on your own computer, start a small web server in this folder, for example `python -m http.server`, and open `http://localhost:8000`

## Credits

A game by **Remco Consten**. Code by Claude Opus 5.6, which has never held a bowling ball. It shows.

No pins were asked. Please put the chair back when you are done.
