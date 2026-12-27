import { readFileSync } from "node:fs";
import { build } from "vite";
import { fileURLToPath } from "node:url";

const sources = {
  "tokens.css": "src/styles/tokens.css",
  "theme.css": "src/styles/theme.css",
  "theme.js": "src/styles/theme.js",
  "components.js": "src/components/product/LegacyExamples/components.js",
  "chip.js": "src/components/common/Chip/chip.js",
  "search-example.js": "src/content/search-example.js",
  "forms.js": "src/components/product/Forms/forms.js",
  "feedback.js": "src/components/product/Feedback/feedback.js",
  "layers.js": "src/components/product/Overlays/layers.js",
  "client.js": "src/components/product/ClientBlocks/client.js",
  "admin.js": "src/components/product/AdminTools/admin.js",
  "advanced-forms.js": "src/components/product/AdvancedForms/advanced-forms.js",
};

const bundles = {
  "split-pane.js": ["SplitPane/standalone.jsx", "DSSplitPane"],
  "date-picker.js": ["DatePicker/date-picker.js", "DSDatePickerBundle"],
};

// 정적 자산 원본 읽기
function readSource(path) {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

// 독립 실행용 공용 CSS 결합
function productStyles() {
  return ["product.css", "common.css"]
    .map((file) => {
      const entry = new URL("./src/styles/" + file, import.meta.url);
      return readFileSync(entry, "utf8").replace(/^@import "([^"]+)";$/gm, (_, path) =>
        readFileSync(new URL(path, entry), "utf8"),
      );
    })
    .join("\n");
}

// React가 없는 HTML에서도 같은 패널 구현을 사용할 수 있는 독립 번들
async function standaloneScript([entry, name]) {
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: "error",
    oxc: { jsx: { development: false } },
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(
          new URL("./src/components/common/" + entry, import.meta.url),
        ),
        formats: ["iife"],
        name,
      },
    },
  });
  return (Array.isArray(result) ? result[0] : result).output.find((file) => file.type === "chunk")
    .code;
}

// 독립 실행 자산 플러그인 구성
export function standaloneAssets() {
  return {
    name: "standalone-examples",
    // 개발 서버의 예제 자산 경로 연결
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const file = (request.url || "").split("?", 1)[0].slice(1);
        if (Object.hasOwn(bundles, file) && ["GET", "HEAD"].includes(request.method)) {
          response.setHeader("Content-Type", "text/javascript; charset=utf-8");
          if (request.method === "HEAD") return response.end();
          return standaloneScript(bundles[file]).then((code) => response.end(code), next);
        }
        if (file !== "components.css" && !Object.hasOwn(sources, file)) return next();
        if (!["GET", "HEAD"].includes(request.method)) return next();
        response.setHeader(
          "Content-Type",
          file.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8",
        );
        if (request.method === "HEAD") return response.end();
        response.end(file === "components.css" ? productStyles() : readSource(sources[file]));
      });
    },
    // 배포 예제에 정적 자산 포함
    async generateBundle() {
      for (const [fileName, bundle] of Object.entries(bundles)) {
        this.emitFile({ type: "asset", fileName, source: await standaloneScript(bundle) });
      }
      this.emitFile({ type: "asset", fileName: "components.css", source: productStyles() });
      for (const [fileName, sourcePath] of Object.entries(sources)) {
        this.emitFile({ type: "asset", fileName, source: readSource(sourcePath) });
      }
    },
  };
}
