"""Build the Absolute Universe (DC's third era) from the r/AbsoluteUniverse reading guide Kyle sent on Dec. 6, 2026
(reddit.com/r/AbsoluteUniverse/comments/1wr3maj/absolute_universe_reading_guide, current through Nov. 4, 2026).
Longbox adds the issues that came out after the guide, checked on League of Comic Geeks on Dec. 6, 2026, each right
after its series' last entry: Absolute Flash #21 (Nov. 18), Absolute Wonder Woman #26 (Nov. 25) and Absolute Superman #26 (Dec. 2).
Book ids and release dates come from DC Universe Infinite; the three new issues aren't there yet, so they have no Read link.
The chapter breaks are Longbox's own. Output: data/c801.json to data/c803.json, and their totals in data/chapters.json.
Usage: python3 tools/build_absolute.py"""
import json, os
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
}
RAW = {  # series -> "issue uuid date" lines, from DC Universe Infinite's series pages
 'Absolute Batman': """25 6d96bc82-ae00-4955-b00e-fc107f5e7a97 Oct 2026|24 168eef48-65a8-4a8b-a326-6b368b9eb24b Sep 2026|23 a82794ad-4189-4dc5-af3e-e84e71735e9f Aug 2026|22 75e4b163-c483-41ac-a59f-435632dc9942 Jul 2026|21 f3174dae-6f68-4385-bdc4-c3b238a0988b Jun 2026|20 8ca5c930-a93e-40ec-9e82-9f6e1f11bdb1 May 2026|19 f70941be-6f2c-4849-b549-9153ca493a5a Apr 2026|18 a5a99d6c-c1e5-419a-a42e-e598da649e33 Mar 2026|17 05d77603-bce0-4690-bda3-b161efb96758 Feb 2026|16 cd9804e9-1929-4bda-a463-bc4a04dd3baf Jan 2026|15 104df55e-0743-4101-ab64-618be3b24f72 Dec 2025|14 e6610b1f-5967-417a-8f38-f5744773ee0e Nov 2025|13 b0c7d80c-b7bd-4f89-ba25-2497055e0448 Oct 2025|12 88a8a77c-af75-42f7-abe3-739d08b3c99f Sep 2025|11 931d3ed0-abdf-4466-897f-0b31f44e536a Aug 2025|10 4061fc4a-3a27-442d-91da-c3a1c07b5c1a Jul 2025|9 1ba51934-81e2-4fb3-b359-a253ab94d5ab Jun 2025|8 6aa1d9b8-8cad-402b-b689-99e7f7a5e05f May 2025|7 df8e8764-cfc0-47ec-aab9-00564cf3aa1c Apr 2025|6 f5ceb1b5-5a20-4969-b7aa-85ae47fd5ac9 Mar 2025|5 68d1b903-c31f-46b9-a65d-a59af707f7be Feb 2025|4 41bfcdb5-d66a-4bde-b245-3d72b44ae7b6 Jan 2025|3 17dd935c-2040-4463-bf53-46add200fc0e Dec 2024|2 37f754f7-3a8c-46c6-aa1e-a41d5870053a Nov 2024|1 fdd6b87e-0bd1-435a-b2ee-e1d9e2495d9c Oct 2024""",
 'Absolute Superman': """26 - Dec 2026|25 49f9ec8e-c395-4620-a1a5-aff92a5496c4 Nov 2026|24 9145fac4-497a-41fa-b435-ce4a19aaee15 Oct 2026|23 f1a529c5-2756-45e7-9186-13a2ee1a9dc7 Sep 2026|22 522abff7-a0bd-4af9-977a-c02ae3e3709c Aug 2026|21 ef9ca895-b096-4007-944d-9362deedce28 Jul 2026|20 27675020-c015-4f33-b5eb-39b407afeff6 Jun 2026|19 4a5c3e88-01ce-49c6-9dc0-22d7cfefaf94 May 2026|18 9375d668-2cc1-486e-a5a4-5f24f4041a1a Apr 2026|17 e7a5a3dd-4b78-4cf3-bb5c-19a67a779dd7 Mar 2026|16 3d0c619f-622c-490f-a616-827b7255967e Feb 2026|15 79c95823-8387-40ba-9441-e95ed241bcbb Jan 2026|14 5d9512ee-3e79-4630-8a10-4c2a37ad7e83 Dec 2025|13 0423810d-9860-4e2a-bcd8-b7c53b11e87d Nov 2025|12 ddffaacf-bd41-47bd-84e7-f8ddb6fffa4c Oct 2025|11 1a4830a3-6859-4361-91fb-6f06db05d3cf Sep 2025|10 2552e550-5c81-484f-a423-853b95f624ce Aug 2025|9 c38e13f5-2eeb-4bc7-a538-c7f2c846788e Jul 2025|8 78367f42-0f2c-4674-8b9d-f476c1257a49 Jun 2025|7 5c37ba99-2693-4da6-ae5a-5300d022e2a7 May 2025|6 145d9826-8b97-4a77-bd88-6088ab72771a Apr 2025|5 2e8650c6-01c6-470a-a942-4dca4314d3e7 Mar 2025|4 1f153803-b831-4014-a103-e809bef3c17c Feb 2025|3 4da1f7b1-5c3e-4e4c-aa0b-6b67334b5677 Jan 2025|2 d0760b4e-001f-4f02-96fb-9536695623ae Dec 2024|1 3d75ee7f-dc26-431b-925b-b04b8d4ad475 Nov 2024""",
 'Absolute Flash': """21 - Nov 2026|20 355776da-5ed8-4d0e-9822-cef1216e9926 Oct 2026|19 c61ca9a7-8292-469c-960a-de9a324c5c93 Sep 2026|18 7c7cc63b-d0fc-48a2-861d-5620ab97db9b Aug 2026|17 e0956ad9-b7b3-452e-b39d-2a0bb06cb31d Jul 2026|16 c1113629-a9c1-4447-8e14-e1d90f56a5d3 Jun 2026|15 6e44f526-a0e8-41d6-a5bb-4c86033bcc92 May 2026|14 924bad16-e488-4692-ac8c-b0157ed2d6d0 Apr 2026|13 0cebe6eb-ed4c-4c6d-a271-1ddeadad1c6f Mar 2026|12 5a21e4f6-89a3-41d1-9bd9-0341e1fbe18c Mar 2026|11 e5d9f25b-4d37-4e85-b9d4-b7be74987401 Jan 2026|10 e0e052fc-98a4-4cb2-b463-302937964264 Dec 2025|9 94346e70-adc7-4358-ad1f-bab6a6f9d53e Nov 2025|8 94e0836b-b2cd-436d-bf00-b6a107b86aaa Oct 2025|7 e383c846-7b6f-42cd-99ec-2c7116043081 Sep 2025|6 3f1f6faf-ad42-4c13-928a-a7e4b5a44d79 Aug 2025|5 3e29f0aa-7e3b-4aa8-b6db-0af35f74f597 Jul 2025|4 29de19ad-8c87-4095-997a-1dbc379b93d7 Jun 2025|3 a3cff63c-b38f-4a39-9015-31033bcf2b85 May 2025|2 31316bff-9bc4-4d59-9f59-f5d9cb2ad88e Apr 2025|1 4b6161fd-a742-430e-beeb-ab9e9ff97fb3 Mar 2025""",
 'Absolute Catwoman': """4 14d6bd31-e5f4-41b5-9c26-2af5541cff1a Nov 2026|3 1251f8ed-c6ca-4499-92b7-59dfd991c6bd Aug 2026|2 f55d2a16-f8a0-45d7-832d-f9653e1a1a14 Jul 2026|1 919286f2-0c4a-4948-93a8-a85189d7c7d9 Jun 2026""",
 'Absolute Wonder Woman': """26 - Nov 2026|25 1fb5b3a1-9111-46a9-8b2e-1261941c2a3d Oct 2026|24 511eb220-6c5c-4600-b807-c87b1a5e9351 Sep 2026|23 23ade8a3-864d-4035-80bb-0f6131eeedc3 Aug 2026|22 c2b3cf50-d7ea-4bd3-9ac7-9b200bf4a6f3 Jul 2026|21 4fb6b57b-d21c-44c7-b5e7-58be55ddd30f Jun 2026|20 9e014694-eecc-42c2-8976-9a01c8679fc8 May 2026|19 ae195b87-29c3-42be-8da6-0314d7055c64 Apr 2026|18 46fb765c-9723-4044-8cfb-6ccef5243cbc Mar 2026|17 5d15b34d-0d5b-4999-868b-e5878fa072a2 Feb 2026|16 dd5aca00-e951-4292-9c00-b62ac3bee594 Jan 2026|15 f9dcc1f2-cce1-4567-afd0-f2451e9cb36a Dec 2025|14 97fccca6-178f-4fb4-95ff-e77397eac030 Nov 2025|13 88f9b92c-a81f-4c3f-bc0d-fbd62e810d5d Oct 2025|12 ceaa0250-f785-46f4-b275-ed78559a9ea8 Sep 2025|11 9b59aad0-f943-4416-80ca-df24f0ee8b75 Aug 2025|10 8ec8c661-a837-456a-86c2-202ce50265b4 Jul 2025|9 9a1c66f9-b6c0-49f8-bd8b-134b7e5f166e Jun 2025|8 96d833c2-6b27-470b-a2ce-a35b26c47103 May 2025|7 b315cce1-ca2e-44cd-a892-f6142b448b83 Apr 2025|6 9ae25270-0e16-4115-be0a-c00ba632d090 Mar 2025|5 66ab218c-6d13-45b7-b002-cc64a1890666 Feb 2025|4 8409211b-9413-4135-98fa-a8f45d20dfed Jan 2025|3 80ce9b11-77e7-452e-bb58-d613ca527193 Dec 2024|2 43a5ffcc-31ea-48a3-9f66-051861467b4a Nov 2024|1 56b5f591-9657-4baa-9fe7-86ee0b98cc63 Oct 2024""",
 'Absolute Martian Manhunter': """12 54064511-1a37-4522-8331-4c3c3de2c0be Jul 2026|11 f76a916b-768b-4de4-9cc9-9c9010f5e280 May 2026|10 ff815aeb-e75b-4ecd-8510-01728265ca37 Mar 2026|9 b138c3a3-9f1e-4d86-ae81-c74855d44f88 Feb 2026|8 a5e0c059-a9fc-4633-9b99-30208b15ef74 Jan 2026|7 394db6c5-3543-4613-a6f5-96bb621eb146 Dec 2025|6 90e9c6aa-1ae4-4715-9892-dab2f0ace927 Aug 2025|5 5fce27d2-cc19-4ca8-945e-36eba91fc5a4 Jul 2025|4 07fe4e5d-0482-4977-aa98-2128c7063b9a Jun 2025|3 71b93d7b-b812-4c19-aa1c-915ab2c8f163 May 2025|2 c7323f20-ac1f-44c2-84b9-a53ef9479f3f Apr 2025|1 e5b527b8-79eb-457e-94ed-0ff6e251170e Mar 2025""",
 'Absolute Green Lantern': """20 660f431e-906a-4477-a375-b0380a7dbd39 Nov 2026|19 c359dec9-471c-4507-9e06-1e914678c60b Oct 2026|18 0e47cbcb-c3d2-42fa-80cf-5c18a3a94a28 Sep 2026|17 038623bb-a7ac-4e1a-9bd4-15d818bdc25b Aug 2026|16 48e0a573-ff3a-41c2-8f2c-827fece11d4d Jul 2026|15 69d03ac9-293f-4e69-9bb9-5666d9e0262f Jun 2026|14 22024c53-fce3-42f9-8559-1a2e02cd8d9e May 2026|13 f7a008bc-7114-478d-b4ed-4a45980be515 Apr 2026|12 8fab875f-b143-42a1-8bd4-6def3da5d73b Mar 2026|11 83678dac-0d92-4142-86ab-9a47d8d6b750 Feb 2026|10 aa28488a-f5da-4905-8322-38329fce39d1 Jan 2026|9 135e9336-730d-4927-b7ac-8a7df0c61f92 Dec 2025|8 f9d26712-62c3-4eba-9e91-dc9f937ecc20 Nov 2025|7 2e65e59c-c2cb-4c3a-9f16-92ce9f08dbc8 Oct 2025|6 ea8d076c-d075-42bd-b746-3258a7820ad7 Sep 2025|5 4ee93f5b-4b4a-4a20-91df-d0958e0a168a Aug 2025|4 2487dc13-5129-4ccc-974b-8ecb01bca0ba Jul 2025|3 9728818d-df1e-4384-84ab-d484bc25b288 Jun 2025|2 05872296-326f-423b-970c-56276c27ba84 May 2025|1 740aab35-2b10-4991-906c-57c38ae98e40 Apr 2025""",
 'Absolute Green Arrow': """6 16b4a716-f38e-488f-bd2c-8649353d1f4c Oct 2026|5 0f79b2e7-7378-4e7f-be0e-db4c93f4a467 Sep 2026|4 c8d5c1b2-6f19-437f-a47f-63dda5cbaa41 Aug 2026|3 21810fae-7480-4024-8548-00bc1be96e6d Jul 2026|2 b0701ff8-0b5c-41d4-a778-8b0fdcc4950c Jun 2026|1 ac283141-22c7-4099-928c-60cc936bccff May 2026""",
}
for s, txt in RAW.items():
    DCUI[s] = {}
    for part in txt.split('|'):
        n, uid, mo, yr = part.split()
        DCUI[s][int(n)] = (uid if uid != '-' else '', mo + ' ' + yr)

