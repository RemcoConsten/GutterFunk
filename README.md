Main version: all development happens here

<p align="center"><img src="logo.png" alt="Gutter Funk" width="520"></p>

<p align="center"><b>Bowling with real physics. And a chair in the way.</b><br>
Runs in your browser, on a computer or a phone. Free, no account, no ads, one duck.</p>

<p align="center">
<a href="https://remcoconsten.github.io/GutterFunk/"><img alt="play: in your browser" src="https://img.shields.io/badge/play-in%20your%20browser-ff1f8f?style=flat-square"></a>
<a href="https://github.com/RemcoConsten/GutterFunk/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/RemcoConsten/GutterFunk/actions/workflows/test.yml/badge.svg?branch=main"></a>
<a href="CHANGELOG.md"><img alt="version: 1.0.0-rc.4" src="https://img.shields.io/badge/version-1.0.0--rc.4-6a24e0?style=flat-square"></a>
<a href="#every-way-to-play"><img alt="installable: works offline" src="https://img.shields.io/badge/installable-works%20offline-12b886?style=flat-square&logo=pwa&logoColor=white"></a>
<br>
<a href="standalone/GutterFunk.exe"><img alt="Windows: exe" src="https://img.shields.io/badge/Windows-exe-0078d4?style=flat-square"></a>
<a href="#every-way-to-play"><img alt="Mac: yes" src="https://img.shields.io/badge/Mac-yes-555555?style=flat-square&logo=apple&logoColor=white"></a>
<a href="#every-way-to-play"><img alt="Linux: yes" src="https://img.shields.io/badge/Linux-yes-e0a800?style=flat-square&logo=linux&logoColor=white"></a>
<a href="#every-way-to-play"><img alt="Android: yes" src="https://img.shields.io/badge/Android-yes-3ddc84?style=flat-square&logo=android&logoColor=white"></a>
<a href="#every-way-to-play"><img alt="iPhone: yes" src="https://img.shields.io/badge/iPhone-yes-333333?style=flat-square&logo=apple&logoColor=white"></a>
<br>
<a href="https://threejs.org"><img alt="three.js: 0.170" src="https://img.shields.io/badge/three.js-0.170-000000?style=flat-square&logo=threedotjs&logoColor=white"></a>
<a href="https://github.com/pmndrs/cannon-es"><img alt="cannon-es: 0.20" src="https://img.shields.io/badge/cannon--es-0.20-8a4b08?style=flat-square"></a>
<a href="LICENSE"><img alt="license: CC BY-NC 4.0" src="https://img.shields.io/badge/license-CC%20BY--NC%204.0-2f6fde?style=flat-square"></a>
<img alt="tracking: none" src="https://img.shields.io/badge/tracking-none-1fa54e?style=flat-square">
<img alt="ducks: 1" src="https://img.shields.io/badge/ducks-1-ffb800?style=flat-square">
<img alt="chairs: in the way" src="https://img.shields.io/badge/chairs-in%20the%20way-c9762e?style=flat-square">
</p>

<p align="center"><img src="preview.webp" alt="A chair gets bowled over, fireworks go off above the lane, pins regret everything" width="720"></p>

## Play

