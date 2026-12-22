import pandas as pd,numpy as np,json
d=pd.read_csv('classified.csv')
w=np.load('weights.npy')
score,keywords=json.load(open('info.json'))
topics=['Sikap pengemudi','Pelayanan','Cari driver','Ketepatan waktu','Kenyamanan','Harga & promo','Keamanan','Lainnya']
groups=[[0,6],[1,5,10],[2,8],[3],[4],[7],[11]]
z=np.stack([w[:,g].max(axis=1) for g in groups],axis=1)
kw=[list(dict.fromkeys(x for t in group for x in keywords[t]))[:6] for group in groups]+[[]]
ids=z.argsort(axis=1)
d['first']=np.where(z.max(axis=1)>0,ids[:,-1],7)
d['second']=np.where((z.max(axis=1)>0)&(np.sort(z,axis=1)[:,-2]>=.35*z.max(axis=1)),ids[:,-2],-1)
d['month']=pd.to_datetime(d.Tanggal).dt.month-1
records=d.groupby(['brand','month','s','first','second']).size().reset_index(name='n').values.tolist()
assert sum(r[-1] for r in records)==168293
print(d['first'].value_counts(),len(records))
with open('site/data.js','w') as f:
 for a,b in [('topics',topics),('keywords',kw),('records',records),('macro',score)]:f.write('const '+a+'='+json.dumps(b,separators=(',',':'))+';\n')
