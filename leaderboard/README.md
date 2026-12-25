# Gutter Funk leaderboard

An online top 100 for Turf War, with a daily and a weekly board. It is free: no payment card, no billing account, no server of your own.

For this game the steps below are done. They are here for anybody who makes their own version: use your own Firebase project, not this one. With `firebase: null` in `web/leaderboard.config.js` the leaderboard is switched off, and the game never contacts Firebase.

## Switch it on

You need the Firebase project `gutter-funk`. Stay on the **Spark** plan, that is the free one.

1. Open the [Firebase console](https://console.firebase.google.com) and choose `gutter-funk`.
2. **Sign-in.** Go to *Authentication*, tab *Sign-in method*. Switch on **Anonymous**. Players never see a login. It only gives every browser a random number.
3. **Database.** Go to *Firestore Database* and create a database, if there is none yet. Standard edition, name `(default)`, a location in Europe (for example `europe-west4`, that is the Netherlands), and *production mode*. You cannot change the location later.
4. **Rules.** Open the file `firestore.rules` in a text editor and copy everything. In the console, go to *Firestore Database*, tab *Rules*. Replace everything there, and press **Publish**.
   No `firestore.rules` in the folder? It is there in base64 as `firestore.rules.b64`, so that nobody trips over the bad words. Decode that, or run `npm run rules`, that makes it. You need [Node.js](https://nodejs.org) 22 or newer.
5. **Web app.** Go to *Project settings*, *Your apps*, and add a web app (the `</>` button). You do not need Hosting. You now see a block called `firebaseConfig`.
6. Paste that block into `web/leaderboard.config.js`, in the place of `null`.
7. Put the game online and play one whole Turf War match. Send the score. It must appear on all three boards.

Do step 7 before you tell anybody. The rules were tested with a home-made copy of the rules engine, **not with Google's own emulator**. If your score is "not accepted", the rules need a fix. The game itself does not suffer.

The console also has a *Rules Playground*, on the Rules tab. Three quick checks there, all without signing in:

| Try | Path | Must be |
|---|---|---|
| get | `/bans/test` | denied |
| get | `/tickets/test` | denied |
| create | `/boards/all/s/test` | denied |

The Playground looks at one step at a time, so it cannot play a whole match for you.

**What is secret?** Nothing in `firebaseConfig`. It is public by design, it only says which project to talk to. The rules protect the scores. Never put a *service account* file, a private key or a password in the game. The leaderboard does not need any.

## What free means

Per day, [according to Firebase](https://firebase.google.com/docs/firestore/quotas):

| Free per day | Enough for about |
|---|---|
| 50,000 reads | 500 looks at a full board of 100 rows |
| 20,000 writes | 3,300 sent scores, at 6 writes each |

Starting a match also costs one write and one read, sending a score about ten reads. A board stays in the browser for a minute, so looking again at once is free. There is also 1 GiB of storage.

**When it is used up** the board says "closed for today" and the game goes on. You do not get a bill, because there is no card. Firestore starts again around midnight in California, about 09:00 here. Firebase's [page about plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) says in general that a product can stay off for the rest of the month. For Firestore the limits are per day.

The reads run out first. If that happens often, make `TOP` in `shared/score.js` smaller, for example 50, and publish new rules.

## Clean up

All of this is in *Firestore Database*, tab *Data*.

- **Remove a score.** Open `boards`, then `all`, then `s`. Find the row and delete that document. Do the same in the newest `day_...` and `week_...`.
- **Ban a player.** The ID of the row is the number of that player. Leave out `_1` to `_4` at the end: that only says which of their names it is. Create a collection `bans`, and in it a document with that number as the ID. It can stay empty.
- **Ban a name.** The same, but the ID is the name in small letters, without spaces, signs and accents: `K. Évin!` becomes `kevin`. This does not remove rows that are already there.
- **Old boards.** Old days and weeks are not deleted by themselves, because that needs a paid plan. Nobody sees them in the game. Delete the old ones now and then. The highest number is the newest.
- **More bad words.** They are in `shared/names.js`, in ROT13 (any ROT13 website can read it). Then run `npm test`, `npm run rules`, and publish again as in step 4. Put `firestore.rules` nowhere public, the words are readable in there.

## What it stops, and what not

The rules run at Google, not in the browser. They count the ten-pin score again from every ball. They check that the bonus is possible against that rival, that the match took between one minute and three hours, and that every game is used once. They check the name too. So 9999999 does not get in, and neither does a changed total.

Every name has its own row, and a device has at most 5 names. The rules check that too: one game can only write one row. The name itself is not reserved. Two people can both be called Jan, and the page then makes the second one Jan 2.

They cannot see whether somebody really threw a ball, because the game runs in the browser of the player. Somebody who can program can still make up a believable game, wait a minute and send it. Somebody can also waste the free amount of a day on purpose. No free solution stops this completely. For a bowling game with a chair in the way it is fine: remove the row.

Optional: *App Check* makes both harder. Register the web app there with reCAPTCHA Enterprise, put the site key in `appCheckSiteKey`, look at the numbers for some days, and only then switch on *Enforce* for Firestore. It sends data about visitors to Google's reCAPTCHA. This part was not tested.

## Text for the README of the game

> **Online leaderboard.** When you start a Turf War match, your browser gets a random player number from Google Firebase. When you send a score, we store your nickname, score, rival, the time and the balls of your last game. The nickname, score, rival, time and player number are public. No e-mail address, no real name. Google sees your IP address, as every website does. Scores stay until we delete them. Ask, and we remove yours.

## For the person who builds it into the game

Copy `web/` and `shared/` next to each other. Load it so that a missing file cannot stop the game:

```js
const LB = await import('./web/leaderboard.js').catch(() => null);
```

| When | Call |
|---|---|
| Show or hide the button | `LB?.enabled()` |
| Turf War starts | `LB.begin(SV.rival)`, before the rival number goes up. Do not wait for it |
| Every throw | `LB.mark()` |
| Match over | `LB.finish({ frames, bonus })` gives `{ score, newBest }`, only on this device |
| Player wants to send | `await LB.submit({ name, frames, bonus })` gives `best.all`, `best.day` and `best.week`, each with `score`, `rank` and `improved` |
| Before asking for a name | `await LB.prepare()`: who is on the board, and which names this device has. `LB.names()` gives those |
| While typing a name | `LB.place(name)` gives the `name` as it will be on the board. `taken` is true if somebody else had it and a number was added |
| Show a board | `await LB.board('all')`, or `'day'`, `'week'`. `rows` is always filled, also when `ok` is false |
| Something waits to be sent | `LB.pending()`, then `await LB.retry()` |
| Share | `LB.shareText({ score, rival })`, for `navigator.share` or the clipboard |
| Personal best | `LB.best()` |

- Every answer is `{ ok: true, ... }` or `{ ok: false, reason, detail }`. `LB.explain(answer)` makes a short sentence of it.
- `frames` is the list of the player as the game has it, `bonus` is `P.bonus`. Call `submit` before the next match starts.
- `rank` is `null` outside the top 100. Rows with `house: true` are the regulars, they have no rank.
- Names come from strangers. Show them with `textContent`, never with `innerHTML`.
- Add the files to the list in `sw.js`, and give the cache a new name, or players keep the old version.
- It stays off when the game is opened as a file from disk.
- The event points in `shared/score.js` must stay equal to `PAYS` and `fairPlan()` in the game. If you change them there, change them here, and publish new rules.
- New days and weeks start at midnight UTC: 01:00 here in winter, 02:00 in summer. Weeks start on Monday.
- Tests: `npm test`. Nothing to install.
