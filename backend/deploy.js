const { execSync } = require("child_process");
const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const path = require("path");

const appRoot = path.resolve(__dirname, "..");
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

function run(cmd) {
  return execSync(cmd, { cwd: appRoot, encoding: "utf8", stdio: "pipe" }).trim();
}

router.post("/webhook", (req, res) => {
  try {
    if (!WEBHOOK_SECRET) {
      return res.status(500).send("WEBHOOK_SECRET is not configured");
    }

    const signature = req.headers["x-hub-signature-256"];
    const payload = req.body;
    if (!Buffer.isBuffer(payload)) {
      return res.status(500).send("Webhook requires raw JSON body");
    }

    const expected =
      "sha256=" +
      crypto.createHmac("sha256", WEBHOOK_SECRET).update(payload).digest("hex");

    if (signature !== expected) {
      return res.status(401).send("Unauthorized");
    }

    const deployBranch = process.env.DEPLOY_BRANCH || "main";
    const beforeRev = run("git rev-parse HEAD");

    run(`git fetch origin ${deployBranch}`);
    run(`git reset --hard origin/${deployBranch}`);

    const changedFiles = run(`git diff --name-only ${beforeRev} HEAD`);
    const files = changedFiles ? changedFiles.split("\n").filter(Boolean) : [];

    const adminSourceChanged = files.some(
      (f) => f.startsWith("admin/") && !f.startsWith("admin/web/"),
    );
    const adminWebChanged = files.some((f) => f.startsWith("admin/web/"));

    if (adminSourceChanged && !adminWebChanged) {
      console.log(
        "Admin source changed without pre-built web — CI may still be running. " +
          "Pre-built admin/web will deploy on the next push.",
      );
    } else if (adminWebChanged) {
      console.log("Pre-built admin/web deployed from git — skipping server build.");
    } else if (files.length > 0) {
      console.log("Deployed backend/other changes:", files.join(", "));
    } else {
      console.log("Already up to date.");
    }

    execSync(`touch ${path.join(appRoot, "backend/tmp/restart.txt")}`);
    console.log("Deployed successfully!");
    res.send("Deployed!");
  } catch (err) {
    console.error("Deploy error:", err.message);
    if (err.stdout) console.error(err.stdout.toString());
    if (err.stderr) console.error(err.stderr.toString());
    res.status(500).send(err.message);
  }
});

module.exports = router;
