"""Build the Absolute Universe (DC's third era) from the Continuity Guide's Absolute page.
Input: tools/cogu_absolute.txt, a dump of window.CG_PAGE on continuityguide.net/absolute-universe taken Dec. 25, 2026
(checked against the live page by hash). # is a guide entry with its dates, ? its notes, l a series line: label | arc title | DCUI book.
Until Dec. 25, 2026 this era followed the r/AbsoluteUniverse reading guide, because the Continuity Guide's page wasn't finished.
  801 Absolute Universe: the guide's one chapter, in its order, with DC All In Special #1 (not on the guide) kept in front as the prologue.
  802 Beyond the Guide: what the guide doesn't list yet, in r/AbsoluteUniverse order, plus newer issues checked on League of
      Comic Geeks through Dec. 25, 2026. New releases go in BEYOND.
Release months and book ids come from DC Universe Infinite; the newest issues aren't there yet, so they have no Read link.
Check marks are keyed by issue number. Nothing in this era was checked off when it was rebuilt on Dec. 25, 2026. Before the next
rebuild, look at progress/c801 and progress/c802: if an issue with a check mark moves (from 802 into 801, say), carry it over first.
Output: data/c801.json and data/c802.json, their entries in data/chapters.json and lead characters in data/meta.json.
Usage: python3 tools/build_absolute.py"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# DC Universe Infinite book ids and first release dates
DCUI = {
 'DC All In Special': {1: ('66c533e8-e0cb-41e4-af73-d040bdccb603', 'Oct 2024')},
 'DC All In 2025 FCBD Special Edition': {1: ('ee53de03-4fb7-46f8-a093-6621a7dcaa76', 'May 2025')},
 'Absolute Cassandra Cain: The Shadow\'s Hand': {1: ('ba361aed-54b7-4f99-9cab-609de2bcfe46', 'Sep 2026')},
 'Batman of Two Worlds': {1: ('bddea32f-6f50-4c1f-9808-d768f03e2e02', 'Sep 2026')},
 'DC All In Saga: Darkseid vs. the World': {1: ('39d1394d-8aa8-497e-955e-7cea6e967ca1', 'Oct 2026')},
 'Absolute Evil': {1: ('cf48769c-f531-419f-9aa9-26df32607fc9', 'Oct 2025')},
 'Absolute Batman 2025 Annual': {1: ('23019bc4-c6b6-4e19-b869-4fb409cd4574', 'Oct 2025')},
 'Absolute Batman: Ark M': {1: ('0926eb68-38a6-4481-9ad6-604099307f4c', 'Jan 2026')},
 'Absolute Wonder Woman 2026 Annual': {1: ('5f161846-110b-4505-ac0b-42a3e64578d1', 'Feb 2026')},
 'Absolute Batman: Beyond Ark M': {1: ('', 'Dec 2026')},
}
RAW = {  # series -> "issue uuid date" lines, from DC Universe Infinite's series pages
 'Absolute Batman': """25 6d96bc82-ae00-4955-b00e-fc107f5e7a97 Oct 2026|24 168eef48-65a8-4a8b-a326-6b368b9eb24b Sep 2026|23 a82794ad-4189-4dc5-af3e-e84e71735e9f Aug 2026|22 75e4b163-c483-41ac-a59f-435632dc9942 Jul 2026|21 f3174dae-6f68-4385-bdc4-c3b238a0988b Jun 2026|20 8ca5c930-a93e-40ec-9e82-9f6e1f11bdb1 May 2026|19 f70941be-6f2c-4849-b549-9153ca493a5a Apr 2026|18 a5a99d6c-c1e5-419a-a42e-e598da649e33 Mar 2026|17 05d77603-bce0-4690-bda3-b161efb96758 Feb 2026|16 cd9804e9-1929-4bda-a463-bc4a04dd3baf Jan 2026|15 104df55e-0743-4101-ab64-618be3b24f72 Dec 2025|14 e6610b1f-5967-417a-8f38-f5744773ee0e Nov 2025|13 b0c7d80c-b7bd-4f89-ba25-2497055e0448 Oct 2025|12 88a8a77c-af75-42f7-abe3-739d08b3c99f Sep 2025|11 931d3ed0-abdf-4466-897f-0b31f44e536a Aug 2025|10 4061fc4a-3a27-442d-91da-c3a1c07b5c1a Jul 2025|9 1ba51934-81e2-4fb3-b359-a253ab94d5ab Jun 2025|8 6aa1d9b8-8cad-402b-b689-99e7f7a5e05f May 2025|7 df8e8764-cfc0-47ec-aab9-00564cf3aa1c Apr 2025|6 f5ceb1b5-5a20-4969-b7aa-85ae47fd5ac9 Mar 2025|5 68d1b903-c31f-46b9-a65d-a59af707f7be Feb 2025|4 41bfcdb5-d66a-4bde-b245-3d72b44ae7b6 Jan 2025|3 17dd935c-2040-4463-bf53-46add200fc0e Dec 2024|2 37f754f7-3a8c-46c6-aa1e-a41d5870053a Nov 2024|1 fdd6b87e-0bd1-435a-b2ee-e1d9e2495d9c Oct 2024""",
 'Absolute Superman': """26 - Dec 2026|25 49f9ec8e-c395-4620-a1a5-aff92a5496c4 Nov 2026|24 9145fac4-497a-41fa-b435-ce4a19aaee15 Oct 2026|23 f1a529c5-2756-45e7-9186-13a2ee1a9dc7 Sep 2026|22 522abff7-a0bd-4af9-977a-c02ae3e3709c Aug 2026|21 ef9ca895-b096-4007-944d-9362deedce28 Jul 2026|20 27675020-c015-4f33-b5eb-39b407afeff6 Jun 2026|19 4a5c3e88-01ce-49c6-9dc0-22d7cfefaf94 May 2026|18 9375d668-2cc1-486e-a5a4-5f24f4041a1a Apr 2026|17 e7a5a3dd-4b78-4cf3-bb5c-19a67a779dd7 Mar 2026|16 3d0c619f-622c-490f-a616-827b7255967e Feb 2026|15 79c95823-8387-40ba-9441-e95ed241bcbb Jan 2026|14 5d9512ee-3e79-4630-8a10-4c2a37ad7e83 Dec 2025|13 0423810d-9860-4e2a-bcd8-b7c53b11e87d Nov 2025|12 ddffaacf-bd41-47bd-84e7-f8ddb6fffa4c Oct 2025|11 1a4830a3-6859-4361-91fb-6f06db05d3cf Sep 2025|10 2552e550-5c81-484f-a423-853b95f624ce Aug 2025|9 c38e13f5-2eeb-4bc7-a538-c7f2c846788e Jul 2025|8 78367f42-0f2c-4674-8b9d-f476c1257a49 Jun 2025|7 5c37ba99-2693-4da6-ae5a-5300d022e2a7 May 2025|6 145d9826-8b97-4a77-bd88-6088ab72771a Apr 2025|5 2e8650c6-01c6-470a-a942-4dca4314d3e7 Mar 2025|4 1f153803-b831-4014-a103-e809bef3c17c Feb 2025|3 4da1f7b1-5c3e-4e4c-aa0b-6b67334b5677 Jan 2025|2 d0760b4e-001f-4f02-96fb-9536695623ae Dec 2024|1 3d75ee7f-dc26-431b-925b-b04b8d4ad475 Nov 2024""",
 'Absolute Flash': """22 - Dec 2026|21 - Nov 2026|20 355776da-5ed8-4d0e-9822-cef1216e9926 Oct 2026|19 c61ca9a7-8292-469c-960a-de9a324c5c93 Sep 2026|18 7c7cc63b-d0fc-48a2-861d-5620ab97db9b Aug 2026|17 e0956ad9-b7b3-452e-b39d-2a0bb06cb31d Jul 2026|16 c1113629-a9c1-4447-8e14-e1d90f56a5d3 Jun 2026|15 6e44f526-a0e8-41d6-a5bb-4c86033bcc92 May 2026|14 924bad16-e488-4692-ac8c-b0157ed2d6d0 Apr 2026|13 0cebe6eb-ed4c-4c6d-a271-1ddeadad1c6f Mar 2026|12 5a21e4f6-89a3-41d1-9bd9-0341e1fbe18c Mar 2026|11 e5d9f25b-4d37-4e85-b9d4-b7be74987401 Jan 2026|10 e0e052fc-98a4-4cb2-b463-302937964264 Dec 2025|9 94346e70-adc7-4358-ad1f-bab6a6f9d53e Nov 2025|8 94e0836b-b2cd-436d-bf00-b6a107b86aaa Oct 2025|7 e383c846-7b6f-42cd-99ec-2c7116043081 Sep 2025|6 3f1f6faf-ad42-4c13-928a-a7e4b5a44d79 Aug 2025|5 3e29f0aa-7e3b-4aa8-b6db-0af35f74f597 Jul 2025|4 29de19ad-8c87-4095-997a-1dbc379b93d7 Jun 2025|3 a3cff63c-b38f-4a39-9015-31033bcf2b85 May 2025|2 31316bff-9bc4-4d59-9f59-f5d9cb2ad88e Apr 2025|1 4b6161fd-a742-430e-beeb-ab9e9ff97fb3 Mar 2025""",
 'Absolute Catwoman': """4 14d6bd31-e5f4-41b5-9c26-2af5541cff1a Nov 2026|3 1251f8ed-c6ca-4499-92b7-59dfd991c6bd Aug 2026|2 f55d2a16-f8a0-45d7-832d-f9653e1a1a14 Jul 2026|1 919286f2-0c4a-4948-93a8-a85189d7c7d9 Jun 2026""",
 'Absolute Wonder Woman': """27 - Dec 2026|26 - Nov 2026|25 1fb5b3a1-9111-46a9-8b2e-1261941c2a3d Oct 2026|24 511eb220-6c5c-4600-b807-c87b1a5e9351 Sep 2026|23 23ade8a3-864d-4035-80bb-0f6131eeedc3 Aug 2026|22 c2b3cf50-d7ea-4bd3-9ac7-9b200bf4a6f3 Jul 2026|21 4fb6b57b-d21c-44c7-b5e7-58be55ddd30f Jun 2026|20 9e014694-eecc-42c2-8976-9a01c8679fc8 May 2026|19 ae195b87-29c3-42be-8da6-0314d7055c64 Apr 2026|18 46fb765c-9723-4044-8cfb-6ccef5243cbc Mar 2026|17 5d15b34d-0d5b-4999-868b-e5878fa072a2 Feb 2026|16 dd5aca00-e951-4292-9c00-b62ac3bee594 Jan 2026|15 f9dcc1f2-cce1-4567-afd0-f2451e9cb36a Dec 2025|14 97fccca6-178f-4fb4-95ff-e77397eac030 Nov 2025|13 88f9b92c-a81f-4c3f-bc0d-fbd62e810d5d Oct 2025|12 ceaa0250-f785-46f4-b275-ed78559a9ea8 Sep 2025|11 9b59aad0-f943-4416-80ca-df24f0ee8b75 Aug 2025|10 8ec8c661-a837-456a-86c2-202ce50265b4 Jul 2025|9 9a1c66f9-b6c0-49f8-bd8b-134b7e5f166e Jun 2025|8 96d833c2-6b27-470b-a2ce-a35b26c47103 May 2025|7 b315cce1-ca2e-44cd-a892-f6142b448b83 Apr 2025|6 9ae25270-0e16-4115-be0a-c00ba632d090 Mar 2025|5 66ab218c-6d13-45b7-b002-cc64a1890666 Feb 2025|4 8409211b-9413-4135-98fa-a8f45d20dfed Jan 2025|3 80ce9b11-77e7-452e-bb58-d613ca527193 Dec 2024|2 43a5ffcc-31ea-48a3-9f66-051861467b4a Nov 2024|1 56b5f591-9657-4baa-9fe7-86ee0b98cc63 Oct 2024""",
 'Absolute Martian Manhunter': """12 54064511-1a37-4522-8331-4c3c3de2c0be Jul 2026|11 f76a916b-768b-4de4-9cc9-9c9010f5e280 May 2026|10 ff815aeb-e75b-4ecd-8510-01728265ca37 Mar 2026|9 b138c3a3-9f1e-4d86-ae81-c74855d44f88 Feb 2026|8 a5e0c059-a9fc-4633-9b99-30208b15ef74 Jan 2026|7 394db6c5-3543-4613-a6f5-96bb621eb146 Dec 2025|6 90e9c6aa-1ae4-4715-9892-dab2f0ace927 Aug 2025|5 5fce27d2-cc19-4ca8-945e-36eba91fc5a4 Jul 2025|4 07fe4e5d-0482-4977-aa98-2128c7063b9a Jun 2025|3 71b93d7b-b812-4c19-aa1c-915ab2c8f163 May 2025|2 c7323f20-ac1f-44c2-84b9-a53ef9479f3f Apr 2025|1 e5b527b8-79eb-457e-94ed-0ff6e251170e Mar 2025""",
 'Absolute Green Lantern': """20 660f431e-906a-4477-a375-b0380a7dbd39 Nov 2026|19 c359dec9-471c-4507-9e06-1e914678c60b Oct 2026|18 0e47cbcb-c3d2-42fa-80cf-5c18a3a94a28 Sep 2026|17 038623bb-a7ac-4e1a-9bd4-15d818bdc25b Aug 2026|16 48e0a573-ff3a-41c2-8f2c-827fece11d4d Jul 2026|15 69d03ac9-293f-4e69-9bb9-5666d9e0262f Jun 2026|14 22024c53-fce3-42f9-8559-1a2e02cd8d9e May 2026|13 f7a008bc-7114-478d-b4ed-4a45980be515 Apr 2026|12 8fab875f-b143-42a1-8bd4-6def3da5d73b Mar 2026|11 83678dac-0d92-4142-86ab-9a47d8d6b750 Feb 2026|10 aa28488a-f5da-4905-8322-38329fce39d1 Jan 2026|9 135e9336-730d-4927-b7ac-8a7df0c61f92 Dec 2025|8 f9d26712-62c3-4eba-9e91-dc9f937ecc20 Nov 2025|7 2e65e59c-c2cb-4c3a-9f16-92ce9f08dbc8 Oct 2025|6 ea8d076c-d075-42bd-b746-3258a7820ad7 Sep 2025|5 4ee93f5b-4b4a-4a20-91df-d0958e0a168a Aug 2025|4 2487dc13-5129-4ccc-974b-8ecb01bca0ba Jul 2025|3 9728818d-df1e-4384-84ab-d484bc25b288 Jun 2025|2 05872296-326f-423b-970c-56276c27ba84 May 2025|1 740aab35-2b10-4991-906c-57c38ae98e40 Apr 2025""",
 'Absolute Green Arrow': """6 16b4a716-f38e-488f-bd2c-8649353d1f4c Oct 2026|5 0f79b2e7-7378-4e7f-be0e-db4c93f4a467 Sep 2026|4 c8d5c1b2-6f19-437f-a47f-63dda5cbaa41 Aug 2026|3 21810fae-7480-4024-8548-00bc1be96e6d Jul 2026|2 b0701ff8-0b5c-41d4-a778-8b0fdcc4950c Jun 2026|1 ac283141-22c7-4099-928c-60cc936bccff May 2026""",
}
for s, txt in RAW.items():
    DCUI[s] = {}
    for part in txt.split('|'):
        n, uid, mo, yr = part.split()
        DCUI[s][int(n)] = (uid if uid != '-' else '', mo + ' ' + yr)

REDDIT = 'https://www.reddit.com/r/AbsoluteUniverse/comments/1wr3maj/absolute_universe_reading_guide/'
CHAPTERS = [
    {'id': 801, 'num': 1, 'name': 'Absolute Universe', 'years': '2024-2026',
     'summary': "Darkseid's meddling builds a harsher world, and DC's biggest heroes start over without the safety nets they've always had. This Batman grew up without the Wayne fortune, and this Wonder Woman was raised in hell.",
     'total': 0, 'url': 'https://www.continuityguide.net/absolute-universe', 'colors': ['#0c0a0a', '#ff5a1f'], 'era': 'abs'},
    {'id': 802, 'num': 2, 'name': 'Beyond the Guide', 'years': '2026',
     'summary': "Absolute books the Continuity Guide hasn't added yet. Selina Kyle gets her own series, and the main titles pick up where the guide stops.",
     'total': 0, 'url': REDDIT, 'colors': ['#06140c', '#2ee06a'], 'era': 'abs'},
]
# The guide's own names for the specials, and the DCUI series each one is
SAME = {'Absolute Batman Annual': 'Absolute Batman 2025 Annual', 'Absolute Batman: Ark M Special': 'Absolute Batman: Ark M',
        'Absolute Wonder Woman Annual': 'Absolute Wonder Woman 2026 Annual'}
CHAR = {'Absolute Batman': 'Batman', 'Absolute Batman 2025 Annual': 'Batman', 'Absolute Batman: Ark M': 'Batman', 'Batman of Two Worlds': 'Batman',
        'Absolute Batman: Beyond Ark M': 'Batman',
        'Absolute Superman': 'Superman', 'Absolute Wonder Woman': 'Wonder Woman', 'Absolute Wonder Woman 2026 Annual': 'Wonder Woman',
        'Absolute Flash': 'The Flash', 'Absolute Green Lantern': 'Green Lantern', 'Absolute Martian Manhunter': 'Martian Manhunter',
        'Absolute Catwoman': 'Catwoman', "Absolute Cassandra Cain: The Shadow's Hand": 'Cassandra Cain', 'Absolute Green Arrow': 'Green Arrow',
        'Absolute Evil': 'Absolute Evil', 'DC All In Special': 'Darkseid', 'DC All In Saga: Darkseid vs. the World': 'Darkseid',
        'DC All In 2025 FCBD Special Edition': 'DC All In'}
# Notes that change how you read an issue, reworded from the guide. Its collected-edition notes are left out.
NOTES = {'DC All In 2025 FCBD Special Edition #1': 'Read only the second story, “Mirror, Mirror.” The first one is set in the main DC universe.'}
PROLOGUE = [('DC All In Special (2024) #1', '', 'Not on the Continuity Guide’s list. Longbox keeps it first because it shows how Darkseid creates the Absolute Universe.')]
BEYOND = [
 ('Absolute Catwoman (2026) #1-3', 'The Yarn', 'Picks up from Selina’s last appearance in Absolute Batman #14.'),
 ("Absolute Cassandra Cain: The Shadow's Hand (2026) #1", '', 'DC built this one-shot to sit between Absolute Catwoman #3 and #4.'),
 ('Absolute Catwoman (2026) #4', 'The Yarn', ''),
 ('Absolute Wonder Woman (2024) #23-27', 'Heretic', ''),
 ('Absolute Green Lantern (2025) #18-20', '', ''),
 ('Absolute Flash (2025) #18-22', '', ''),
 ('Absolute Superman (2024) #22-25', 'Get Brainiac', ''),
 ('Absolute Superman (2024) #26', '', ''),
 ('Batman of Two Worlds (2026) #1', '', 'Optional. Read only the short Absolute Batman story; the other half is a main-universe Batman story.'),
 ('DC All In Saga: Darkseid vs. the World (2026) #1', '', 'Optional. Wider DC All In context that follows the Darkseid story from DC All In Special #1.'),
 ('Absolute Batman: Beyond Ark M (2026) #1', '', ''),
]

# Collected editions, checked Dec. 26, 2026 on Penguin Random House (DC's book distributor), Wikipedia (the Vol. 1s) and League of Comic Geeks.
# Series -> (book, first issue, last issue, release date if it wasn't out yet). The distributor lists Flash Vol. 3 as #13-18, but League of
# Comic Geeks and a reader who has the paperback say it runs through #19 and holds the Free Comic Book Day story.
TRADES = {
 'Absolute Batman': [('Absolute Batman Vol. 1: The Zoo', 1, 6, ''), ('Absolute Batman Vol. 2: Abomination', 7, 14, ''), ("Absolute Batman Vol. 3: Devil's Workshop", 15, 18, ''), ('Absolute Batman Vol. 4: The Straw Man', 19, 25, 'March 2, 2027')],
 'Absolute Batman 2025 Annual': [("Absolute Batman Vol. 3: Devil's Workshop", 1, 1, '')],
 'Absolute Batman: Ark M': [("Absolute Batman Vol. 3: Devil's Workshop", 1, 1, '')],
 'Absolute Wonder Woman': [('Absolute Wonder Woman Vol. 1: The Last Amazon', 1, 7, ''), ('Absolute Wonder Woman Vol. 2: As My Mothers Made Me', 8, 14, ''), ('Absolute Wonder Woman Vol. 3: Season of the Witch', 15, 20, ''), ('Absolute Wonder Woman Vol. 4: Heretic', 21, 27, 'April 13, 2027')],
 'Absolute Wonder Woman 2026 Annual': [('Absolute Wonder Woman Vol. 3: Season of the Witch', 1, 1, '')],
 'Absolute Superman': [('Absolute Superman Vol. 1: Last Dust of Krypton', 1, 6, ''), ('Absolute Superman Vol. 2: Son of the Demon', 7, 14, ''), ('Absolute Superman Vol. 3: The Neverending Begins', 15, 21, ''), ('Absolute Superman Vol. 4: Get Brainiac', 22, 26, 'May 4, 2027')],
 'Absolute Flash': [('Absolute Flash Vol. 1: Of Two Worlds', 1, 6, ''), ('Absolute Flash Vol. 2: Still Point', 7, 12, ''), ('Absolute Flash Vol. 3: Mirror Mirror', 13, 19, ''), ('Absolute Flash Vol. 4', 20, 24, 'Aug. 3, 2027')],
 'DC All In 2025 FCBD Special Edition': [('Absolute Flash Vol. 3: Mirror Mirror', 1, 1, '')],
 'Absolute Green Lantern': [('Absolute Green Lantern Vol. 1: Without Fear', 1, 6, ''), ('Absolute Green Lantern Vol. 2: Sojourner', 7, 12, ''), ('Absolute Green Lantern Vol. 3: Anomalies', 13, 17, ''), ('Absolute Green Lantern Vol. 4', 18, 24, 'June 1, 2027')],
 'Absolute Martian Manhunter': [('Absolute Martian Manhunter Vol. 1: Martian Vision', 1, 6, ''), ('Absolute Martian Manhunter Vol. 2: The Agency', 7, 12, '')],
 'Absolute Evil': [('Absolute Green Arrow Vol. 1: The Longbow Killer', 1, 1, 'Feb. 23, 2027')],
 'Absolute Green Arrow': [('Absolute Green Arrow Vol. 1: The Longbow Killer', 1, 6, 'Feb. 23, 2027')],
 'Absolute Catwoman': [('Absolute Catwoman: The Yarn', 1, 6, 'July 13, 2027')],
 "Absolute Cassandra Cain: The Shadow's Hand": [('Absolute Catwoman: The Yarn', 1, 1, 'July 13, 2027')],
 'DC All In Special': [('DC All In Saga', 1, 1, '')],
}
def trade(s, lo, hi):
    """The line a card shows for its collected edition: every book that holds part of the run, with issue numbers when it takes two."""
    hit = [(b, max(lo, x), min(hi, y), d) for b, x, y, d in TRADES.get(s, []) if x <= hi and y >= lo]
    if not hit: return 'None yet, single issues only'
    if sum(y - x + 1 for _, x, y, _ in hit) != hi - lo + 1: raise SystemExit(f'Trades miss part of {s} #{lo}-{hi}')
    rng = lambda x, y: f' (#{x}' + (f'-{y}' if y > x else '') + ')'
    return '; '.join(b + (rng(x, y) if len(hit) > 1 else '') + (f', out {d}' if d else '') for b, x, y, d in hit)

META = json.load(open(f'{ROOT}/data/meta.json')); CH = META['characters']
def cid(s):
    name = CHAR[s]
    if name not in CH: CH.append(name)
    return CH.index(name)
def split(label):
    m = re.match(r'^(.*?) #(\d+)(?:-(\d+))?$', label); name = m[1]
    s = re.sub(r' \(\d{4}\)$', '', name)
    return name, SAME.get(s, s), int(m[2]), int(m[3] or m[2])
def span(s, lo, hi):
    a, b = DCUI[s][lo][1], DCUI[s][hi][1]
    return a if a == b else a + ' - ' + b

out, seen = {801: [], 802: []}, set()
def add(sid, label, title, note, dated=True):
    rows = out[sid]; name, s, lo, hi = split(label)
    rows.append(['a', label, title, span(s, lo, hi) if dated else '', DCUI[s][lo][0], '', trade(s, lo, hi)])  # the sixth field is the Star Wars year; the seventh is the trade
    if note: rows.append(['n', note])
    for x in range(lo, hi + 1):
        t = f'{name} #{x}'
        if (s, x) in seen: raise SystemExit('Listed twice: ' + t)
        seen.add((s, x)); rows.append(['i', sum(r[0] == 'i' for r in rows) + 1, t, '', '', cid(s), []])

for x in PROLOGUE: add(801, *x)
entries = []
for line in open(f'{ROOT}/tools/cogu_absolute.txt', encoding='utf-8').read().splitlines():
    k, v = line[0], line[2:]
    if k == '#': entries.append({'dates': v.split(' | ')[1], 'lines': []})
    elif k == 'l': entries[-1]['lines'].append((v + ' ').split(' | '))
    elif k != '?': raise SystemExit('Unknown line: ' + line)
for e in entries:
    for i, (label, title, url) in enumerate(e['lines']):
        _, s, lo, hi = split(label)
        if DCUI[s][lo][0] not in url: print('Link differs from DCUI:', label, url)
        # An untitled line under a titled one is the same story (the Hecate crossover); every other line is a card with its own dates
        add(801, label, title, NOTES.get(label, ''), dated=not (i and not title))
        if i and not title: next(r for r in reversed(out[801]) if r[0] == 'a' and r[3])[3] = e['dates']
    (_, a, lo, _), (_, b, _, hi) = split(e['lines'][0][0]), split(e['lines'][-1][0])
    mine = DCUI[a][lo][1] + ' - ' + DCUI[b][hi][1]
    if e['dates'] not in (mine, mine.split(' - ')[0]): print('Dates differ:', e['lines'][0][0], '| guide', e['dates'], '| DCUI', mine)
for x in BEYOND: add(802, *x)

chs = json.load(open(f'{ROOT}/data/chapters.json'))
at = next(i for i, c in enumerate(chs) if c.get('era') == 'abs')
chs = [c for c in chs if c.get('era') != 'abs']; chs[at:at] = CHAPTERS
for c in CHAPTERS:
    rows = out[c['id']]; c['total'] = sum(r[0] == 'i' for r in rows)
    json.dump(rows, open(f"{ROOT}/data/c{c['id']}.json", 'w'), ensure_ascii=False, separators=(',', ':'))
    print(c['id'], c['name'], c['total'], 'issues', sum(r[0] == 'a' for r in rows), 'series lines')
json.dump(chs, open(f'{ROOT}/data/chapters.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(META, open(f'{ROOT}/data/meta.json', 'w'), ensure_ascii=False, separators=(',', ':'))
