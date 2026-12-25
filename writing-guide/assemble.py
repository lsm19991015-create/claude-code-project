import os,sys
D='draft'
parts={90:None,101:'제8부 · 별의 질서 밖에서 온 자',114:'제9부 · 일곱 개의 자물쇠',122:'제10부 · 열한 시 사십팔 분'}
out=['# 아카데미 악역 빙의 생존기 — 제90장~제130장 (완결)','']
out.append('※ 제89장(제7부 · 100층과 두 명의 유진) 바로 다음부터 이어집니다. 제90~100장은 제7부에 속합니다.')
out.append('')
for n in range(90,131):
    if parts.get(n):
        out+=['','---','',f'## {parts[n]}','']
    t=open(f'{D}/{n:03d}.title',encoding='utf-8').read().strip()
    body=open(f'{D}/{n:03d}.txt',encoding='utf-8').read().strip('\n')
    out+=['',f'### {t}','']
    for line in body.split('\n'):
        out.append(line)
        out.append('')
open(sys.argv[1],'w',encoding='utf-8').write('\n'.join(out).rstrip()+'\n')
print('written',sys.argv[1])
