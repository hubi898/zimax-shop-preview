import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const port = String(process.env.PORT || "3000");
const bin = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "node_modules", ".bin", "next");
const child = spawn(bin, ["start", "-H", "0.0.0.0", "-p", port], { stdio: "inherit" });
child.on("exit", (code) => process.exit(code ?? 0));
