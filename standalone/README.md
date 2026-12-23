# Gutter Funk without the website

| File | What it does | Works on |
|---|---|---|
| `GutterFunk.exe` | The game, ready to play, also offline | Windows 10 and 11 |
| `gutter-funk.html` | The whole game in one file. Open it in a browser. Needs internet when it starts | Mac, Linux, Windows |
| `play-gutter-funk.bat` | Opens `gutter-funk.html` in its own window. Needs internet | Windows |
| `make-gutter-funk-exe.bat` | Builds `GutterFunk.exe` for you, from the html file next to it | Windows |

**Just want to play?** Take the exe on Windows, or the html file on anything else.

## Build the exe yourself

Because you like to know what is inside, or because you changed something in the html file.

1. Keep `make-gutter-funk-exe.bat` and `gutter-funk.html` together in one folder
2. Double-click `make-gutter-funk-exe.bat`
3. It downloads the 3D and physics libraries, packs them with the game and compiles one program
4. When it says *Done*, `GutterFunk.exe` is in this folder

## What building needs

- Windows 10 or 11. The compiler is already part of Windows, there is nothing to install
- Internet while building, not while playing
- Edge, Chrome or Brave to play. The exe uses it to show the game in its own window

## If something complains

- **"Windows protected your PC"**: that appears because the file is home-made and not signed. Choose *More info*, then *Run anyway*. The bat file is plain text, so you can read what it does first
- **"gutter-funk.html is not in this folder"**: unzip the download first, do not run the bat from inside the zip
- **"That did not work"**: check your internet connection and run it again
- **"Could not write GutterFunk.exe"**: the game is still open. Close it and try again

Progress in the exe is kept separately from the website.