# Year labels on DC Universe Infinite's series (Absolute Batman (2024) and so on)
VOL = {'Absolute Batman': 2024, 'Absolute Superman': 2024, 'Absolute Wonder Woman': 2024, 'Absolute Flash': 2025, 'Absolute Green Lantern': 2025,
       'Absolute Martian Manhunter': 2025, 'Absolute Evil': 2025, 'Absolute Catwoman': 2026, 'Absolute Green Arrow': 2026,
       'DC All In Special': 2024, 'DC All In 2025 FCBD Special Edition': 2025, "Absolute Cassandra Cain: The Shadow's Hand": 2026,
       'Absolute Batman 2025 Annual': 2025, 'Absolute Batman: Ark M': 2026, 'Absolute Wonder Woman 2026 Annual': 2026,
       'Batman of Two Worlds': 2026, 'DC All In Saga: Darkseid vs. the World': 2026}
CHAR = {'Absolute Batman': 'Batman', 'Absolute Batman 2025 Annual': 'Batman', 'Absolute Batman: Ark M': 'Batman', 'Batman of Two Worlds': 'Batman',
        'Absolute Superman': 'Superman', 'Absolute Wonder Woman': 'Wonder Woman', 'Absolute Wonder Woman 2026 Annual': 'Wonder Woman',
        'Absolute Flash': 'The Flash', 'Absolute Green Lantern': 'Green Lantern', 'Absolute Martian Manhunter': 'Martian Manhunter',
        'Absolute Catwoman': 'Catwoman', "Absolute Cassandra Cain: The Shadow's Hand": 'Cassandra Cain', 'Absolute Green Arrow': 'Green Arrow',
        'Absolute Evil': 'Absolute Evil', 'DC All In Special': 'Darkseid', 'DC All In Saga: Darkseid vs. the World': 'Darkseid',
        'DC All In 2025 FCBD Special Edition': 'DC All In'}

