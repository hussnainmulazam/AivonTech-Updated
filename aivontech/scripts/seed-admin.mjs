import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, "..", "..", "backend");
const scriptPath = path.join(backendDir, "scripts", "seed_admin.py");

const candidates = [
  path.join(backendDir, ".venv", "Scripts", "python.exe"),
  path.join(backendDir, ".venv", "bin", "python"),
  "python",
];

const pythonBin = candidates.find((p) => p === "python" || existsSync(p));
const extraArgs = process.argv.slice(2);

const result = spawnSync(pythonBin, [scriptPath, ...extraArgs], {
  cwd: backendDir,
  stdio: "inherit",
});

process.exit(result.status ?? 1);
