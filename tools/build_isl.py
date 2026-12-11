import json,re,statistics as st
d=json.load(open('/home/claude/realdata/ksi.json'))
COMP={'7025540':1,'7025548':2,'7025551':3,'7025560':4}
BASE={1:45,2:39,3:34,4:30}
ISL=re.compile('[ðþæöáéíóúýÐÞÆÖÁÉÍÓÚÝ]|son$|dóttir$',re.I)
teams={}
for k,v in d.items():
    comp,name=k.split(':',1);tier=COMP[comp]
    ps=[]
    for row in v.split('|'):
        if not row: continue
        n,by,g,gl,y,r=row.split(';');age=2026-int(by)
        if age<18: continue
        ps.append(dict(n=n,age=age,g=int(g),gl=int(gl),y=int(y)))
    teams.setdefault(tier,[]).append((name,ps))
out={};ords={}
for tier,lst in teams.items():
    n=len(lst);raw_tops=[]
    for i,(name,ps) in enumerate(lst):
        teamAdj=3-6*i/(n-1)
        maxg=max([p['g'] for p in ps] or [1]) or 1
        ps=sorted(ps,key=lambda p:-p['g'])
        # markverðir: flestir leikir án marka og með fá spjöld
        cand=[p for p in ps if p['gl']==0 and p['y']<=1]
        gk=[]
        if cand: gk.append(max(cand,key=lambda p:p['g']))
        rest=[p for p in ps if p not in gk and p['gl']==0]
        if rest: gk.append(min(rest,key=lambda p:(p['g'],-p['age'])) if len(ps)>18 else rest[-1])
        others=[p for p in ps if p not in gk]
        others.sort(key=lambda p:-(p['gl']/max(1,p['g'])+p['g']*0.001))
        roles=['ST','ST','MR','ML','AM','MC','MC','DM','DC','DC','DL','DR','ST','MC','DC','MR','ML','DM','DR','DL','AM','DC','MC','ST']
        for p in gk: p['pos']='GK'
        for j,p in enumerate(others): p['pos']=roles[j%len(roles)]
        for p in ps:
            u=p['g']/maxg
            adj=teamAdj+((u-.5)*8 if p['g']>0 else -6)
            if p['pos']!='GK': adj+=min(4,p['gl']/max(1,p['g'])*6)
            adj+=-2 if p['age']<19 else -1 if p['age']<21 else -2 if p['age']>34 else 0
            p['adj']=adj
        ps=[p for p in ps if p['g']>0 or len([q for q in ps if q['g']>0])<20][:26]
        lst[i]=(name,ps)
        raw_tops.append(st.mean(sorted((p['adj'] for p in ps),reverse=True)[:11]))
    shift=BASE[tier]-st.mean(raw_tops)
    ords[tier]=[name for name,_ in lst]
    for name,ps in lst:
        rows=[]
        for p in ps:
            nat='isl' if ISL.search(p['n']) else 'oth:'
            rows.append(';'.join([p['n'],p['pos'],'',str(p['age']),nat,str(round(max(20,p['adj']+shift),1))]))
        out[f'isl|{tier}|{name}']='|'.join(rows)
json.dump(ords,open('/home/claude/realdata/isl_order.json','w'),ensure_ascii=False)
js='// Raunverulegir leikmannahópar í Lengjudeild, 2., 3. og 4. deild 2026 (KSÍ). Stöður eru áætlaðar (KSÍ birtir þær ekki);\n// geta er reiknuð út frá leikjum, mörkum, aldri og lokastöðu liðsins.\nglobalThis.G=globalThis.G||{};globalThis.G.REAL_SQUADS2=Object.assign(globalThis.G.REAL_SQUADS2||{},'+json.dumps(out,ensure_ascii=False,separators=(',',':'))+');\n'
open('/home/claude/vallarsidan/v2/rosters3.js','w').write(js)
print(len(out),len(js));print(ords)
