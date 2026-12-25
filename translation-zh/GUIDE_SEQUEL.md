# Sequel addendum: chapters 90–130 (files ch94 … ch134)

File number NN = novel chapter + 4 (ch94 = 제90장 … ch134 = 제130장). Sources are in src/chNN.txt. GUIDE.md applies in full;
this page only adds what is specific to the sequel.

- Chinese chapter titles are already fixed and are not your job. You can see them with
  `python3 -c "import json;t=json.load(open('live_tr.json',encoding='utf-8'))['ch'];print(t[NN])"`.
  Two exceptions: ch100 is now 第96章 ― 折星的休眠舱, and ch114 is now 第110章 ― 您来迟了.
- **Continuity with the published Chinese chapters 1–89 (out/ch00…ch93.txt).** Before you write a character's lines for
  the first time, grep that character's earlier lines (e.g. `grep -h "^克拉丽丝｜" out/ch8*.txt out/ch9*.txt | head`) and
  match their voice and address forms.
  - 克拉丽丝 is always polite and addresses Yujin with 您.
  - 诺艾尔 says 少爷 and speaks formally.
  - 娜迪娅 is blunt and quick.
  - 泰斯塔罗莎 is regal and laconic.
  - 雷德尼斯 (Yujin's father) speaks in clipped single nouns or short sentences.
  - 阿斯特拉 is a facility AI. It uses polite 您 and keeps the source's 『』 brackets.
  - 亚伦 uses short plain speech.
  - 原本的尤真 (the original Eugene) is gentle and wry.
- The glossary (glossary.tsv) now has a binding sequel block at the end. Run `python3 tool.py gl WORD` before you invent anything.
- Recurring motifs must be rendered the same way every time:
  - 똑, 똑 (double knock) → 咚、咚
  - 넷, 넷, 여덟 → 四，四，八
  - 늦지 않은 시각이었다 → 是个不晚的时刻
  - 늦어도 된다. 살아서만 와 → 晚了也没关系。只要活着回来就好 (published ch76 L37)
  - 다녀왔습니다 → 我回来了
  - 다녀오겠습니다 → 我出门了
  - 밥은 먹었니/먹었어 → 吃饭了吗 / 吃过了
- **Protected lines.** Two lines must keep their exact meaning and rhythm. Translate them carefully and render the same
  phrase the same way wherever it reappears:
  - The last line of 제130장 (ch134): 그리고 당신은, 이제 아무에게도 빌리지 않은 이름으로 아침을 맞았다. 시계는 여덟 시를 가리키고 있었다. 늦지 않은 시각이었다.
  - The last line of 제100장 (ch104): 그날, 당신의 시계는 처음으로 앞으로 걸었다.
- **Naturalness.** These are the emotional climaxes of the whole novel, so the prose must read as native Chinese web-novel
  literary prose. Prefer short, clean sentences. Never add explanation. When a Korean pun or wordplay cannot carry
  over, find an equivalent Chinese effect inside the same line.
- **Self-review before you finish each chapter.** Read your whole out/chNN.txt once, top to bottom, as a Chinese reader.
  Fix anything stiff, unclear or inconsistent, then re-run `python3 tool.py check NN`.
