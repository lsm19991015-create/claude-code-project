#!/usr/bin/env python3
# merged glossary {ko: zh} for the page's live translation of anything not yet saved: core first, then translators' terms (first wins)
import glob,os,json
D=os.path.dirname(os.path.abspath(__file__));g={}
for f in [f'{D}/glossary.tsv']+sorted(glob.glob(f'{D}/terms/*.tsv')):
    for l in open(f,encoding='utf-8'):
        c=l.rstrip('\n').split('\t')
        if len(c)>=2 and c[0].strip() and not c[0].startswith('#') and c[0].strip() not in g:g[c[0].strip()]=c[1].strip()
json.dump(g,open(f'{D}/glossary-final.json','w',encoding='utf-8'),ensure_ascii=False);print('glossary',len(g))
