import { ButtonGroup } from "../components/common/ButtonGroup";
import { SearchForm } from "../components/common/Search";
import { ListHeader } from "../components/common/Listing";
import { posts, programs } from "./ClientPatterns";
import { useState, useLayoutEffect, useRef } from "react";
import { Button } from "../components/common/Button";
import { Badge } from "../components/common/Badge";
import { Checkbox } from "../components/common/Checkbox";
import { Table } from "../components/common/Table";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Modal } from "../components/common/Modal";

const statuses = ["대기", "확정", "취소"];
export const seed = ["김하늘", "이서준", "박소라", "최윤아", "강지우", "임준호"].map((name, i) => ({
  id: 106 - i,
  name,
  program: programs[i % programs.length],
  date: "2026-12-" + (21 + i),
  count: 1 + (i % 4),
  status: statuses[[0, 1, 1, 0, 2, 1][i]],
}));
const tag = (status) => (
  <Badge className={"ds-badge--" + { 확정: "success", 취소: "danger", 대기: "warning" }[status]}>
    {status}
  </Badge>
);

function Editor({ row, save, close }) {
  const dialog = useRef(null);
  useLayoutEffect(() => {
    dialog.current.showModal();
  }, []);
  const title = row.id ? "예약 수정" : "예약 등록";
  return (
    <Modal ref={dialog} aria-label={title} onCancel={close}>
      <form
        className="ds-stack"
        onSubmit={(e) => {
          e.preventDefault();
          const fields = Object.fromEntries(new FormData(e.currentTarget));
          save({ ...row, ...fields, count: Number(fields.count) });
        }}
      >
        <h3>{title}</h3>
        <label>
          신청자
          <Input name="name" required pattern=".*\S.*" defaultValue={row.name} />
        </label>
        <label>
          프로그램
          <Input name="program" required pattern=".*\S.*" defaultValue={row.program} />
        </label>
        <div className="pt-row">
          <label>
            체험일
            <Input type="date" required name="date" defaultValue={row.date} />
          </label>
          <label>
            인원
            <Input
              type="number"
              required
              name="count"
              min="1"
              max="20"
              defaultValue={row.count || 1}
            />
          </label>
        </div>
        <label>
          처리 상태
          <Select name="status" defaultValue={row.status}>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </label>
        <div className="pt-row">
          <Button variant="outline" onClick={close}>
            닫기
          </Button>
          <Button type="submit">저장</Button>
        </div>
      </form>
    </Modal>
  );
}

