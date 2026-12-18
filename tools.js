const hand = (i) => i == 53 || i == 54;
function lab() {
  let e = labs[x];
  art.innerHTML =
    "<h1>编程实战</h1><select onchange=\"location.hash='lab/'+value\">" +
    join(
      labs,
      (e, i) =>
        '<option value="' +
        i +
        '" ' +
        (i == x ? "selected" : "") +
        ">" +
        N(i + 1) +
        "　" +
        e.title +
        (D.passed[i] ? " ✓" : "") +
        "</option>",
    ) +
    "</select><h2>" +
    e.title +
    "</h2>" +
    md(e.prompt) +
    "<p>输入　" +
    md(e.spec.input) +
    "<br>输出　" +
    md(e.spec.output) +
    "</p>" +
    join(
      e.samples,
      (t) => "<pre>输入　" + E(t.in) + "\n输出　" + E(t.out) + "</pre>",
    ) +
    join(
      e.hints,
      (h, j) =>
        "<details><summary>提示 " +
        (j + 1) +
        "</summary>" +
        md(h) +
        "</details>",
    ) +
    '<textarea spellcheck="false" class="editor" oninput="D.draft[x]=value;save()">' +
    E(
      D.draft[x] ??
        e.starter ??
        "#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}",
    ) +
    '</textarea>标准输入<textarea id="stdin">' +
    E(e.samples[0].in) +
    "</textarea>" +
    (hand(x)
      ? "<p>文件写入题仅供手推，虚拟文件系统不支持可靠写回。</p>"
      : btn("编译运行", "run(false)", "primary") +
        " " +
        btn("自动测试", "run(true)")) +
    '<pre id="out">Clang · wasm32 · ' +
    D.std +
    " · 64 MiB · 15 秒</pre><details><summary>参考答案与思路</summary><pre>" +
    highlightC(e.solution) +
    "</pre>" +
    md(e.explain) +
    "</details>";
}
let running = false;
async function execute(code, inputs) {
  if (location.protocol == "file:")
    return { error: "请通过 start.command 打开的本地网址运行代码。" };
  if (code.length > 40000 || inputs.some((t) => t.length > 32000) || running)
    return { error: "输入过长或已有程序运行中" };
  running = true;
  return new Promise((resolve) => {
    let w = new Worker("worker.js", { type: "module" }),
      t = setTimeout(
        () => finish({ error: "运行超时，请检查循环条件" }),
        15000,
      );
    function finish(d) {
      w.terminate();
      clearTimeout(t);
      running = false;
      resolve(d);
    }
    w.onerror = (e) => finish({ error: e.message || "编译器加载失败" });
    w.onmessage = (e) => finish(e.data);
    w.postMessage({ code, inputs, std: D.std });
  });
}
async function judge(i, code) {
  let e = labs[i],
    tests = e.samples.concat(e.tests),
    d = await execute(
      code,
      tests.map((t) => t.in),
    ),
    n = 0;
  let txt =
    d.error ||
    d.warnings +
      join(tests, (t, j) => {
        let a = d.results[j].replace(/\r\n/g, "\n").replace(/\n$/, ""),
          b = t.out.replace(/\n$/, ""),
          ok = a === b;
        if (ok) n++;
        return (
          (ok ? "✓" : "×") +
          " 测试 " +
          (j + 1) +
          (ok
            ? ""
            : "\n输入 " +
              JSON.stringify(t.in) +
              "\n预期 " +
              JSON.stringify(b) +
              "\n实际 " +
              JSON.stringify(a)) +
          "\n"
        );
      });
  return { ratio: n / tests.length, txt };
}
async function run(test) {
  let o = $("#out"),
    code = $(".editor").value,
    i = x;
  o.textContent = "正在编译…";
  if (test) {
    let r = await judge(i, code);
    o.textContent = r.txt;
    if (r.ratio == 1) {
      D.passed[i] = true;
      save();
    }
  } else {
    let d = await execute(code, [$("#stdin").value]);
    o.textContent = d.error || d.warnings + d.results[0] || "程序没有输出";
  }
}
function settings() {
  art.innerHTML =
    '<h1>设置</h1>编译标准 <select onchange="D.std=value;save()">' +
    join(
      ["c17", "c11", "c99"],
      (s) =>
        "<option " + (s == D.std ? "selected" : "") + ">" + s + "</option>",
    ) +
    "</select><p>讲义和题目按 ISO C17 编写。模拟地址仅用于推演。未导入个人历史错题，课程范围依据需求与旧学习台整理，拓展标记仅供参考。</p><hr>" +
    btn("导出 JSON", "backup()") +
    '<p>导入备份将替换当前学习记录</p><input type=file accept=".json" onchange="restore(this.files[0])">';
}
function backup() {
  let a = document.createElement("a");
  a.download = "fundamentals.json";
  a.href = URL.createObjectURL(new Blob([JSON.stringify(D)]));
  a.click();
}
async function restore(f) {
  try {
    let d = JSON.parse(await f.text());
    if (
      !paths.includes(d.last) ||
      !["c17", "c11", "c99"].includes(d.std) ||
      !["done", "notes", "draft", "passed"].every(
        (k) => d[k] && typeof d[k] == "object",
      ) ||
      !Array.isArray(d.own) ||
      !Array.isArray(d.log) ||
      !d.log.every(
        (l) =>
          Number.isInteger(l.id) &&
          l.id >= 0 &&
          l.id < coreCount + d.own.length,
      ) ||
      !d.own.every(
        (q) =>
          Number.isInteger(q.c) &&
          C[q.c - 1] &&
          q.s === 0 &&
          q.t === 2 &&
          typeof q.a == "string",
      ) ||
      (d.paper && !validPaper(d.paper))
    )
      throw Error();
    if (confirm("用备份替换当前记录？")) {
      localStorage.setItem(key, JSON.stringify(d));
      location.reload();
    }
  } catch {
    alert("备份无效");
  }
}
function upload() {
  art.innerHTML =
    '<h1>个人题库</h1><p>选择截图、PDF、C 源码或文本。图片和 PDF 仅在本机预览，请手动摘录并校对。只保存下方文字。</p><input type=file accept="image/*,.pdf,.c,.h,.txt" onchange="preview(this.files[0])"><div id="preview"></div><select id="chapter">' +
    join(
      C,
      (c, i) => '<option value="' + (i + 1) + '">' + c.title + "</option>",
    ) +
    '</select><textarea id="promptQ" placeholder="题干"></textarea><input id="correct" placeholder="标准答案"><textarea id="why" placeholder="解析"></textarea>' +
    btn("保存到题库", "addQ()", "primary");
}
async function preview(f) {
  if (f.type.startsWith("image/") || f.type == "application/pdf")
    $("#preview").innerHTML =
      '<object style="width:100%;height:420px" data="' +
      URL.createObjectURL(f) +
      '"></object>';
  else $("#promptQ").value = await f.text();
}
function addQ() {
  let q = {
    c: +$("#chapter").value,
    s: 0,
    h: "个人录入 " + (D.own.length + 1),
    q: $("#promptQ").value,
    t: 2,
    a: $("#correct").value,
    why: $("#why").value,
  };
  if (!q.q.trim() || !q.a.trim()) return alert("需要题干和答案");
  D.own.push(q);
  bank.push(q);
  save();
  location.hash = "practice/8";
}
function ref() {
  art.innerHTML =
    '<h1>知识速查</h1><input style="width:100%" placeholder="搜索规则、函数、代码示例…" oninput="filterRef(value)" id="search"><div id="refs"></div>';
  filterRef("");
  $("#search").focus();
}
function filterRef(v) {
  let extra = [
    [
      "ASCII 码表",
      Array.from(
        { length: 128 },
        (_, i) =>
          i +
          " " +
          (i < 32 ? "控制字符" : i == 127 ? "DEL" : String.fromCharCode(i)),
      ).join("　"),
    ],
    [
      "C17 关键字",
      "auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while _Alignas _Alignof _Atomic _Bool _Complex _Generic _Imaginary _Noreturn _Static_assert _Thread_local",
    ],
    [
      "math.h 数学函数",
      "sqrt(9) → 3，pow(2,3) → 8，fabs(-1.5) → 1.5，floor(-1.2) → -2，ceil(-1.2) → -1。sin 与 cos 用弧度。",
    ],
  ];
  let hit = (o) => JSON.stringify(o).toLowerCase().includes(v.toLowerCase());
  $("#refs").innerHTML =
    join(
      extra.filter(hit),
      (a) =>
        "<details><summary>" + a[0] + "</summary>" + E(a[1]) + "</details>",
    ) +
    join(C, (c, i) =>
      join(c.s, (s, j) =>
        hit(s)
          ? "<details><summary>" +
            N(i + 1) +
            "　" +
            s.h +
            "</summary>" +
            blocksHtml(s.blocks) +
            link("read/" + (i + 1) + "/" + j, "进入课程") +
            "</details>"
          : "",
      ),
    ) +
    join(labs, (e, i) =>
      hit([e.title, e.tags])
        ? link("lab/" + i, "算法 · " + e.title, "line")
        : "",
    );
}
let P;
function validPaper(p) {
  return (
    Array.isArray(p.ids) &&
    p.ids.every((i) => Number.isInteger(i) && i >= 0 && i < coreCount) &&
    Number.isInteger(p.lab) &&
    labs[p.lab] &&
    Array.isArray(p.weights) &&
    p.weights.length == 7 &&
    p.weights.every((n) => Number.isFinite(n) && n >= 0 && n <= 100) &&
    Number.isInteger(p.index) &&
    p.index >= 0 &&
    p.index < p.ids.length + Number(!!p.weights[6]) &&
    Number.isFinite(p.until) &&
    p.answers &&
    Object.values(p.answers).every((a) => typeof a == "string") &&
    p.flag &&
    (!p.end || Array.isArray(p.ok))
  );
}
function exam() {
  P = D.paper;
  if (P) {
    if (P.end) return report();
    return sheet();
  }
  art.innerHTML =
    '<h1>模拟考试</h1><h3>固定卷 · 60 分钟 · 笔试 15 × 5 分，编程 25 分</h3><div class="row">' +
    join(papers, (p, i) => btn(p[0], "fixedPaper(" + i + ")")) +
    '</div><h3>随机组卷</h3><p>纯笔试模式 · 交卷前禁用运行和提示，暂存后计时继续。</p><label>考试时间 <input type=number id="mins" value=60 min=1 max=240> 分钟</label><h3>考试范围</h3><div class="row">' +
    join(
      C,
      (c, i) =>
        '<label><input class="scope" type=checkbox checked value="' +
        (i + 1) +
        '">' +
        c.title +
        "</label>",
    ) +
    "</div><h3>各题型总分权重</h3><small>每类随机抽取最多 2 题，编程题 1 题。空缺类型不计，按实际权重折算为百分制。</small>" +
    join(
      types,
      (t, i) =>
        '<label class="line">' +
        t +
        '<input class="weight" type=number min=0 max=100 value="' +
        [20, 10, 15, 20, 15, 10, 10][i] +
        '"></label>',
    ) +
    "<p>" +
    btn("随机组卷", "makePaper()", "primary") +
    "</p>";
}
function fixedPaper(i) {
  let [, ids, lab] = papers[i];
  P = D.paper = {
    ids,
    lab,
    weights: types.map((_, t) =>
      t == 6 ? 25 : 5 * ids.filter((id) => bank[id].t == t).length,
    ),
    index: 0,
    answers: {},
    flag: {},
    until: Date.now() + 3600000,
  };
  save();
  sheet();
}
function makePaper() {
  let scope = [...document.querySelectorAll(".scope:checked")].map(
      (e) => +e.value,
    ),
    weights = [...document.querySelectorAll(".weight")].map((e) =>
      Math.min(100, Math.max(0, +e.value)),
    ),
    ids = [],
    mins = +$("#mins").value;
  for (let t = 0; t < 6; t++)
    if (weights[t])
      ids.push(
        ...shuffle(
          bank
            .slice(0, coreCount)
            .flatMap((q, i) => (q.t == t && scope.includes(q.c) ? [i] : [])),
        ).slice(0, 2),
      );
  let pool = labs.flatMap((_, i) =>
    !hand(i) &&
    scope.includes(
      i < 3
        ? 1
        : i < 5
          ? 4
          : i < 8
            ? 6
            : i < 14
              ? 3
              : i < 20
                ? 5
                : i < 26
                  ? 6
                  : i < 32
                    ? [29, 30].includes(i)
                      ? 9
                      : 8
                    : i < 38
                      ? 7
                      : i < 44
                        ? i == 43
                          ? 12
                          : 10
                        : i < 50
                          ? i == 47
                            ? 12
                            : 11
                          : 13,
    )
      ? [i]
      : [],
  );
  if (!pool.length) weights[6] = 0;
  if (mins < 1 || mins > 240 || (!ids.length && !weights[6]))
    return alert("请检查时长、范围和题型");
  P = D.paper = {
    ids,
    weights,
    lab: shuffle(pool)[0] ?? 0,
    index: 0,
    answers: {},
    flag: {},
    until: Date.now() + mins * 60000,
  };
  save();
  sheet();
}
function count() {
  return P.ids.length + Number(!!P.weights[6]);
}
function promptLab() {
  let e = labs[P.lab];
  return (
    "<h3>" +
    e.title +
    "</h3>" +
    md(e.prompt) +
    "<p>" +
    md(e.spec.input) +
    " → " +
    md(e.spec.output) +
    "</p><pre>" +
    E(e.samples[0].in) +
    " → " +
    E(e.samples[0].out) +
    "</pre>"
  );
}
function answer(v) {
  if (Date.now() >= P.until) return finishPaper();
  P.answers[P.index] = v;
  save();
}
function sheet() {
  clearInterval(clock);
  let k = P.index;
  art.innerHTML =
    '<h1 class="bar">笔试模拟 <span id="time"></span></h1><div class="row">' +
    join(Array.from({ length: count() }), (_, i) =>
      btn(
        i + 1 + (P.flag[i] ? " ?" : "") + (P.answers[i] ? " ✓" : ""),
        "P.index=" + i + ";save();sheet()",
        i == k ? "selected" : "",
      ),
    ) +
    '</div><div class="panel">' +
    (k < P.ids.length
      ? question(P.ids[k], P.answers[k], true)
      : promptLab() +
        '<textarea class="editor" spellcheck=false autocomplete=off oninput="answer(value)">' +
        E(P.answers[k]) +
        "</textarea>") +
    '</div><div class="row">' +
    btn("标记存疑", "P.flag[P.index]=!P.flag[P.index];save();sheet()") +
    btn("打印 / PDF", "paperPrint()") +
    btn("提交试卷", "if(confirm('确认交卷？'))finishPaper()", "primary") +
    "</div><small>答案已自动暂存</small>";
  function tick() {
    let s = Math.ceil((P.until - Date.now()) / 1000);
    if (s <= 0) return finishPaper();
    $("#time").textContent = Math.floor(s / 60) + ":" + N(s % 60);
  }
  clock = setInterval(tick, 1000);
  tick();
}
function paperPrint() {
  art.innerHTML =
    join(
      P.ids,
      (id, i) =>
        '<div class="panel">' + (i + 1) + ". " + question(id) + "</div>",
    ) + (P.weights[6] ? promptLab() : "");
  print();
  sheet();
}
function finishPaper() {
  clearInterval(clock);
  P.end = true;
  P.ok = P.ids.map((id, i) => grade(id, P.answers[i] || ""));
  save();
  report();
}
function report() {
  let sum = 0,
    max = 0;
  let body = join(P.ids, (id, i) => {
    let t = bank[id].t,
      w = P.weights[t] / P.ids.filter((j) => bank[j].t == t).length;
    max += w;
    if (P.ok[i]) sum += w;
    return (
      "<details><summary>" +
      (P.ok[i] ? "✓ " : "× ") +
      E(bank[id].q) +
      "</summary>你的答案　" +
      E(P.answers[i]) +
      explain(id) +
      "</details>"
    );
  });
  if (P.weights[6]) {
    max += P.weights[6];
    sum += P.weights[6] * (Number(P.result?.ratio) || 0);
    body +=
      promptLab() +
      "<pre>" +
      E(P.answers[P.ids.length]) +
      "</pre>" +
      btn("编译验证并计分", "scoreLab()") +
      "<pre>" +
      E(
        P.result?.txt || "编程题尚未计分。按测试通过率计分，步骤分需人工评阅。",
      ) +
      "</pre>" +
      link("lab/" + P.lab, "查看题解");
  }
  art.innerHTML =
    "<h1>试卷分析　" +
    ((100 * sum) / max).toFixed(1) +
    " / 100</h1><p>展开错题查看知识点和对应小节。填空按参考文本判分，等价写法请自行核对。</p>" +
    body +
    "<hr>" +
    btn("结束并重新组卷", "delete D.paper;save();go()");
}
async function scoreLab() {
  let p = P,
    r = await judge(p.lab, p.answers[p.ids.length] || "");
  if (D.paper === p) {
    p.result = r;
    save();
    if (page == "exam") report();
  }
}
let frame = 0;
const demos = [
  [
    "变量与自增",
    ["int a = 5;", "int b = a++;", "++a;"],
    [
      [0, 5, "—"],
      [1, 6, 5],
      [2, 7, 5],
    ],
    ["a", "b"],
  ],
  [
    "循环累加",
    ["int sum = 0;", "for(int i=1; i<=5; i++)", "    sum += i;"],
    [
      [0, 0, "—"],
      ...[1, 2, 3, 4, 5].flatMap((i) => [
        [1, (i * (i - 1)) / 2, i],
        [2, (i * (i + 1)) / 2, i],
      ]),
      [1, 15, 6],
    ],
    ["sum", "i"],
  ],
  [
    "指针与数组",
    ["int a[]={4,9};", "int *p=a;", "int **q=&p;", "p++;", "**q=7;"],
    [
      [0, 4, 9],
      [1, 4, 9, "→ a[0]"],
      [2, 4, 9, "→ a[0]", "→ p"],
      [3, 4, 9, "→ a[1]", "→ p"],
      [4, 4, 7, "→ a[1]", "→ p"],
    ],
    ["a[0]", "a[1]", "p", "q"],
  ],
  [
    "输入缓冲区",
    ["// 输入 12 回车 A", 'scanf("%d",&n);', "c=getchar();", "c=getchar();"],
    [
      [0, "12 ↵ A"],
      [1, "↵ A", 12],
      [2, "A", 12, "↵"],
      [3, "空", 12, "A"],
    ],
    ["未读", "n", "c"],
  ],
  [
    "递归调用栈",
    ["int f(int n){", " if(n==0)return 1;", " return n*f(n-1);", "} // f(3)"],
    [
      [3, "f(3)"],
      [2, "f(3) → f(2)"],
      [2, "f(3) → f(2) → f(1)"],
      [1, "f(3) → f(2) → f(1) → f(0)"],
      [2, "f(3) → f(2) → 1 × 1"],
      [2, "f(3) → 2 × 1"],
      [2, "3 × 2"],
      [3, "返回 6"],
    ],
    ["栈底 → 栈顶"],
  ],
  [
    "冒泡排序",
    [
      "int a[]={3,2,1};",
      "// 比较并交换第 0、1 项",
      "// 比较并交换第 1、2 项",
      "// 第二趟比较并交换第 0、1 项",
    ],
    [
      [0, 3, 2, 1],
      [1, 2, 3, 1],
      [2, 2, 1, 3],
      [3, 1, 2, 3],
    ],
    ["a[0]", "a[1]", "a[2]"],
  ],
  [
    "字符串边界",
    ['char a[]="ABC";', "a[1]='\\0';"],
    [
      [0, "A", "B", "C", "\\0", 3],
      [1, "A", "\\0", "C", "\\0", 1],
    ],
    ["a[0]", "a[1]", "a[2]", "a[3]", "strlen"],
  ],
  [
    "链表头插",
    ["// head 指向 A", "q->next=head;", "head=q;"],
    [
      [0, "A → NULL", "B"],
      [1, "A → NULL", "B → A"],
      [2, "B → A → NULL", "B → A"],
    ],
    ["head", "q"],
  ],
  [
    "位运算",
    ["unsigned a=5,b=3;", "unsigned x=a&b;", "x=a^b;", "x=x<<1;"],
    [
      [0, 5, 3],
      [1, 5, 3, 1],
      [2, 5, 3, 6],
      [3, 5, 3, 12],
    ],
    ["a", "b", "x"],
  ],
];
function trace() {
  frame = 0;
  art.innerHTML =
    "<h1>执行可视化</h1><select onchange=\"location.hash='trace/'+value\">" +
    join(
      demos,
      (d, i) =>
        '<option value="' +
        i +
        '" ' +
        (i == x ? "selected" : "") +
        ">" +
        d[0] +
        "</option>",
    ) +
    '</select><p><small>教学模型 · 地址为模拟值，int 和指针按 4 字节，二进制仅显示低 8 位。</small></p><div id="stage"></div><div class="row">' +
    btn("重置", "step(0)") +
    btn("上一步", "step(frame-1)") +
    btn("下一步", "step(frame+1)", "primary") +
    btn("自动执行 / 暂停", "play()") +
    '<select id="speed" onchange="if(timer){stopPlay();play()}"><option value=900>1×</option><option value=450>2×</option><option value=1800>0.5×</option></select></div>' +
    (x == 1
      ? '<h3>先写出每轮结束后的 sum</h3><input id="guess" placeholder="用空格分隔">' +
        btn(
          "核对",
          "alert($('#guess').value.trim()=='1 3 6 10 15'?'正确':'逐轮加上当前 i，再核对记录')",
        ) +
        '<div id="traceTable"></div>'
      : "");
  step(0);
}
function stopPlay() {
  clearInterval(timer);
  timer = null;
}
function play() {
  if (timer) return stopPlay();
  if (frame == demos[x][2].length - 1) step(0);
  timer = setInterval(() => step(frame + 1, true), +$("#speed").value);
}
function step(n, auto = false) {
  let [, lines, states, names] = demos[x];
  frame = Math.max(0, Math.min(states.length - 1, n));
  if (!auto || frame == states.length - 1) stopPlay();
  let [l, ...vals] = states[frame];
  $("#stage").innerHTML =
    "<pre>" +
    join(
      lines,
      (s, i) =>
        '<div class="' +
        (i == l ? "selected" : "") +
        '"> ' +
        (i + 1) +
        "　" +
        highlightC(s) +
        "</div>",
    ) +
    '</pre><div class="row">' +
    join(
      vals,
      (v, i) =>
        '<div class="cell ' +
        (states[frame - 1]?.[i + 1] != v ? "selected" : "") +
        '">' +
        names[i] +
        "　" +
        E(v) +
        "<small>" +
        ([0, 1, 2, 5, 8].includes(x) && v != "—"
          ? (x == 2 && i > 1
              ? i == 2
                ? "int *"
                : "int **"
              : x == 8
                ? "unsigned"
                : "int") +
            " · 0x" +
            (4096 + 4 * i).toString(16)
          : "") +
        "</small>" +
        (typeof v == "number"
          ? "<code>" + v.toString(2).padStart(8, "0") + "</code>"
          : "") +
        "</div>",
    ) +
    "</div><p>步骤 " +
    (frame + 1) +
    " / " +
    states.length +
    "</p>";
  if (x == 1)
    $("#traceTable").innerHTML =
      "<table><tr><th>i</th><th>i ≤ 5</th><th>本轮结束 sum</th></tr>" +
      join(
        states.slice(0, frame + 1).filter((r) => r[0] == 2 || r[2] == 6),
        (r) =>
          "<tr><td>" +
          r[2] +
          "</td><td>" +
          (r[2] <= 5) +
          "</td><td>" +
          r[1] +
          "</td></tr>",
      ) +
      "</table>";
}
window.onhashchange = go;
document.addEventListener("click", (e) => {
  if (e.target.dataset.copyTarget)
    navigator.clipboard.writeText(
      $("#" + e.target.dataset.copyTarget).textContent,
    );
  if (!e.target.closest("header button") || e.target.closest("aside"))
    document.body.classList.remove("open");
});
document.onkeydown = (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key == "k") {
    e.preventDefault();
    location.hash = "ref";
  }
};
go();
