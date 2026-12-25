#!/usr/bin/env python3
"""Batched packing so earlier uploads stay valid.
  python3 assemble.py pack B FROM TO    pack complete chapters FROM..TO (indices) not in earlier batches -> pack-B-KK.json
  python3 assemble.py ids B ID...       record uploaded asset ids for batch B (same order as its pack files)
  python3 assemble.py entry             write entry.json from all batches (needs glossary-final.json)"""
import sys,json,glob,os,re,time
D=os.path.dirname(os.path.abspath(__file__));BF=f'{D}/batches.json'
meta=json.load(open(f'{D}/meta.json'))['meta'];T=json.load(open(f'{D}/titles.json'))
B=json.load(open(BF)) if os.path.exists(BF) else []
def lines(i):return [x.strip() for x in open(f'{D}/out/ch{i:02d}.txt',encoding='utf-8').read().split('\n') if x.strip()]
def srcl(i):return [x for x in open(f'{D}/src/ch{i:02d}.txt',encoding='utf-8').read().split('\n') if x]
cmd=sys.argv[1]
if cmd=='pack':
    b,f,t=int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);assert b==len(B),'batch number must be next'
    done={i for x in B for i in x['chs']};bad=[];packs=[];cur=[];n=0;chs=[];pos={}
    for i in range(f,t+1):
        if i in done:continue
        if not os.path.exists(f'{D}/out/ch{i:02d}.txt'):bad.append(f'{i}: missing');continue
        L=lines(i);S=srcl(i)
        if len(L)!=len(S):bad.append(f'{i}: {len(L)} vs {len(S)}');continue
        if any(re.search(r'[가-힣]',x) for x in L):bad.append(f'{i}: hangul');continue
        tx='\n'.join(L)
        if cur and n+len(tx)>80000:packs.append(cur);cur=[];n=0
        pos[i]=[len(packs),len(cur)];cur.append(tx);n+=len(tx);chs.append(i)
    if cur:packs.append(cur)
    if bad:print('PROBLEMS',bad);sys.exit(1)
    files=[]
    for k,p in enumerate(packs):
        fn=f'pack-{b}-{k:02d}.json';files.append(fn)
        json.dump({'v':1,'c':p},open(f'{D}/{fn}','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    B.append({'chs':chs,'pos':pos,'files':files,'ids':[]});json.dump(B,open(BF,'w'))
    print('batch',b,'chapters',len(chs),'packs',[sum(map(len,p)) for p in packs])
elif cmd=='ids':
    b=int(sys.argv[2]);ids=sys.argv[3:];assert len(ids)==len(B[b]['files']);B[b]['ids']=ids;json.dump(B,open(BF,'w'));print('ok')
elif cmd=='entry':
    c=[0]*len(meta);ids=[]
    for x in B:
        assert len(x['ids'])==len(x['files']),'batch without ids'
        base=len(ids);ids+=x['ids']
        for i,(k,j) in x['pos'].items():c[int(i)]=[base+k,j]
    g=json.load(open(f'{D}/glossary-final.json',encoding='utf-8'))
    e={'t':T['t'],'d':T['d'],'ch':T['ch'],'p':T['parts'],'g':g,'c':c,'chunks':ids,'n':sum(1 for x in c if x),'at':int(time.time()*1000)}
    json.dump(e,open(f'{D}/entry.json','w',encoding='utf-8'),ensure_ascii=False)
    print('entry n=',e['n'],'chunks',len(ids),'g',len(g))
