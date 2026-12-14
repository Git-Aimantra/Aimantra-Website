/**
 * npm run dev: starts the API (server/, port 4000) and the React site (client/, port 3000)
 * together. The site proxies /api to the API (client/src/setupProxy.js). Ctrl+C stops both.
 */
const { spawn } = require("child_process");
const path = require("path");

const root = path.join(__dirname, "..");
const procs = [
  { name: "api", color: "\x1b[36m", args: ["--prefix", "server", "run", "dev"] },
  { name: "web", color: "\x1b[35m", args: ["--prefix", "client", "start"], env: { BROWSER: process.env.BROWSER || "none" } },
];
const reset = "\x1b[0m";
const children = [];
let stopping = false;

function prefix(p, stream, target) {
  let buf = "";
  stream.on("data", (chunk) => {
    buf += chunk.toString();
    const lines = buf.split(/\r?\n/);
    buf = lines.pop();
    for (const line of lines) target.write(p.color + "[" + p.name + "]" + reset + " " + line + "\n");
  });
}

function stopAll(code) {
  if (stopping) return;
  stopping = true;
  for (const c of children) {
    if (c.exitCode === null) {
      if (process.platform === "win32") spawn("taskkill", ["/pid", String(c.pid), "/t", "/f"], { stdio: "ignore" });
      else c.kill("SIGINT");
    }
  }
  setTimeout(() => process.exit(code || 0), 500);
}

for (const p of procs) {
  const child = spawn(process.platform === "win32" ? "npm.cmd" : "npm", p.args, {
    cwd: root,
    env: { ...process.env, FORCE_COLOR: "1", ...(p.env || {}) },
    shell: process.platform === "win32",
  });
  prefix(p, child.stdout, process.stdout);
  prefix(p, child.stderr, process.stderr);
  child.on("exit", (code) => {
    if (!stopping) {
      console.log(p.color + "[" + p.name + "]" + reset + " exited with code " + code + ", stopping the other process");
      stopAll(code);
    }
  });
  children.push(child);
}

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
