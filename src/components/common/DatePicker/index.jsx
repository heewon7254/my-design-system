import "../../../../vendor/flatpickr/flatpickr.min.css";
import "../../../../vendor/flatpickr/flatpickr.js";
import "../../../../vendor/flatpickr/ko.js";
import "./date-picker.js";
import "./index.css";
import { useLayoutEffect, useRef } from "react";
import { Input } from "../Input";

// 공용 날짜 입력과 달력 연결
export function DatePicker(props) {
  const field = useRef(null);
  useLayoutEffect(() => {
    const root = field.current.closest(".ds-field") || field.current.parentElement;
    window.DSDatePicker.init(root);
    return () => queueMicrotask(window.DSDatePicker.pruneDetached);
  }, []);

  return <Input {...props} ref={field} type="text" data-af-datepicker="" />;
}
