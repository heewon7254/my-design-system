import { Children, useLayoutEffect, useRef, useState } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import "./index.css";

// 숫자 크기는 첫 패널의 백분율로 받는다.
export function SplitPane({
  children,
  defaultSize = 40,
  minSize = 25,
  maxSize = 65,
  label = "첫 번째 패널 너비",
  stackAt = 480,
}) {
  const panels = Children.toArray(children);
  const host = useRef(null);
  const [stacked, setStacked] = useState(false);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setStacked(entry.contentRect.width <= stackAt),
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [stackAt]);

  if (panels.length !== 2) throw new Error("SplitPane에는 두 개의 패널이 필요합니다.");
  if (!(0 <= minSize && minSize <= defaultSize && defaultSize <= maxSize && maxSize <= 100)) {
    throw new RangeError(
      "SplitPane의 크기는 0 ≤ minSize ≤ defaultSize ≤ maxSize ≤ 100이어야 합니다.",
    );
  }
  return (
    <div className="ds-split-pane" ref={host} data-stacked={stacked}>
      <Group orientation="horizontal" disabled={stacked}>
        <Panel defaultSize={defaultSize + "%"} minSize={minSize + "%"} maxSize={maxSize + "%"}>
          {panels[0]}
        </Panel>
        <Separator className="ds-split-pane__handle" aria-label={label} disabled={stacked} />
        <Panel>{panels[1]}</Panel>
      </Group>
    </div>
  );
}
