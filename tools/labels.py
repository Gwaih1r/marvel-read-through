"""Chapters whose labels have been checked by hand, one at a time, before Kyle reads them.

CORE: guide lines (exactly as written on the arc rows) that carry Marvel's larger story. Quality is
not a reason to be here; that's what Highly rated is for. Chapters not listed still use core_spec.py.
SCORES: League of Comic Geeks community scores (percent), read off the site's series pages.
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
 105: """New Avengers (2004) #27-32
Nova (2007) #1-3
Thunderbolts (2006) #113-121
Mighty Avengers (2007) #7-11
New Avengers (2004) #34-37
New Avengers Annual (2006) #2
World War Hulk Prologue: World Breaker (2007) #1
World War Hulk (2007) #1
World War Hulk (2007) #2
World War Hulk (2007) #3
World War Hulk (2007) #4
World War Hulk (2007) #5
Thor (2007) #1-3
Avengers: The Initiative Annual (2007) #1
Amazing Spider-Man (1999) #544
Friendly Neighborhood Spider-Man (2005) #24
Sensational Spider-Man (2006) #41
Amazing Spider-Man (1999) #545
Amazing Spider-Man (1999) #546-548
Annihilation: Conquest Prologue (2007) #1
Annihilation: Conquest - Starlord (2007) #1-4
Annihilation: Conquest - Quasar (2007) #1-4
Nova (2007) #4-7
Annihilation: Conquest (2007) #1-2
Nova (2007) #8-10
Annihilation: Conquest (2007) #3-5
Nova (2007) #11-12
Annihilation: Conquest (2007) #6
Astonishing X-Men (2004) #13-18
Astonishing X-Men (2004) #19-24
Giant-Size Astonishing X-Men (2008) #1
X-Men: Emperor Vulcan (2007) #1-5
Captain America (2004) #28-36
X-Men: Messiah Complex (2007) #1
Uncanny X-Men (1963) #492
X-Factor (2005) #25
New X-Men (2004) #44
X-Men (2004) #205
Uncanny X-Men (1963) #493
X-Factor (2005) #26
New X-Men (2004) #45
X-Men (2004) #206
Uncanny X-Men (1963) #494
X-Factor (2005) #27
New X-Men (2004) #46
X-Men (2004) #207
Thor (2007) #4-8
Captain Marvel (2007) #1
Captain Marvel (2007) #2-5
Uncanny X-Men (1963) #495-499
X-Force (2008) #1-6
Cable (2008) #1-5
New Avengers (2004) #38-39
Captain America (2004) #37-42""".split('\n'),
}

RATED_AT = 89.5  # Kyle, Dec. 26, 2026: 90% or better. An average that rounds to 90 counts.

