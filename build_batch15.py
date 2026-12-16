import re,json,random,zipfile,os,subprocess,shutil
root='/mnt/data/audit15_batch15'
p=os.path.join(root,'index.html')
s=open(p,encoding='utf-8').read(); m=re.search(r'DB\.intruder=(\[.*?\]);',s,re.S); assert m
bank=json.loads(m.group(1)); assert len(bank)==1000
# Replace 90 more generated nationality items, retaining the 1,000-question bank.
remove_ids={f'nationality-expanded-{i:04d}' for i in range(61,151)}
ids={q['id'] for q in bank}; assert remove_ids <= ids
bank=[q for q in bank if q['id'] not in remove_ids]
# Winners transcribed from official competition roll-of-honour sources.
ucl={
1993:'Olympique de Marseille',1994:'AC Milan',1995:'Ajax',1996:'Juventus',1997:'Borussia Dortmund',1998:'Real Madrid',1999:'Manchester United',2000:'Real Madrid',2001:'Bayern Múnich',2002:'Real Madrid',2003:'AC Milan',2004:'Porto',2005:'Liverpool',2006:'Barcelona',2007:'AC Milan',2008:'Manchester United',2009:'Barcelona',2010:'Inter de Milán',2011:'Barcelona',2012:'Chelsea',2013:'Bayern Múnich',2014:'Real Madrid',2015:'Barcelona',2016:'Real Madrid',2017:'Real Madrid',2018:'Real Madrid',2019:'Liverpool',2020:'Bayern Múnich',2021:'Chelsea',2022:'Real Madrid',2023:'Manchester City',2024:'Real Madrid',2025:'Paris Saint-Germain',2026:'Paris Saint-Germain'}
uel={
1997:'Schalke 04',1998:'Inter de Milán',1999:'Parma',2000:'Galatasaray',2001:'Liverpool',2002:'Feyenoord',2003:'Porto',2004:'Valencia',2005:'CSKA Moscú',2006:'Sevilla',2007:'Sevilla',2008:'Zenit',2009:'Shakhtar Donetsk',2010:'Atlético de Madrid',2011:'Porto',2012:'Atlético de Madrid',2013:'Chelsea',2014:'Sevilla',2015:'Sevilla',2016:'Sevilla',2017:'Manchester United',2018:'Atlético de Madrid',2019:'Chelsea',2020:'Sevilla',2021:'Villarreal',2022:'Eintracht Frankfurt',2023:'Sevilla',2024:'Atalanta',2025:'Tottenham Hotspur',2026:'Aston Villa'}
caf={
1996:'Zamalek',1997:'Raja Casablanca',1998:'ASEC Mimosas',1999:'Raja Casablanca',2000:'Hearts of Oak',2001:'Al Ahly',2002:'Zamalek',2003:'Enyimba',2004:'Enyimba',2005:'Al Ahly',2006:'Al Ahly',2007:'Étoile du Sahel',2008:'Al Ahly',2009:'TP Mazembe',2010:'TP Mazembe',2011:'Espérance de Tunis',2012:'Al Ahly',2013:'Al Ahly',2014:'ES Sétif',2015:'TP Mazembe',2016:'Mamelodi Sundowns',2017:'Wydad Casablanca',2018:'Espérance de Tunis',2019:'Espérance de Tunis',2020:'Al Ahly',2021:'Al Ahly',2022:'Wydad Casablanca',2023:'Al Ahly',2024:'Al Ahly',2025:'Pyramids FC'}
configs=[('UEFA CHAMPIONS LEAGUE',ucl,30,'la UEFA Champions League'),('UEFA EUROPA LEAGUE',uel,30,'la Copa UEFA/UEFA Europa League'),('CAF CHAMPIONS LEAGUE',caf,30,'la Champions League de la CAF')]
rng=random.Random(1517); new=[]; distractor_pool={
'UEFA CHAMPIONS LEAGUE':['Barcelona','Real Madrid','AC Milan','Liverpool','Bayern Múnich','Manchester United','Chelsea','Juventus','Ajax','Inter de Milán','Porto','Borussia Dortmund','Manchester City','Paris Saint-Germain','Arsenal','Valencia','Atlético de Madrid','Benfica','Celtic','PSV Eindhoven','Nottingham Forest','Marseille'],
'UEFA EUROPA LEAGUE':['Sevilla','Inter de Milán','Liverpool','Juventus','Atlético de Madrid','Tottenham Hotspur','Chelsea','Porto','Feyenoord','Parma','Valencia','Galatasaray','Manchester United','Villarreal','Eintracht Frankfurt','Atalanta','Shakhtar Donetsk','Zenit','CSKA Moscú','Schalke 04','Napoli','Ajax'],
'CAF CHAMPIONS LEAGUE':['Al Ahly','Zamalek','TP Mazembe','Raja Casablanca','Wydad Casablanca','Espérance de Tunis','Enyimba','Mamelodi Sundowns','Pyramids FC','ASEC Mimosas','Hearts of Oak','Orlando Pirates','Étoile du Sahel','ES Sétif','JS Kabylie','Asante Kotoko','Club Africain','Vita Club','Hafia','Al Hilal','Kaizer Chiefs']}
for cat,winners,n,comp in configs:
    years=list(winners); seen=set(); made=0
    while made<n:
        ys=tuple(sorted(rng.sample(years,3)))
        teams=[winners[y] for y in ys]
        if len(set(teams))<3 or ys in seen: continue
        seen.add(ys)
        available=[d for d in distractor_pool[cat] if d not in teams and all(winners[y]!=d for y in ys)]
        if not available: continue
        intr=rng.choice(available); opts=teams+[intr]; rng.shuffle(opts); ans=opts.index(intr)
        ytxt=', '.join(map(str,ys))
        expl='; '.join(f'{winners[y]} ganó la edición de {y}' for y in ys)+f'. {intr} no ganó ninguna de esas tres ediciones.'
        new.append({'id':f'europe-africa-history-{len(new)+1:03d}','category':cat,'prompt':f'Tres de estos clubes fueron campeones de {comp} en las ediciones {ytxt}. ¿Quién es el intruso?','players':opts,'answer':ans,'trait':expl+'.','rank':rng.choice([2,3,4])})
        made+=1
