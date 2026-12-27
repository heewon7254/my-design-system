import { createRoot } from "react-dom/client";
import { SplitPane } from "./index";

// 원본 노드와 입력값, 연결된 이벤트를 유지한다.
function Content({ element }) {
  return (
    <div
      ref={(host) => {
        if (host) host.append(element);
      }}
    />
  );
}

for (const host of document.querySelectorAll("[data-ds-split-pane]")) {
  if (host.children.length !== 2) continue;
  const [start, end] = host.children;
  const { defaultSize = 40, minSize = 25, maxSize = 65 } = host.dataset;
  createRoot(host).render(
    <SplitPane
      defaultSize={Number(defaultSize)}
      minSize={Number(minSize)}
      maxSize={Number(maxSize)}
    >
      <Content element={start} />
      <Content element={end} />
    </SplitPane>,
  );
}
