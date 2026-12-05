const fs = require("fs");
const path = require("path");

function loadDotEnvIfPresent(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    const val = line.slice(eqIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function cleanValue(raw) {
  if (typeof raw !== "string") return "";
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

loadDotEnvIfPresent(path.resolve(process.cwd(), ".env"));

const requiredKeys = ["GEMINI_API_KEY", "SUPABASE_URL", "SUPABASE_ANON_KEY"];
const envPayload = {};
const missing = [];

for (const key of requiredKeys) {
  const cleaned = cleanValue(process.env[key]);
  if (!cleaned) {
    missing.push(key);
  } else {
    envPayload[key] = cleaned;
  }
}

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

const outputPath = path.resolve(process.cwd(), "env.js");
const fileContents = `window.CMD_AI_ENV = ${JSON.stringify(envPayload, null, 2)};\n`;

fs.writeFileSync(outputPath, fileContents, "utf8");
console.log(`Generated ${outputPath} successfully.`);