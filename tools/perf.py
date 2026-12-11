import csv,json,unicodedata,collections
def norm(s): return ' '.join(unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower().replace('-',' ').replace('.',' ').split())
P={}
with open('/home/claude/tm/players.csv') as f:
    for r in csv.DictReader(f):
        P[r['player_id']]=(r['name'],(r['date_of_birth'] or '')[:4],r['position'],r['sub_position'])
LG={'ES1','IT1','GB1','L1','FR1','DK1'}
agg=collections.defaultdict(lambda:[0,0,0,0])
with open('/home/claude/tm/appearances.csv') as f:
    for r in csv.DictReader(f):
        if r['competition_id'] in LG and '2025-07-15'<=r['date']<='2026-06-30':
            a=agg[r['player_id']];a[0]+=int(r['minutes_played'] or 0);a[1]+=int(r['goals'] or 0);a[2]+=int(r['assists'] or 0);a[3]+=1
out={}
for pid,(mins,g,a,n) in agg.items():
    if pid not in P: continue
    name,by,pos,sub=P[pid]
    out[norm(name)+'|'+by]=[mins,g,a,n]
json.dump(out,open('/home/claude/realdata/perf.json','w'))
print(len(out))
