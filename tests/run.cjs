const { spawn } = require("node:child_process");
const { readdirSync } = require("node:fs");
const { join } = require("node:path");

// 브라우저 테스트 실행
function run(file, url) {
  return new Promise((resolve, reject) => {
    const test = spawn(process.execPath, [join(__dirname, file)], {
      env: { ...process.env, DOCS_URL: url },
      stdio: "inherit",
    });
    test.on("error", reject);
    test.on("exit", (code) => {
      if (code !== 0) console.error("Failed:", file);
      resolve(code === 0);
    });
  });
}

// 서버 준비 및 브라우저 테스트 실행
async function main() {
  let server;
  let url = process.env.DOCS_URL;
  if (!url) {
    const { createServer } = await import("vite");
    server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
    await server.listen();
    url = server.resolvedUrls.local[0] + "index.html";
  }
  try {
    const tests = readdirSync(__dirname).filter(
      (file) => file.endsWith(".cjs") && !["run.cjs", "read-standalone-html.cjs"].includes(file),
    );
    for (let start = 0; start < tests.length; start += 3) {
      const results = await Promise.all(
        tests.slice(start, start + 3).map((file) => run(file, url)),
      );
      if (results.includes(false)) process.exitCode = 1;
    }
  } finally {
    await server?.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
