"""Build Pre-Modern chapters 6-14 (data/c206-c214.json), Pre-Modern events in meta.json and data/twins.json
(issues listed in both eras). Input: compact guide dumps, same format as build_premodern.py plus @!E:/@!C: event and crossover markers.
Usage: python3 tools/build_premodern_6_14.py <dump dir>"""
import json,re,sys,os,glob
SRC=sys.argv[1] if len(sys.argv)>1 else '/tmp/pm2'; OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'data')
META=json.load(open(f'{OUT}/meta.json')); CH=META['characters']
def cid(name):
    if name not in CH: CH.append(name)
    return CH.index(name)
FIX={'Uncanny X-Men (1981)':'Uncanny X-Men (1963)','Uncanny X-men (1963)':'Uncanny X-Men (1963)','X-men (1991)':'X-Men (1991)','X-Men (1990)':'X-Men (1991)',
 'Avengers (1962)':'Avengers (1963)','Night Trasher (1993)':'Night Thrasher (1993)','Peter Parker, Spider-Man (1999)':'Peter Parker: Spider-Man (1999)',
 'Peter Parker, the Spectacular Spider-Man (1976)':'Peter Parker, The Spectacular Spider-Man (1976)','Peter Parker, the Spectacular Spider-Man Annual (1979)':'Peter Parker, The Spectacular Spider-Man Annual (1979)',
 'Doctor Strange, Sorcerer Supreme (1988)':'Doctor Strange: Sorcerer Supreme (1988)','Vision & Scarlet Witch (1985)':'Vision and the Scarlet Witch (1985)',
 'The Punisher Annual (1988)':'Punisher Annual (1988)','Iron Man Annual (1970)':'Iron Man Annual (1976)','Thor Annual (1967)':'Thor Annual (1966)','Sub-Mariner (1963)':'Sub-Mariner (1968)'}
