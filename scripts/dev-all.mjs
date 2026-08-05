import { spawn, execSync } from "child_process";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const backendDir = path.resolve(projectRoot, "backend");

// 1. Determine Python executable
let pythonExe = "python";
const venvPath = path.join(backendDir, "venv");
if (fs.existsSync(venvPath)) {
  const winPython = path.join(venvPath, "Scripts", "python.exe");
  const nixPython = path.join(venvPath, "bin", "python");
  if (fs.existsSync(winPython)) {
    pythonExe = winPython;
  } else if (fs.existsSync(nixPython)) {
    pythonExe = nixPython;
  }
}

console.log(`[dev-all] Using Python executable: ${pythonExe}`);

// 2. Start FastAPI Backend
console.log("[dev-all] Starting FastAPI backend on http://127.0.0.1:8000...");
const backendProcess = spawn(
  pythonExe.includes(" ") ? `"${pythonExe}"` : pythonExe,
  ["-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000", "--reload"],
  {
    cwd: backendDir,
    stdio: "inherit",
    shell: true,
  }
);

// 3. Start Next.js Frontend
console.log("[dev-all] Starting Next.js frontend on http://localhost:3001...");
const frontendProcess = spawn(
  "npx",
  ["next", "dev", "-p", "3001"],
  {
    cwd: projectRoot,
    stdio: "inherit",
    shell: true,
  }
);
// Handle exit
const killProcess = (proc) => {
  if (!proc || !proc.pid) return;
  try {
    if (process.platform === "win32") {
      execSync(`taskkill /F /T /PID ${proc.pid}`, { stdio: "ignore" });
    } else {
      proc.kill();
    }
  } catch {
    // Ignore errors during cleanup
  }
};

const cleanup = () => {
  killProcess(backendProcess);
  killProcess(frontendProcess);
  process.exit();
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
backendProcess.on("exit", cleanup);
frontendProcess.on("exit", cleanup);
