import { defineConfig } from "cypress";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export default defineConfig({
  viewportWidth: 1366,
  viewportHeight: 900,
  e2e: {
    baseUrl: "http://127.0.0.1:3100",
    setupNodeEvents(on, config) {
      if (!config.expose.evidencias && !config.expose.relatorio) return;

      on("before:browser:launch", (browser, options) => {
        if (browser.name === "chrome" && browser.isHeadless) {
          options.args.push("--window-size=1880,1080", "--force-device-scale-factor=1");
        }
        return options;
      });

      on("after:run", (results) => {
        if (!("runs" in results) || !config.screenshotsFolder) return;
        // Publicar só os campos de QA, sem configurações, caminhos locais ou cookies.
        const summary = {
          cypress: results.cypressVersion,
          browser: results.browserName,
          browserVersion: results.browserVersion,
          startedAt: results.startedTestsAt,
          endedAt: results.endedTestsAt,
          durationMs: results.totalDuration,
          passed: results.totalPassed,
          failed: results.totalFailed,
          skipped: results.totalSkipped,
          pending: results.totalPending,
          tests: results.runs.flatMap(({ spec, tests }) =>
            tests.map(({ title, state, duration }) => ({
              spec: spec.relative.replaceAll("\\", "/"),
              title: title.join(" / "),
              state,
              durationMs: duration,
            })),
          ),
        };
        mkdirSync(config.screenshotsFolder, { recursive: true });
        writeFileSync(join(config.screenshotsFolder, "resultado.json"), JSON.stringify(summary, null, 2) + "\n");
      });
    },
  },
});
