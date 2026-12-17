import { spawnSync } from "node:child_process";

const result = spawnSync("git", ["grep", "-n", "--untracked", "\u2014"], {
  stdio: "inherit",
});
if (result.error || (result.status !== 0 && result.status !== 1)) {
  process.exit(result.status ?? 1);
}
process.exit(result.status === 0 ? 1 : 0); // grep status 0 means matches were found
