import { PortalListing } from "./PortalListing";
import { useState } from "react";
import { Button } from "../components/common/Button";
import { Checkbox } from "../components/common/Checkbox";
import { Input } from "../components/common/Input";
import { Reservation, programs } from "./Reservation";
export { programs };
import { Badge } from "../components/common/Badge";

export const posts = [
  [
    "공지",
    "시설 이용 및 방문 안내",
    "프로그램 시작 10분 전까지 안내 데스크에서 예약 내역을 확인해 주세요.",
  ],
  [
    "모집",
    "주말 가족 프로그램 참가자 모집",
    "가족과 함께하는 프로그램을 신청해 보세요. 예약 캘린더에서 토요일 오후 회차를 선택할 수 있습니다.",
  ],
  [
    "안내",
    "예약 일정 변경 안내",
    "일정 변경은 프로그램 시작 하루 전까지 안내 데스크로 문의해 주세요.",
  ],
  [
    "공지",
    "정기 휴관일 안내",
    "매주 월요일은 장비 점검으로 쉽니다. 예약 가능한 날은 캘린더에서 확인해 주세요.",
  ],
  ["모집", "겨울 독서 모임 참여자 모집", "관심 있는 책을 한 권씩 가져와 함께 이야기를 나눕니다."],
  [
    "안내",
    "프로그램별 준비물 안내",
    "자연 탐방은 편한 신발을 준비해 주세요. 미술 도구는 현장에서 제공합니다.",
  ],
  ["공지", "예약 캘린더 이용 안내", "희망하는 프로그램을 고르고 가능한 날짜를 선택하세요."],
  ["모집", "가족 미술 교실 추가 접수", "오후 회차에 한해 추가 참여자를 모집합니다."],
];

function Account({ signup, go }) {
  const [message, set] = useState("");
  return (
    <form
      className="ds-stack"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget.elements;
        set(
          signup && f.password.value !== f.confirm.value
            ? "비밀번호가 일치하지 않습니다."
            : "입력 확인이 완료되었습니다.",
        );
      }}
    >
      {signup && (
        <label>
          이름
          <Input required />
        </label>
      )}
      <label>
        이메일
        <Input type="email" required placeholder="demo@example.org" />
      </label>
      <label>
        비밀번호
        <Input type="password" name="password" required minLength={8} placeholder="8자 이상" />
      </label>
      {signup ? (
        <>
          <label>
            비밀번호 확인
            <Input type="password" name="confirm" required />
          </label>
          <Checkbox inputProps={{ required: true }}>개인정보 수집·이용 동의 (필수)</Checkbox>
        </>
      ) : null}
      <Button type="submit">{signup ? "회원가입" : "로그인"}</Button>
      <button type="button" className="pt-link" onClick={() => go(signup ? "privacy" : "signup")}>
        {signup ? "개인정보처리방침 보기" : "회원가입"}
      </button>
      <p role="status">{message}</p>
    </form>
  );
}

export function Client({ page, go }) {
  const [post, open] = useState(posts[0]);

  const [program, choose] = useState(programs[0]);

  switch (page) {
    case "board":
    case "post":
      return (
        <PortalListing
          key="board"
          posts={posts}
          selected={page === "post" ? post : null}
          onBack={() => go("board")}
          onSelect={(item) => {
            open(item);
            go("post");
          }}
        />
      );
    case "gallery":
      return (
        <PortalListing
          key="gallery"
          onSelect={(name) => {
            choose(name);
            go("booking");
          }}
        />
      );
    case "faq":
      return [
        ["언제 예약할 수 있나요?", "내일부터 예약할 수 있습니다. 매주 월요일은 휴관입니다."],
        ["체험 비용은 얼마인가요?", "재료비를 포함해 1인 15,000원입니다."],
        ["한 번에 몇 명까지 신청할 수 있나요?", "회차별 최대 6명까지 가능합니다."],
      ].map(([q, a]) => (
        <details key={q} className="ds-accordion portal-faq">
          <summary>
            <span aria-hidden="true">Q</span>
            {q}
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 12h16" />
              <path d="M12 4v16" />
            </svg>
          </summary>
          <div className="ds-accordion__body">
            <span aria-hidden="true">A</span>
            {a}
          </div>
        </details>
      ));
    case "login":
    case "signup":
      return <Account key={page} signup={page === "signup"} go={go} />;
    case "privacy":
      return (
        <>
          <Badge>예시 문서</Badge>
          <h3>1. 처리 목적 및 항목</h3>
          <p>회원 식별과 예약 확인을 위해 이름과 이메일을 입력받는 화면입니다.</p>
          <h3>2. 보관 및 파기</h3>
          <p>이 예제는 입력 정보를 서버에 저장하지 않습니다. 화면을 닫으면 입력값이 사라집니다.</p>
          <h3>3. 정보 제공</h3>
          <p>입력한 정보를 외부에 제공하지 않습니다.</p>
          <Button onClick={() => go("signup")}>회원가입으로</Button>
        </>
      );
    default:
      return (
        <Reservation calendar={page === "calendar"} go={go} program={program} choose={choose} />
      );
  }
}
