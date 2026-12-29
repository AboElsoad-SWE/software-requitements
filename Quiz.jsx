"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  Layers,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  BookOpen,
  HardDrive,
  RotateCcw,
  X,
  CheckCircle2,
  XCircle,
  UserRound,
  Undo2,
  FileText,
  ArrowLeft,
} from "lucide-react";
import bank from "./bank.json";
import { groupQuestions, representative, isAvailable } from "./groups";
import Books from "./Books";
import { Example, answerTitle } from "./Example";
// Keep the original ordering solely to interpret older saved question numbers.
const { items: archive, papers } = bank;
const items = archive.filter(isAvailable);
const groups = groupQuestions(items);
const previousGroups = groupQuestions(archive);
const originalGroups = groupQuestions(archive, { legacy: true });
const appearances = new Map(groups.flatMap((g) => g.map((q) => [q.id, g])));
function source(q) {
  const [year, name, academic] = papers[q.paper];
  return (
    (year === "Essays" ? "Essay bank" : year + " (" + academic + ")") +
    " · " +
    name +
    " · Q" +
    q.num +
    " · PDF p. " +
    q.page
  );
}
const tabs = ["All questions", 2026, 2025, 2024, 2023, "Essays", "Bookmarks"];
const defaults = { tab: tabs[0], paper: "", positions: {}, responses: {} };
const storage = "swe131.practice.1";
function Sketch({ lines, save }) {
  const current = useRef(null);
  function draw(e, start) {
    const b = e.currentTarget.getBoundingClientRect();
    const point =
      Math.round(((e.clientX - b.left) * 800) / b.width) +
      "," +
      Math.round(((e.clientY - b.top) * 400) / b.height);
    if (start) {
      e.currentTarget.setPointerCapture(e.pointerId);
      current.current = [...lines, point];
    } else if (current.current) {
      let a = current.current;
      a[a.length - 1] += " " + point;
      current.current = [...a];
    }
    if (current.current) save(current.current);
  }
  return (
    <>
      <svg
        aria-label="Drawing area"
        className="pad"
        viewBox="0 0 800 400"
        onPointerDown={(e) => draw(e, true)}
        onPointerMove={(e) => draw(e, false)}
        onLostPointerCapture={() => (current.current = null)}
      >
        {lines.map((l, i) => (
          <polyline
            key={i}
            points={l}
            stroke="#223448"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <button disabled={!lines.length} onClick={() => save(lines.slice(0, -1))}>
        <Undo2 /> Undo stroke
      </button>
    </>
  );
}
const has = (a) => !!(a?.value?.trim() || a?.lines?.length);
function status(x, a) {
  if (!x.options && a?.checked) return a.rating || "revealed";
  return !a?.checked
    ? has(a)
      ? "draft"
      : ""
    : !x.answer || x.answer === "?"
      ? "review"
      : a.value === x.answer
        ? "right"
        : "wrong";
}
export default function Quiz() {
  const [db, set] = useState({
    person: "Student",
    people: { Student: defaults },
  });
  const [ready, init] = useState(false),
    [error, warn] = useState(false),
    [modal, show] = useState(""),
    [offset, shift] = useState(null);
  const feedback = useRef(),
    dialog = useRef(),
    card = useRef();
  useEffect(() => {
    try {
      const data = localStorage.getItem(storage);
      if (data) set(JSON.parse(data));
    } catch {
      warn(true);
    }
    init(true);
  }, []);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
  }, [modal]);
  const { person, people } = db,
    s = people[person],
    { tab, paper, positions, responses: r } = s;
  function write(next) {
    try {
      // Preserve newer responses from other tabs and untouched profiles.
      const saved = JSON.parse(localStorage.getItem(storage) || "null");
      if (saved) {
        const name = next.person;
        const prior = db.people[name];
        const changed = next.people[name];
        const current = Object.hasOwn(saved.people, name)
          ? saved.people[name]
          : null;
        const responses = { ...current?.responses };
        for (const [id, response] of Object.entries(changed.responses)) {
          if (response !== prior?.responses[id]) responses[id] = response;
        }
        next.people = {
          ...saved.people,
          [name]: { ...current, ...changed, responses },
        };
      }
      localStorage.setItem(storage, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
    set(next);
  }
  function patch(values) {
    write({ ...db, people: { ...people, [person]: { ...s, ...values } } });
  }
  function select(t, p = "") {
    patch({ tab: t, paper: p });
    shift(null);
  }
  const matchesTab = (x) =>
    tab === tabs[0] ||
    papers[x.paper][0] === tab ||
    (tab === "Bookmarks" && r[x.id]?.star);
  const pool = items.filter(matchesTab);
  const bookmarkCount = items.filter((q) => r[q.id]?.star).length;
  const all = tab === tabs[0] && !paper;
  const essays = tab === "Essays" || papers[paper]?.[0] === "Essays";
  const filtered = pool.filter((x) => !paper || x.paper === paper);
  const activeGroups = all ? groups : essays ? groupQuestions(filtered) : null;
  const list = activeGroups
      ? activeGroups.map((g) => representative(g, r))
      : filtered,
    size = list.length,
    view = paper || tab,
    key = "lecture:" + view;
  function resume() {
    if (positions[key] != null) return positions[key];
    const oldItems = archive.filter(
      (q) => matchesTab(q) && (!paper || q.paper === paper),
    );
    const groupedIndex = positions["grouped:" + view];
    let oldList = oldItems,
      index = positions[view] ?? 0;
    if (activeGroups && groupedIndex != null) {
      oldList = (all ? previousGroups : groupQuestions(oldItems)).map(
        (g) => g[0],
      );
      index = groupedIndex;
    } else if (all && positions.uniqueQuestions != null) {
      oldList = originalGroups.map((g) => g[0]);
      index = positions.uniqueQuestions;
    }
    // When a saved prompt is hidden, resume at the next available one.
    const target = oldList.slice(index).find(isAvailable);
    if (!target) return Math.max(0, size - 1);
    return activeGroups
      ? activeGroups.findIndex((g) => g.includes(target))
      : list.indexOf(target);
  }
  const i = Math.max(0, Math.min(resume(), size - 1)),
    x = list[i],
    a = r[x?.id] || {},
    otherSources =
      activeGroups && x ? appearances.get(x.id).filter((q) => q.id !== x) : [];
  function update(v) {
    patch({
      responses: {
        ...r,
        [x.id]: {
          ...a,
          ...(!x.options && v.checked === false ? { rating: undefined } : {}),
          ...v,
          ...("star" in v ? {} : { attemptedAt: Date.now() }),
        },
      },
    });
  }
  function reveal() {
    update({ checked: true });
    if (!x.options)
      requestAnimationFrame(() =>
        feedback.current?.scrollIntoView({ block: "nearest" }),
      );
  }
  function go(j) {
    shift(null);
    patch({ positions: { ...positions, [key]: j } });
    show("");
    if (card.current?.getBoundingClientRect().top < 0 || innerWidth < 780)
      card.current?.scrollIntoView({ block: "start" });
  }
  const count = (k) => list.filter((q) => status(q, r[q.id]) === k).length;
  const good = count("right"),
    bad = count("wrong"),
    rated = list.filter(
      (q) => !q.options && r[q.id]?.checked && r[q.id]?.rating,
    ).length,
    done = good + bad + count("review"),
    pct = Math.floor((100 * done) / (size || 1));
  const start = Math.min(
    offset ?? Math.floor(i / 20) * 20,
    Math.floor(Math.max(0, size - 1) / 20) * 20,
  );
  const state = x && status(x, a),
    graded = x?.answer && x.answer !== "?";
  function switchTo(name) {
    if (!name) return;
    write({
      person: name,
      people: {
        ...people,
        [name]: Object.hasOwn(people, name) ? people[name] : defaults,
      },
    });
    show("");
    shift(null);
  }
  function reset() {
    if (
      !confirm(
        "Clear your answers for these " +
          size +
          " questions in every view? Bookmarks will stay.",
      )
    )
      return;
    const next = { ...r };
    for (const q of filtered) next[q.id] = { star: r[q.id]?.star };
    patch({ responses: next, positions: { ...positions, [key]: 0 } });
    shift(null);
    show("");
  }
  return (
    <>
      <header>
        <div className="wrap row">
          <strong className="brand">
            <span className="logo">
              <Layers />
            </span>
            Studydeck
          </strong>
          <span className="code">SWE131</span>
          <span className={"saved " + (error ? "err" : "")}>
            <HardDrive />
            {error ? "Unable to save" : "Saved locally"}
          </span>
          <button className="person" onClick={() => show("Profiles")}>
            <b>{person[0].toUpperCase()}</b>
            <span>{person}</span>
            <ChevronDown />
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="hero row">
          <div>
            <div className="label">EXAM PRACTICE</div>
            <h1>Software Requirements Analysis</h1>
            <p>
              {groups.length} unique questions <span>·</span> 7 exam papers{" "}
              <span>·</span> 8 lecture files
            </p>
          </div>
          <Books />
        </div>
        <nav>
          {tabs.map((t) => (
            <button
              key={t}
              className={tab === t ? "active" : ""}
              onClick={() => select(t)}
            >
              {t === tabs[0] ? (
                <Layers />
              ) : t === "Bookmarks" ? (
                <Bookmark />
              ) : null}
              {t}
              {t === "Bookmarks" && bookmarkCount > 0
                ? " (" + bookmarkCount + ")"
                : ""}
            </button>
          ))}
        </nav>
        {ready && size > 0 ? (
          <div className="layout">
            <article ref={card}>
              <div className="row top">
                <strong className="num">
                  Question {i + 1} <span>of {size}</span>
                </strong>
                <span className="kind">{x.kind}</span>
                <button
                  className={"star " + (a.star ? "marked" : "")}
                  aria-label={a.star ? "Remove bookmark" : "Bookmark question"}
                  title={a.star ? "Remove bookmark" : "Bookmark question"}
                  onClick={() => update({ star: !a.star })}
                >
                  <Bookmark fill={a.star ? "currentColor" : "none"} />
                </button>
              </div>
              <h2>{x.q}</h2>
              <div className="source">
                <FileText />
                {source(x)}
              </div>
              {otherSources.length > 0 && (
                <details key={x.id} className="appearances">
                  <summary>
                    Also appears in {otherSources.length} other{" "}
                    {otherSources.length === 1 ? "place" : "places"}
                  </summary>
                  {otherSources.map((q) => (
                    <div key={q.id}>
                      {source(q)}
                      {q.kind === "Diagram" && " — " + q.q}
                    </div>
                  ))}
                </details>
              )}
              {x.options ? (
                <div className="choices">
                  {x.options.map((opt, j) => {
                    const letter = "ABCD"[j],
                      chosen = a.value === letter;
                    return (
                      <button
                        key={letter}
                        aria-pressed={chosen}
                        disabled={a.checked}
                        className={
                          "choice " +
                          (chosen ? "chosen " : "") +
                          (a.checked && graded
                            ? x.answer === letter
                              ? "right"
                              : chosen
                                ? "wrong"
                                : ""
                            : "")
                        }
                        onClick={() => update({ value: letter })}
                      >
                        <b>{letter}</b>
                        {opt}
                        {a.checked && x.answer === letter ? (
                          <Check />
                        ) : chosen && state === "wrong" ? (
                          <X />
                        ) : (
                          <i />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <>
                  {x.kind === "Diagram" && (
                    <Sketch
                      key={x.id}
                      lines={a.lines || []}
                      save={(lines) => update({ lines, checked: false })}
                    />
                  )}
                  <textarea
                    aria-label="Your response"
                    rows={x.kind === "Scientific term" ? 2 : 3}
                    value={a.value || ""}
                    placeholder={
                      x.kind === "Scientific term"
                        ? "Write the scientific term…"
                        : x.kind === "Diagram"
                          ? "Add notes or describe your diagram…"
                          : "Write your answer or answer in your head…"
                    }
                    onChange={(e) =>
                      update({ value: e.target.value, checked: false })
                    }
                  />
                </>
              )}
              {a.checked && (
                <section
                  ref={feedback}
                  className={"feedback " + state}
                  aria-live="polite"
                >
                  <strong>
                    {graded
                      ? state === "right"
                        ? "Correct!"
                        : "Correct answer · " +
                          x.answer +
                          " — " +
                          x.options["ABCD".indexOf(x.answer)]
                      : x.options
                        ? "No confirmed answer"
                        : answerTitle(x)}
                  </strong>
                  <p>{x.why}</p>
                  {x.kind === "Diagram" && <Example question={x} />}
                  {x.ref && (
                    <small>
                      <BookOpen />
                      {x.ref}
                    </small>
                  )}
                  {!x.options ? (
                    <div className="self-mark">
                      <strong>
                        {a.rating
                          ? a.rating === "right"
                            ? "Marked correct"
                            : "Marked incorrect"
                          : "Did you get it right?"}
                      </strong>
                      <div>
                        <button
                          className="yes"
                          aria-pressed={a.rating === "right"}
                          onClick={() => update({ rating: "right" })}
                        >
                          <CheckCircle2 />I got it right
                        </button>
                        <button
                          className="no"
                          aria-pressed={a.rating === "wrong"}
                          onClick={() => update({ rating: "wrong" })}
                        >
                          <XCircle />I got it wrong
                        </button>
                      </div>
                    </div>
                  ) : (
                    !graded && <small>Excluded from automatic scoring</small>
                  )}
                  <button
                    onClick={() =>
                      update({
                        checked: false,
                        value: x.options ? "" : a.value,
                      })
                    }
                  >
                    <RotateCcw />
                    Try again
                  </button>
                </section>
              )}
              <div className="actions row">
                <button disabled={!i} onClick={() => go(i - 1)}>
                  <ArrowLeft />
                  Previous
                </button>
                {!a.checked && (
                  <button
                    className="skip"
                    onClick={() => (i + 1 < size ? go(i + 1) : show("Results"))}
                  >
                    {i + 1 < size ? "Skip" : "Results"}
                  </button>
                )}
                <button
                  className="primary"
                  disabled={!a.checked && !!x.options && !has(a)}
                  onClick={() =>
                    !a.checked
                      ? reveal()
                      : i + 1 < size
                        ? go(i + 1)
                        : show("Results")
                  }
                >
                  {a.checked
                    ? i + 1 < size
                      ? "Next question"
                      : "Results"
                    : !x.options
                      ? "Show answer"
                      : graded
                        ? "Check answer"
                        : "Review notes"}
                  <ArrowRight />
                </button>
              </div>
            </article>
            <aside>
              <div className="row">
                <h3>Your progress</h3>
                <strong className="pct">{pct}%</strong>
              </div>
              <div className="bar">
                <div style={{ width: pct + "%" }} />
              </div>
              <div className="row progress">
                <span>
                  {done} of {size} reviewed
                </span>
                <button onClick={() => show("Results")}>Results</button>
              </div>
              <div className="stats row">
                <span>
                  <CheckCircle2 />
                  {good} correct
                </span>
                <span>
                  <XCircle />
                  {bad} incorrect
                </span>
              </div>
              <div className="row">
                <h3>Questions</h3>
                <div className="arrows row">
                  <button
                    aria-label="Earlier questions"
                    disabled={!start}
                    onClick={() => shift(start - 20)}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    aria-label="Later questions"
                    disabled={start + 20 >= size}
                    onClick={() => shift(start + 20)}
                  >
                    <ChevronRight />
                  </button>
                </div>
              </div>
              {tab !== "Bookmarks" && (
                <select
                  aria-label="Choose paper"
                  value={paper}
                  onChange={(e) => select(tab, e.target.value)}
                >
                  <option value="">
                    All {tab === "Essays" ? "sections" : "papers"}
                  </option>
                  {[...new Set(pool.map((q) => q.paper))].map((c) => (
                    <option key={c} value={c}>
                      {papers[c][0]} · {papers[c][1]}
                    </option>
                  ))}
                </select>
              )}
              <div className="grid">
                {list.slice(start, start + 20).map((q, j) => (
                  <button
                    key={q.id}
                    title={q.q}
                    aria-current={i === start + j ? "step" : undefined}
                    className={status(q, r[q.id])}
                    onClick={() => go(start + j)}
                  >
                    {start + j + 1}
                    {r[q.id]?.star && <em />}
                  </button>
                ))}
              </div>
              <button className="restart" onClick={reset}>
                <RotateCcw />
                Reset progress
              </button>
            </aside>
          </div>
        ) : ready ? (
          <article className="empty">
            <Bookmark />
            <h3>No bookmarks yet</h3>
            <p>Use the bookmark on a question to save it here.</p>
            <button className="primary" onClick={() => select(tabs[0])}>
              All questions
            </button>
          </article>
        ) : (
          <p>Opening your questions…</p>
        )}
        <footer>
          Progress stays in this browser on this device. Switch profiles to
          share a device.
        </footer>
      </main>
      {modal && (
        <dialog ref={dialog} onCancel={() => show("")}>
          <div className="row">
            <h3>{modal}</h3>
            <button
              className="close"
              aria-label="Close"
              onClick={() => show("")}
            >
              <X />
            </button>
          </div>
          {modal === "Profiles" ? (
            <>
              <p>
                Each profile has separate answers and bookmarks in this browser.
              </p>
              {Object.keys(people).map((n) => (
                <button key={n} className="profile" onClick={() => switchTo(n)}>
                  <UserRound />
                  {n}
                  {n === person && <Check />}
                </button>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  switchTo(e.target.elements.student.value.trim());
                }}
              >
                <input
                  name="student"
                  required
                  maxLength="24"
                  placeholder="New profile name"
                  aria-label="New profile name"
                />
                <button className="primary">Add profile</button>
              </form>
            </>
          ) : (
            <>
              <p>
                {good} correct · {bad} incorrect · {count("review")} ungraded
              </p>
              <h2>
                {good + bad
                  ? Math.round((good * 100) / (good + bad)) + "% accuracy"
                  : "No scored answers yet"}
              </h2>
              <p>
                Accuracy includes {good + bad - rated} graded multiple-choice
                answers and {rated} essays you marked. Revealing an answer alone
                does not count.
              </p>
              {["wrong", "unfinished"].map((v, j) => {
                const idx = list.findIndex((q) =>
                  j
                    ? !r[q.id]?.checked || status(q, r[q.id]) === "revealed"
                    : status(q, r[q.id]) === v,
                );
                return (
                  idx >= 0 && (
                    <button key={v} className="profile" onClick={() => go(idx)}>
                      {j ? "Continue unfinished questions" : "Review mistakes"}
                      <ArrowRight />
                    </button>
                  )
                );
              })}
              <button onClick={reset}>
                <RotateCcw />
                Reset progress
              </button>
            </>
          )}
        </dialog>
      )}
    </>
  );
}