# fixes that are guide errors worth reporting (vs. spelling variants)
REPORT={'X-Men (1990)','Avengers (1962)','Night Trasher (1993)','Iron Man Annual (1970)'}
KW=[('Scarlet Spider','Spider-Man'),('Spider-Man 2099','Spider-Man 2099'),('Spider-Man','Spider-Man'),('Venom','Venom'),('Sentry','Sentry'),('X-Factor','X-Factor'),('X-Force','X-Men'),('X-Terminators','New Mutants'),
 ('New Mutants','New Mutants'),('Generation X','X-Men'),('Generation Next','X-Men'),('Excalibur','X-Men'),('X-Calibre','X-Men'),('X-Man','X-Men'),('X-Men','X-Men'),('Factor X','X-Men'),('Weapon X','Wolverine'),
 ('X-Ternals','Gambit'),('X-Universe','X-Men'),('Age of Apocalypse','X-Men'),('Onslaught','X-Men'),('Mutant X','X-Men'),('Cyclops','Cyclops'),('Magneto','Magneto'),('Wolverine','Wolverine'),('Sabretooth','Sabretooth'),
 ('Gambit','Gambit'),('Rogue','Rogue'),('Storm','Storm'),('Cable','Cable'),('Deadpool','Deadpool'),('Bishop','X-Men'),('Blink','Exiles'),('Exiles','Exiles'),('Beast','X-Men'),('Juggernaut','Juggernaut'),('Longshot','X-Men'),
 ('Kitty Pryde','X-Men'),('Fallen Angels','New Mutants'),('Rise of Apocalypse','X-Men'),('Fantastic Four','Fantastic Four'),('Fantastic Force','Fantastic Four'),('Thing','Fantastic Four'),('Galactus','Fantastic Four'),
 ('Avengers','Avengers'),('Force Works','Avengers'),('Heroes Reborn','Avengers'),('Squadron Supreme','Squadron Supreme'),('Captain America','Captain America'),('Iron Man','Iron Man'),('War Machine','War Machine'),('Thor','Thor'),
 ('Balder','Thor'),('Hulk','Hulk'),('She-Hulk','She-Hulk'),('Daredevil','Daredevil'),('Elektra','Elektra'),('Punisher','Punisher'),('Black Widow','Black Widow'),('Black Panther','Black Panther'),('Inhumans','Inhumans'),
 ('Doctor Strange','Doctor Strange'),('Doom','Doctor Doom'),('Silver Surfer','Silver Surfer'),('Quasar','Quasar'),('Warlock','Adam Warlock'),('Infinity','Thanos'),('Thanos','Thanos'),('Captain Marvel','Captain Marvel'),
 ('Marvel Boy','Marvel Boy'),('Moon Knight','Moon Knight'),('Ghost Rider','Ghost Rider'),('Darkhold','Midnight Suns'),('Nightstalkers','Midnight Suns'),('Morbius','Midnight Suns'),('Darkhawk','Darkhawk'),('Sleepwalker','Sleepwalker'),
 ('New Warriors','New Warriors'),('Night Thrasher','New Warriors'),('Speedball','New Warriors'),('Power Pack','Power Pack'),('Cloak and Dagger','Cloak and Dagger'),('Alpha Flight','Alpha Flight'),('Dazzler','Dazzler'),
 ('Power Man and Iron Fist','Power Man and Iron Fist'),('Heroes for Hire','Heroes for Hire'),('Machine Man','Machine Man'),('Eternals','Eternals'),('Nick Fury','S.H.I.E.L.D.'),('Thunderbolts','Thunderbolts'),('Citizen V','Thunderbolts'),
 ('Hawkeye','Hawkeye'),('Wonder Man','Avengers'),('Quicksilver','Quicksilver: No Surrender'),('Ka-Zar','Ka-Zar'),('Namor','Namor'),('Union Jack','Union Jack'),('Damage Control','Damage Control'),('Mephisto','Mephisto'),
 ('Vision','Vision'),('Secret Wars II','Secret Wars'),('Marvels','Marvels Annotated'),('History of the Marvel Universe','History of the Marvel Universe'),('Marvel Universe','Avengers'),('Marvel Knights','Daredevil'),
 ('Maximum Security','Avengers'),('Bloodstone','Bloodstone'),('Beauty and the Beast','X-Men'),('Cosmic Powers','Thanos'),('Guardians of the Galaxy','Guardians of the Galaxy'),('Defenders','Defenders'),('Amazing Fantasy','Spider-Man'),
 ('Sensational She-Hulk','She-Hulk')]
FIRST={'Quicksilver':'Quicksilver','Marvel Comics Presents':'Wolverine','Marvel Super-Heroes':'Squirrel Girl','Marvel Graphic Novel':'Cloak and Dagger','Solo Avengers':'Hawkeye','Avengers Spotlight':'Hawkeye','Spider-Man Team-Up':'Spider-Man','Sensational She-Hulk':'She-Hulk','Heroes for Hire/Quicksilver Annual':'Heroes for Hire','Captain America/Citizen V Annual':'Captain America'}
def char(series):
    b=re.sub(r'\s*\(\d{4}\)$','',series); b=re.sub(r' (Annual|Special|Super Special)( \d+)?$','',b)
    if b in FIRST: return FIRST[b]
    for k,v in KW:
        if k in b: return v
    raise SystemExit('no char for '+series)
def nums(s):
    out=[]
    for part in s.replace('–','-').split(','):
        m=re.fullmatch(r'\s*#(-?\d+)(?:-(\d+))?\s*',part)
        if not m: raise SystemExit('bad nums '+s)
        lo=int(m[1]); hi=int(m[2]) if m[2] else lo
        out+=list(range(lo,hi+1))
    return out
