"""Chapters whose labels have been checked by hand, one at a time, before Kyle reads them.

CORE: guide lines (exactly as written on the arc rows) that carry Marvel's larger story. Quality is
not a reason to be here; that's what Highly rated is for. Chapters not listed still use core_spec.py.
SCORES: League of Comic Geeks community scores (percent), read off the site's series pages.
ACCLAIMED: arcs called out by a named critic's list even though the community score falls short.
Run tools/build_core.py after any change: it writes data/core.json and data/rated.json."""

CORE = {
 104: """New Avengers: Illuminati (2006) #0
Amazing Spider-Man (1999) #530-531
Civil War (2006) #1
Civil War: Front Line (2006) #1
New Avengers (2004) #21
Amazing Spider-Man (1999) #532
Civil War (2006) #2
Amazing Spider-Man (1999) #533
Civil War: Front Line (2006) #2
New Avengers (2004) #22
Civil War: Front Line (2006) #3
New Avengers (2004) #23
Captain America (2004) #22
Civil War (2006) #3-4
Civil War: Front Line (2006) #4-6
Captain America (2004) #23
Civil War: Front Line (2006) #7
Amazing Spider-Man (1999) #534
New Avengers (2004) #24
Amazing Spider-Man (1999) #535
Civil War (2006) #5
Captain America (2004) #24
Iron Man/Captain America: Casualties of War (2006) #1
Civil War: Front Line (2006) #8-9
Amazing Spider-Man (1999) #536
Invincible Iron Man (2004) #13-14
New Avengers (2004) #25
Civil War (2006) #6-7
Amazing Spider-Man (1999) #537-538
Civil War: Front Line (2006) #10-11
Amazing Spider-Man (1999) #539-543
Annihilation Prologue (2006) #1
Annihilation: Nova (2006) #1-4
Annihilation (2006) #1-6
Uncanny X-Men (1963) #477-486
Hulk (1999) #100-105
New Avengers (2004) #26
Thunderbolts (2006) #110-112
Captain America (2004) #25
Civil War: The Confession (2007) #1
Fallen Son (2007) #1
Mighty Avengers (2007) #1-6
Fallen Son (2007) #2-5
Captain America (2004) #26-27
X-Men (2004) #200-204
X-Men: Endangered Species (2007) #1
X-Men: Endangered Species Back-Up Story (2007) #1-17""".split('\n'),
}

RATED_AT = 96.5  # an average that rounds to 97 or better

# Comic Book Herald names both among its favorites of the era:
# comicbookherald.com/the-complete-marvel-reading-order-guide/marvel-comics-from-civil-war-to-secret-invasion/
ACCLAIMED = {104: ["Nextwave: Agents of H.A.T.E. (2006) #7-12", "Thunderbolts (2006) #110-112"]}