# The guide, in order: (chapter, series, first, last, arc title, note). Titles are the arc names the guide gives; the rest stay untitled.
NEW = 'Out after the reading guide was posted; Longbox placed it right after the series’ last entry.'
ORDER = [
 (801, 'DC All In Special', 1, 1, '', 'The creation of the Absolute Universe and its tie to Darkseid. The proper prologue.'),
 (801, 'Absolute Wonder Woman', 1, 7, 'The Last Amazon and The Lady or the Tiger', ''),
 (801, 'Absolute Batman', 1, 6, 'The Zoo', ''),
 (801, 'Absolute Superman', 1, 6, 'Last Dust of Krypton', ''),
 (801, 'Absolute Flash', 1, 3, '', 'Sets up Wally and the Absolute Flash situation.'),
 (801, 'Absolute Batman', 7, 8, 'Absolute Zero', ''),
 (801, 'DC All In 2025 FCBD Special Edition', 1, 1, 'Mirror, Mirror', 'Read only the “Mirror, Mirror” story. It teases the next phase of the Absolute Universe; the rest of the book isn’t needed.'),
 (801, 'Absolute Martian Manhunter', 1, 6, 'Martian Vision', ''),
 (801, 'Absolute Green Lantern', 1, 6, 'Without Fear', ''),
 (801, 'Absolute Superman', 7, 11, 'Son of the Demon', ''),
 (801, 'Absolute Wonder Woman', 8, 12, 'As My Mothers Made Me', ''),
 (801, 'Absolute Flash', 4, 7, '', ''),
 (802, 'Absolute Evil', 1, 1, '', 'Gathers the villains’ threads and leads straight into Absolute Green Arrow.'),
 (802, 'Absolute Green Lantern', 7, 7, '', ''),
 (802, 'Absolute Flash', 8, 8, '', ''),
 (802, 'Absolute Batman', 9, 14, 'Abomination', 'Finishes setting up Selina before her own series.'),
 (802, 'Absolute Catwoman', 1, 3, 'The Yarn', 'Picks up from Selina’s last appearance in Absolute Batman #14.'),
 (802, "Absolute Cassandra Cain: The Shadow's Hand", 1, 1, '', 'DC built this one-shot to sit between Absolute Catwoman #3 and #4.'),
 (802, 'Absolute Catwoman', 4, 4, 'The Yarn', ''),
 (802, 'Absolute Wonder Woman', 13, 14, '', ''),
 (802, 'Absolute Superman', 12, 14, 'The Battle of Kansas', ''),
 (802, 'Absolute Flash', 9, 10, '', ''),
 (802, 'Absolute Batman 2025 Annual', 1, 1, '', 'Stories from Bruce’s early days, which land better once you know this Batman.'),
 (802, 'Absolute Batman', 15, 15, '', 'A Joker chapter that sets up Ark M.'),
 (802, 'Absolute Batman: Ark M', 1, 1, '', ''),
 (802, 'Absolute Wonder Woman', 15, 15, '', 'Part 1 of the first Wonder Woman and Batman crossover, where they meet. Read it before Absolute Batman #16.'),
 (802, 'Absolute Batman', 16, 16, '', 'Part 2 of the crossover.'),
 (802, 'Absolute Wonder Woman', 16, 16, '', ''),
 (802, 'Absolute Wonder Woman 2026 Annual', 1, 1, '', 'Came out between #16 and #17 and follows Diana’s earlier run-in with Medusa.'),
 (803, 'Absolute Green Lantern', 8, 12, '', ''),
 (803, 'Absolute Superman', 15, 17, '', ''),
 (803, 'Absolute Batman', 17, 18, 'The Seventh Kingdom', ''),
 (803, 'Absolute Flash', 11, 14, '', ''),
 (803, 'Absolute Green Lantern', 13, 13, 'Zero Zone', ''),
 (803, 'Absolute Flash', 15, 15, '', ''),
 (803, 'Absolute Wonder Woman', 17, 20, 'Season of the Witch', ''),
 (803, 'Absolute Martian Manhunter', 7, 12, 'The Agency', 'Finishes the 12-issue series.'),
 (803, 'Absolute Flash', 16, 17, '', ''),
 (803, 'Absolute Superman', 18, 21, '', ''),
 (803, 'Absolute Batman', 19, 24, 'Straw Man', ''),
 (803, 'Absolute Batman', 25, 25, '', 'Oversized 25th issue, and a turning point for Gotham.'),
 (803, 'Absolute Wonder Woman', 21, 22, 'Friends & Neighbors', ''),
 (803, 'Absolute Wonder Woman', 23, 26, 'Heretic', ''),
 (803, 'Absolute Green Lantern', 14, 18, '', ''),
 (803, 'Absolute Green Lantern', 19, 20, '', ''),
 (803, 'Absolute Flash', 18, 21, '', ''),
 (803, 'Absolute Superman', 22, 25, 'Get Brainiac', ''),
 (803, 'Absolute Superman', 26, 26, '', ''),
 (803, 'Absolute Green Arrow', 1, 6, '', 'Follows Absolute Evil. #6 closes the first mystery; the series runs 12 issues.'),
 (803, 'Batman of Two Worlds', 1, 1, '', 'Optional. Read only the short Absolute Batman story; the other half is a main-universe Batman story.'),
 (803, 'DC All In Saga: Darkseid vs. the World', 1, 1, '', 'Optional. Wider DC All In context that follows the Darkseid story from DC All In Special #1.'),
]
NEWISS = {('Absolute Flash', 21), ('Absolute Wonder Woman', 26), ('Absolute Superman', 26)}

