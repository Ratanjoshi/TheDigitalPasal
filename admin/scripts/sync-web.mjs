import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const adminDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(adminDir, "dist");
const webDir = path.join(adminDir, "web");

function copyRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

if (!fs.existsSync(distDir)) {
  console.error("dist/ not found — run `pnpm run build` first.");
  process.exit(1);
}

if (fs.existsSync(webDir)) {
  fs.rmSync(webDir, { recursive: true, force: true });
}

copyRecursive(distDir, webDir);
console.log("Synced admin/dist → admin/web");
