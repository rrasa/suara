import requests,concurrent.futures as cf,zipfile,io,os
def get(s):
 try:
  if '/' not in s:
   for i in requests.get('https://www.kaggle.com/api/v1/datasets/list',params={'search':s}).json()[:9]:print(i['ref'],i['totalBytes'],i['licenseName'])
  else:
   z=zipfile.ZipFile(io.BytesIO(requests.get('https://www.kaggle.com/api/v1/datasets/download/'+s).content))
   for f in z.namelist()[:6]:
    if f.lower().endswith('.csv'):
     data=z.read(f);print(f,len(data),data[:140]);open(os.path.basename(f),'wb').write(data)
 except Exception as e:print(s,str(e)[:100])
import sys
list(cf.ThreadPoolExecutor(6).map(get,sys.argv[1:]))