META = json.load(open(f'{ROOT}/data/meta.json')); CH = META['characters']
def cid(s):
    name = CHAR[s]
    if name not in CH: CH.append(name)
    return CH.index(name)

out = {801: [], 802: [], 803: []}; num = {801: 0, 802: 0, 803: 0}
for sid, s, lo, hi, title, note in ORDER:
    rows = out[sid]
    dates = [DCUI[s][x][1] for x in range(lo, hi + 1)]
    span = dates[0] if dates[0] == dates[-1] else dates[0] + ' - ' + dates[-1]
    name = f'{s} ({VOL[s]})'
    # A run that picks up issues released after the guide splits into the guide's part and the new part, so the new issues carry their own link state and note
    parts = [(lo, hi)]
    newx = [x for x in range(lo, hi + 1) if (s, x) in NEWISS]
    if newx and newx[0] > lo: parts = [(lo, newx[0] - 1), (newx[0], hi)]
    for k, (a, b) in enumerate(parts):
        label = f'{name} #{a}' + (f'-{b}' if b != a else '')
        rows.append(['a', label, title, span if k == 0 else '', DCUI[s][a][0]])
        if k == 0 and note: rows.append(['n', note])
        if (s, a) in NEWISS: rows.append(['n', NEW])
        for x in range(a, b + 1):
            num[sid] += 1; rows.append(['i', num[sid], f'{name} #{x}', '', '', cid(s), []])

chs = json.load(open(f'{ROOT}/data/chapters.json')); byid = {c['id']: c for c in chs}
for sid, rows in out.items():
    json.dump(rows, open(f'{ROOT}/data/c{sid}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    byid[sid]['total'] = num[sid]
    print(sid, byid[sid]['name'], num[sid], 'issues', sum(1 for r in rows if r[0] == 'a'), 'series lines')
json.dump(chs, open(f'{ROOT}/data/chapters.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(META, open(f'{ROOT}/data/meta.json', 'w'), ensure_ascii=False, separators=(',', ':'))
