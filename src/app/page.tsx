"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight, BookOpen, CalendarDays, Check, Clock3, Flame, Plus,
  Sparkles, Target, X,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";

type StudyTask = {
  id: number;
  title: string;
  subject: string;
  time: string;
  done: boolean;
};

const initialTasks: StudyTask[] = [
  { id: 1, title: "수학 문제집 3단원 풀기", subject: "수학", time: "오늘 · 오후 6:00", done: false },
  { id: 2, title: "영어 단어 30개 암기", subject: "영어", time: "오늘 · 오후 7:30", done: false },
  { id: 3, title: "과학 보고서 초안 작성", subject: "과학", time: "내일 · 오후 11:00", done: true },
];

const weeklyHours = [
  { day: "월", height: 42, value: "1.5h" },
  { day: "화", height: 68, value: "2.4h" },
  { day: "수", height: 52, value: "1.8h" },
  { day: "목", height: 84, value: "3.0h" },
  { day: "금", height: 60, value: "2.1h" },
  { day: "토", height: 96, value: "3.5h" },
  { day: "일", height: 30, value: "1.0h" },
];
const previousWeekHours = [
  { day: "월", height: 35, value: "1.2h" },
  { day: "화", height: 48, value: "1.7h" },
  { day: "수", height: 62, value: "2.2h" },
  { day: "목", height: 44, value: "1.6h" },
  { day: "금", height: 73, value: "2.6h" },
  { day: "토", height: 86, value: "3.1h" },
  { day: "일", height: 25, value: "0.9h" },
];

