import init, { add, greet } from "./pkg/wasm_demo.js";

async function run() {
  await init();

  const sumEl = document.getElementById("sum");
  sumEl.textContent = `add(20, 22) = ${add(20, 22)}`;

  const out = document.getElementById("out");
  const btn = document.getElementById("btn");
  const name = document.getElementById("name");

  btn.addEventListener("click", () => {
    const value = name.value.trim() || "anonymous";
    out.textContent = greet(value);
  });
}

run();