**[Play Gutter Funk](https://remcoconsten.github.io/GutterFunk/)**

It starts as a Christmas card. The switch in the corner turns it back into a normal bowling alley, or as normal as it gets.

| | How to throw |
|---|---|
| **Mouse** | 1. Drag the ball left or right. 2. Curve: hold the right button and slide, or use the wheel. 3. Point to aim. 4. Hold the left button for power, let go to throw |
| **Phone** | 1. Drag the ball left or right. 2. Set the curve bar. 3. Swipe up the lane. Or hold the power bar and let go |
| **Moving over** | Drag the ball sideways |

## Every way to play

The website is the whole game, so you never have to download anything. But some people like files, and some people like trains without wifi.

| | How | Windows | Mac | Linux | Phone | Offline |
|---|---|:-:|:-:|:-:|:-:|:-:|
| 1 | **[The website](https://remcoconsten.github.io/GutterFunk/)**. Click, play | ✅ | ✅ | ✅ | ✅ | |
| 2 | **[Install it as an app](#install-it-as-an-app)**. Own icon, full screen | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | **[`gutter-funk.html`](standalone/gutter-funk.html)**. One file with everything inside, open it in your browser | ✅ | ✅ | ✅ | | ✅ |
| 4 | **[`GutterFunk.exe`](standalone/GutterFunk.exe)**. A ready-made program | ✅ | | | | ✅ |
| 5 | **[Build that exe yourself](#build-the-exe-yourself)** | ✅ | | | | ✅ |
| 6 | **[Run the website on your own computer](#run-the-website-yourself)** | ✅ | ✅ | ✅ | | ✅ |

**Not sure?** Take number 1. On Mac or Linux without internet, take number 3.

To download a file from GitHub, open it and press the download icon at the top right.

### Install it as an app

- **Android, Chrome or Edge:** press **Install the game** on the website, or choose *Install app* in the browser menu
- **iPhone and iPad:** open the website in Safari, tap *Share*, then *Add to Home Screen*
- **Mac:** in Safari choose *File*, then *Add to Dock*. In Chrome or Edge, use the install icon in the address bar
- **Linux:** in Chrome, Chromium or Edge, use the install icon in the address bar

Open it once while you are online. After that the train tunnel is no longer an excuse.

### Mac and Linux, in a window of its own

Download [`gutter-funk.html`](standalone/gutter-funk.html) and double-click it. If you want a clean window without tabs, and you have Chrome, use the terminal:

```sh
# Mac
open -na "Google Chrome" --args --app="file://$HOME/Downloads/gutter-funk.html"

# Linux (the command can also be chromium or microsoft-edge)
google-chrome --app="file://$HOME/Downloads/gutter-funk.html"
```

### The Windows exe

`GutterFunk.exe` is one file. It uses the Edge, Chrome or Brave you already have to show the game in its own window.

Windows may say *"Windows protected your PC"*, because the exe is home-made and not signed. Choose *More info*, then *Run anyway*. Or do not trust us at all, and use the next option.

### Build the exe yourself

1. Download this repository: green **Code** button, then **Download ZIP**, and unzip it
2. Open the `standalone` folder and double-click **`make-gutter-funk-exe.bat`**
3. Wait for *Done*. It replaces `GutterFunk.exe` with your own fresh one

There is nothing to install and it works without internet: the compiler is part of Windows, and the game with its libraries is already in the download. More in the [standalone README](standalone/README.md).

### Run the website yourself

```sh
git clone https://github.com/RemcoConsten/GutterFunk.git
cd GutterFunk
python3 -m http.server
```

Then open `http://localhost:8000`. On Windows the last command is `python -m http.server`. Any other small web server works too. There is nothing to build.

## Watch the trailers

- [The Christmas trailer](trailers/gutter-funk-christmas-trailer.mp4): the official rules of a quiet Christmas
- [The Christmas trailer, small](trailers/gutter-funk-christmas-whatsapp.mp4): the same film under 16 MB, made for WhatsApp and other chats
- [The original trailer](trailers/gutter-funk-trailer.mp4): the official rules of bowling
- What is new, in one minute and a bit: [normal](news.mp4) and [Christmas](xmas-news.mp4)

Press **Download** (or *View raw*) if GitHub does not play them.

## What is in the box

- **Three modes.** Turf War against 8 rivals, 65 Dares, and 2 Players on one screen
- **Five lanes.** The street, an ice rink, a windy rooftop, supermarket aisle 7 and the moon. Each has its own trouble
- **A shop.** 22 balls, 10 trails, outfits for the pins, and power-ups to go. You pay in empty cans
- **A lane with oil, like a real one.** The ball slides on oil and curves on dry wood. Every ball pushes the oil aside and leaves a pale streak, so the same shot curves more every time. The oil piles up next to it, in blue, and there the ball slides. A can of lane oil from the shop, also halfway a match, brings out a small machine that fixes it, once a game

  <img src="oil.png" alt="Three lanes from above. The same shot curves more every time. The oil piles up on the left if you keep throwing from right to left. A straight ball that crosses an old streak slows down a bit but stays straight." width="760">

- **Insides for your ball.** Rubber curves more but is slower, lead hits harder but curves less, and so on. Every one has a good and a bad side
- **Pranks to go.** Pack a card that ruins one frame of your next rival
- **An online leaderboard** for Turf War: all time, this week and today. Playing never needs an account. You only pick a nickname if you want to save your score on it, or press RANDOM NAME. Every name has its own row with its best game, up to 5 names per device, so you can pass your phone around
- **A bag.** Everything you own is in it: balls, insides, trails, outfits for the pins and the cards you packed. Press BAG, tap something, and you use it, also halfway a match. The shop is next to it. With 2 players, each of you has a bag
- **An arrow that says nothing.** It shows your throw on a fresh lane. What the worn oil does is up to you to read. Too hard? Turn on HINT under DISPLAY, and the arrow counts it
- **Ray tracing, also on phones.** Real reflections in the floor, if your device can handle them. Off until you turn on RAYS. A speed test tells you what your device can take
- **65 side quests** and 12 power-ups
- **Things in the way.** You will find out
- **Christmas mode.** For every lane, with its own music. Also works in July
- **Real snow on [the website](https://remcoconsten.github.io/GutterFunk/).** Roll it, stack it, put a hat on it, then bowl it over. In normal mode there is a lane on top of the page, and junk on everything else

<p align="center"><img src="lane-ice.jpg" width="19%" alt="Ice rink"> <img src="lane-roof.jpg" width="19%" alt="Rooftop"> <img src="lane-market.jpg" width="19%" alt="Supermarket"> <img src="lane-moon.jpg" width="19%" alt="Moon"> <img src="xlane-street.jpg" width="19%" alt="The street at Christmas"></p>

## If it is too much

Chaos and the lane are in the window you get before a match. The rest is behind **Display**, top right, at any moment.

| Button | What it does |
|---|---|
| **Chaos** | Off gives you plain bowling |
| **Quality** | Auto, high, medium or low. Pick a lower one if your phone gets warm |
| **Rays** | Ray traced reflections, for computers and strong phones. Off by default. More below |
| **FPS** | Shows in the corner how many pictures per second you get. 60 is smooth, under 30 is not |
| **Hint** | On: the arrow also counts the worn oil |
| **Speed test** | Finds the *Quality* and *Rays* that suit your device. More below |
| **Lane** | Your rival picks, you pick, or it is a surprise |
| **Start over** | In the main menu. Wipes your progress. It asks first |

Progress is saved in your own browser.

### Rays

| Setting | What you get |
|---|---|
| **Off** | The normal picture. This is how the game starts |
| **Low** | Real reflections in the floor only. Made for phones |
| **Medium** | A sharper floor, real shadows, and a shine on the ball and pins |
| **High** | Nearly everything. For computers with a good graphics card |
| **Ultra** | Experimental. The floor mirrors everything that is really there, and reflections show up in reflections. For computers with a strong graphics card, not for phones |

The game remembers your choice. If Rays did not start well, the game turns them off the next time you open it.

We tried this on one phone, a Samsung Galaxy S25. Low ran at about 60 pictures per second there. Medium and High were too heavy on some lanes. Your phone may think differently, and that is what the speed test is for.

Ultra is not fully tested yet, and nobody has measured how fast it runs. It is never on unless you pick it. On computers the speed test tries it too, the short one only if High ran smoothly. It only advises Ultra if your computer has clear room to spare.

### The speed test

Open **Display** and press **Speed test**. The game plays the same throw with different settings and measures how smoothly that goes. Leave the game open and do not touch it.

| Test | Takes about | What it does |
|---|---|---|
| **Short** | A minute and a half, on a computer up to two minutes | The heaviest lane |
| **One lane** | A minute and a half, on a computer up to two minutes | You pick the lane |
| **Full** | Six and a half minutes, on a computer up to seven | Every lane and every setting |

At the end you get advice: first the highest *Quality* that stays smooth, then the most *Rays* that still fit. Press **Use these settings**, or **Keep mine**. You can stop at any time. Nothing in the test counts, your match comes back afterwards, and nothing is sent anywhere.

Your device may get warm. That is normal. Give it a little break before you run the test again. If it also gets really warm while you play, choose a lower *Rays* or *Quality*.

### What the leaderboard sends

When you start a Turf War match online, your browser gets a random player number from Google Firebase, so that the server knows when the match began. When you choose to put your score on the leaderboard, we store your nickname, score, rival, the time and the balls of that game. The nickname, score, rival, time and player number are public. No e-mail address, no real name. Google sees your IP address, as every website does. Scores stay until they are deleted: [open an issue](https://github.com/RemcoConsten/GutterFunk/issues/new/choose) and yours goes. The offline versions send nothing at all.

Scores are checked on the server: the rules count every ball again. How that works is in [leaderboard/README.md](leaderboard/README.md).

## Shortcuts for links

`play.html` opens the game directly. You can add:

- `?xmas=1` or `?xmas=0` for Christmas or not
- `?lane=STREET`, `ICE`, `ROOF`, `MARKET` or `MOON` to start on that lane
- `?go=turf`, `dare` or `duel` to start in that mode, `?go=bag`, `?go=shop` or `?go=board` for your bag, the shop or the leaderboard

For example: `play.html?xmas=0&lane=MOON`

## Under the lane

- [three.js](https://threejs.org) draws it, [cannon-es](https://github.com/pmndrs/cannon-es) helps with the physics. Both are included, both are MIT licensed, see [lib/LICENSES.txt](lib/LICENSES.txt)
- The friction is its own code: the ball skids on the oil, grips, hooks and then rolls, like a real one
- All models, textures, sounds and songs of the game are made with code. There are no downloaded 3D models
- The font is Bangers, under the [SIL Open Font License](lib/OFL-Bangers.txt)
- Every change is tested on real machines: Windows builds and starts the exe, and the game is played in Chromium, Firefox and Safari's engine on Windows, Mac and Linux. Machines without a graphics card only have to start it. The leaderboard has its own tests. See [Tests](https://github.com/RemcoConsten/GutterFunk/actions/workflows/test.yml) and [Tests on Mac](https://github.com/RemcoConsten/GutterFunk/actions/workflows/test-mac.yml), which runs when the game itself changes

## Something broken?

[Open an issue](https://github.com/RemcoConsten/GutterFunk/issues/new/choose) and say what you were bowling on. Want to change something yourself? Read [CONTRIBUTING](CONTRIBUTING.md). What changed when is in the [CHANGELOG](CHANGELOG.md).

**Black screen or a message about 3D?** Turn on hardware acceleration in your browser, or try another one. **Slow?** Run the [speed test](#the-speed-test), or set *Quality* to low and leave *Rays* off.

## License

[CC BY-NC 4.0](LICENSE). Play it, change it, translate it, share it. Two rules: give credit with a link to this page and say what you changed, and do not make money with it. The libraries and the font keep their own licenses, see above.

## Credits

A game by **Remco Consten**. Code by Claude Opus 5.6, which has never held a bowling ball. It shows.

No pins were asked. Please put the chair back when you are done.
