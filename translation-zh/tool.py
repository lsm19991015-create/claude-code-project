#!/usr/bin/env python3
"""Translation helper. Run from anywhere:
  python3 tool.py show NN A B   print source lines A..B (1-based, inclusive) of chapter NN, numbered
  python3 tool.py info NN       line count / chars of chapter NN and which ranges are already done
  python3 tool.py check NN      validate out/NN/*.txt parts; when complete and clean, writes out/chNN.txt
  python3 tool.py gl WORD ...   look WORD up in glossary.tsv and every terms/*.tsv
Part files: out/NN/AAAA-BBBB.txt (4-digit, 1-based, inclusive) holding exactly BBBB-AAAA+1 lines,
one Chinese line per source line, no blank lines."""
import sys,os,re,glob
D=os.path.dirname(os.path.abspath(__file__))
HAN=re.compile(r'[가-힣ㄱ-ㆎ]')
SPK=re.compile(r'^[^「」『』]{1,24}｜')
def src(n):return open(f'{D}/src/ch{n:02d}.txt',encoding='utf-8').read().split('\n')[:-1]
def parts(n):
    r=[]
    for f in glob.glob(f'{D}/out/{n:02d}/*.txt'):
        m=re.fullmatch(r'(\d{4})-(\d{4})\.txt',os.path.basename(f))
        if m:r.append((int(m[1]),int(m[2]),f))
    return sorted(r)
def main(a):
    if not a:print(__doc__);return
    cmd=a[0]
    if cmd=='show':
        n,x,y=int(a[1]),int(a[2]),int(a[3]);S=src(n)
        for i in range(max(1,x),min(len(S),y)+1):print(f'{i}\t{S[i-1]}')
    elif cmd=='info':
        n=int(a[1]);S=src(n);print(f'ch{n:02d}: {len(S)} lines, {sum(map(len,S))} chars')
        for x,y,f in parts(n):print(f'  done part {x}-{y}')
        if os.path.exists(f'{D}/out/ch{n:02d}.txt'):print('  COMPLETE: out/ch%02d.txt exists'%n)
    elif cmd=='check':
        n=int(a[1]);S=src(n);N=len(S);err=[];warn=[];out=[None]*N
        ps=parts(n)
        for x,y,f in ps:
            L=open(f,encoding='utf-8').read().split('\n')
            while L and L[-1]=='':L.pop()
            if len(L)!=y-x+1:err.append(f'{os.path.basename(f)}: has {len(L)} lines, needs {y-x+1}');continue
            for k,t in enumerate(L):
                i=x+k
                if i<1 or i>N:err.append(f'line {i}: outside chapter (1-{N})');continue
                if out[i-1] is not None:err.append(f'line {i}: covered by two parts')
                out[i-1]=t
        for i in range(N):
            s,t=S[i],out[i];ln=i+1
            if t is None:continue
            t=t.strip()
            if not t:err.append(f'line {ln}: empty');continue
            if (s=='***')!=(t=='***'):err.append(f'line {ln}: *** mismatch (src {s[:20]!r} / out {t[:20]!r})')
            if HAN.search(t):err.append(f'line {ln}: Hangul left: {t[:60]}')
            if SPK.match(s) and '｜' not in t:warn.append(f'line {ln}: speaker tag "｜" missing')
            if len(s)>=40 and len(t)<0.3*len(s):warn.append(f'line {ln}: much shorter than source ({len(t)} vs {len(s)} chars) - omission?')
        miss=[i+1 for i in range(N) if out[i] is None]
        if miss:
            rng=[];st=miss[0];pv=st
            for v in miss[1:]+[None]:
                if v!=pv+1:rng.append(f'{st}-{pv}' if st!=pv else str(st));st=v
                pv=v if v else pv
            err.append('not yet translated: lines '+', '.join(rng[:20]))
        for e in err[:60]:print('ERROR',e)
        for w in warn[:40]:print('WARN ',w)
        if not err:
            open(f'{D}/out/ch{n:02d}.txt','w',encoding='utf-8').write('\n'.join(x.strip() for x in out)+'\n')
            print(f'OK ch{n:02d}: {N} lines complete -> out/ch{n:02d}.txt'+(' (review WARN lines)' if warn else ''))
    elif cmd=='gl':
        files=[f'{D}/glossary.tsv']+sorted(glob.glob(f'{D}/terms/*.tsv'))
        for w in a[1:]:
            hit=False
            for f in files:
                for l in open(f,encoding='utf-8'):
                    c=l.rstrip('\n').split('\t')
                    if c and c[0] and not c[0].startswith('#') and (w in c[0] or c[0] in w):print(f'{os.path.basename(f)}\t'+'\t'.join(c));hit=True
            if not hit:print(f'(none)\t{w}')
main(sys.argv[1:])
