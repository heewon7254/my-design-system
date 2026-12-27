import { Chip } from "../../common/Chip";
import { memo } from "react";
import parse, { attributesToProps, domToReact } from "html-react-parser";
import { Avatar } from "../../common/Avatar";
import { Badge } from "../../common/Badge";
import { Breadcrumb } from "../../common/Breadcrumb";
import { Button } from "../../common/Button";
import { Card } from "../../common/Card";
import { Checkbox } from "../../common/Checkbox";
import { DatePicker } from "../../common/DatePicker";
import { Form } from "../../common/Form";
import { Input } from "../../common/Input";
import { Link } from "../../common/Link";
import { Loading } from "../../common/Loading";
import { Modal } from "../../common/Modal";
import { Pagination } from "../../common/Pagination";
import { Select } from "../../common/Select";
import { ListHeader } from "../../common/Listing";
import { Switch } from "../../common/Switch";
import { Tab } from "../../common/Tab";
import { Table } from "../../common/Table";
import { Textarea } from "../../common/Textarea";
import { Toast } from "../../common/Toast";

import { SplitLayout } from "../../common/SplitLayout";

// 빌드 후에도 함수 이름에 의존하지 않고 공개된 export 이름을 사용한다.
export const componentNames = new Map(
  Object.entries({
    Avatar,
    Badge,
    Breadcrumb,
    Button,
    Card,
    Checkbox,
    Chip,
    DatePicker,
    Form,
    Input,
    Link,
    Loading,
    Modal,
    Pagination,
    Select,
    ListHeader,
    Switch,
    Tab,
    Table,
    Textarea,
    Toast,
    SplitLayout,
  }).map(([name, component]) => [component, name]),
);

const components = {
  "ds-split": SplitLayout,
  "ds-avatar": Avatar,
  "ds-badge": Badge,
  "ds-breadcrumb": Breadcrumb,
  "ds-button": Button,
  "ds-card": Card,
  "ds-check": Checkbox,
  "ds-form": Form,
  "ds-input": Input,
  "ds-layer": Modal,
  "ds-link": Link,
  "ds-pagination": Pagination,
  "ds-select": Select,
  "ds-spinner": Loading,
  "ds-switch": Switch,
  "ds-tab": Tab,
  "ds-table": Table,
  "ds-toast": Toast,
};

// 공용 컴포넌트로 예제 렌더링
export function exampleElements(markup) {
  const options = {
    // HTML 요소를 컴포넌트로 변환
    replace(node) {
      if (node.name === "button" && Object.hasOwn(node.attribs, "data-af-choice")) {
        return <Chip data-af-choice="" selected={node.attribs["aria-pressed"] === "true"}>{domToReact(node.children, options)}</Chip>;
      }
      if (node.attribs?.class === "ds-list-header" && node.attribs["data-initial-count"]) {
        return <ListHeader count={Number(node.attribs["data-initial-count"])} />;
      }
      if (node.name === "input" && Object.hasOwn(node.attribs || {}, "data-af-datepicker")) {
        const { className, ...props } = attributesToProps(node.attribs, node.name);
        return (
          <DatePicker
            {...props}
            className={className
              ?.split(/\s+/)
              .filter((name) => name !== "ds-input")
              .join(" ")}
          />
        );
      }
      if (node.name === "option" && Object.hasOwn(node.attribs || {}, "selected")) {
        const { selected, ...props } = attributesToProps(node.attribs, node.name);
        return <option {...props}>{domToReact(node.children, options)}</option>;
      }
      const classNames = node.attribs?.class?.split(/\s+/);
      const base = classNames?.find((name) => Object.hasOwn(components, name));
      if (!base) return;
      const Component = node.name === "textarea" ? Textarea : components[base];
      const { className, autoFocus, ...props } = attributesToProps(node.attribs, node.name);
      const remaining = classNames.filter((name) => name !== base).join(" ");
      if (Component === SplitLayout) {
        const ratio = parseFloat(props.style?.["--ds-split-start"] || "40");
        return (
          <SplitLayout ratio={ratio} className={remaining}>
            {domToReact(node.children, options)}
          </SplitLayout>
        );
      }
      if (node.name === "input") {
        // 네이티브 대화상자가 열릴 때 브라우저가 autofocus 속성으로 초점을 정합니다.
        const focusRef = autoFocus
          ? (element) => element?.setAttribute("autofocus", "")
          : undefined;
        return <Component {...props} ref={focusRef} className={remaining} />;
      }
      if (Component === Textarea) {
        const initialText = node.children.map((child) => child.data || "").join("");
        return <Textarea {...props} className={remaining} defaultValue={initialText} />;
      }
      if (Component === Select) {
        const choices = node.children.flatMap((child) =>
          child.name === "optgroup" ? child.children : [child],
        );
        const selected = choices
          .filter((choice) => choice.name === "option" && Object.hasOwn(choice.attribs, "selected"))
          .map(
            (choice) =>
              choice.attribs.value ?? choice.children.map((child) => child.data || "").join(""),
          );
        const initialValue = props.multiple ? selected : selected[0];
        return (
          <Select {...props} className={remaining} defaultValue={initialValue}>
            {domToReact(node.children, options)}
          </Select>
        );
      }
      return (
        <Component
          {...(Component === Checkbox || Component === Form ? {} : { as: node.name })}
          {...props}
          className={remaining}
        >
          {domToReact(node.children, options)}
        </Component>
      );
    },
  };
  return parse(markup, options);
}

export const CommonExample = memo(function CommonExample({ markup }) {
  return exampleElements(markup);
});
