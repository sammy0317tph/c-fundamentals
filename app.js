const $ = (s) => document.querySelector(s),
  E = escapeHtml,
  N = (i) => String(i).padStart(2, "0"),
  join = (arr, f) => arr.map(f).join(""),
  shuffle = (a) =>
    a
      .map((x) => [Math.random(), x])
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1]);
const key = "c-fundamentals-v1",
  day = 86400000;
let D = JSON.parse(localStorage.getItem(key) || "null") || {
  done: {},
  notes: {},
  log: [],
  draft: {},
  own: [],
  last: "1/0",
  std: "c17",
  passed: {},
};
function save() {
  localStorage.setItem(key, JSON.stringify(D));
}
bank.push(...D.own);
const icons = [
  "M3 10 12 3l9 7v11H3z M9 21v-8h6v8",
  "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  "M15 5H4v16h16V10M9 15l1-4L19 2l3 3-9 9z",
  "m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18",
  "M5 3h14v19l-7-5-7 5zM9 8l6 6m0-6-6 6",
  "M8 4H4v18h16V4h-4M8 2h8v5H8zM8 12h8m-8 5h6",
  "M5 3h15v18H5q-3-2 0-4h15M4 3v16M9 7h7",
  "M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4-1v6l4 2",
  "M3 6h5m4 0h9M3 18h9m4 0h5M8 4h4v4H8zm4 12h4v4h-4z",
  "M9 6l6 6-6 6",
  "M4 12h16m-6-6 6 6-6 6",
  "M10 3a7 7 0 1 0 .01 14A7 7 0 1 0 10 3m5 12 6 6",
  "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  "M3 5h18M3 12h18M3 19h18",
  "M3 3h18v18H3zM3 9h18M9 9v12",
  "M4 12l5 5 11-11",
];
const I = (i) =>
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[i] +
  '"/></svg>';
const pages = [
    "home",
    "all",
    "practice",
    "lab",
    "wrong",
    "exam",
    "ref",
    "history",
    "settings",
  ],
  labels = [
    "学习首页",
    "全部课程",
    "专项练习",
    "编程实战",
    "我的错题",
    "模拟考试",
    "知识速查",
    "学习记录",
    "设置",
  ];
const paths = C.flatMap((c, i) => c.s.map((_, j) => i + 1 + "/" + j)),
  btn = (t, f, k = "") =>
    '<button class="' + k + '" onclick="' + f + '">' + t + "</button>",
  link = (url, t, k = "link") =>
    '<a class="' + k + '" href="#' + url + '">' + t + "</a>";
function chip() {
  let grid = "",
    pins = "";
  for (let n = -16; n <= 16; n++)
    grid += '<path d="M-300 ' + n * 21 + "h600 M" + n * 21 + ' -300v600"/>';
  for (let n = -54; n <= 54; n += 18)
    for (let a of [0, 90, 180, 270])
      pins +=
        '<path transform="rotate(' +
        a +
        ')" d="M' +
        n +
        " 65v" +
        (n % 36 ? 32 : 53) +
        '" /><circle transform="rotate(' +
        a +
        ')" cx="' +
        n +
        '" cy="' +
        (n % 36 ? 97 : 118) +
        '" r="3" fill="white"/>';
  return (
    '<svg viewBox="0 0 300 220"><g transform="translate(156 114) scale(1 .58) rotate(-38)" stroke="#4473b8" fill="none" stroke-width="1.3"><g opacity=".13">' +
    grid +
    "</g>" +
    pins +
    join(
      [24, 12, 0, -12],
      (n, i) =>
        '<rect x="' +
        (-70 - n) +
        '" y="' +
        (-70 + n) +
        '" width="140" height="140" rx="10" fill="' +
        ["#c2d6f5", "#e7f1ff", "#c9dcfa", "#f8fbff"][i] +
        '"/>',
    ) +
    '<rect x="-46" y="-70" width="116" height="116" rx="6" fill="#e3eeff"/><text x="12" y="18" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="88" stroke="none" fill="#315ea8">C</text></g></svg>'
  );
}
let page,
  x,
  y,
  timer,
  clock,
  art = $("article"),
  side = $("section");
