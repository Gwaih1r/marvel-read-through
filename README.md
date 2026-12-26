# Longbox

A reading tracker for Marvel comics, Pre-Modern and Modern eras, in [Continuity Guide](https://www.continuityguide.net) order, DC's New 52 and Rebirth eras from the Continuity Guide's [DC pages](https://www.continuityguide.net/dccomics), the guide's [Energon Universe](https://www.continuityguide.net/energon-universe) and [Massive-Verse](https://www.continuityguide.net/massive-verse) pages, plus every Marvel-era Star Wars comic (canon) and the Dark Horse Star Wars Legends comics, both in [Comic Book Reading Orders](https://comicbookreadingorders.com/other/star-wars-marvel-reading-order/) order. Installs to a phone or tablet home screen and syncs progress through Firebase.

## Files

- `index.html`, `app.js`, `app.css`: the app
- `config.js`: Firebase web config (public values; the Firestore rules protect the data)
- `data/chapters.json`: chapter list, years and summaries. An optional `join` list names arc titles that stay on one card across two guide entries (Chapter 14 has "Friend From Foe", one story told in The Punisher #9 and Black Widow #9)
- `data/c100.json` to `data/c129.json`: each chapter's reading order. Rows are `["a", series, arc, release dates]` for an arc, `["n", text]` for a guide note and `["i", number, issue, arc, release]` for an issue
- `tools/build_c127_129.py`: builds Chapters 27 to 29 (One World Under Doom, New Ultimate, Armageddon) from `tools/cg_c127.txt` to `tools/cg_c129.txt`, dumps of the guide pages taken Dec. 7, 2026 (Chapter 27 again Dec. 21) while the guide marked all three "under construction," and adds their events to data/meta.json. Rerun it from fresh dumps when the guide finishes them, and check what moved before pushing, since check marks are keyed by issue number
- `tools/build_c126.py`: builds Chapter 26, Blood Hunt, from `tools/cg_c126.txt`, a dump of the guide page (Dec. 21, 2026), and adds its Gang War, Blood Hunt and Venom War events to data/meta.json
- `data/c301.json` to `data/c312.json`: the Star Wars chapters, built by `tools/build_starwars.py` from `tools/starwars_cbro.txt`. Arc rows add a sixth field, the galactic year (BBY negative), and issue rows add an eighth, the issue's Marvel app id (0 when the reading order has no link)
- `data/c401.json` to `data/c407.json`: Star Wars Legends, one chapter per era on the [Dark Horse order](https://comicbookreadingorders.com/other/star-wars-dark-horse-reading-order/), built by `tools/build_starwars_legends.py` from `tools/starwars_legends_cbro.txt` in the same row format. Marvel's original Star Wars series (1977-86, #108 from 2019), its Annuals and the 1983 Return of the Jedi adaptation are woven in by Wookieepedia's Timeline of Legends media (`tools/starwars_legends_wookieepedia.txt`)
- Retired Dec. 7, 2026: the Ultimate tab (`data/c501.json` to `data/c504.json`, built by `tools/build_ultimate.py` from Comic Book Herald's order). The guide's Chapter 28, New Ultimate, carries that run now; the build script and its source stay in `tools/` if the tab ever comes back
- `data/c601.json` (New 52) and `data/c700.json` to `data/c703.json` (Rebirth: Prologue, Rebirth, Dark Nights: Metal, Heroes in Crisis): the DC universe, built by `tools/build_dc.py` from `tools/dc_cogu_1.txt` and `tools/dc_cogu_2.txt`, a dump of the guide's DC pages taken Dec. 6, 2026. Arc rows carry a DC Universe Infinite book id (a string) where Marvel rows carry a viewer number
- `data/c801.json` (Absolute Universe) and `data/c802.json` (Beyond the Guide): DC's Absolute era, built by `tools/build_absolute.py` from `tools/cogu_absolute.txt`, a dump of the guide's [Absolute page](https://www.continuityguide.net/absolute-universe) taken Dec. 25, 2026. The first chapter is the guide's list, plus DC All In Special #1 in front. The second holds what the guide doesn't list yet, in [r/AbsoluteUniverse](https://www.reddit.com/r/AbsoluteUniverse/comments/1wr3maj/absolute_universe_reading_guide/) order, and new releases go in that script's BEYOND list. Arc rows carry the collected edition as a seventh field, from the script's TRADES list. Check marks are keyed by issue number, so when the guide picks up issues from the second chapter, carry their check marks over
- `data/c901.json` (Energon Universe) and `data/c911.json` (Massive-Verse): two universes with one chapter each, built by `tools/build_indie.py` from `tools/cogu_indie.txt`, a dump of the guide's pages taken Dec. 22, 2026. Those pages keep their data in `window.CG_PAGE`. They have no app links, except two free recaps on Image Comics' site, whose arc rows carry a full web address. The guide lists Energon Universe 2025 Special #1 twice; it's one check mark here with a note where the guide comes back to it. Check marks are keyed by issue number, so new issues are only safe to add at the end
- `firestore.rules`: database rules to paste into the Firebase console
- `sw.js`, `manifest.json`, `icons/`: what makes it installable and work offline
- `fonts/`: Geist, variable weight, self-hosted (SIL Open Font License 1.1, see `fonts/GEIST-LICENSE.txt`)
- `art.js`: original chapter cover art, drawn as SVG
- `tools/guide_update_2026_12_01.py`: one-off record of the Dec. 1, 2026 guide update (Amazing Spider-Man #617-621 to the end of Chapter 7, #622-626 ahead of Siege, Wolverine (1988) #101 into Pre-Modern 11). A pattern for later moves: it renumbers issues and carries recaps, flagged recaps and event issue lists along with the rows
- `tools/writers.json`: writer credits per issue with status and source notes, moved from the retired Sheet on Nov. 26, 2026
- `tools/test_app.js`: browser tests for the app, run with `node tools/test_app.js` (needs Playwright with Chromium). Firebase is replaced by a stand-in, so it never touches real progress
- `tools/build_writers.py`: folds Verified credits into the chapter files and data/meta.json; todo lists issues missing a credit, review lists Needs review entries

## Arc cards (4.4, Dec. 21, 2026)

A card is one Continuity Guide entry. An arc row with a release date starts a new entry, so it starts a new card; inside an entry, each new arc title starts one too. An arc the guide breaks up (same title, same series) shows as "Part 1 of 2", and its recap stays hidden until every part is read. Cards that only share a title, like the Dark Reign tie-ins, are separate arcs with their own recaps, and a tie-in is never tied to its event's card. Chapters from other orders (Star Wars, Absolute's Beyond the Guide) date every line, so there a run of lines with one title is one card. `groups()` in `app.js` and `arcs()` in `tools/recap_todo.py` hold the same rule and have to change together.

`tools/guide_update_2026_12_21.py` lined up all 35 Modern and DC chapters with the guide: every guide entry has one entry here, in the same order. The app differs on purpose where the guide has a wrong date or volume year, where the guide leaves an arc untitled and the real title is known, and where one entry holds separate stories (Generations inside Secret Empire, the three acts of No Surrender). Pre-Modern chapters weren't part of that pass.

Second volumes: when a series relaunched within a year of its first volume, the guide gives both the same name and year (Uncanny Avengers (2015) #1 is two comics). The later volume carries its year range here, `Uncanny Avengers (2015-2017) #1`, which is how Marvel's app and League of Comic Geeks list it. The nightly League of Comic Geeks sync matches by title, so any title that appears twice outside Pre-Modern has to be the same comic. `tools/volumes_2026_12_21.py` made that change and fixed 18 Marvel app links that opened the wrong comic, mostly the first volume. To check a link by hand, `marvelcomicsapp.com/issues/<viewer id>` shows the comic's title and release date.

## Labels and recaps (4.8, Dec. 26, 2026)

Labels never hide anything. **Core** (`data/core.json`) marks what carries Marvel's larger story. **Highly rated** (`data/rated.json`) is about quality: 90% or better in League of Comic Geeks' community score, averaged over the card (Kyle's number, Dec. 26, 2026). A card that averages lower but has a stretch at 90% covering at least half of it says how many issues that is. On an event card (four or more series), or any card that's only partly Core, the tags count issues and each issue carries its own label.

Chapters are checked one at a time, before Kyle reads them. Checked so far: 104 (Civil War) and 105 (World War Hulk). To check one, add its Core lines and scores to `tools/labels.py` with where they came from, then run `python3 tools/build_core.py`. Chapters not in that file still use the first-pass list in `tools/core_spec.py`, where Core mixes importance with acclaim, and have no Highly rated tags. Load League of Comic Geeks series pages one at a time in the browser; rapid background requests trip its bot check.

A recap in a checked chapter has two parts split by a blank line: what happens, then how it fits the larger story using only what's been read by that point. Other chapters still have one-sentence recaps, which show as before.

A scheduled task, "Longbox chapter labels and recaps," works through the unchecked Modern chapters. `tools/locg_series.json` holds League of Comic Geeks series ids and page slugs found so far, and `tools/label_wip_<chapter>.json` holds a half-finished chapter between runs.

## Look (4.0, Dec. 7, 2026)

Geist type in sentence case, frosted glass panels and one set of corners (12, 16, 24, 30). The current chapter's art sits blurred behind every screen (`#ambHost`, redrawn only when the chapter changes; Settings > Chapter color turns it off). Home: hero, goal ring, streak, this week's reads as spines colored by character, next in the pile as covers, the longbox flip-through, and a diary of recently finished arcs.

## Stats

Stats (4.1): Overview leads with progress through the era and its forecast, a four-number strip, a 30-day chart with the goal line, the calendar and chapters with covers. Pace has a weekly area chart, personal bests, goal days hit, weekday averages and streak history. Universe and People rank characters and writers as leaderboards. Milestones shows badges for issues, streaks, finished arcs, finished chapters and events, and writers you're caught up on (by credited issues). Wrapped is a set of story cards you swipe through.

Each universe (Marvel, DC, Star Wars, Energon, Massive-Verse) keeps its own stats: progress, pace and forecasts, the reading calendar, personal bests, milestones and Wrapped. Each universe also has its own daily goal (since v3.11.0), set from Settings or by tapping the goal ring; any universe added to `UNIS` later gets one automatically. Only the reading streak counts every universe.

The chapter you're on is the one you read from last. When it's finished, the app moves to the next unfinished chapter after it, so issues left behind in an older chapter never pull Home back. Forecasts start there too, at your average over the last 30 days. Skipping chapters came out in v4.3.0; a `skipped` list may still sit in `progress/settings` and nothing reads it.

An event counts only its own run: a later miniseries with the same name (House of M 2015, Siege 2015, Secret Invasion 2022) stays out of the event's issue list in data/meta.json.

## Progress data

Firestore collection `progress`, one document per chapter (`c100` to `c129`, `c201` on for Pre-Modern), readable by anyone:

```json
{ "reads": { "268": "2026-11-25" }, "ratings": { "54": 4.5 } }
```

`reads` maps the guide's issue number to the date it was read. `ratings` maps an arc's index in the chapter file to a star rating. Ratings came out of the app in v4.4.0; the saved ones stay here and in backups, and nothing shows them. `progress/settings` holds `goals` (issues a day per universe key, e.g. `{ "marvel": 40, "dc": 15 }`; 0 or missing is off), the older single `goal` (kept in step with Marvel for installs before v3.11.0) and `hidePre` (whether the Pre-Modern era is hidden; hiding never touches its progress documents).

Firestore collection `private`, readable only by the owner's account: `c101` and so on hold `{ "notes": { "54": "..." } }`, and `cover-101` and so on hold custom cover photos.

Saves are merges: the app sends only the fields that changed, so two devices never overwrite each other's check marks. Anything else that writes to these documents should merge too, never replace a whole document.

## Updating

Change files, bump `VERSION` in `sw.js` and `APP_VERSION` in `app.js`, then push to `main`. Data-only changes (chapter files, recaps, writers) don't need a version bump. Installed copies pick up the update the next time they open.
