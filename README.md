# Longbox

A reading tracker for Marvel comics, Pre-Modern and Modern eras, in [Continuity Guide](https://www.continuityguide.net) order, the 2023 Ultimate Universe in Comic Book Herald order, plus every Marvel-era Star Wars comic (canon) and the Dark Horse Star Wars Legends comics, both in [Comic Book Reading Orders](https://comicbookreadingorders.com/other/star-wars-marvel-reading-order/) order. Installs to a phone or tablet home screen and syncs progress through Firebase.

## Files

- `index.html`, `app.js`, `app.css`: the app
- `config.js`: Firebase web config (public values; the Firestore rules protect the data)
- `data/chapters.json`: chapter list, years and summaries. An optional `split` list names arc titles that the guide reuses for separate arcs in that chapter (Chapter 26 has "Blood Hunt"): each guide entry with that name gets its own card, rating and recap. An optional `skippable` list names arcs that get a Skippable tag on their card (Kyle's picks of arcs he can pass on; they still count and check off like any other)
- `data/c100.json` to `data/c126.json`: each chapter's reading order. Rows are `["a", series, arc, release dates]` for an arc, `["n", text]` for a guide note and `["i", number, issue, arc, release]` for an issue
- `tools/build_c126.py`: builds Chapter 26, Blood Hunt, from `tools/cg_c126.txt`, a dump of the guide page, and adds its Gang War, Blood Hunt and Venom War events to data/meta.json
- `data/c301.json` to `data/c312.json`: the Star Wars chapters, built by `tools/build_starwars.py` from `tools/starwars_cbro.txt`. Arc rows add a sixth field, the galactic year (BBY negative), and issue rows add an eighth, the issue's Marvel app id (0 when the reading order has no link)
- `data/c401.json` to `data/c407.json`: Star Wars Legends, one chapter per era on the [Dark Horse order](https://comicbookreadingorders.com/other/star-wars-dark-horse-reading-order/), built by `tools/build_starwars_legends.py` from `tools/starwars_legends_cbro.txt` in the same row format. Marvel's original Star Wars series (1977-86, #108 from 2019), its Annuals and the 1983 Return of the Jedi adaptation are woven in by Wookieepedia's Timeline of Legends media (`tools/starwars_legends_wookieepedia.txt`)
- `data/c501.json` to `data/c504.json`: the 2023 Ultimate Universe (Marvel's Ultimate tab), built by `tools/build_ultimate.py` from `tools/ultimate_cbh.txt`, [Comic Book Herald's issue-by-issue order](https://www.comicbookherald.com/the-complete-marvel-reading-order-guide/ultimate-marvel-universe-reading-order/new-marvel-ultimate-universe-2/). Four chapters (Launch, Year One, Incursion, Endgame) split by Longbox. Arc cards are named for each issue's collected edition, so a trade shares one rating. Issue rows carry `null` as the Marvel app id until links are filled in
- `firestore.rules`: database rules to paste into the Firebase console
- `sw.js`, `manifest.json`, `icons/`: what makes it installable and work offline
- `fonts/`: Bricolage Grotesque and Instrument Sans, self-hosted (SIL Open Font License 1.1)
- `art.js`: original chapter cover art, drawn as SVG
- `tools/writers.json`: writer credits per issue with status and source notes, moved from the retired Sheet on Nov. 26, 2026
- `tools/build_writers.py`: folds Verified credits into the chapter files and data/meta.json; todo lists issues missing a credit, review lists Needs review entries

## Progress data

Firestore collection `progress`, one document per chapter (`c100` to `c126`, `c201` on for Pre-Modern), readable by anyone:

```json
{ "reads": { "268": "2026-11-25" }, "ratings": { "54": 4.5 } }
```

`reads` maps the guide's issue number to the date it was read. `ratings` maps an arc's index in the chapter file to a star rating; arcs that share a name share the rating of the first one. `progress/settings` holds the daily goal, skipped chapters and `hidePre` (whether the Pre-Modern era is hidden; hiding never touches its progress documents).

Firestore collection `private`, readable only by the owner's account: `c101` and so on hold `{ "notes": { "54": "..." } }`, and `cover-101` and so on hold custom cover photos.

Saves are merges: the app sends only the fields that changed, so two devices never overwrite each other's check marks. Anything else that writes to these documents should merge too, never replace a whole document.

## Updating

Change files, bump `VERSION` in `sw.js` and `APP_VERSION` in `app.js`, then push to `main`. Data-only changes (chapter files, recaps, writers) don't need a version bump. Installed copies pick up the update the next time they open.

## Skippable arcs

Kyle's rule for tagging a chapter's arcs Skippable, applied a chapter or two ahead of his reading:

- Never tag an arc with the guide's Avengers, X-Men, Spider-Man or Events icon (the ∞ at top left of the banner), or with the ∞ on the right of the banner (a lead-in to a major event). Exceptions get flagged to Kyle: Sins Past (notoriously bad, later ignored) and Marvel Team-Up, which the guide marks Events only because most heroes appear
- Every other arc stays only if it's well regarded or sets up something later; the rest gets tagged. "Well regarded" is checked against outside sources, mainly the Goodreads rating of the collected edition (roughly 3.9 and up keeps it) plus review consensus. Chapter 2 examples kept: Bendis Daredevil, Madrox, X-23, Slott She-Hulk, Runaways, Cable & Deadpool, Hulk: Gray, Ennis Punisher. Middling runs that set up later stories also stay (Academy X, Hudlin's Black Panther)
- Icons are drawn into the banner art on continuityguide.net, so they're read from the page, not from Longbox's own character tags. Legend: continuityguide.net/iconsystem
