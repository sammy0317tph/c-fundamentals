function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 极简行内格式：`code`、**加粗**、换行 */
function md(text) {
  let s = escapeHtml(text);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\n/g, "<br>");
  return s;
}

/* ---- C 语法着色（用于静态展示的代码块） ---- */
const KW = new Set([
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "return",
  "goto",
  "sizeof",
  "typedef",
  "struct",
  "union",
  "enum",
  "static",
  "extern",
  "const",
  "volatile",
  "register",
  "auto",
  "signed",
  "unsigned",
  "inline",
  "restrict",
  "_Bool",
]);
const TYPES = new Set([
  "int",
  "char",
  "float",
  "double",
  "short",
  "long",
  "void",
  "FILE",
  "size_t",
  "bool",
  "NULL",
]);
const BUILTINS = new Set([
  "printf",
  "scanf",
  "getchar",
  "putchar",
  "gets",
  "fgets",
  "puts",
  "strlen",
  "strcpy",
  "strncpy",
  "strcmp",
  "strcat",
  "strncat",
  "strlwr",
  "strupr",
  "malloc",
  "calloc",
  "realloc",
  "free",
  "fopen",
  "fclose",
  "fprintf",
  "fscanf",
  "fread",
  "fwrite",
  "fseek",
  "ftell",
  "rewind",
  "feof",
  "ferror",
  "clearerr",
  "atoi",
  "atof",
  "sprintf",
  "sscanf",
  "fputc",
  "fgetc",
  "fputs",
  "abs",
  "fabs",
  "sqrt",
  "pow",
  "exit",
  "main",
]);

const TOKEN_RE =
  /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|^[ \t]*#[ \t]*[A-Za-z]+|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[fFuUlL]*\b|\b[A-Za-z_]\w*\b/gm;

function highlightC(src) {
  const text = String(src ?? "");
  let out = "";
  let last = 0;
  TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = TOKEN_RE.exec(text)) !== null) {
    const tok = m[0];
    out += escapeHtml(text.slice(last, m.index));
    last = m.index + tok.length;
    let cls = "";
    if (/^\/[/*]/.test(tok)) cls = "tok-com";
    else if (/^["']/.test(tok)) cls = "tok-str";
    else if (/^[ \t]*#/.test(tok)) cls = "tok-pre";
    else if (/^\d/.test(tok)) cls = "tok-num";
    else if (KW.has(tok)) cls = "tok-kw";
    else if (TYPES.has(tok)) cls = "tok-type";
    else if (BUILTINS.has(tok)) cls = "tok-fn";
    else if (/^[ \t]*\(/.test(text.slice(last))) cls = "tok-fn";
    out += cls
      ? `<span class="${cls}">${escapeHtml(tok)}</span>`
      : escapeHtml(tok);
  }
  out += escapeHtml(text.slice(last));
  return out;
}
function blockHtml(b) {
  if (b.p) return `<p>${md(b.p)}</p>`;
  if (b.h) return `<h3>${md(b.h)}</h3>`;
  if (b.ul) return `<ul>${b.ul.map((i) => `<li>${md(i)}</li>`).join("")}</ul>`;
  if (b.ol) return `<ol>${b.ol.map((i) => `<li>${md(i)}</li>`).join("")}</ol>`;
  if (b.note) {
    const kind = b.note.kind || "key";
    return `<div class="note ${kind}"><span class="note-title">${md(b.note.title)}</span>${md(b.note.text)}</div>`;
  }
  if (b.table) {
    const head = `<tr>${b.table.head.map((h) => `<th>${md(h)}</th>`).join("")}</tr>`;
    const rows = b.table.rows
      .map((r) => `<tr>${r.map((c) => `<td>${md(c)}</td>`).join("")}</tr>`)
      .join("");
    return `<div class="tbl-scroll"><table><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
  }
  if (b.code) {
    const id = "c" + Math.random().toString(36).slice(2, 9);
    const name = b.code.name ? escapeHtml(b.code.name) : "C 代码";
    const out = b.code.out
      ? `<div class="codeblock out">
           <div class="codeblock-bar"><span class="codeblock-name">运行结果</span></div>
           <pre>${escapeHtml(String(b.code.out))}</pre>
         </div>`
      : "";
    return `<div class="codeblock" data-copy="${id}">
        <div class="codeblock-bar">
          <span class="codeblock-dots"><i></i><i></i><i></i></span>
          <span class="codeblock-name">${name}</span>
          <button class="copy-btn" type="button" data-copy-target="${id}">复制代码</button>
        </div>
        <pre id="${id}">${highlightC(b.code.text)}</pre>
      </div>${out}`;
  }
  return "";
}

function blocksHtml(list) {
  return (list || []).map(blockHtml).join("");
}
