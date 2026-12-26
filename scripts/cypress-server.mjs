import { spawnSync } from "node:child_process";
import { closeSync, openSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const env = {
  ...process.env,
  DATABASE_URL: "file:./cypress.db",
  NEXTAUTH_URL: "http://127.0.0.1:3100",
  RESEND_API_KEY: "",
};

function run(moduleName, ...args) {
  const result = spawnSync(process.execPath, [require.resolve(moduleName), ...args], {
    stdio: "inherit",
    env,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// O Prisma 5 no Windows pode falhar se o arquivo SQLite ainda não existir.
closeSync(openSync("prisma/cypress.db", "a"));
run("prisma", "db", "push", "--skip-generate");
run("next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3100");
