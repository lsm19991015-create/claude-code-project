#!/usr/bin/env python3
"""Consistency report: (1) terms rendered differently by different translators;
(2) chapters where a glossary name appears in the source but its Chinese rendering is absent in the translation."""
import glob,os,re,collections,json
D=os.path.dirname(os.path.abspath(__file__))
def rows(f):
    for l in open(f,encoding='utf-8'):
        c=l.rstrip('\n').split('\t')
        if len(c)>=2 and c[0] and not c[0].startswith('#'):yield c[0].strip(),c[1].strip()
core=dict(rows(f'{D}/glossary.tsv'))
seen=collections.defaultdict(lambda:collections.defaultdict(list))
for f in sorted(glob.glob(f'{D}/terms/*.tsv')):
    a=os.path.basename(f)[:-4]
    for k,v in rows(f):seen[k][v].append(a)
print('== terms with competing renderings')
for k,vs in sorted(seen.items()):
    allv=set(vs)|({core[k]} if k in core else set())
    if len(allv)>1:print(k,'|',' ; '.join(f'{v} ({",".join(a)})' for v,a in vs.items()),'| core:',core.get(k,'-'))
print('== glossary names missing in translated chapters')
names=[(k,v) for k,v in core.items() if re.fullmatch(r'[가-힣 ]+',k) and len(k)>=2]
for i in range(94):
    p=f'{D}/out/ch{i:02d}.txt'
    if not os.path.exists(p):continue
    s=open(f'{D}/src/ch{i:02d}.txt',encoding='utf-8').read();t=open(p,encoding='utf-8').read()
    miss=[f'{k}->{v}' for k,v in names if s.count(k)>=2 and v.split('·')[0] not in t]
    if miss:print(f'ch{i:02d}:',', '.join(miss))