CHAP=[(206,6,'Secret Wars II','1984-1986','sw2','secretwars2',['#3a1c71','#f2a541'],
 "The Beyonder comes to Earth to live as a man, and his event runs through nearly every book on the stands. The West Coast Avengers, Power Pack and X-Factor debut, and the X-books head into the Mutant Massacre."),
 (207,7,'Inferno','1985-1989','inferno','inferno',['#8a1c1c','#ff7a1a'],
 "The back half of the '80s is all crossovers: Kraven's Last Hunt, Fall of the Mutants, Armor Wars, the Evolutionary War, Atlantis Attacks and the X-Men's Inferno. Excalibur and a new Silver Surfer series arrive along the way."),
 (208,8,'Infinity Gauntlet','1989-1991','gauntlet','infinity-gauntlet',['#5a2d82','#e7b416'],
 "The '90s start here. Acts of Vengeance has the villains swap opponents, the X-books spiral through X-Tinction Agenda and the Muir Island Saga, and Thanos goes looking for the Infinity Gems."),
 (209,9,'Infinity War','1991-1993','iwar','infinity-war',['#1f3c88','#e94f37'],
 "Jim Lee's X-Men launches, X-Force and a new X-Factor shake up the mutant books, Operation: Galactic Storm sends the Avengers to space and the Midnight Sons rise. Infinity War and Maximum Carnage follow."),
 (210,10,'Age of Apocalypse','1993-1995','aoa','age-of-apocalypse',['#3b2f2f','#d9541e'],
 "A big X-Men chapter. Fatal Attraction, Phalanx Covenant and Legion Quest lead into the Age of Apocalypse, while Infinity Crusade, Bloodties and the Spider-Man books keep the rest of the line busy."),
 (211,11,'Onslaught','1995-1997','onslaught','onslaught',['#2b2d42','#8d99ae'],
 "The Clone Saga runs through every Spider-Man book, The Crossing upends the Avengers and the decade's biggest crossover builds across the line until Onslaught arrives."),
 (212,12,'Heroes Reborn','1996-1999','reborn','heroesreborn',['#0b3d91','#f6c90e'],
 "The Avengers and Fantastic Four vanish into a pocket universe while the rest of Marvel carries on without them. Thunderbolts debuts and Zero Tolerance hits the X-books."),
 (213,13,'Maximum Security','1998-2001','maxsec','maximumsecurity',['#14213d','#fca311'],
 "A wave of new No. 1s, Avengers Forever, the Magneto War and The Twelve close out the century before the Kree turn Earth into a prison planet in Maximum Security."),
 (214,14,'Kang Dynasty','2000-2003','kangd','kangdynasty',['#4b1d6b','#2ecc71'],
 "The line starts to look modern. The Sentry arrives, Morrison's New X-Men, Bendis' Daredevil and Straczynski's Amazing Spider-Man begin, and Kang launches his biggest attack yet.")]
mod={}
for f in sorted(glob.glob(f'{OUT}/c1[0-9][0-9].json')):
    sid=int(f[-8:-5])
    for r in json.load(open(f)):
        if r[0]=='i': mod.setdefault(r[2].lower(),(sid,r[1]))
