# Rust + WebAssembly demo

最小示例：Rust 编译为 Wasm，前端通过 JS 调用导出函数。

## 1) 安装工具链

```bash
# 添加 wasm 编译目标
rustup target add wasm32-unknown-unknown
# 安装 wasm-bindgen CLI 工具
cargo install wasm-bindgen-cli
```

## 2) 构建 Wasm 包

```bash
# 编译生成 .wasm
cargo build --target wasm32-unknown-unknown --release
# 生成可在浏览器使用的 JS/Wasm 绑定（输出到 frontend/pkg）
wasm-bindgen --target web --out-dir frontend/pkg --out-name wasm_demo \
  target/wasm32-unknown-unknown/release/wasm_demo.wasm
```

命令解释（逐项）：
- `wasm-bindgen`：对 `.wasm` 做绑定处理，生成 JS 胶水代码，方便 JS 调用 Rust 导出函数。
- `--target web`：生成浏览器原生 ES Module 版本（可直接在 `<script type="module">` 中使用）。
- `--out-dir frontend/pkg`：输出到 `frontend/pkg/` 目录，便于直接被静态服务器访问。
- `--out-name wasm_demo`：输出文件基础名，例如 `pkg/wasm_demo.js` 和 `pkg/wasm_demo_bg.wasm`。
- 输入路径 `target/wasm32-unknown-unknown/release/wasm_demo.wasm`：Rust 编译出的原始 `.wasm`。
- `\`：Shell 换行续写符，表示下一行仍属于同一条命令。

关于 `_bg`：
- `*_bg.wasm` 是 wasm-bindgen 生成的“底层 Wasm 二进制”文件（`bg` 约定为 background）。
- `*.js` 是加载 `_bg.wasm` 并做类型转换/桥接的胶水代码。

## 3) 运行前端

最简单方式：起一个静态服务器到 `frontend/`。

```bash
# 启动静态服务器
python3 -m http.server --directory frontend 8080
```

然后打开 `http://localhost:8080/`。

## 目录结构

- `src/lib.rs`：Rust 导出函数
- `pkg/`：`wasm-bindgen` 生成的 JS + Wasm（构建后出现）
- `frontend/`：前端示例页面

## 流程图（Mermaid）

```mermaid
flowchart LR
  A[Rust 源码<br/>src/lib.rs] --> B[Cargo 编译<br/>wasm32-unknown-unknown]
  B --> C[原始 Wasm<br/>wasm_demo.wasm]
  C --> D[wasm-bindgen 生成胶水<br/>wasm_demo.js + wasm_demo_bg.wasm]
  D --> E[前端加载 ES Module<br/>import init, { ... }]
  E --> F[init() 加载 _bg.wasm<br/>实例化 Wasm]
  F --> G[JS 调用导出函数<br/>add / greet]
  G --> H[Wasm 执行 Rust 逻辑<br/>返回结果]
```
