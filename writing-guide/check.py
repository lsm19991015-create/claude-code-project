#!/usr/bin/env python3
"""Format/length checker for sequel chapters. Usage: check.py file [file...]"""
import re, sys

KNOWN = None
BAD_PHRASES = ["가슴이 벅차", "형언할 수 없", "묘한 감정", "따뜻한 무언가가", "운명의 톱니", "폭풍전야", "심장이 쿵",
               "시간이 멈춘 듯", "숨이 멎을 듯", "눈부신 미소", "그것이 바로", "깨달았다. 그것은", "마치 ~", "함에 있어",
               "에 대해서", "그날 당신은 배웠다", "잊지 못할 것이다"]
ROMAN = "ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ"

def check(path):
    t = open(path, encoding="utf-8").read()
    w = []
    if "\r" in t: w.append("CR 문자 있음")
    lines = t.rstrip("\n").split("\n")
    if any(l.strip() == "" for l in lines): w.append("빈 줄 있음 (%d개)" % sum(1 for l in lines if l.strip() == ""))
    n = len(t.replace("\n", ""))
    if not (7000 <= n <= 11500): w.append("분량 %d자 (목표 7,500~10,500)" % n)
    if not (150 <= len(lines) <= 260): w.append("줄 수 %d (목표 160~240)" % len(lines))
    if not re.match(r"^성력 \d+년 .+ \| .+", lines[0]): w.append("1행 캡션 형식 아님: " + lines[0][:40])
    if len(lines) > 1 and not re.match("^[%s]\\. " % ROMAN, lines[1]): w.append("2행 소제목(Ⅰ. …) 아님")
    if lines[0].startswith("제") and "장" in lines[0][:6]: w.append("장 제목 줄을 넣지 말 것")
    for i, l in enumerate(lines, 1):
        if "｜" in l:
            m = re.match(r"^([^｜「」『』]{1,20})｜(「.*」|『.*』)$", l)
            if not m: w.append("L%d 대사 형식 이상: %s" % (i, l[:50]))
        elif re.match(r"^[가-힣A-Za-z?]{1,12}\s*[:：]\s*[「\"']", l):
            w.append("L%d 대사 태그가 ｜가 아님: %s" % (i, l[:40]))
        if l.strip() != "***" and ("**" in l or l.startswith("#")): w.append("L%d 마크다운 기호" % i)
        if "\"" in l: w.append("L%d 큰따옴표(\") 사용 — 대사는 「」, 인용은 '…'" % i)
        for b in BAD_PHRASES:
            if b in l: w.append("L%d 상투어 '%s'" % (i, b))
    # repetition: same sentence opener 3 in a row
    starts = [l[:6] for l in lines]
    for i in range(len(starts) - 2):
        if starts[i] and starts[i] == starts[i+1] == starts[i+2] and "｜" not in lines[i]:
            w.append("L%d~%d 같은 시작 3연속: %s" % (i+1, i+3, starts[i]))
    print("== %s: %d자, %d줄, 경고 %d" % (path, n, len(lines), len(w)))
    for x in w[:60]: print("  -", x)

for p in sys.argv[1:]:
    check(p)
