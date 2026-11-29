// Configure production AdMob IDs without changing the source module's exported API.
// IDs are public identifiers; signing passwords must never be written by this script.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateAdmobIds } from "./release-policy.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const ids = Object.fromEntries(["android", "ios"].map((platform) => [platform,
  Object.fromEntries(["app", "banner", "interstitial"].map((kind) => [kind,
    process.env[`ADMOB_${platform.toUpperCase()}_${kind.toUpperCase()}_ID`],
  ])),
]));
const errors = validateAdmobIds(ids);
if (errors.length) {
  console.error(`No files changed:\n${errors.join("\n")}`);
  process.exit(1);
}

const paths = {
  units: resolve(root, "src/lib/native/admob-ids.ts"),
  android: resolve(root, "android/app/src/main/res/values/strings.xml"),
  ios: resolve(root, "ios/release.xcconfig"),
};
let units = readFileSync(paths.units, "utf8");
let android = readFileSync(paths.android, "utf8");
let ios = readFileSync(paths.ios, "utf8");

const productionStart = units.indexOf("const PRODUCTION_IDS = {");
if (productionStart < 0) throw new Error("PRODUCTION_IDS block was not found");
const productionEnd = units.indexOf("\n} as const;", productionStart);
if (productionEnd < 0) throw new Error("PRODUCTION_IDS block is not closed");
let productionBlock = units.slice(productionStart, productionEnd + "\n} as const;".length);
for (const platform of ["android", "ios"]) {
  const block = new RegExp(`(${platform}:\\s*\\{)([\\s\\S]*?)(\\n\\s*\\})`);
  const match = productionBlock.match(block);
  if (!match) throw new Error(`Could not locate ${platform} production IDs`);
  let body = match[2];
  body = body.replace(/banner:\s*"[^"]+"/, `banner: "${ids[platform].banner}"`);
  body = body.replace(/interstitial:\s*"[^"]+"/, `interstitial: "${ids[platform].interstitial}"`);
  productionBlock = productionBlock.replace(match[0], `${match[1]}${body}${match[3]}`);
}
units = units.slice(0, productionStart) + productionBlock + units.slice(productionEnd + "\n} as const;".length);

android = android.replace(/(<string name="admob_app_id">)[^<]+(<\/string>)/, `$1${ids.android.app}$2`);
ios = ios.replace(/^ADMOB_APP_ID\s*=.*$/m, `ADMOB_APP_ID = ${ids.ios.app}`);
if (!android.includes(ids.android.app) || !ios.includes(ids.ios.app)) {
  throw new Error("Could not update native production App IDs; no files written.");
}

writeFileSync(paths.units, units);
writeFileSync(paths.android, android);
writeFileSync(paths.ios, ios);
console.log("Production AdMob IDs configured. Debug builds retain Google test App IDs.");
