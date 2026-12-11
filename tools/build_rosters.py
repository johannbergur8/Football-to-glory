import json,math,re,unicodedata,subprocess,sys
RD='/home/claude/realdata'
d=json.load(open(RD+'/fotmob.json'))
teams={}
for k,v in d.items(): t=v.split('#',1)[0]; teams[t]=v
for fn in ['nor.txt','swe.txt']:
    for line in open(f'{RD}/{fn}'):
        line=line.strip()
        if line: teams[line.split('#',1)[0]]=line
# real clubs from the game data
js=subprocess.run(['node','-e',"""const G=require('/home/claude/vallarsidan/v2/load.cjs')(['util.js','data.js','realclubs.js']);
const out=[];for(const c of G.COUNTRIES)c.tiers.forEach((t,i)=>{if(t.clubs&&c.id!=='isl')for(const x of t.clubs)out.push([c.id,i,x[0]])});console.log(JSON.stringify(out))"""],capture_output=True,text=True).stdout
clubs=json.loads(js)
def norm(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    s=s.replace('&',' ').replace('.',' ').replace('-',' ').replace('/',' ')
    toks=[t for t in s.split() if t not in {'fc','afc','cf','sc','if','bk','fk','ad','cd','sd','ik','ifk','ff','1','boldklub','boldklubb','calcio','club','de','la','a','bois'}]
    return ' '.join(toks)
OVR={'Bournemouth':'AFC Bournemouth','Alavés':'Deportivo Alavés','Deportivo La Coruña':'Deportivo A Coruña','Ceuta':'AD Ceuta FC','Andorra':'FC Andorra',
 'Valladolid':'Real Valladolid','Zaragoza':'Real Zaragoza','Brøndby':'Brøndby IF','Odd':'Odds Ballklubb','HamKam':'Hamarkameratene','KFUM Oslo':'KFUM',
 'Verona':'Hellas Verona','Preußen Münster':'Preussen Münster','B.93':'B 93','IK Sirius':'Sirius','BK Häcken':'Häcken','Varbergs BoIS':'Varbergs BoIS FC',
 'Vejle':'Vejle Boldklub','Randers':'Randers FC','1. FC Heidenheim':'FC Heidenheim','Östersund':'Östersunds FK','Oddevold':'IK Oddevold','Halmstads BK':'Halmstads BK'}
tn={norm(t):t for t in teams}
mapping={};miss=[]
for c,ti,name in clubs:
    if ti>1: continue
    t=OVR.get(name)
    if not t or t not in teams:
        n=norm(name);t=tn.get(n)
        if not t:
            cands=[tt for nn,tt in tn.items() if n and (n in nn or nn in n)]
            t=cands[0] if len(cands)==1 else None
    if t: mapping[f'{c}|{ti}|{name}']=t
    elif ti<2 and not (c in('nor','swe','den') and ti>1): miss.append((c,ti,name))
print('mapped',len(mapping),'missing',[m for m in miss if not (m[1]==2)])
# positions & nations
PM={'GK':'GK','Keeper':'GK','CB':'DC','Defender':'DC','RB':'DR','RWB':'DR','LB':'DL','LWB':'DL','DM':'DM','CM':'MC','Midfielder':'MC','AM':'AM','RM':'MR','RW':'MR','LM':'ML','LW':'ML','ST':'ST','Attacker':'ST','CF':'ST'}
NAT={'England':'eng','Spain':'esp','Germany':'ger','France':'fra','Italy':'ita','Norway':'nor','Sweden':'swe','Denmark':'den','Iceland':'isl'}
def ca_of(v,age,pos):
    lg=math.log10(max(v,40)*1000)
    ca=-15.5+12.5*lg
    if lg>7.7: ca+=(lg-7.7)*6
    if age<=20: ca-=(21-age)*1.5
    elif age<=23: ca-=1
    elif age>=31: ca+=min(5,(age-30)*1.0)
    if pos=='GK': ca+=2
    return ca
PERF=json.load(open(RD+'/perf.json'))
EXP={'ST':.55,'AM':.4,'ML':.35,'MR':.35,'MC':.2,'DM':.12,'DC':.06,'DL':.1,'DR':.1,'GK':0}
def pnorm(x): return ' '.join(unicodedata.normalize('NFKD',x).encode('ascii','ignore').decode().lower().replace('-',' ').replace('.',' ').split())
nperf=0
def perf_adj(n,age,pos):
    global nperf
    for by in (2026-age,2025-age,2027-age):
        r=PERF.get(pnorm(n)+'|'+str(by))
        if r: break
    else: return 0
    nperf+=1
    mins,g,a,_=r
    if mins<300: return -2
    adj=(min(mins/3060,1)-.45)*5
    if mins>=600 and pos!='GK': adj+=max(-1.5,min(2.5,((g+a)*90/mins-EXP.get(pos,.2))*4))
    return max(-3,min(4,adj))
out={}
for key,t in mapping.items():
    rest=teams[t].split('#',1)[1]
    ps=[]
    for p in rest.split('|'):
        f=p.split(';')
        if len(f)<5: continue
        n,poss,nat,age,val=f[0],f[1],f[2],int(f[3] or 0),int(f[4] or 0)
        if age<18 or not n: continue
        pl=[PM.get(x) for x in poss.split(',') if PM.get(x)]
        if not pl: continue
        pos=pl[0];pos2=next((x for x in pl[1:] if x!=pos),None)
        ps.append([n,pos,pos2,age,NAT.get(nat,'oth:'+nat),val])
    if len(ps)<14: print('small',key,len(ps)); 
    vals=sorted([ca_of(p[5],p[3],p[1]) for p in ps if p[5]>0],reverse=True)
    med=vals[len(vals)//2] if vals else 50
    rows=[]
    for n,pos,pos2,age,nat,val in ps:
        ca=ca_of(val,age,pos) if val>0 else med-6-(2 if age<21 else 0)
        ca+=perf_adj(n,age,pos)
        rows.append([n,pos,pos2,age,nat,round(min(94,max(25,ca)),1),val])
    rows.sort(key=lambda r:-r[5])
    gks=[r for r in rows if r[1]=='GK'][:3];out_=[r for r in rows if r[1]!='GK'][:26-len(gks)]
    out[key]=gks+out_
json.dump(out,open(RD+'/squads.json','w'),ensure_ascii=False)
print('perf matched',nperf)
# summary
import statistics as st
for key in list(out)[:3]+[k for k in out if k.startswith('nor|0')][:1]:
    top=sorted(r[5] for r in out[key])[::-1][:11]; print(key,round(st.mean(top),1),out[key][0][:2],out[key][0][5])
if '--check' in sys.argv:
    for k,t in mapping.items():
        if norm(k.split('|')[2])!=norm(t): print(k,'->',t)
# skrifa rosters2.js
outc={k:'|'.join(';'.join(str(x if x is not None else '') for x in r[:6]) for r in rows) for k,rows in out.items()}
open('/home/claude/vallarsidan/v2/rosters2.js','w').write('// Raunverulegir leikmannahópar (FotMob, desember 2026). Geta reiknuð út frá markaðsvirði, aldri og stöðu.\nglobalThis.G=globalThis.G||{};globalThis.G.REAL_SQUADS2='+json.dumps(outc,ensure_ascii=False,separators=(',',':'))+';\n')
