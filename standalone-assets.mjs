import { readFileSync } from "node:fs";

const sources = {
  "tokens.css": "src/styles/tokens.css",
  "theme.css": "src/styles/theme.css",
  "theme.js": "src/styles/theme.js",
  "components.js": "src/components/product/LegacyExamples/components.js",
  "forms.js": "src/components/product/Forms/forms.js",
  "feedback.js": "src/components/product/Feedback/feedback.js",
  "layers.js": "src/components/product/Overlays/layers.js",
  "client.js": "src/components/product/ClientBlocks/client.js",
  "admin.js": "src/components/product/AdminTools/admin.js",
  "advanced-forms.js": "src/components/product/AdvancedForms/advanced-forms.js",
  "date-picker.js": "src/components/common/DatePicker/date-picker.js",
};

const vendors = [
  "vendor/flatpickr/flatpickr.js",
  "vendor/flatpickr/ko.js",
  "vendor/flatpickr/flatpickr.min.css",
  "vendor/flatpickr/LICENSE.md",
];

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

// 독립 실행 자산 플러그인 구성
export function standaloneAssets() {
  return {
    name: "standalone-examples",
    // 개발 서버의 예제 자산 경로 연결
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const file = (request.url || "").split("?", 1)[0].slice(1);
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
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "components.css", source: productStyles() });
      for (const [fileName, sourcePath] of [
        ...Object.entries(sources),
        ...vendors.map((file) => [file, file]),
      ]) {
        this.emitFile({ type: "asset", fileName, source: readSource(sourcePath) });
      }
    },
  };
}
