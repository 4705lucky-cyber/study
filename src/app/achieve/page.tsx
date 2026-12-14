"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2, ChevronDown,
  Clock3, Flame, GraduationCap, LogIn, LogOut, Menu, Plus, Sparkles, Target,
  Timer, Trophy, X,
} from "lucide-react";
import { getAchieveSupabase } from "@/lib/achieve-supabase";
import "./achieve.css";

type StudyTask = { id: string; subject: string; title: string; minutes: number; completed: boolean };
type Grade = { subject: string; score: string };

const defaults: StudyTask[] = [
  { id: "math", subject: "수학", title: "개념 공부 및 문제 5개 풀기", minutes: 30, completed: false },
  { id: "english", subject: "영어", title: "영어 단어 10개 암기", minutes: 25, completed: false },
  { id: "korean", subject: "국어", title: "독해 지문 1개 읽기", minutes: 20, completed: false },
  { id: "science", subject: "과학", title: "핵심 개념 공부하기", minutes: 20, completed: false },
  { id: "social", subject: "사회", title: "핵심 개념 복습하기", minutes: 15, completed: false },
  { id: "review", subject: "복습", title: "오늘 틀린 문제 확인하기", minutes: 10, completed: false },
];
const subjects = ["수학", "영어", "국어", "과학", "사회", "기타"];
const todayKey = () => new Date().toLocaleDateString("sv-SE");

