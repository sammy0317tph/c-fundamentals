import { API } from "./compiler.mjs";
onmessage = async ({ data: { code, inputs, std } }) => {
  let out = "",
    results = [];
  try {
    const readBuffer = async (f) => (await fetch(f)).arrayBuffer();
    const create = () =>
      new API({
        readBuffer,
        compileStreaming: async (f) => WebAssembly.compile(await readBuffer(f)),
        cdnUrl: "./bin/",
        hostWrite: (s) => {
          out += s;
          if (out.length > 32000) throw Error("输出超限");
        },
      });
    let api = create();
    await api.compile({
      input: "main.c",
      contents: new TextEncoder().encode(code + "\n"),
      obj: "main.o",
      opt: "0",
      clangFlags: ["-std=" + std, "-Wall", "-pedantic-errors"],
    });
    await api.link("main.o", "main.wasm");
    let mod = await WebAssembly.compile(api.memfs.getFileContents("main.wasm")),
      warnings = out;
    for (let input of inputs) {
      api = create();
      await api.ready;
      out = "";
      api.memfs.stdinStr = Array.from(new TextEncoder().encode(input), (b) =>
        String.fromCharCode(b),
      ).join("");
      api.memfs.stdinStrPos = 0;
      await api.run(mod, "main.wasm");
      results.push(
        new TextDecoder().decode(Uint8Array.from(out, (c) => c.charCodeAt(0))),
      );
    }
    postMessage({ results, warnings });
  } catch (e) {
    postMessage({ error: out + " " + e });
  }
};
