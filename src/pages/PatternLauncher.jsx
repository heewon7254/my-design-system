import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Modal } from "../components/common/Modal";
import { Button } from "../components/common/Button";
import { ThemeScope } from "../components/common/ThemeScope";

const sizes = { desktop: [1440, 900], tablet: [768, 1024], mobile: [375, 812] };
const groups = [
  ["scope", "화면 유형", { client: "사용자단", admin: "관리자단" }],
  ["device", "디바이스", { desktop: "Desktop", tablet: "Tablet", mobile: "Mobile" }],
  ["mode", "모드", { light: "Light", dark: "Dark" }],
];

export function PatternLauncher({ settings, onNavigate }) {
  const ref = useRef(null);
  const [blocked, setBlocked] = useState(false);
  function launch(event) {
    event.preventDefault();
    const options = Object.fromEntries(new FormData(event.currentTarget));
    const url = new URL(location.pathname, location.origin);
    url.search = new URLSearchParams({ ...settings, ...options, preview: "patterns" });
    const [width, height] = sizes[options.device];
    const popup = window.open(
      url.href,
      "_blank",
      "popup=yes,resizable=yes,scrollbars=yes,width=" + width + ",height=" + height,
    );
    if (!popup) {
      setBlocked(true);
      return;
    }
    popup.opener = null;
    ref.current.close();
    onNavigate();
  }
  return (
    <>
      <button
        type="button"
        className="nav-link pt-launch"
        aria-haspopup="dialog"
        onClick={() => {
          setBlocked(false);
          ref.current.querySelector("form").reset();
          ref.current.showModal();
        }}
      >
        Patterns / Templates <span aria-hidden="true">↗</span>
      </button>
      {createPortal(
        <ThemeScope scope="client">
          <Modal ref={ref} aria-labelledby="pt-title" className="pt-settings">
            <form onSubmit={launch}>
              <h2 id="pt-title">Patterns / Templates</h2>
              {groups.map(([key, title, options]) => (
                <fieldset key={key}>
                  <legend>{title}</legend>
                  {Object.entries(options).map(([value, label]) => (
                    <label key={value}>
                      <input
                        type="radio"
                        name={key}
                        value={value}
                        defaultChecked={
                          value === (settings[key] === "compare" ? "client" : settings[key])
                        }
                      />
                      {label}
                      {key === "device" && <small>{sizes[value].join(" × ")}</small>}
                    </label>
                  ))}
                </fieldset>
              ))}
              {blocked && (
                <p role="alert">브라우저에서 이 사이트의 팝업을 허용한 뒤 다시 시도해 주세요.</p>
              )}
              <div className="pt-row">
                <Button variant="outline" onClick={() => ref.current.close()}>
                  취소
                </Button>
                <Button type="submit">새 창에서 보기 ↗</Button>
              </div>
            </form>
          </Modal>
        </ThemeScope>,
        document.body,
      )}
    </>
  );
}