export default function StudyAchievePage() {
  const [tasks, setTasks] = useState<StudyTask[]>(defaults);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("오늘");
  const [newTitle, setNewTitle] = useState("");
  const [newSubject, setNewSubject] = useState("수학");
  const [newMinutes, setNewMinutes] = useState("20");
  const [addOpen, setAddOpen] = useState(false);
  const [note, setNote] = useState("");
  const [seconds, setSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [grades, setGrades] = useState<Grade[]>([
    { subject: "국어", score: "" }, { subject: "수학", score: "" },
    { subject: "영어", score: "" }, { subject: "과학", score: "" }, { subject: "사회", score: "" },
  ]);
  const supabase = useMemo(() => getAchieveSupabase(), []);
  const completed = tasks.filter((task) => task.completed).length;
  const plannedMinutes = tasks.reduce((sum, task) => sum + task.minutes, 0);
  const completedMinutes = tasks.filter((task) => task.completed).reduce((sum, task) => sum + task.minutes, 0);
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const enteredGrades = grades.filter((grade) => grade.score.trim() !== "").map((grade) => Number(grade.score)).filter((score) => gradeIsValid(score));
  const average = enteredGrades.length ? Math.round(enteredGrades.reduce((a, b) => a + b, 0) / enteredGrades.length) : null;
  const dateLabel = new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "long" }).format(new Date());

  function gradeIsValid(score: number) { return Number.isFinite(score) && score >= 0 && score <= 100; }

  const loadTasks = useCallback(async (uid?: string) => {
    if (uid && supabase) {
      const [noteResult, gradeResult] = await Promise.all([
        supabase.from("study_notes").select("content").eq("user_id", uid).eq("note_date", todayKey()).maybeSingle(),
        supabase.from("study_grades").select("subject, score").eq("user_id", uid),
      ]);
      if (!noteResult.error && noteResult.data) setNote(noteResult.data.content);
      if (!gradeResult.error && gradeResult.data?.length) {
        setGrades(["국어", "수학", "영어", "과학", "사회"].map((subject) => {
          const row = gradeResult.data.find((item) => item.subject === subject);
          return { subject, score: row ? String(row.score) : "" };
        }));
      }
      const { data, error } = await supabase.from("study_tasks").select("id, subject, title, minutes, completed").eq("user_id", uid).eq("task_date", todayKey()).order("created_at");
      if (!error && data && data.length) {
        setTasks(data.map((row) => ({ ...row, minutes: Number(row.minutes), completed: Boolean(row.completed) })));
        return;
      }
      if (!error && data && data.length === 0) {
        const seed = defaults.map((task) => ({ user_id: uid, task_date: todayKey(), subject: task.subject, title: task.title, minutes: task.minutes, completed: false }));
        const inserted = await supabase.from("study_tasks").insert(seed).select("id, subject, title, minutes, completed");
        if (!inserted.error && inserted.data) setTasks(inserted.data.map((row) => ({ ...row, minutes: Number(row.minutes), completed: Boolean(row.completed) })));
        return;
      }
    }
    try {
      const saved = localStorage.getItem("study-achieve:" + todayKey());
      if (saved) setTasks(JSON.parse(saved) as StudyTask[]);
      const savedNote = localStorage.getItem("study-achieve-note:" + todayKey());
      if (savedNote) setNote(savedNote);
    } catch { /* Keep the starter checklist if local storage is unavailable. */ }
  }, [supabase]);

  useEffect(() => {
    let alive = true;
    if (!supabase) {
      void loadTasks();
      return;
    }
    void supabase.auth.getUser().then(({ data }) => {
      if (alive) {
        setUserEmail(data.user?.email ?? null);
        void loadTasks(data.user?.id);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      setUserEmail(session?.user?.email ?? null);
      void loadTasks(session?.user?.id);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [loadTasks, supabase]);

  useEffect(() => {
    if (!userEmail) {
      try { localStorage.setItem("study-achieve:" + todayKey(), JSON.stringify(tasks)); } catch { /* Ignore unavailable storage. */ }
    }
  }, [tasks, userEmail]);

  useEffect(() => {
    if (!userEmail) {
      try { localStorage.setItem("study-achieve-note:" + todayKey(), note); } catch { /* Ignore unavailable storage. */ }
    }
  }, [note, userEmail]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) { setTimerRunning(false); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  async function persistTask(task: StudyTask) {
    if (!supabase || !userEmail) return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error } = await supabase.from("study_tasks").upsert({
      id: task.id, user_id: data.user.id, task_date: todayKey(), subject: task.subject,
      title: task.title, minutes: task.minutes, completed: task.completed,
    });
    if (error) setMessage("서버 저장에 실패했어요. Supabase 설정을 확인해 주세요.");
  }

  function toggleTask(id: string) {
    setTasks((current) => current.map((task) => {
      if (task.id !== id) return task;
      const updated = { ...task, completed: !task.completed };
      void persistTask(updated);
      return updated;
    }));
  }

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newTitle.trim()) return;
    const task: StudyTask = { id: crypto.randomUUID(), subject: newSubject, title: newTitle.trim(), minutes: Math.max(5, Number(newMinutes) || 20), completed: false };
    setTasks((current) => [...current, task]);
    await persistTask(task);
    setNewTitle("");
    setAddOpen(false);
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) { setMessage("계정 기능을 사용하려면 먼저 Supabase 환경 변수를 설정해야 해요."); return; }
    setAuthBusy(true); setMessage("");
    const result = register
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setAuthBusy(false);
    if (result.error) setMessage(result.error.message);
    else if (register) setMessage("가입 요청을 보냈어요. 이메일 인증을 완료한 뒤 로그인해 주세요.");
    else { setAuthOpen(false); setPassword(""); }
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setUserEmail(null);
    setTasks(defaults);
    void loadTasks();
  }

  async function saveGrades(next: Grade[]) {
    setGrades(next);
    try { localStorage.setItem("study-achieve-grades", JSON.stringify(next)); } catch { /* Ignore unavailable storage. */ }
    if (supabase && userEmail) {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const rows = next.filter((item) => item.score !== "" && gradeIsValid(Number(item.score))).map((item) => ({
          user_id: data.user!.id, subject: item.subject, score: Number(item.score), updated_at: new Date().toISOString(),
        }));
        if (rows.length) {
          const { error } = await supabase.from("study_grades").upsert(rows, { onConflict: "user_id,subject" });
          if (error) setMessage("성적 저장에 실패했어요. Supabase 설정을 확인해 주세요.");
        }
      }
    }
  }

  async function saveNote(value: string) {
    setNote(value);
    if (supabase && userEmail) {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const { error } = await supabase.from("study_notes").upsert({
          user_id: data.user.id, note_date: todayKey(), content: value, updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,note_date" });
        if (error) setMessage("메모 저장에 실패했어요. Supabase 설정을 확인해 주세요.");
      }
    }
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem("study-achieve-grades");
      if (saved) setGrades(JSON.parse(saved) as Grade[]);
    } catch { /* Keep empty grade fields. */ }
  }, []);

  const timerText = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");

  return (
    <main className="achieve-root">
      <aside className="achieve-sidebar">
        <a className="achieve-brand" href="/achieve"><span className="brand-symbol"><GraduationCap size={22} /></span><span>STUDY <b>ACHIEVE</b></span></a>
        <div className="side-caption">MY WORKSPACE</div>
        {["오늘", "공부 계획", "성적 관리"].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={"side-link " + (activeTab === tab ? "selected" : "")}>
            {tab === "오늘" ? <Activity size={18}/> : tab === "공부 계획" ? <CalendarDays size={18}/> : <Trophy size={18}/>} {tab}
          </button>
        ))}
        <div className="sidebar-bottom-achieve">
          <div className="mini-profile"><div className="profile-avatar">S</div><div><b>{userEmail ? userEmail.split("@")[0] : "게스트 학습자"}</b><small>{userEmail ? "로그인됨" : "체험 모드"}</small></div></div>
          {userEmail ? <button className="side-link" onClick={signOut}><LogOut size={17}/> 로그아웃</button> : <button className="side-link" onClick={() => setAuthOpen(true)}><LogIn size={17}/> 로그인 / 가입</button>}
        </div>
      </aside>

      <section className="achieve-main">
        <header className="achieve-topbar"><div className="mobile-achieve-brand"><GraduationCap size={20}/> STUDY ACHIEVE</div><span className="date-line"><CalendarDays size={15}/> {dateLabel}</span><button className="account-button" onClick={() => userEmail ? void signOut() : setAuthOpen(true)}>{userEmail ? <><LogOut size={16}/> 로그아웃</> : <><LogIn size={16}/> 로그인</>}</button></header>
        <div className="achieve-content">
          <div className="achieve-heading"><div><div className="eyebrow-achieve">YOUR DAILY PROGRESS</div><h1>{activeTab === "오늘" ? "오늘도 한 걸음 성장해요" : activeTab === "공부 계획" ? "오늘의 공부 계획" : "나의 성적 관리"} <span>✦</span></h1><p>작은 목표를 하나씩 완료하며 고등학교 평균 80점을 준비해요.</p></div><button className="primary-action" onClick={() => setAddOpen(true)}><Plus size={17}/> 할 일 추가</button></div>

          {activeTab !== "성적 관리" ? <>
            <section className="hero-achieve">
              <div className="hero-copy"><div className="hero-label"><Sparkles size={14}/> TODAY’S MISSION</div><h2>꾸준함이 실력이 되는 시간</h2><p>오늘 계획한 {tasks.length}개의 공부 미션 중 {completed}개를 완료했어요.</p><div className="hero-progress"><div><span>오늘의 달성률</span><b>{progress}%</b></div><div className="progress-track-achieve"><i style={{ width: progress + "%" }}/></div></div></div>
              <div className="hero-emblem"><div className="emblem-ring"><Target size={43}/></div><strong>{progress}%</strong><small>COMPLETED</small></div>
              <div className="hero-glow"/>
            </section>

            <section className="metric-grid">
              <article className="metric-card"><div className="metric-icon mint"><CheckCircle2 size={19}/></div><span>완료한 공부</span><strong>{completed}<small> / {tasks.length}개</small></strong><p>오늘의 미션 진행 상황</p></article>
              <article className="metric-card"><div className="metric-icon lavender"><Clock3 size={19}/></div><span>완료한 학습 시간</span><strong>{Math.floor(completedMinutes / 60)}<small>시간 {completedMinutes % 60}분</small></strong><p>계획된 {plannedMinutes}분 중</p></article>
              <article className="metric-card"><div className="metric-icon peach"><Flame size={19}/></div><span>오늘의 목표</span><strong>{progress === 100 ? "달성!" : "80"}<small>{progress === 100 ? "멋져요" : "점 목표"}</small></strong><p>고등학교 평균 80점 도전</p></article>
              <article className="metric-card"><div className="metric-icon sky"><Trophy size={19}/></div><span>나의 평균 점수</span><strong>{average ?? "—"}<small>{average === null ? "점수 입력" : "점"}</small></strong><p>입력한 과목 기준</p></article>
            </section>

            <section className="dashboard-columns">
              <article className="surface-card checklist-card"><div className="section-title"><div><h3>오늘의 공부 체크리스트</h3><p>완료한 항목을 체크해 보세요.</p></div><span className="count-pill">{completed}/{tasks.length}</span></div>
                <div className="checklist">{tasks.map((task) => <div className={"check-row " + (task.completed ? "is-complete" : "")} key={task.id}><button className={"round-check " + (task.completed ? "done" : "")} onClick={() => toggleTask(task.id)} aria-label="공부 완료 체크">{task.completed && <Check size={14}/>}</button><div className="check-task-copy"><b>{task.title}</b><span>{task.subject} · {task.minutes}분</span></div><span className="task-state">{task.completed ? "완료" : "예정"}</span></div>)}</div>
                <button className="add-inline" onClick={() => setAddOpen(true)}><Plus size={16}/> 새로운 공부 추가하기</button>
              </article>
              <article className="surface-card focus-card-achieve"><div className="section-title"><div><h3>집중 타이머</h3><p>25분 집중하고 잠깐 쉬어가요.</p></div><Timer size={19}/></div><div className="timer-display">{timerText}</div><div className="timer-subtitle">{timerRunning ? "집중하고 있어요. 잘하고 있어요!" : seconds === 0 ? "한 세션 완료! 수고했어요." : "나만의 집중 시간을 시작해 보세요."}</div><div className="timer-actions"><button className="primary-action" onClick={() => { if (seconds === 0) setSeconds(25 * 60); setTimerRunning(!timerRunning); }}>{timerRunning ? "일시정지" : seconds === 0 ? "다시 시작" : "집중 시작"}</button><button className="reset-timer" onClick={() => { setTimerRunning(false); setSeconds(25 * 60); }}>초기화</button></div></article>
            </section>
            <section className="surface-card note-card"><div className="section-title"><div><h3>오늘의 공부 메모</h3><p>배운 내용이나 내일 다시 볼 부분을 적어 보세요.</p></div><BookOpen size={18}/></div><textarea value={note} onChange={(event) => void saveNote(event.target.value)} placeholder="오늘 새롭게 알게 된 내용은 무엇인가요?"/></section>
          </> : <section className="surface-card grades-card"><div className="section-title"><div><h3>과목별 성적 기록</h3><p>시험 점수를 입력하고 평균 80점 목표에 얼마나 가까워졌는지 확인해요.</p></div><Trophy size={20}/></div><div className="grade-list">{grades.map((grade) => <label className="grade-row" key={grade.subject}><span>{grade.subject}</span><input type="number" min="0" max="100" value={grade.score} placeholder="점수" onChange={(event) => saveGrades(grades.map((item) => item.subject === grade.subject ? { ...item, score: event.target.value } : item))}/><small>점</small></label>)}</div><div className="average-box"><span>입력한 과목 평균</span><strong>{average === null ? "아직 점수가 없어요" : average + "점"}</strong><p>{average === null ? "시험 점수를 입력해 보세요." : average >= 80 ? "목표 평균 80점을 달성했어요!" : "80점까지 " + (80 - average) + "점 더 올려 봐요."}</p></div></section>}

          <footer className="achieve-footer"><span>STUDY ACHIEVE</span><span>오늘의 작은 성취가 내일의 실력이 됩니다.</span></footer>
        </div>
      </section>

      {addOpen && <div className="modal-backdrop" onClick={() => setAddOpen(false)}><form className="achieve-modal" onSubmit={addTask} onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><h3>새 공부 추가</h3><p>오늘의 목표를 구체적으로 적어 보세요.</p></div><button type="button" className="close-modal" onClick={() => setAddOpen(false)}><X size={19}/></button></div><label>공부할 내용<input autoFocus value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="예: 수학 일차함수 문제 풀기" required/></label><div className="form-two"><label>과목<select value={newSubject} onChange={(event) => setNewSubject(event.target.value)}>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label><label>예상 시간(분)<input type="number" min="5" max="240" value={newMinutes} onChange={(event) => setNewMinutes(event.target.value)}/></label></div><button className="primary-action modal-submit" type="submit">공부 추가하기 <ArrowRight size={16}/></button></form></div>}

      {authOpen && <div className="modal-backdrop" onClick={() => { setAuthOpen(false); setMessage(""); }}><form className="achieve-modal auth-modal" onSubmit={submitAuth} onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><div className="eyebrow-achieve">YOUR PERSONAL STUDY SPACE</div><h3>{register ? "새 계정 만들기" : "다시 만나서 반가워요"}</h3><p>로그인하면 여러 기기에서 공부 기록을 이어갈 수 있어요.</p></div><button type="button" className="close-modal" onClick={() => setAuthOpen(false)}><X size={19}/></button></div><label>이메일<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" required/></label><label>비밀번호<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} placeholder="6자 이상" required/></label>{message && <p className="auth-message">{message}</p>}<button className="primary-action modal-submit" type="submit" disabled={authBusy}>{authBusy ? "처리 중..." : register ? "회원가입" : "로그인"}</button><button type="button" className="switch-auth" onClick={() => { setRegister(!register); setMessage(""); }}>{register ? "이미 계정이 있나요? 로그인" : "처음이신가요? 회원가입"}</button>{!supabase && <p className="setup-hint">계정 로그인은 Supabase 연결 후 사용할 수 있어요. 지금은 게스트 모드로 공부 기록을 체험할 수 있습니다.</p>}</form></div>}
      {message && !authOpen && <div className="toast-message">{message}<button onClick={() => setMessage("")}><X size={14}/></button></div>}
    </main>
  );
}
