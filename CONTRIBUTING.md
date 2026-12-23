# Helping out

Found a bug, or have an idea? [Open an issue](https://github.com/RemcoConsten/GutterFunk/issues/new/choose). A picture says more than a thousand pins.

## Where things are

| Place | What |
|---|---|
| `index.html` | The website |
| `play.html` | The game, as the website uses it |
| `lib/` | three.js and cannon-es |
| `sw.js`, `manifest.webmanifest` | What makes it installable |
| `standalone/` | The versions you can download |
| `.github/` | The automatic tests |

## Changing something

1. Start a small web server in this folder: `python3 -m http.server`
2. Change `play.html` and reload the page. There is no build step
3. If you change `play.html` or `lib/`, also change the number in the `NAME` line of `sw.js`. Otherwise installed games keep the old version
4. The files in `standalone/` contain a copy of the game. A change in `play.html` does not end up there by itself
5. Send a pull request. The tests throw a ball for you

## House rules

- Original characters only
- Keep it silly, keep it kind
- Put the chair back
