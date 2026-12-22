import os
os.environ['OPENBLAS_NUM_THREADS']='2'
import pandas as pd,numpy as np,re,json,glob
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import NMF
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.pipeline import FeatureUnion
from threadpoolctl import threadpool_limits
threadpool_limits(2)
frames=[]
for i,f in enumerate(['gojek','grabtaxi','taxsee']):
 d=pd.read_csv(glob.glob('ulasan_com.'+f+'*.csv')[0],usecols=['Tanggal','Rating','Ulasan']).dropna()
 d=d[d.Tanggal.str.startswith('2025-')].drop_duplicates()
 d['text']=d.Ulasan.str.lower().str.replace(r'[^a-z ]',' ',regex=True).str.replace(r'\s+',' ',regex=True).str.strip()
 d=d[d.text.str.len()>=2].copy()
 d['brand']=i
 frames.append(d)
d=pd.concat(frames,ignore_index=True)
print(d.groupby('brand').size(),flush=True)
def smsa(name):
 return pd.read_csv(name+'.tsv',sep='\t',quoting=3,names=['text','label'])
train,valid=smsa('train'),smsa('valid')
labels=['positive','neutral','negative']
# Adapt to review vocabulary with balanced, weakly labelled examples from before 2025.
aux=[]
for f in sorted(glob.glob('ulasan_com.*csv')):
 a=pd.read_csv(f,usecols=['Tanggal','Ulasan','Rating']).dropna()
 a=a[a.Tanggal<'2025'].copy()
 a['label']=a.Rating.map({1:'negative',2:'negative',3:'neutral',4:'positive',5:'positive'})
 for l in labels:
  v=a[a.label==l].drop_duplicates('Ulasan').sample(frac=1,random_state=9).head(4500)
  aux.append(v.rename(columns={'Ulasan':'text'})[['text','label']])
train=pd.concat([train,*aux],ignore_index=True)
vec=FeatureUnion([('word',TfidfVectorizer(ngram_range=(1,2),min_df=3)),('char',TfidfVectorizer(analyzer='char_wb',ngram_range=(3,5),min_df=6,max_features=55000))])
clf=LogisticRegression(C=4,class_weight='balanced',max_iter=250,solver='saga',random_state=42)
clf.fit(vec.fit_transform(train.text),train.label)
score=f1_score(valid.label,clf.predict(vec.transform(valid.text)),average='macro')
texts=d.text.unique()
result={}
for block in np.array_split(texts,20):result.update(zip(block,clf.predict(vec.transform(block))))
d['s']=d.text.map(result).map(dict(zip(labels,range(3))))
print(score,d.s.value_counts(),flush=True)
stop='yang yg dan di ke nya aja dari saya ini itu nya ada gk ga gak tidak juga sudah udah sama buat bisa di kalau kalo kok untuk ya sih lagi dong sama jadi saya aplikasi aplikasinya apk gojek grab maxim tapi sangat sekali banget bgt dengan yg ga nya sangat dan sama baik oke ok bagus mantap mantab mantul keren nice sip top jos good sangat bagusnya the best puas bisa nggak nya sangat sekali terima kasih ada lebih terus selalu karena malah mau saat tolong masih banyak mohon orang gak aja dalam sangat selalu menggunakan udh kasih terimakasih dia tapi paling kaya apa juga semoga sangat mudah membantu bermanfaat cukup baik bagus sekali lumayan okelah mantappp memuaskan sangat senang suka pokoknya sangat mantapp cepat banget mudah sekali'.split()
tf=TfidfVectorizer(stop_words=list(set(stop)),max_features=1800,min_df=70,sublinear_tf=True)
X=tf.fit_transform(d.text)
nm=NMF(n_components=12,random_state=7,init='nndsvda',max_iter=130)
W=nm.fit_transform(X)
terms=tf.get_feature_names_out()
for j,v in enumerate(nm.components_):print(j,*terms[v.argsort()[::-1][:9]])
np.save('weights.npy',W)
d[['brand','Tanggal','s','Rating']].to_csv('classified.csv',index=False)
json.dump([round(score,4),[terms[v.argsort()[::-1][:6]].tolist() for v in nm.components_]],open('info.json','w'))