export default function HomePage() {
  const [tasks, setTasks] = useState<StudyTask[]>(initialTasks);
  const [hydrated, setHydrated] = useState(false);
  const [showAllTasks, setShowAllTasks] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSubject, setNewSubject] = useState("수학");
  const [newTime, setNewTime] = useState("오늘 · 오후 6:00");
  const [showPreviousWeek, setShowPreviousWeek] = useState(false);
  const [seconds, setSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const completed = useMemo(() => tasks.filter((task) => task.done).length, [tasks]);
  const today = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric", month: "long", day: "numeric", weekday: "long",
  }).format(new Date());
  const chartData = showPreviousWeek ? previousWeekHours : weeklyHours;
  const timerText = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("study-flow-dashboard-tasks");
      if (saved) setTasks(JSON.parse(saved) as StudyTask[]);
    } catch {
      // Use the starter tasks if browser storage is unavailable.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("study-flow-dashboard-tasks", JSON.stringify(tasks));
    } catch {
      // Browser storage may be disabled or full.
    }
  }, [tasks, hydrated]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  useEffect(() => {
    if (seconds === 0 && timerRunning) setTimerRunning(false);
  }, [seconds, timerRunning]);

  function toggleTask(id: number) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  }

  function openAddTask() {
    setNewTitle("");
    setModalOpen(true);
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newTitle.trim()) return;
    const task: StudyTask = {
      id: Date.now(),
      title: newTitle.trim(),
      subject: newSubject,
      time: newTime.trim() || "오늘",
      done: false,
    };
    setTasks((current) => [...current, task]);
    setShowAllTasks(true);
    setModalOpen(false);
  }

  function toggleTimer() {
    if (seconds === 0) setSeconds(25 * 60);
    setTimerRunning((running) => !running);
  }

  function resetTimer() {
    setTimerRunning(false);
    setSeconds(25 * 60);
  }

  return (
    <AppShell>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{today}</div>
          <h1>오늘도 좋은 하루예요 <span>👋</span></h1>
          <p>작은 계획이 모여 큰 성장을 만들어요. 오늘의 목표를 확인해 보세요.</p>
        </div>
        <button className="button button-primary" onClick={openAddTask} type="button">
          <Plus size={17} />새 일정 추가
        </button>
      </div>

      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="banner-kicker"><Sparkles size={14} /> YOUR DAILY FLOW</span>
          <h2>오늘의 흐름을<br />만들어 볼까요?</h2>
          <p>해야 할 일을 하나씩 완료하며 나만의 페이스를 찾아보세요.</p>
          <button className="button button-light" onClick={toggleTimer} type="button">
            {timerRunning ? "집중 일시정지" : seconds === 0 ? "다시 집중하기" : "집중 시작하기"}
            <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="banner-orbit orbit-one" aria-hidden="true" />
        <div className="banner-orbit orbit-two" aria-hidden="true" />
        <div className="banner-decoration" aria-hidden="true"><BookOpen size={42} strokeWidth={1.2} /></div>
      </section>

      <section className="stats-grid" aria-label="오늘의 요약">
        <article className="stat-card">
          <div className="stat-icon blue"><Check size={19} /></div>
          <div className="stat-label">오늘 완료한 과제</div>
          <div className="stat-value">{completed}<small> / {tasks.length}개</small></div>
          <div className="stat-foot">차근차근 진행하고 있어요</div>
        </article>
        <article className="stat-card">
          <div className="stat-icon violet"><Clock3 size={19} /></div>
          <div className="stat-label">집중 타이머</div>
          <div className="stat-value">{timerText}</div>
          <div className="stat-foot">{timerRunning ? "집중 중이에요" : "25분 집중에 도전해요"}</div>
        </article>
        <article className="stat-card">
          <div className="stat-icon orange"><Flame size={19} /></div>
          <div className="stat-label">연속 학습 일수</div>
          <div className="stat-value">4<small>일</small></div>
          <div className="stat-foot">꾸준함이 실력이 돼요</div>
        </article>
        <article className="stat-card">
          <div className="stat-icon green"><Target size={19} /></div>
          <div className="stat-label">주간 목표 달성률</div>
          <div className="stat-value">72<small>%</small></div>
          <div className="progress-track"><span style={{ width: "72%" }} /></div>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel tasks-panel" id="today-tasks">
          <div className="panel-heading">
            <div><h3>오늘의 할 일</h3><p>오늘 계획한 일을 확인해 보세요.</p></div>
            <button className="text-button" onClick={() => setShowAllTasks((value) => !value)} type="button" aria-expanded={showAllTasks}>
              {showAllTasks ? "간단히 보기" : "전체 보기"} <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="task-list">
            {(showAllTasks ? tasks : tasks.slice(0, 3)).map((task) => (
              <div className={`task-row ${task.done ? "task-done" : ""}`} key={task.id}>
                <button className={`task-check ${task.done ? "checked" : ""}`} onClick={() => toggleTask(task.id)} aria-label={task.done ? "완료 취소" : "과제 완료"} type="button">
                  {task.done && <Check size={14} />}
                </button>
                <div className="task-main"><strong>{task.title}</strong><span>{task.time}</span></div>
                <span className="subject-tag">{task.subject}</span>
              </div>
            ))}
          </div>
          <button className="add-task-button" onClick={openAddTask} type="button"><Plus size={16} />새로운 할 일 추가</button>
        </article>

        <article className="panel weekly-panel" id="weekly-progress">
          <div className="panel-heading">
            <div><h3>이번 주 학습 시간</h3><p>하루하루 쌓이는 나의 집중 기록</p></div>
            <button className="period-button" onClick={() => setShowPreviousWeek((value) => !value)} type="button" aria-pressed={showPreviousWeek}>
              {showPreviousWeek ? "지난 주" : "이번 주"} <CalendarDays size={14} />
            </button>
          </div>
          <div className="weekly-total">{showPreviousWeek ? "13" : "15"}<span>시간 {showPreviousWeek ? "20" : "18"}분</span></div>
          <div className="chart-area">
            {chartData.map((item) => (
              <div className="chart-column" key={item.day} title={item.value}>
                <div className="chart-bar-wrap"><div className="chart-bar" style={{ height: item.height + "%" }} /></div>
                <span>{item.day}</span>
              </div>
            ))}
          </div>
          <div className="chart-caption"><span className="chart-dot" />일별 집중 시간</div>
        </article>
      </section>

      <section className="bottom-grid">
        <article className="panel schedule-panel" id="upcoming-schedule">
          <div className="panel-heading"><div><h3>다가오는 일정</h3><p>놓치지 말아야 할 중요한 일정</p></div><CalendarDays size={19} className="muted-icon" /></div>
          <div className="schedule-item"><div className="date-chip"><b>25</b><span>11월</span></div><div><strong>영어 단어 테스트</strong><span>오전 10:00 · 영어</span></div><span className="event-dot blue-dot" /></div>
          <div className="schedule-item"><div className="date-chip"><b>27</b><span>11월</span></div><div><strong>수학 과제 제출</strong><span>오후 11:59 · 수학</span></div><span className="event-dot orange-dot" /></div>
          <button className="add-task-button" onClick={openAddTask} type="button"><Plus size={16} />일정 추가하기</button>
        </article>
        <article className="focus-card" id="focus-timer">
          <div className="focus-card-top"><span><Clock3 size={15} /> FOCUS TIME</span><span className="live-dot" /></div>
          <h3>집중할 준비가<br />되었나요?</h3>
          <p>{timerRunning ? "집중 중이에요. 조금만 더 힘내요!" : "짧은 집중부터 시작해 보세요."}</p>
          <div className="focus-time">{timerText}</div>
          <div className="focus-controls">
            <button className="button button-light" onClick={toggleTimer} type="button">
              {timerRunning ? "일시정지" : seconds === 0 ? "다시 시작" : "타이머 시작하기"} <ArrowUpRight size={16} />
            </button>
            <button className="timer-reset" onClick={resetTimer} type="button">초기화</button>
          </div>
        </article>
      </section>

      <footer className="demo-note">공부 기록과 할 일은 현재 브라우저에 자동 저장됩니다.</footer>

      {modalOpen && (
        <div className="dashboard-modal-backdrop" onClick={() => setModalOpen(false)}>
          <form className="dashboard-modal" onSubmit={addTask} onClick={(event) => event.stopPropagation()}>
            <div className="dashboard-modal-heading">
              <div><h2>새 일정 추가</h2><p>오늘 할 공부나 기억할 일정을 등록해 보세요.</p></div>
              <button type="button" className="dashboard-modal-close" onClick={() => setModalOpen(false)} aria-label="닫기"><X size={20} /></button>
            </div>
            <label>할 일 제목
              <input autoFocus value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="예: 수학 문제집 2단원 풀기" required maxLength={80} />
            </label>
            <div className="dashboard-modal-fields">
              <label>과목
                <select value={newSubject} onChange={(event) => setNewSubject(event.target.value)}>
                  {["수학", "영어", "국어", "과학", "사회", "기타"].map((subject) => <option key={subject}>{subject}</option>)}
                </select>
              </label>
              <label>시간
                <input value={newTime} onChange={(event) => setNewTime(event.target.value)} placeholder="예: 오늘 · 오후 8:00" maxLength={40} />
              </label>
            </div>
            <button className="button button-primary dashboard-modal-submit" type="submit"><Plus size={17} />추가하기</button>
          </form>
        </div>
      )}
    </AppShell>
  );
}