assert len(new)==90
bank.extend(new); assert len(bank)==1000 and len({q['id'] for q in bank})==1000
for q in bank:
    assert len(q['players'])==4 and len(set(q['players']))==4 and 0<=q['answer']<4 and q['trait'] and 1<=q['rank']<=5
# Validate each new question against its explicit season winners.
lookup={cat:dic for cat,dic,_,_ in configs}
for q in new:
    cat=q['category']; years=[int(x) for x in re.findall(r'\b(?:19|20)\d{2}\b',q['prompt'])]
    assert len(years)==3
    actual=[lookup[cat][y] for y in years]
    assert len(set(actual))==3
    intr=q['players'][q['answer']]
    assert intr not in actual
# Write data back.
s=s[:m.start()]+'DB.intruder='+json.dumps(bank,ensure_ascii=False,separators=(',',':'))+';'+s[m.end():]
open(p,'w',encoding='utf-8').write(s)
# Update focused bank test assertions based on actual bank content.
tp=os.path.join(root,'tests','intruder-bank.test.js'); t=open(tp,encoding='utf-8').read()
t=t.replace('542','452').replace('260','350')
if "europe-africa-history-" not in t:
    t += "\n// Additional official club-competition history batch\nconst euroAfrica = bank.filter(q => q.id.startsWith('europe-africa-history-'));\nassert.equal(euroAfrica.length, 90);\nassert.equal(euroAfrica.filter(q => q.category === 'UEFA CHAMPIONS LEAGUE').length, 30);\nassert.equal(euroAfrica.filter(q => q.category === 'UEFA EUROPA LEAGUE').length, 30);\nassert.equal(euroAfrica.filter(q => q.category === 'CAF CHAMPIONS LEAGUE').length, 30);\n"
open(tp,'w',encoding='utf-8').write(t)
report='''FOOTBALL CHALLENGE 15.0 — AUDITORÍA AMPLIADA 4\n\nCAMBIOS\n- Se mantiene El intruso en 1.000 preguntas.\n- Se sustituyeron 90 preguntas generadas de nacionalidades por 30 preguntas de UEFA Champions League, 30 de UEFA Cup/Europa League y 30 de CAF Champions League.\n- Las variantes generadas de nacionalidades pasan de 542 a 452.\n- Cada nueva pregunta señala tres años concretos y tiene tres campeones distintos y un club que no ganó ninguna de esas ediciones.\n- Se conservaron intactos los otros minijuegos y la lógica de juego.\n\nFUENTES DE REFERENCIA\n- UEFA: palmarés histórico de Champions League y finales desde 1993; lista oficial de campeones de Europa League.\n- CAF: palmarés histórico de CAF Champions League hasta 2025.\n- Los años se presentan como ediciones/años de campeón según el palmarés de cada organismo.\n\nVALIDACIONES\n- 1.000 preguntas, IDs únicos.\n- Cuatro opciones distintas, índice de respuesta válido, explicación y dificultad.\n- 452 variantes generadas de nacionalidades y 350 preguntas históricas de torneos.\n- Cada una de las 90 incorporaciones se validó programáticamente contra el listado de campeones transcrito: tres campeones distintos y un intruso que no ganó esas ediciones.\n- Se ejecutan tests específicos de bancos y comprobación sintáctica de bloques JavaScript.\n\nLIMITACIONES\nLa validación automatizada de las 90 preguntas nuevas comprueba coherencia con las tablas de campeones usadas; no equivale a una auditoría factual completa de las 1.000 preguntas. La revisión individual de las preguntas heredadas y de las selecciones internacionales continúa pendiente.\n'''
open(os.path.join(root,'AUDITORIA-AMPLIADA-4.txt'),'w',encoding='utf-8').write(report)
# Build archive
out='/mnt/data/football-challenge-15-auditoria-ampliada-4.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for base,dirs,files in os.walk(root):
        for fn in files:
            full=os.path.join(base,fn); z.write(full,os.path.relpath(full,root))
print(json.dumps({'output':out,'bytes':os.path.getsize(out),'new':len(new),'nationality_generated':sum(q['id'].startswith('nationality-expanded-') for q in bank),'history_total':sum('history-' in q['id'] or q['id'].startswith('tournament-history-') for q in bank),'category_counts':{c:sum(q['category']==c for q in bank) for c,_,_,_ in configs}},ensure_ascii=False))
