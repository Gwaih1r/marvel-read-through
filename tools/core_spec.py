# Core list spec for the Continuity Guide Modern era.
# ALL = keep every issue of that volume the guide lists. Otherwise a list of
# (low, high) issue ranges, inclusive. Anything not named here is cut.
ALL = None
R = lambda *rs: list(rs)

KEEP = {
 # ---------- Prologue ----------
 "The Sentry (2000)": ALL,

 # ---------- Daredevil ----------
 "Daredevil (1998)": R((1, 8), (16, 19), (26, 512)),  # Smith, Bendis/Mack, Bendis/Maleev, Brubaker
 "Daredevil: Yellow (2001)": ALL,
 "Daredevil (2011)": ALL, "Daredevil (2014)": ALL,       # Waid
 "Daredevil (2019)": ALL, "Daredevil (2022)": ALL,       # Zdarsky

 # ---------- Punisher ----------
 "The Punisher (2000)": ALL,                              # Welcome Back, Frank

 # ---------- X-Men ----------
 "New X-Men (2001)": ALL,                                 # Morrison
 "Wolverine: Origin (2001)": ALL,
 "Uncanny X-Men (1963)": R((475, 486), (492, 494), (513, 514), (523, 525)),  # Shi'ar Empire, Messiah Complex, Utopia, Second Coming
 "X-Men (2004)": R((205, 207)),
 "New X-Men (2004)": R((44, 46)),
 "X-Factor (2005)": R((25, 27), (203, 206)),
 "X-Men: Messiah Complex (2007)": ALL,
 "X-Force/Cable: Messiah War (2009)": ALL, "X-Force (2008)": R((12, 20), (26, 28)), "Cable (2008)": R((6, 15)),
 "Dark Avengers/Uncanny X-Men: Utopia (2009)": ALL, "Dark Avengers/Uncanny X-Men: Exodus (2009)": ALL,
 "X-Men: Second Coming (2010)": ALL, "New Mutants (2009)": R((12, 14)), "X-Men: Legacy (2008)": R((225, 227), (235, 237)),
 "Astonishing X-Men (2004)": R((1, 24)), "Giant-Size Astonishing X-Men (2008)": ALL,  # Whedon/Cassaday
 "X-Men: Deadly Genesis (2005)": ALL,
 "Wolverine (2003)": R((20, 32), (66, 72)), "Wolverine: Old Man Logan Giant-Size (2009)": ALL,
 "Uncanny X-Force (2010)": ALL,                           # Remender
 "X-Men: Schism (2011)": ALL, "X-Men: Regenesis (2011)": ALL,
 "Wolverine and the X-Men (2011)": ALL,                   # Aaron
 "All-New X-Men (2012)": ALL, "Uncanny X-Men (2013)": ALL, # Bendis
 "X-Men: Battle of the Atom (2013)": ALL, "X-Men (2013)": R((5, 6)),
 "Death of Wolverine (2014)": ALL,
 "Death of X (2016)": ALL, "Inhumans vs. X-Men (2016)": ALL,
 "Phoenix Resurrection: The Return of Jean Grey (2017)": ALL,
 "X-Men: Red (2018)": ALL,
 "Hunt for Wolverine (2018)": ALL, "Return of Wolverine (2018)": ALL,
 "Extermination (2018)": ALL,
 "House of X (2019)": ALL, "Powers of X (2019)": ALL, "X-Men (2019)": ALL,
 "X of Swords: Creation (2020)": ALL, "X of Swords: Destruction (2020)": ALL,
 "Planet-Size X-Men (2021)": ALL, "Inferno (2021)": ALL,
 "X-Men: The Trial of Magneto (2021)": ALL,
 "Immortal X-Men (2022)": ALL, "X-Men Red (2022)": ALL,
 "X-Men (2021)": ALL, "X-Men: Hellfire Gala (2022)": ALL, "A.X.E.: Eve of Judgment (2022)": ALL, "A.X.E.: Judgment Day (2022)": ALL, "A.X.E.: Judgment Day Omega (2022)": ALL,
 "Sins of Sinister (2023)": ALL, "Sins of Sinister: Dominion (2023)": ALL, "X-Men: Hellfire Gala (2023)": ALL, "Eternals (2021)": ALL,
 "Fall of the House of X (2024)": ALL, "Rise of the Powers of X (2024)": ALL,
 "X-Men (2024)": ALL,                                     # From the Ashes flagship

 # ---------- Avengers ----------
 "Avengers (1998)": R((500, 503)), "Avengers Finale (2004)": ALL,
 "New Avengers (2004)": ALL,
 "Secret War (2004)": ALL,
 "Young Avengers (2005)": ALL,
 "New Avengers: Illuminati (2006)": ALL,
 "Mighty Avengers (2007)": R((1, 20)),
 "Dark Avengers (2009)": ALL,
 "Siege: The Cabal (2010)": ALL, "Siege (2010)": ALL,
 "Avengers (2010)": ALL, "New Avengers (2010)": ALL,
 "Secret Avengers (2010)": R((16, 21)),                  # Ellis
 "Avengers: The Children’s Crusade (2010)": ALL,
 "Avengers vs. X-Men (2012)": ALL,
 "Uncanny Avengers (2012)": ALL,
 "Avengers (2012)": ALL, "New Avengers (2013)": ALL,      # Hickman
 "Infinity (2013)": ALL,
 "Young Avengers (2013)": ALL,
 "Avengers and X-Men: Axis (2014)": ALL,
 "Avengers (2018)": ALL,                                  # Aaron
 "Avengers (2023)": ALL,                                  # MacKay

 # ---------- Events ----------
 "House of M (2005)": ALL, "Decimation: House of M - The Day After (2005)": ALL,
 "Civil War (2006)": ALL, "Civil War: The Confession (2007)": ALL,
 "World War Hulk Prologue: World Breaker (2007)": ALL, "World War Hulk (2007)": ALL,
 "Secret Invasion (2008)": ALL,
 "Fear Itself (2011)": R((1, 7)),
 "Age of Ultron (2013)": ALL,
 "Original Sin (2014)": R((0, 8)),
 "Secret Wars (2015)": ALL,
 "Civil War II (2016)": ALL,
 "Secret Empire (2017)": ALL, "Secret Empire: Omega (2017)": ALL,
 "Infinity Countdown: Prime (2018)": ALL, "Infinity Countdown (2018)": ALL,
 "Infinity Wars Prime (2018)": ALL, "Infinity Wars (2018)": ALL,
 "War of the Realms (2019)": ALL,
 "Absolute Carnage (2019)": ALL,
 "Empyre (2020)": ALL,
 "King in Black (2020)": ALL,
 "Devil's Reign (2021)": ALL,
 "Blood Hunt (2024)": ALL,
 "One World Under Doom (2025)": ALL,

 # ---------- Cosmic ----------
 "Annihilation Prologue (2006)": ALL, "Annihilation: Nova (2006)": ALL, "Annihilation (2006)": ALL,
 "Annihilation: Conquest Prologue (2007)": ALL, "Annihilation: Conquest - Starlord (2007)": ALL, "Annihilation: Conquest (2007)": ALL,
 "Nova (2007)": ALL, "Guardians of the Galaxy (2008)": ALL,
 "War of Kings (2009)": ALL, "Thanos Imperative (2010)": ALL,
 "Silver Surfer (2014)": ALL,

 # ---------- Spider-Man ----------
 "Spider-Man: Blue (2002)": ALL,
 "Amazing Spider-Man (1999)": R((30, 545), (568, 573), (648, 700)),  # JMS, New Ways to Die, Slott's Big Time on
 "Superior Spider-Man (2013)": ALL, "Edge of Spider-Verse (2014)": ALL, "Spider-Verse (2014)": ALL,
 "Amazing Spider-Man (2014)": ALL, "Amazing Spider-Man (2015)": ALL,
 "The Clone Conspiracy (2016)": ALL,
 "Amazing Spider-Man (2018)": ALL,                        # Spencer
 "The Superior Foes of Spider-Man (2013)": ALL,

 # ---------- Fantastic Four ----------
 "Fantastic Four (1998)": R((60, 70), (500, 524), (570, 611)),  # Waid/Wieringo, Hickman
 "FF (2011)": ALL, "FF (2012)": ALL,
 "Fantastic Four (2022)": ALL, "Fantastic Four (2025)": ALL,  # North

 # ---------- Captain America ----------
 "Truth: Red, White and Black (2003)": ALL,
 "Captain America (2004)": ALL, "Captain America (2011)": ALL,  # Brubaker
 "Captain America: Reborn (2009)": ALL,
 "The Marvels Project (2009)": ALL,
 "Captain America: Steve Rogers (2016)": ALL,
 "Captain America (2025)": ALL,

 # ---------- Iron Man ----------
 "Invincible Iron Man (2004)": R((1, 6)),                 # Extremis
 "Invincible Iron Man (2008)": ALL,                       # Fraction

 # ---------- Thor / Asgard ----------
 "Thor (2007)": R((1, 12), (600, 603)),                   # JMS
 "Journey into Mystery (2011)": ALL,                      # Gillen
 "Thor: God of Thunder (2012)": ALL, "Thor (2014)": ALL,
 "The Mighty Thor (2015)": ALL, "The Unworthy Thor (2016)": ALL, "Thor (2018)": ALL,  # Aaron
 "Loki: Agent of Asgard (2014)": ALL,
 "Immortal Thor (2023)": ALL, "The Mortal Thor (2025)": ALL,  # Ewing

 # ---------- Hulk ----------
 "Hulk: Gray (2003)": ALL,
 "Hulk (1999)": R((92, 105)),                             # Planet Hulk
 "Immortal Hulk (2018)": ALL,
 "Incredible Hercules (2008)": ALL,
 "Incredible Hulk (2023)": ALL, "Infernal Hulk (2025)": ALL,  # Johnson

 # ---------- Acclaimed solo runs ----------
 "Marvel Boy (2000)": ALL,
 "Runaways (2003)": ALL, "Runaways (2005)": ALL,
 "Nextwave: Agents of H.A.T.E. (2006)": ALL,
 "Immortal Iron Fist (2006)": R((1, 16)),
 "Thunderbolts (2006)": R((110, 121), (144, 174)),        # Ellis, Parker
 "Doctor Strange: The Oath (2006)": ALL,
 "Captain Britain and MI:13 (2008)": ALL,
 "Secret Warriors (2009)": ALL,
 "Hawkeye (2012)": ALL,
 "Ms. Marvel (2014)": ALL, "Ms. Marvel (2015)": ALL,
 "Moon Knight (2014)": R((1, 6)), "Moon Knight (2016)": R((1, 14)),
 "Vision (2016)": ALL,
 "The Unbeatable Squirrel Girl (2015)": ALL, "The Unbeatable Squirrel Girl (2015-2019)": ALL,
 "Venom (2018)": ALL,

 # ---------- Ultimate (2000-2014) ----------
 "Ultimates (2002)": ALL, "Ultimates (2004)": ALL,
 "Ultimate Spider-Man (2000)": ALL,
 "Ultimatum (2009)": ALL,
 "Ultimate Comics Spider-Man (2009)": ALL, "Ultimate Fallout (2011)": ALL,
 "Ultimate Comics Spider-Man (2011)": ALL, "Spider-Men (2012)": ALL,
 "Miles Morales: Ultimate Spider-Man (2014)": ALL,

 # ---------- New Ultimate (2023-) ----------
 "Ultimate Invasion (2023)": ALL,
 "Ultimate Spider-Man (2024)": ALL, "Ultimates (2024)": ALL, "Ultimate X-Men (2024)": ALL,
 "Ultimate Black Panther (2024)": ALL, "Ultimate Endgame (2025)": ALL,
}