# Left out on purpose: the Endangered Species backups, which show 100 across the board on what looks like a handful of votes.
def _s(first, vals): return {first + i: int(v) for i, v in enumerate(vals.split())}
SCORES = {104: {  # read Dec. 26, 2026
 "Daredevil (1998)": _s(82, "99 99 98 99 99 99 98 98 98 98 98 98 95 98 98 98 98 98 97"),
 "Friendly Neighborhood Spider-Man (2005)": _s(5, "91 89 88 93 69 66 95 96 95 95 97 94 98 93 91 96 94 95 98"),
 "Friendly Neighborhood Spider-Man Annual (2007)": {1: 98},
 "Moon Knight (2006)": _s(1, "95 94 93 95 95 95 89 91 91 92 88 83"),
 "Thunderbolts (2006)": _s(101, "80 81 76 78 88 79 73 77 76 97 95 96"),
 "Ghost Rider (2006)": _s(1, "96 95 94 96 94 85 84 96 95 94 94"),
 "Nextwave: Agents of H.A.T.E. (2006)": _s(7, "97 95 95 96 95 95"),
 "She-Hulk (2005)": _s(6, "75 76 88 90 84 89 87 82 96"),
 "Ms. Marvel (2006)": _s(1, "98 99 99 95 95 95 91 91 95 91 90 93 95 94 92 95 97"),
 "New Avengers: Illuminati (2006)": {0: 97},
 "Fantastic Four (1998)": _s(536, "95 95 95 95 91 78 89 92 87 89 91"),
 "Fantastic Four Special (2005)": {1: 98},
 "Amazing Spider-Man (1999)": _s(530, "97 98 97 98 98 98 98 97 96 99 98 97 99 96"),
 "Civil War (2006)": _s(1, "95 94 93 91 93 92 87"),
 "Wolverine (2003)": _s(42, "92 96 94 94 94 93 90 93 91 92 89 88 84 87"),
 "Civil War: Front Line (2006)": _s(1, "95 97 95 94 96 96 96 95 94 96 90"),
 "X-Factor (2005)": _s(8, "85 91 98 98 99 98 98 99 99 99 100 99 100"),
 "New Avengers (2004)": _s(21, "91 97 96 93 93 93"),
 "Sensational Spider-Man (2006)": _s(28, "93 88 91 91 92 94 92 91 88 91"),
 "Heroes for Hire (2006)": _s(1, "79 89 86 92 93 89 83 95"),
 "Civil War: Young Avengers & Runaways (2006)": _s(1, "91 91 92 91"),
 "Black Panther (2005)": _s(18, "95 92 94 98 96 95 95 94 89 83 81 80 79 86 85 82 85"),
 "Captain America (2004)": _s(22, "97 97 97 99 99 99"),
 "New X-Men (2004)": _s(25, "96 97 99 98 95 99 98 96 95 96 98 98 94 95 95 95 96 96 95"),
 "Civil War: Choosing Sides (2006)": {1: 77},
 "Cable & Deadpool (2004)": _s(30, "91 92 92 94 96 95 93 89 92 90 92 98 97"),
 "Civil War: X-Men (2006)": _s(1, "89 91 87 90"),
 "Civil War: The Return (2007)": {1: 86},
 "Punisher: War Journal (2006)": _s(1, "92 92 87 90 86 85 90 91 90 87 91"),
 "Iron Man/Captain America: Casualties of War (2006)": {1: 98},
 "Civil War: War Crimes (2006)": {1: 92},
 "Invincible Iron Man (2004)": _s(13, "90 94"),
 "Winter Soldier: Winter Kills (2006)": {1: 98},
 "X-Men: Phoenix Warsong (2005)": _s(1, "89 85 83 80 82"),
 "Annihilation Prologue (2006)": {1: 95},
 "Annihilation: Nova (2006)": _s(1, "98 98 99 99"),
 "Annihilation: Silver Surfer (2006)": _s(1, "92 93 94 94"),
 "Annihilation: Super-Skrull (2006)": _s(1, "88 90 91 88"),
 "Annihilation: Ronan (2006)": _s(1, "85 86 85 82"),
 "Annihilation (2006)": _s(1, "95 96 97 98 97 98"),
 "Annihilation: Heralds of Galactus (2007)": _s(1, "86 90"),
 "Eternals (2006)": _s(1, "94 94 96 96 95 96 93"),
 "New Excalibur (2005)": _s(8, "91 82 91 93 85 93 90 91 92 97"),
 "Exiles (2001)": _s(84, "98 97 92 94 98 100 88 84 83 83 77"),
 "Exiles Annual (2006)": {1: 96},
 "Agents of Atlas (2006)": _s(1, "92 97 83 94 88 88"),
 "Uncanny X-Men (1963)": _s(477, "95 96 95 94 93 96 93 95 96 96 91 93 92 94 93"),
 "Runaways (2005)": _s(19, "99 98 99 99 99 99 89 88 90 83 78 90"),
 "Hulk (1999)": _s(100, "99 100 99 99 99 99"),
 "X-23: Target X (2006)": _s(1, "98 98 98 98 97 98"),
 "Immortal Iron Fist (2006)": _s(1, "99 98 99 99 99 99 97 99 98 98 99 99 98 99 95"),
 "Immortal Iron Fist Annual (2007)": {1: 94},
 "Orson Randall and the Green Mist of Death (2008)": {1: 97},
 "Thunderbolts Presents: Zemo - Born Better (2007)": _s(1, "92 96 94 96"),
 "Civil War: The Confession (2007)": {1: 98},
 "Civil War: The Initiative (2007)": {1: 90},
 "Fallen Son (2007)": _s(1, "97 96 95 96 96"),
 "Mighty Avengers (2007)": _s(1, "91 90 90 89 92 91"),
 "Wolverine: Origins (2006)": _s(16, "90 89 89 91 93"),
 "Sub-Mariner (2007)": _s(1, "97 95 92 94 89 95"),
 "Silent War (2007)": _s(1, "95 94 97 94 97 96"),
 "X-Men Annual (2007)": {1: 89},
 "X-Men (2004)": _s(194, "95 96 92 94 93 97 95 95 97 96 97"),
 "New Warriors (2007)": _s(1, "84 89 90 92 89 85"),
 "X-Men: Endangered Species (2007)": {1: 98},
}}
