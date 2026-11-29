import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const archiveRoot = "/tmp/tayebat-release";
const archivePath = `${archiveRoot}/App.xcarchive`;
const exportPath = `${archiveRoot}/export`;

if (process.platform !== "darwin") {
  console.error("An iOS archive requires macOS with Xcode and the iOS SDK.");
  process.exit(1);
}

if (!process.env["IOS_DEVELOPMENT_TEAM"]) {
  console.error("IOS_DEVELOPMENT_TEAM is missing.");
  process.exit(1);
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run(process.execPath, ["scripts/check-mobile-release.mjs", "ios"]);
run(process.execPath, ["scripts/build-mobile.mjs", "--ads-mode=production"]);
run("bunx", ["cap", "sync", "ios"]);
mkdirSync(archiveRoot, { recursive: true });
run("xcodebuild", [
  "-project", "ios/App/App.xcodeproj",
  "-scheme", "App",
  "-configuration", "Release",
  "-destination", "generic/platform=iOS",
  "-archivePath", archivePath,
  `DEVELOPMENT_TEAM=${process.env["IOS_DEVELOPMENT_TEAM"]}`,
  "archive",
]);
run("xcodebuild", [
  "-exportArchive",
  "-archivePath", archivePath,
  "-exportOptionsPlist", "ios/ExportOptions.plist",
  "-exportPath", exportPath,
]);
console.log(`Archive and local IPA export completed in ${archiveRoot}. Nothing was uploaded.`);