function go() {
  stopPlay();
  clearInterval(clock);
  document.body.classList.remove("open");
  let a, b;
  [page, a, b] = location.hash.slice(1).split("/");
  page = page || "home";
  x = +a || 0;
  y = +b || 0;
  if (
    (page == "read" && !paths.includes(x + "/" + y)) ||
    (page == "lab" && !labs[x]) ||
    (page == "trace" && !demos[x]) ||
    (page == "practice" && !(x >= 0 && x <= 8 && Number.isInteger(x)))
  )
    page = "home";
  let active = page == "read" ? 1 : pages.indexOf(page);
  $("aside").innerHTML =
    '<div class="brand"><b>C</b>Fundamentals</div>' +
    join(pages, (u, i) =>
      link(u, I(i) + labels[i], active == i ? "active" : ""),
    ) +
    "<hr><small>课程目录</small>" +
    join(C, (c, i) =>
      link(
        "read/" + (i + 1) + "/0",
        "<i>" + N(i + 1) + "</i><span>" + c.title + "</span>",
        "chapter " + (page == "read" && x == i + 1 ? "active" : ""),
      ),
    );
  $("header").innerHTML =
    '<div class="row">' +
    btn(I(13), "document.body.classList.toggle('open')", "mobile bare") +
    '<span class="desktop">C — Fundamentals　 /　</span>' +
    (labels[active] || "学习工具") +
    (page == "read" ? "　/　" + N(x) : "") +
    '</div><div class="row">' +
    link("ref", I(11) + " 搜索知识点 <kbd>⌘ K</kbd>", "search btn") +
    btn(I(12), "document.body.classList.toggle('focus')", "bare") +
    "</div>";
  side.innerHTML = "";
  art.innerHTML = "";
  document.body.classList.toggle("wide", !["home", "read"].includes(page));
  if (D.paper && !D.paper.end && page != "exam") {
    location.replace("#exam");
    return;
  }
  (
    ({
      home,
      all: home,
      read,
      practice,
      wrong,
      history: records,
      lab,
      settings,
      exam,
      ref,
      trace,
      upload,
    })[page] || home
  )();
  scrollTo(0, 0);
}
function wrongIds() {
  return [...new Set(D.log.filter((l) => !l.ok).map((l) => l.id))];
}
function last(i) {
  return D.log.findLast((l) => l.id == i);
}
const due = () => wrongIds().filter((i) => last(i).due <= Date.now());
function home() {
  let [n, j] = D.last.split("/"),
    c = C[n - 1],
    done = Object.keys(D.done).length,
    p = Math.round((100 * done) / paths.length);
  art.innerHTML =
    (page == "home"
      ? '<div class="hero">' +
        chip() +
        '<div><span class="eyebrow">' +
        (D.started ? "继续学习" : "开始学习") +
        "　/　CHAPTER " +
        N(n) +
        "</span><h1>" +
        c.title +
        '</h1><div class="muted">' +
        n +
        "." +
        (+j + 1) +
        "　" +
        c.s[j].h +
        "</div>" +
        link(
          "read/" + D.last,
          (D.started ? "继续学习" : "进入课程") + I(10),
          "btn primary",
        ) +
        "</div></div>"
      : "") +
    '<h2 class="bar">全部课程 <small>15 章　·　' +
    paths.length +
    ' 节</small></h2><hr style="margin:0">' +
    join(C, (c, i) =>
      link(
        "read/" + (i + 1) + "/0",
        "<em>" +
          N(i + 1) +
          "</em><b>" +
          c.title +
          "</b>" +
          ([2, 3, 5, 8, 9].includes(i)
            ? '<span class="tag">重点</span>'
            : i == 11
              ? "<small>拓展</small>"
              : "") +
          "<small>" +
          c.s.filter((_, j) => D.done[i + 1 + "/" + j]).length +
          " / " +
          c.s.length +
          " 节</small>" +
          I(9),
        "line",
      ),
    );
  side.innerHTML =
    '<h3 class="bar">学习进度 <span class="blue">' +
    p +
    '%</span></h3><div class="track"><div style="width:' +
    p +
    '%"></div></div><small>已完成 ' +
    done +
    " / " +
    paths.length +
    ' 节</small><hr><h3>今日复习</h3><div class="bar"><div class="nums">' +
    due().length +
    '<small>待复习</small></div><div class="nums">' +
    wrongIds().length +
    '<small>累计错题</small></div><div class="nums">' +
    D.log.length +
    "<small>已作答</small></div></div>" +
    link(
      "practice/" + (due().length ? 2 : 0),
      due().length ? "开始复习" : "随机练习　→",
      'btn blue" style="width:100%;margin-top:20px',
    ) +
    "<hr><h3>常用工具</h3>" +
    join(["trace", "ref", "upload", "lab"], (u, i) =>
      link(
        u,
        I([14, 6, 2, 3][i]) +
          ["执行可视化", "知识速查", "录入个人题目", "C 语言编辑器"][i] +
          I(9),
        "line",
      ),
    ) +
    "<hr><small>语言标准　ISO " +
    D.std.toUpperCase() +
    "<br>学习记录保存在本机浏览器</small>";
}
function read() {
  let id = x + "/" + y,
    c = C[x - 1],
    s = c.s[y],
    k = paths.indexOf(id),
    ids = bank.flatMap((q, i) => (q.c == x && q.s == y ? [i] : [])),
    demo = { 3: 0, 4: 3, 6: 1, 7: 4, 8: 5, 9: 6, 10: 2, 12: 7 }[x] || 0;
  D.last = id;
  D.started = true;
  save();
  art.innerHTML =
    '<div class="eyebrow">CHAPTER ' +
    N(x) +
    "　/　" +
    c.title +
    "</div><h1>" +
    x +
    "." +
    (y + 1) +
    "　" +
    s.h +
    "</h1>" +
    (s.sub ? "<p>" + s.sub + "</p>" : "") +
    (ids.length && !s.deep
      ? '<h3>先预测，再推演</h3><div id="quiz"></div><details><summary>查看原理</summary>' +
        blocksHtml(s.blocks) +
        "</details>"
      : blocksHtml(s.blocks) + '<h2>本章随堂练习</h2><div id="quiz"></div>') +
    '<div class="row">' +
    link("trace/" + demo, "逐步执行 →", "btn") +
    link("practice/3/" + x, "章节测试", "btn") +
    link(
      "lab/" + [0, 8, 8, 2, 14, 20, 32, 26, 29, 38, 44, 43, 50, 3, 22][x - 1],
      "编程实战",
      "btn",
    ) +
    '</div><hr><div class="bar">' +
    (k ? link("read/" + paths[k - 1], "← 上一节") : "") +
    btn(
      D.done[id] ? "已完成 ✓" : "标记完成",
      "D.done[D.last]=!D.done[D.last];if(!D.done[D.last])delete D.done[D.last];save();go()",
    ) +
    (paths[k + 1]
      ? link("read/" + paths[k + 1], "下一节 →", "btn primary")
      : link("exam", "模拟考试")) +
    "</div>";
  side.innerHTML =
    "<h3>本章目录</h3>" +
    join(c.s, (s, i) =>
      link(
        "read/" + x + "/" + i,
        (D.done[x + "/" + i] ? "✓ " : x + "." + (i + 1) + "　") + s.h,
        i == y ? "blue" : "",
      ),
    ) +
    '<hr><h3>个人笔记</h3><textarea placeholder="写下推演过程…" oninput="D.notes[D.last]=value;save()">' +
    E(D.notes[id]) +
    "</textarea>";
  start(ids.length && !s.deep ? ids : byChapter(x));
}
function byChapter(c) {
  return bank.flatMap((q, i) => (q.c == c ? [i] : []));
}
let queue, pos;
function start(ids) {
  queue = ids;
  pos = 0;
  show();
}
function options(q) {
  return q.t == 1
    ? ["对", "错"]
    : q.t == 0
      ? shuffle([q.a, ...q.o.map((a) => a.split(":")[0])])
      : [];
}
function question(i, v = "", exam = false) {
  let q = bank[i],
    opts = options(q),
    change = exam ? 'oninput="answer(this.value)"' : "";
  return (
    "<small>" +
    types[q.t] +
    "　·　Level " +
    [1, 1, 2, 3, 3, 4, 5][q.t] +
    '</small><p style="white-space:pre-wrap">' +
    E(q.q) +
    "</p>" +
    (opts.length
      ? join(
          opts,
          (o) =>
            '<label style="display:block"><input type=radio name="opt" ' +
            change +
            ' value="' +
            E(o) +
            '" ' +
            (v == o ? "checked" : "") +
            "> " +
            E(o) +
            "</label>",
        )
      : '<textarea spellcheck="false" autocomplete="off" id="ans" ' +
        change +
        ' placeholder="输入答案">' +
        E(v) +
        "</textarea>")
  );
}
function grade(i, v) {
  let q = bank[i],
    norm = (s) => s.trim().replace(/\s+/g, " "),
    ok =
      norm(v) == norm(q.a) ||
      ([4, 5].includes(q.t) && v.replace(/\s/g, "") == q.a.replace(/\s/g, "")),
    streak = ok ? (last(i)?.streak || 0) + 1 : 0;
  D.log.push({
    id: i,
    v,
    ok,
    streak,
    time: Date.now(),
    due: Date.now() + day * [1, 3, 7, 14, 30][Math.min(streak, 4)],
  });
  save();
  return ok;
}
function explain(i) {
  let q = bank[i];
  return (
    "<p>参考答案　<b>" +
    E(q.a) +
    "</b></p>" +
    E(q.why) +
    join(q.o || [], (o) => "<p>" + E(o) + "</p>") +
    "<p>" +
    link("read/" + q.c + "/" + q.s, "返回课程 · " + E(q.h)) +
    "</p>"
  );
}
function show() {
  let i = queue[pos],
    el = $("#quiz");
  el.innerHTML =
    i == null
      ? "<p>" +
        (queue.length ? "本组已完成" : "暂无符合条件的题目") +
        "</p>" +
        link("practice", "选择其他练习")
      : '<div class="panel"><small style="float:right">' +
        (pos + 1) +
        " / " +
        queue.length +
        "</small>" +
        question(i) +
        "<p>" +
        btn("提交答案", "submitQ()", "primary") +
        '</p><div id="feedback"></div></div>';
}
function submitQ() {
  let i = queue[pos],
    v = ($("#ans") || $("input[name=opt]:checked"))?.value;
  if (!v?.trim()) return alert("请先作答");
  let ok = grade(i, v);
  document
    .querySelectorAll("#quiz input,#quiz textarea,#quiz button")
    .forEach((e) => (e.disabled = true));
  $("#feedback").innerHTML =
    (ok
      ? '<b class="ok">回答正确</b>'
      : '<b class="bad">答案不符，已加入错题本</b>') +
    explain(i) +
    btn(
      pos + 1 == queue.length ? "完成练习" : "下一题",
      "pos++;show()",
      "primary",
    ) +
    " " +
    (i < coreCount
      ? btn("同考点变式", "queue.splice(pos+1,0,queue[pos]^1);pos++;show()")
      : "");
}
function practice() {
  let modes = [
    "混合章节",
    "只练错题",
    "今日待复习",
    "章节测试",
    "薄弱知识点",
    "随机基础题",
    "高频易错",
    "考前速练",
    "个人题库",
  ];
  art.innerHTML =
    '<h1>专项练习</h1><div class="row">' +
    join(modes, (m, i) =>
      link(
        "practice/" + i + (i == 3 ? "/1" : ""),
        m,
        "btn " + (x == i ? "selected" : ""),
      ),
    ) +
    "</div>" +
    (x == 3
      ? "<select onchange=\"location.hash='practice/3/'+value\">" +
        join(
          C,
          (c, i) =>
            '<option value="' +
            (i + 1) +
            '" ' +
            (i + 1 == y ? "selected" : "") +
            ">" +
            c.title +
            "</option>",
        ) +
        "</select>"
      : "") +
    '<div id="quiz"></div>' +
    link("upload", "＋ 录入个人题目");
  let all = bank.map((_, i) => i),
    w = wrongIds();
  start(
    shuffle(
      [
        all,
        w,
        due(),
        byChapter(y),
        all.filter((i) =>
          w.some((j) => bank[i].h == bank[j].h && !mastered(j)),
        ),
        all.filter((i) => bank[i].t < 3),
        all.filter((i) => [3, 4, 6, 9, 10].includes(bank[i].c)),
        all,
        all.slice(bank.length - D.own.length),
      ][x],
    ).slice(0, x == 7 ? 5 : 1000),
  );
}
function mastered(i) {
  let l = D.log.filter((l) => bank[i].h == bank[l.id].h);
  return (
    new Set(l.filter((r) => r.ok).map((r) => r.id)).size > 1 &&
    l.at(-1).time - l[0].time >= day &&
    l.slice(-2).every((r) => r.ok)
  );
}
function records(w = false) {
  art.innerHTML =
    "<h1>" +
    (w ? "我的错题" : "学习记录") +
    "</h1>" +
    link("practice/1", "只练错题 →") +
    "　" +
    link("settings", "导出数据") +
    "<p>已通过 " +
    Object.keys(D.passed).length +
    " 道编程题　·　笔试 " +
    D.log.length +
    " 次</p>" +
    join(
      w
        ? wrongIds().map((i) => D.log.findLast((l) => l.id == i && !l.ok))
        : D.log.slice().reverse(),
      (l) => {
        let i = l.id;
        return (
          "<details><summary>" +
          E(bank[i].q) +
          "　" +
          (l.ok ? "✓" : "×") +
          "</summary>你的答案　" +
          E(l.v) +
          explain(i) +
          "<small>最近 " +
          new Date(last(i).time).toLocaleString() +
          " · 错 " +
          D.log.filter((r) => r.id == i && !r.ok).length +
          " 次 · " +
          (mastered(i) ? "已巩固" : "复习中") +
          " · 下次 " +
          new Date(last(i).due).toLocaleDateString() +
          "</small><p><select onchange=\"D.notes['r" +
          i +
          "']=value;save()\">" +
          join(
            "选择错因 概念不清 规则遗忘 类型转换错误 运算顺序错误 边界条件错误 执行过程理解错误 语法错误 粗心 其他".split(
              " ",
            ),
            (r) =>
              "<option " +
              (D.notes["r" + i] == r ? "selected" : "") +
              ">" +
              r +
              "</option>",
          ) +
          "</select></p><textarea oninput=\"D.notes['q" +
          i +
          '\']=value;save()" placeholder="复盘笔记">' +
          E(D.notes["q" + i]) +
          "</textarea></details>"
        );
      },
    );
}
function wrong() {
  records(true);
}
