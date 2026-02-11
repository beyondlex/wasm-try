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

## 12) 前端 Wasm 适合放“状态化逻辑”吗（数据库状态）
- 如果状态是数据库里的业务逻辑状态，**不适合**放在浏览器端 Wasm 中。
- 浏览器无法直接访问数据库，只能通过 API；权限/一致性/并发必须在后端处理。
- 更合理的做法：后端执行状态化逻辑，前端只负责调用 API。

## 13) Wasm 更适合的业务场景（前端/边缘端）
- 计算密集型：图像/视频/音频处理、压缩/解压等。
- 复杂算法：搜索/排序/路径规划/推荐打分/几何计算等。
- 加密与安全：哈希、签名、加解密等（非密钥敏感部分）。
- 文档/格式处理：解析/渲染、格式转换等。
- 解析与编译：DSL/配置解析、语法分析、规则引擎（纯逻辑）。
- 大数据前端处理：CSV/日志批量校验、去重/聚合等。
- 离线/本地化能力：PWA 离线处理、无需联网的计算功能。
- 跨平台复用：同一套计算逻辑在前端/后端/桌面复用。

## 14) 前端 Wasm 会被别人拿走使用吗
- 会。只要下发到浏览器，用户就能下载/复用（和 JS 类似）。
- 二进制不是保密手段，可逆向，只能提高门槛，不能防止拿走。
- 需要保密或依赖数据库状态的逻辑应放在后端执行。

## 15) 服务端运行 Wasm 的优势场景
- 多租户插件系统/不可信代码执行：强隔离、权限受控。
- 跨语言扩展：任意语言编译成 Wasm，统一运行。
- 资源/配额控制：限制 CPU/内存/时间。
- 热加载/热更新：模块替换成本低。
- 边缘/Serverless：分发方便、冷启动快。
- 合规/安全隔离：清晰的边界与审计点。

## 16) 为什么说 Wasm 有隔离性
- 线性内存隔离：只能访问自身线性内存。
- 默认无系统权限：文件/网络等能力需宿主显式提供。
- 指令集受限：不能直接系统调用、缺少任意指针。
- 宿主管控：可限制资源并决定暴露接口。
