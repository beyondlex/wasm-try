# WebAssembly 备忘录

## 1) `wasm-bindgen --target web ...` 这条命令做什么
- 作用：把 Rust 编译出的原始 `.wasm` 转成 **浏览器可直接用** 的 JS + Wasm 组合（JS 胶水代码 + Wasm 二进制）。
- `--target web`：输出浏览器原生 ES Module 版本。
- `--out-dir frontend/pkg`：输出目录，便于静态服务器直接访问。
- `--out-name wasm_demo`：输出文件基础名（`wasm_demo.js` / `wasm_demo_bg.wasm`）。
- `\`：Shell 的换行续写符。

## 2) `_bg` 是什么
- `*_bg.wasm` 是 wasm-bindgen 生成的 **底层 Wasm 二进制**。
- `*.js` 是加载 `_bg.wasm` 并做类型转换/桥接的胶水代码。

## 3) `rustup target add wasm32-unknown-unknown` 做什么
- 给当前 Rust 工具链安装 `wasm32-unknown-unknown` 目标的标准库组件。
- 文件写入到 rustup 管理目录（用户目录），不会改系统目录。

## 4) `cargo install wasm-bindgen-cli` 会新增什么
- 在 `~/.cargo/bin/` 安装 `wasm-bindgen` 可执行文件。
- 在 `~/.cargo/registry/`（以及可能的 `~/.cargo/git/`）新增 crate 索引和源码缓存。

## 5) `wasm-bindgen` 只给 Rust 用吗
- 是的，`wasm-bindgen` 是 **Rust 生态专用** 的 JS/Wasm 绑定工具。
- 其他语言有自己的工具链（例如 C/C++ 常用 Emscripten）。

## 6) Java 能调用 Rust 编译出的 Wasm 吗
- 可以，前提是用 Wasm 运行时（如 GraalWasm、Wasmtime Java 等）加载 `.wasm`。
- **不建议**用 wasm-bindgen 生成的 JS 胶水给 Java 调用；更合适的是直接导出 C ABI 函数。

## 7) ABI 是什么
- ABI = Application Binary Interface，规定二进制层面的调用约定（参数/返回值/内存布局）。
- Rust 导出 `extern "C"` 函数就是使用 C ABI，方便其他语言调用。

## 8) `#[wasm_bindgen]` 宏的作用
- 标记哪些 Rust 函数/类型需要暴露给 JS。
- 自动生成类型转换与 JS 胶水代码的绑定信息。

## 9) 什么时候需要加 `#[wasm_bindgen]`
- 只在 **跨边界** 的函数/结构体/方法上加（要被 JS 直接调用的那一层）。
- 内部逻辑尽量保持普通 Rust，不加宏。

## 10) 浏览器需要加载 `.wasm` 吗
- 需要。`wasm-bindgen` 生成的 `*.js` 会在运行时加载 `*_bg.wasm`。
- `.wasm` 必须能被静态服务器访问到。

## 11) `frontend/pkg/wasm_demo.js` 里的 `wasm` 变量从哪来
- 是模块级变量，在 `init()`（默认导出函数）中加载 `.wasm` 后赋值。
- 先 `await init()`，再调用 `add/greet` 才是安全的。