export function Admin({ page, go, rows, setRows }) {
  const [current, setCurrent] = useState(rows[0].id);
  const [editing, edit] = useState(null);
  useLayoutEffect(() => {
    if (page === "popup") edit({});
  }, [page]);
  const [selected, select] = useState([]);
  const [filter, setFilter] = useState({});
  const row = rows.find((r) => r.id === current);
  const visible = rows.filter(
    (r) =>
      (!filter.status || filter.status === r.status) &&
      (!filter.date || filter.date === r.date) &&
      [r.name, r.program, String(r.id)].some((v) => v.includes(filter.query || "")),
  );
  function apply(next) {
    setFilter(next);
    select([]);
  }
  function save(data) {
    const id = data.id || rows[0].id + 1;
    setRows(data.id ? rows.map((r) => (r.id === id ? data : r)) : [{ ...data, id }, ...rows]);
    apply({});
    setCurrent(id);
    edit(null);
    go("detail");
  }
  const actions = (
    <div className="pt-row">
      <Button variant="outline" onClick={() => edit(row)}>
        수정
      </Button>
      <Button onClick={() => edit({})}>등록</Button>
    </div>
  );
  return (
    <>
      {editing && (
        <Editor
          row={editing}
          close={() => {
            edit(null);
            if (page === "popup") go("list");
          }}
          save={save}
        />
      )}
      {page === "dashboard" && (
        <>
          <h3>예약 현황 · 총 {rows.length}건</h3>
          <div className="pt-grid">
            {statuses.map((s) => {
              const items = rows.filter((r) => r.status === s);
              return (
                <button
                  key={s}
                  onClick={() => {
                    apply({ status: s });
                    go("list");
                  }}
                >
                  {tag(s)}
                  <h3>
                    {items.length}건 · {items.reduce((a, r) => a + r.count, 0)}명
                  </h3>
                  <progress aria-label={s} max={rows.length} value={items.length} />
                </button>
              );
            })}
          </div>
          <h3>최근 공지사항</h3>
          <div>
            {posts.slice(0, 3).map(([type, title, body]) => (
              <details key={title}>
                <summary>
                  <Badge>{type}</Badge> {title}
                </summary>
                <p>{body}</p>
              </details>
            ))}
          </div>
          <h3>예약 내역</h3>
        </>
      )}
      {page === "detail" ? (
        <>
          <div className="pt-row">
            <h3>예약 #{row.id}</h3>
            {tag(row.status)}
            {actions}
          </div>
          <Table>
            <tbody>
              {Object.entries({
                신청자: row.name,
                프로그램: row.program,
                체험일: row.date,
                인원: row.count + "명",
              }).map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Button variant="outline" onClick={() => go("list")}>
            목록으로
          </Button>
        </>
      ) : (
        <>
          <SearchForm
            key={JSON.stringify(filter)}
            onSubmit={(e) => {
              e.preventDefault();
              apply(Object.fromEntries(new FormData(e.currentTarget)));
            }}
          >
            <label>
              상태
              <Select name="status" defaultValue={filter.status}>
                <option value="">전체</option>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </label>
            <label>
              체험일
              <Input name="date" type="date" defaultValue={filter.date} />
            </label>
            <label>
              검색어
              <Input
                name="query"
                defaultValue={filter.query}
                placeholder="신청자, 프로그램, 번호"
              />
            </label>
            <Button type="submit">검색</Button>
            <Button
              variant="outline"
              onClick={(e) => {
                e.currentTarget.form.reset();
                apply({});
              }}
            >
              초기화
            </Button>
          </SearchForm>
          <ListHeader count={visible.length} summary={" · " + selected.length + "건 선택"}>
            <ButtonGroup>
              <Button
                variant="outline"
                disabled={!selected.length}
                onClick={() => {
                  setRows(
                    rows.map((r) => (selected.includes(r.id) ? { ...r, status: "확정" } : r)),
                  );
                  select([]);
                }}
              >
                선택 확정
              </Button>
              <Button onClick={() => edit({})}>등록</Button>
            </ButtonGroup>
          </ListHeader>
          <div className="ds-table-wrap">
            <Table aria-label="예약 목록">
              <thead>
                <tr>
                  <th>
                    <Checkbox
                      inputProps={{
                        "aria-label": "전체 선택",
                        disabled: !visible.length,
                        checked: !!visible.length && selected.length === visible.length,
                        onChange: (e) => select(e.target.checked ? visible.map((r) => r.id) : []),
                      }}
                    />
                  </th>
                  {["번호", "신청자", "상태", "프로그램", "체험일", "인원", "관리"].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Checkbox
                        inputProps={{
                          "aria-label": r.name + " 선택",
                          checked: selected.includes(r.id),
                          onChange: (e) =>
                            select(
                              e.target.checked
                                ? [...selected, r.id]
                                : selected.filter((id) => id !== r.id),
                            ),
                        }}
                      />
                    </td>
                    <td>{r.id}</td>
                    <td>
                      <button
                        className="pt-link"
                        onClick={() => {
                          setCurrent(r.id);
                          go("detail");
                        }}
                      >
                        {r.name}
                      </button>
                    </td>
                    <td>{tag(r.status)}</td>
                    <td>{r.program}</td>
                    <td>{r.date}</td>
                    <td>{r.count}명</td>
                    <td>
                      <Button size="sm" variant="outline" onClick={() => edit(r)}>
                        수정
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          {!visible.length && <p role="status">검색 결과가 없습니다.</p>}
        </>
      )}
    </>
  );
}