# Left out on purpose: the Endangered Species backups, digital chapters that show a flat 100 all the way down.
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
}, 105: {  # read Dec. 26, 2026
 "New Avengers (2004)": {**_s(27, "98 96 95 96 98 97"), **_s(34, "96 93 96 95 96 97")},
 "New Avengers Annual (2006)": {2: 97},
 "Iron Man: Director of S.H.I.E.L.D. (2007)": _s(15, "90 90 93 92 94 96 92 90 90 89 91 91 92 91"),
 "Iron Man: Director of S.H.I.E.L.D. Annual (2007)": {1: 84},
 "Omega Flight (2007)": _s(1, "77 77 81 82 82"),
 "Avengers: The Initiative (2007)": _s(1, "90 83 87 79 82 86 89 90 91 87 88 87 85"),
 "Avengers: The Initiative Annual (2007)": {1: 74},
 "Nova (2007)": _s(1, "99 99 99 97 97 96 97 98 97 97 97 97"),
 "Nova Annual (2008)": {1: 95},
 "The Order (2007)": _s(1, "79 85 83 82 77 78 93 80 79 67"),
 "Thunderbolts: Breaking Point (2007)": {1: 88},
 "Thunderbolts: International Incident (2008)": {1: 91},
 "Thunderbolts: Desperate Measures (2007)": {1: 89},
 "Thunderbolts (2006)": _s(113, "96 95 96 95 96 95 96 95 95"),
 "Penance: Relentless (2007)": _s(1, "95 96 93 96 99"),
 "Mighty Avengers (2007)": _s(7, "90 90 95 94 88"),
 "Exiles (2001)": _s(95, "78 68 80 70 75 84"),
 "Cable & Deadpool (2004)": _s(43, "91 94 94 90 90 88 86 93"),
 "Fantastic Four (1998)": _s(547, "93 91 95 90 90 97 95 93 89 76 83 90 87 90 87 90"),
 "She-Hulk (2005)": _s(15, "89 93 83 92 95 89 88 91 91 88 84 86 89 90 91 89"),
 "Hulk (1999)": _s(106, "97 97 95 97 96 93 95"),
 "Heroes for Hire (2006)": _s(9, "92 90 80 94 93 92 96"),
 "World War Hulk Prologue: World Breaker (2007)": {1: 97},
 "World War Hulk (2007)": _s(1, "98 97 98 98 97"),
 "World War Hulk: X-Men (2007)": _s(1, "97 97 97"),
 "World War Hulk: Gamma Corps (2007)": _s(1, "56 68 77 79"),
 "World War Hulk: Front Line (2007)": _s(1, "89 93 88 92 91 89"),
 "World War Hulk: Aftersmash (2007)": {1: 93},
 "World War Hulk: Aftersmash! - Damage Control (2008)": _s(1, "81 79 74"),
 "World War Hulk: Warbound (2007)": _s(1, "96 95 93 94 90"),
 "Ghost Rider (2006)": _s(12, "92 97 82 85 85 88 89 88 89 89 93 93 86 88"),
 "Punisher: War Journal (2006)": {12: 87},
 "Punisher War Journal (2006)": _s(13, "81 81 83 84 82 74 79 75 70 76 72"),
 "Incredible Hercules (2008)": _s(113, "95 98 93"),
 "Hulk vs. Hercules: When Titans Collide (2008)": {1: 87},
 "New Excalibur (2005)": _s(18, "80 72 74 81 65 61 67"),
 "X-Men: Die by the Sword (2007)": _s(1, "66 75 81 78 71"),
 "Sensational Spider-Man Annual (2007)": {1: 100},
 "Sensational Spider-Man (2006)": _s(38, "97 96 94 49"),
 "Friendly Neighborhood Spider-Man (2005)": {24: 64},
 "Amazing Spider-Man (1999)": _s(544, "65 39 93 94 94 93 91 92 87 84 86 92 93 90 82 88 90 91 81 80"),
 "Free Comic Book Day 2007: Spider-Man (2007)": {1: 96},
 "Thor (2007)": _s(1, "99 99 99 99 99 99 98 99"),
 "X-Factor (2005)": _s(21, "99 99 100 99 97 98 97 96 98 97 98 98"),
 "New Warriors (2007)": _s(7, "80 80 77 73 63 70 69"),
 "Annihilation: Conquest Prologue (2007)": {1: 96},
 "Annihilation: Conquest - Starlord (2007)": _s(1, "98 97 97 96"),
 "Annihilation: Conquest - Quasar (2007)": _s(1, "94 93 92 93"),
 "Annihilation: Conquest - Wraith (2007)": _s(1, "88 87 87 87"),
 "Annihilation: Conquest (2007)": _s(1, "97 97 97 98 99 99"),
 "Astonishing X-Men (2004)": _s(13, "97 97 98 98 97 98 97 98 98 97 98 97"),
 "Giant-Size Astonishing X-Men (2008)": {1: 98},
 "X-Men: Emperor Vulcan (2007)": _s(1, "87 87 89 88 90"),
 "Moon Knight (2006)": _s(13, "89 90 86 91 92 91 92 92"),
 "Daredevil Annual (2007)": {1: 97},
 "Daredevil (1998)": _s(101, "98 98 98 97 97 97 99 98 98 98"),
 "Young Avengers Presents (2008)": _s(1, "98 98 98 75 93 96"),
 "Captain America (2004)": _s(28, "99 98 99 99 100 100 99 99 99 99 99 99 99 99 99"),
 "X-Men: Messiah Complex (2007)": {1: 98},
 "Uncanny X-Men (1963)": _s(492, "96 98 97 94 95 92 92 91"),
 "New X-Men (2004)": _s(44, "96 97 95"),
 "X-Men (2004)": _s(205, "97 97 97"),
 "Captain Marvel (2007)": _s(1, "92 94 94 94 92"),
 "Hulk (2008)": _s(1, "95 95 95 94 93 93 87 89 80"),
 "King-Size Hulk (2008)": {1: 88},
 "Black Panther (2005)": _s(35, "96 96 96 93"),
 "Ghost Rider: Danny Ketch (2008)": _s(1, "95 90 81 89 88"),
 "Wolverine (2003)": _s(62, "96 95 94 96 96 95 95 94 95 94 95"),
 "X-Men: Legacy (2008)": _s(208, "96 99 98 97 96 98 98 98 98 98 97"),
 "X-Men: Divided We Stand (2008)": _s(1, "95 91"),
 "X-Force (2008)": _s(1, "96 96 97 98 98 98"),
 "Cable (2008)": _s(1, "96 95 95 97 96"),
 "King-Size Cable Spectacular (2008)": {1: 100},  # 89 ratings
 "Young X-Men (2008)": _s(1, "89 82 75 76 79"),
 "Wolverine: Origins (2006)": _s(21, "88 87 88 95 90 91 90 93 97 98 96 96"),
 "X-Men: Original Sin (2008)": {1: 95},
 "Wolverine: Old Man Logan Giant-Size (2009)": {1: 93},
}}
