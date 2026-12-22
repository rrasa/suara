import requests
for name in ['train','valid']:
 url='https://raw.githubusercontent.com/IndoNLP/indonlu/master/dataset/smsa_doc-sentiment-prosa/'+name+'_preprocess.tsv'
 r=requests.get(url,timeout=60)
 r.raise_for_status()
 open(name+'.tsv','wb').write(r.content)