twins=json.load(open(f'{OUT}/twins.json')) if os.path.exists(f'{OUT}/twins.json') else {}
evs=[e for e in META['events'] if not e.get('era')]
out=[]; report=set()
bases={re.sub(r'\s*\(\d{4}\)$','',s) for s in []}
for sid,num,name,years,src,slug,cols,summ in CHAP:
    t=open(f'{SRC}/{src}.txt').read().split('\n'); D=t[0].split('|'); rows=[]; n=0; ents=[]; cur=None
    for l in t[1:]:
        if l.startswith('@'):
            m=re.fullmatch(r'@!([EC]):(.*)!(.*)',l)
            cur={'kind':m[1] if m else '','title':m[2] if m else '','d':(m[3] if m else l[1:]).strip(),'L':[],'N':[],'I':[]}; ents.append(cur)
        elif l.startswith('N '): cur['N'].append(l[2:])
        elif l.startswith('I '): cur['I'].append(l[2:])
        else:
            k,rest=l.split('^',1); ns,link=rest.split('~',1); cur['L'].append((D[int(k)],ns,link))
    tw={}
    for e in ents:
        d=e['d']; extra=[]
        if d.endswith(' -'): extra.append('The guide lists only a start date ('+d[:-2]+').'); d=d[:-2]
        lineBases={re.sub(r'\s*\(\d{4}\)$','',FIX.get(s,s)) for s,_,_ in e['L']}
        title=e['title'] if e['title'] and e['title'] not in lineBases else ''
        evIss=[]
        for i,(ser,ns,link) in enumerate(e['L']):
            if ser in REPORT: report.add(f'{name}: "{ser}" is {FIX[ser]}')
            if ser=='X-Men (1990)' and ns=='#109': link='20533'; report.add(f'{name}: X-Men (1991) #109 link opened X-Men (1963) #109')
            ser=FIX.get(ser,ser); nl=nums(ns)
            if False and ns=='#109': link='20533'; report.add(f'{name}: X-Men (1991) #109 link opened X-Men (1963) #109')
            if not link.isdigit() or link=='1': report.add(f'{name}: {ser} {ns} has no working Marvel app link'); link='0'
            line=f'{ser} {ns.replace("–","-")}'
            rows.append(['a',line,title if i==0 else '',d if i==0 else '',int(link)])
            if i==0:
                for x in e['N']+extra: rows.append(['n',x])
            c=cid(char(ser))
            for k in nl:
                n+=1; ti=f'{ser} #{k}'; rows.append(['i',n,ti,'','',c,[]]); evIss.append(n)
                if ti.lower() in mod: tw[str(n)]=list(mod[ti.lower()])
        for x in e['I']: rows.append(['n',x])
        if e['kind']=='E':
            nm={'Secret Wars II':'Secret Wars II'}.get(e['title'],e['title'])
            evs.append({'name':nm,'issues':{str(sid):evIss},'total':len(evIss),'era':'pre'})
    json.dump(rows,open(f'{OUT}/c{sid}.json','w'),ensure_ascii=False,separators=(',',':'))
    if tw: twins[str(sid)]=tw
    out.append({'id':sid,'num':num,'name':name,'years':years,'summary':summ,'total':n,'url':f'https://www.continuityguide.net/{slug}','colors':cols,'era':'pre'})
    print(sid,name,n,'issues',sum(r[0]=='a' for r in rows),'lines',len(tw),'twins')
CLASSIC=[('Galactus Trilogy',201,[('Fantastic Four (1961)',range(48,51))]),('Kree-Skrull War',202,[('Avengers (1963)',range(89,98))]),
 ('Avengers-Defenders War',203,[('Avengers (1963)',range(115,119)),('Defenders (1972)',range(8,12))]),
 ('Celestial Madonna',203,[('Avengers (1963)',range(129,136)),('Giant-Size Avengers (1974)',range(2,5))]),
 ('Korvac Saga',204,[('Avengers (1963)',[167,168]+list(range(170,178)))]),('Dark Phoenix Saga',204,[('Uncanny X-Men (1963)',range(129,139))]),
 ('Secret Wars (1984)',205,[('Secret Wars (1984)',range(1,13))])]
cl=[]
for nm,sid,parts in CLASSIC:
    rows=[r for r in json.load(open(f'{OUT}/c{sid}.json')) if r[0]=='i']; ids=[]
    for ser,rg in parts:
        for k in rg:
            hit=[r[1] for r in rows if r[2]==f'{ser} #{k}']
            if not hit: raise SystemExit(f'missing {nm}: {ser} #{k}')
            ids+=hit
    cl.append({'name':nm,'issues':{str(sid):sorted(ids)},'total':len(ids),'era':'pre'})
evs=cl+evs
chs=[c for c in json.load(open(f'{OUT}/chapters.json')) if not (c.get('era')=='pre' and c['id']>=206)]+out
json.dump(chs,open(f'{OUT}/chapters.json','w'),ensure_ascii=False,separators=(',',':'))
META['events']=[e for e in evs if not e.get('era')]+[e for e in evs if e.get('era')]
json.dump(META,open(f'{OUT}/meta.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(twins,open(f'{OUT}/twins.json','w'),separators=(',',':'))
print('characters',len(CH)); print('\n'.join(sorted(report)))
