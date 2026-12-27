import { Categories } from "../components/common/Listing";
import { useState } from "react";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";
import { Checkbox } from "../components/common/Checkbox";
import forest from "../assets/portal/1441974231531-c6227db76b6e.jpg";
import books from "../assets/portal/1507842217343-583bb7270b66.jpg";
import art from "../assets/portal/1513364776144-60967b0f800f.jpg";
import "./Reservation.css";

const courses = [
  { name: "자연 탐방", short: "탐방", image: forest, tone: "forest" },
  { name: "독서 모임", short: "독서", image: books, tone: "books" },
  { name: "가족 미술 교실", short: "미술", image: art, tone: "art" },
];
export const programs = courses.map((c) => c.name);
const fee = 15000;
const seats = 6;
const won = (n) => n.toLocaleString("ko-KR") + "원";

function Month({ month, today, change }) {
  const year = month.getFullYear(),
    index = month.getMonth();
  const arrow = (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="m12 4-6 6 6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
  return (
    <div className="pt-month">
      <Button
        variant="outline"
        iconOnly
        aria-label="이전 달"
        disabled={month <= today}
        onClick={() => change(new Date(year, index - 1, 1))}
      >
        {arrow}
      </Button>
      <h3 aria-live="polite">
        {year}년 {index + 1}월
      </h3>
      <Button
        variant="outline"
        iconOnly
        aria-label="다음 달"
        onClick={() => change(new Date(year, index + 1, 1))}
      >
        {arrow}
      </Button>
    </div>
  );
}

function Schedule({ month, today, calendar, filter, date, onPick }) {
  const year = month.getFullYear(),
    index = month.getMonth();
  const length = new Date(year, index + 1, 0).getDate();
  const start = month.getDay();
  return (
    <div className="pt-calendar">
      {Array.from("일월화수목금토", (d) => (
        <b key={d}>{d}</b>
      ))}
      {Array.from({ length: Math.ceil((length + start) / 7) * 7 }, (_, i) => {
        const day = i - start + 1;
        if (day < 1 || day > length) return <div key={i} aria-hidden="true" />;
        const value = new Date(year, index, day);
        const label = index + 1 + "월 " + day + "일";
        const closed = value.getDay() === 1;
        const past = value <= today;
        const state = closed ? "휴관" : past ? "종료" : "";
        const available = courses.filter(
          (course, n) => (!filter || filter === course.name) && (day + index + n * 2) % 7 !== 0,
        );
        const current = +value === +today ? "date" : undefined;
        if (!calendar)
          return (
            <button
              type="button"
              key={i}
              disabled={!!state || !available.length}
              aria-label={label + " " + (state || (available.length ? "예약 가능" : "마감"))}
              aria-current={current}
              aria-pressed={date === label}
              onClick={() => onPick(label, filter)}
            >
              {day}
              <small>{state || (available.length ? "가능" : "마감")}</small>
            </button>
          );
        return (
          <div className="schedule-day" key={i} aria-current={current} data-past={past}>
            <strong>{day}</strong>
            {state || !available.length ? (
              <small>{state || "마감"}</small>
            ) : (
              available.map((course) => (
                <button
                  type="button"
                  key={course.name}
                  data-tone={course.tone}
                  aria-label={label + " " + course.name + " 예약"}
                  onClick={() => onPick(label, course.name)}
                >
                  <span>{course.name}</span>
                  <small>{course.short}</small>
                </button>
              ))
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Reservation({ calendar, go, program, choose }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [month, move] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [filter, setFilter] = useState("");
  const [date, pick] = useState("");
  const [time, slot] = useState("");
  const [count, setCount] = useState("1");
  const [done, finish] = useState(false);
  const valid = Number.isInteger(+count) && +count >= 1 && +count <= seats;
  function reset(day = "") {
    pick(day);
    slot("");
    setCount("1");
    finish(false);
  }
  const picker = (
    <div className="reservation-picker">
      <Month
        month={month}
        today={today}
        change={(next) => {
          move(next);
          reset();
        }}
      />
      <Schedule
        month={month}
        today={today}
        calendar={calendar}
        filter={calendar ? filter : program}
        date={date}
        onPick={(day, name) => {
          choose(name);
          reset(day);
          if (calendar) go("booking");
        }}
      />
      <p className="reservation-help">
        {calendar
          ? "프로그램 이름을 선택하면 해당 날짜의 예약 화면으로 이동합니다."
          : "내일부터 예약할 수 있습니다."}{" "}
        매주 월요일은 휴관입니다.
      </p>
    </div>
  );
  if (calendar)
    return (
      <>
        <Categories
          label="프로그램 필터"
          options={["", ...programs]}
          value={filter}
          onChange={setFilter}
        />
        {picker}
      </>
    );
  if (done)
    return (
      <section className="reservation-complete" role="status">
        <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="currentColor" opacity=".12" />
          <path
            d="M18 32l10 10 18-20"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h3>예약 체험 완료</h3>
        <strong>
          {program} · {month.getFullYear()}년 {date} {time}
        </strong>
        <p>
          {count}명 · {won(count * fee)}
          <br />
          실제 예약이나 결제는 진행되지 않습니다.
        </p>
        <Button onClick={() => reset()}>다시 예약</Button>
      </section>
    );
  return (
    <>
      <div className="reservation-courses" role="group" aria-label="체험 프로그램">
        {courses.map((c) => (
          <button
            key={c.name}
            aria-pressed={program === c.name}
            onClick={() => {
              if (program !== c.name) {
                choose(c.name);
                reset();
              }
            }}
          >
            <img src={c.image} alt="" />
            <strong>{c.name}</strong>
            <span aria-hidden="true">{program === c.name ? "✓" : ""}</span>
          </button>
        ))}
      </div>
      <div className="reservation-layout">
        {picker}
        <form
          className="reservation-form"
          key={program + date}
          onSubmit={(e) => {
            e.preventDefault();
            if (time && valid) {
              finish(true);
              window.scrollTo(0, 0);
            }
          }}
        >
          <h3>예약 정보</h3>
          <div className="reservation-selection" aria-live="polite">
            <b>{program}</b>
            {date ? month.getFullYear() + "년 " + date : "달력에서 날짜를 선택해 주세요."}
          </div>
          <fieldset disabled={!date}>
            <legend>회차 선택</legend>
            {["10:00", "14:00"].map((t) => (
              <Button
                key={t}
                aria-pressed={time === t}
                variant={time === t ? "primary" : "outline"}
                onClick={() => slot(t)}
              >
                {t} · {seats}석
              </Button>
            ))}
          </fieldset>
          <div className="pt-row">
            <label>
              신청자
              <Input placeholder="이름 입력" required pattern=".*\S.*" />
            </label>
            <label>
              인원 (최대 {seats}명)
              <Input
                type="number"
                name="count"
                min="1"
                max={seats}
                value={count}
                onChange={(e) => setCount(e.target.value)}
                required
              />
            </label>
          </div>
          <div className="reservation-total">
            <span>1인 {won(fee)}</span>
            <output aria-label="총 금액">{valid ? won(count * fee) : "인원 확인"}</output>
          </div>
          <Checkbox inputProps={{ required: true }}>예약 내용 확인 (필수)</Checkbox>
          <Button size="lg" type="submit" disabled={!time || !valid}>
            예약 신청
          </Button>
        </form>
      </div>
    </>
  );
}
