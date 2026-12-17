import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Minimal .env parser. Values are only checked, never printed.
function loadEnv(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match) out[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

const env = { ...loadEnv(".env.local"), ...process.env };
const has = (key) => Boolean(env[key] && env[key].trim());

let failures = 0;
let warnings = 0;
const pass = (msg) => console.log(`  ✓ ${msg}`);
const warn = (msg) => {
  warnings += 1;
  console.log(`  ! ${msg}`);
};
const fail = (msg) => {
  failures += 1;
  console.log(`  ✗ ${msg}`);
};

console.log("\nEnvironment variables");
const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SEQUENZY_API_KEY",
  "NEXT_PUBLIC_SITE_URL",
];
for (const key of required) {
  if (has(key)) pass(key);
  else fail(`${key} is missing or empty`);
}

const siteUrl = env.NEXT_PUBLIC_SITE_URL ?? "";
if (has("NEXT_PUBLIC_SITE_URL")) {
  if (siteUrl.startsWith("http://localhost")) {
    warn(
      "NEXT_PUBLIC_SITE_URL is localhost: fine for now, but it must be the real https:// address on Vercel",
    );
  } else if (!siteUrl.startsWith("https://")) {
    fail("NEXT_PUBLIC_SITE_URL must start with https://");
  } else {
    pass("NEXT_PUBLIC_SITE_URL looks production-ready");
  }
}

if (has("SEQUENZY_FROM")) pass("SEQUENZY_FROM");
else warn("SEQUENZY_FROM not set: site emails use Sequenzy's default sender");

if (has("CONTACT_TO_EMAIL")) pass("CONTACT_TO_EMAIL");
else warn("CONTACT_TO_EMAIL not set: alerts go to the address in lib/site.ts");

if (Object.keys(env).some((k) => k.startsWith("RESEND_"))) {
  warn("Old RESEND_* variables are still set: they can be deleted");
}

console.log("\nAssets");
if (existsSync("public/me.jpg")) pass("public/me.jpg");
else fail("public/me.jpg is missing (hero and About portrait)");

if (
  existsSync("lib/site.ts") &&
  /href:\s*"#"/.test(readFileSync("lib/site.ts", "utf8"))
) {
  warn('lib/site.ts still has placeholder links (href: "#")');
}

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, found);
    else if (/\.(ts|tsx)$/.test(name)) found.push(path);
  }
  return found;
}

console.log("\nOpen TODOs in the code");
let todos = 0;
for (const dir of ["app", "components", "lib"]) {
  if (!existsSync(dir)) continue;
  for (const file of walk(dir)) {
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (line.includes("TODO")) {
          todos += 1;
          console.log(`  - ${file}:${i + 1}  ${line.trim()}`);
        }
      });
  }
}
if (todos === 0) pass("none");
else warn(`${todos} TODO(s) to confirm with Unique (listed above)`);

console.log(
  `\n${failures} problem(s), ${warnings} warning(s).${
    failures ? " Fix the problems before deploying." : ""
  }\n`,
);
process.exit(failures ? 1 : 0);
