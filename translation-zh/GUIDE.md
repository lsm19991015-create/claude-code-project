# Translating 『아카데미 악역 빙의 생존기』 into Simplified Chinese

Work dir: translation-zh  (all paths below are relative to it)
Chinese book title: 《穿成学院反派的求生记》. Chapter titles are already done (titles.json); you translate chapter BODIES.

## Goal
A publishable Simplified Chinese edition that mainland readers of 网络小说/轻小说 would read as if it had been written in Chinese:
natural rhythm, idiomatic dialogue, vivid but restrained literary prose. Faithful to meaning, tone, humor, tension and each
character's voice. Never summarize, skip, merge, soften, censor or add notes. Translate EVERYTHING (system windows, letters,
signs, sound effects). Avoid translationese: restructure Korean sentence order freely inside a line, drop needless 그/그녀
pronouns where Chinese omits them, but keep every piece of information.

## Hard format rules (checked by the tool)
1. One output line per source line, same order. Never merge or split lines, even very short ones. No blank lines.
2. A line that is exactly `***` stays `***`.
3. No Hangul may remain anywhere. Latin text such as 『FOUND YOU.』 or ranks like S1, C랭크 → C级 stays Latin where it is Latin.
4. Speaker tags: `이름｜「대사」` → `名字｜「台词」` (keep the full-width ｜ and the 「」). `???｜` stays `???｜`.
   Unnamed tags: 열아홉의 그 → 十九岁的他, 빵집 여주인 → 面包店老板娘, 사내 A → 男人A, etc.
5. Keep the source bracket types: 「」 for speech, 『』 for system windows / letters / written text, ' ' quotes → 「」 inside prose is fine
   when it is a quoted phrase. Use full-width Chinese punctuation （，。！？：；……——）. `……` stays `……`; `――`/`―` → `——`.
6. Captions keep their shape: `성력 972년 9월 5일 ~ 9월 7일 | 루나리아 왕국 서부 가도` → `圣历972年9月5日～9月7日 | 卢纳利亚王国西部大道`;
   `같은 날 · 오후 | 에투알 학원 결투장` → `同日 · 下午 | 艾图瓦尔学院决斗场`; `10층 → 17층` → `第10层 → 第17层`.
   Section heads `Ⅰ. 악역의 운명` → `Ⅰ. 反派的命运` (keep the Roman numeral).
7. Narration is second person: 당신 → 你 (the possessed protagonist). Keep it.

## Names and terms
- glossary.tsv is binding. Before rendering any name/place/title/skill/organization/coined term, look it up:
  `python3 tool.py gl 단어` (searches glossary.tsv and every other translator's terms/*.tsv). Reuse what exists.
- For a new one, choose a careful rendering (standard 新华-style transliteration for Western-style names, elegant characters
  for women's names; meaningful translation for coined compounds), then APPEND it immediately to your own file
  terms/<your-agent-id>.tsv as `Korean<TAB>Chinese<TAB>short note`, before using it, so parallel translators can reuse it.
- Honorifics: 님 → 大人/阁下 by context (아렌 님 → 亚伦大人); 씨 → 先生/小姐 or just the name, as natural; 선배 → 学长/学姐 by gender;
  도련님 → 少爷; 영애 → 小姐/千金; 전하 → 殿下; 폐하 → 陛下; 교수 → 教授.
- Speech levels: render Korean formal/informal contrast through Chinese register (您 vs 你, 敬语 phrasing, curt vs polite).
- Sound effects: natural Chinese onomatopoeia (카아아앙――!! → 锵————！！, 콰아아아앙!! → 轰隆隆隆——！！).

## Style sample (the first lines of chapter 1; match this voice)
성력 972년 4월 15일 | 루나리아 왕국, 에투알 학원 → 圣历972年4月15日 | 卢纳利亚王国，艾图瓦尔学院
카아아앙――!! → 锵————！！
검이 부러졌다. → 剑断了。
허공을 돌던 검날이 결투장 바닥에 처박히는 순간, 황금빛 섬광이 시야를 통째로 삼켰다. → 在半空中打转的剑刃扎进决斗场地面的那一刻，金色的闪光将整个视野一口吞没。
???｜「커헉……!」 → ???｜「咳呃……！」
몸이 떠올랐다. 하늘과 모래가 두 번 자리를 바꾸었다. 몇 바퀴를 구른 뒤에야 몸이 멈췄다. → 身体腾空而起。天空和沙地颠倒了两回。滚了好几圈之后，身体才终于停下。
입안에 쇠 맛이 고였다. 숨을 들이쉴 때마다 가슴 한복판에서 무언가가 어긋나는 소리가 났다. 갈비뼈였다. → 嘴里泛起一股铁锈味。每吸一口气，胸口正中就传来什么东西错位的声响。是肋骨。
뭐야. → 什么情况。
방금 전까지 당신은 책상 앞에 있었다. 식은 커피와, 내일 아침 아홉 시까지 보내야 할 견적서와, 그 옆에 켜 둔 게임 화면 앞에. → 就在刚才，你还坐在书桌前。面前是一杯凉掉的咖啡、一份明早九点前必须发出去的报价单，还有旁边开着的游戏画面。
그런데 지금은 모래 위에 엎어져 피를 머금고 있었다. → 可现在，你却趴在沙地上，满嘴是血。
???｜「승부는 끝났습니다.」 → ???｜「胜负已分。」
그 눈에는 승리의 기쁨이 없었다. 오래 미뤄 온 숙제를 마친 사람의 피로에 가까웠다. → 那双眼睛里没有胜利的喜悦，反倒更像是终于做完拖了很久的作业之后的疲惫。
「역시 용사님이야!」 → 「不愧是勇者大人！」
「드디어 저 망나니가……!」 → 「那个混账总算……！」
어디서 들어 본 이름이었다. 아주 많이. 수백 시간쯤. → 这名字在哪儿听过。听过很多次。大概有几百个小时。

## Procedure (per chapter NN, two-digit)
1. `python3 tool.py info NN` (skip ranges already done if you are resuming).
2. Work in slices of about 60–90 lines: `python3 tool.py show NN A B`, translate, then Write the result to
   `out/NN/AAAA-BBBB.txt` (4-digit numbers, e.g. out/07/0001-0080.txt) with exactly B-A+1 lines.
   Read a little past B if a scene continues, for context, but only write A..B.
3. After the last slice run `python3 tool.py check NN`. Fix every ERROR by rewriting the faulty part file; look at WARN lines
   and fix real problems. Repeat until it prints `OK chNN`.
4. Quick consistency pass (keep it light, do not re-read whole chapters): grep out/chNN.txt for the main names you used and
   compare with the glossary; fix any drift by rewriting the relevant part file and re-running check.
Finish chapters in order; if you run low on room, stop after a completed chapter and say exactly where you stopped.
Do not edit files outside out/NN/, out/chNN.txt (written by the tool) and your own terms file. Do not touch other chapters.
