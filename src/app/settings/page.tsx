"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { CheckCircle2, Database, RotateCcw } from "lucide-react";

export default function SettingsPage() {
  const [message, setMessage] = useState("");

  function resetDashboardTasks() {
    const confirmed = window.confirm("이 브라우저에 저장된 STUDY FLOW 할 일 목록을 기본 상태로 초기화할까요?");
    if (!confirmed) return;
    localStorage.removeItem("study-flow-dashboard-tasks");
    setMessage("할 일 목록을 초기화했어요. 대시보드에서 기본 목록을 확인할 수 있어요.");
  }

  return (
    <AppShell>
      <div className="page-heading">
        <div>
          <div className="eyebrow">PERSONAL SETTINGS</div>
          <h1>설정</h1>
          <p>이 브라우저에서 사용하는 학습 기록을 관리해요.</p>
        </div>
      </div>
      <section className="panel settings-panel">
        <div className="panel-heading">
          <div><h3><Database size={17} /> 저장 방식</h3><p>로그인 없이 현재 브라우저에 기록을 저장합니다.</p></div>
          <CheckCircle2 size={20} color="#2caa7d" />
        </div>
        <p className="settings-description">STUDY FLOW의 할 일은 이 기기의 브라우저 저장 공간에 보관됩니다. 다른 기기와 자동으로 동기화되지 않으며, 브라우저 사이트 데이터를 삭제하면 기록이 사라질 수 있어요.</p>
        <div className="settings-action">
          <div><strong>할 일 목록 초기화</strong><small>저장된 할 일을 기본 예시 목록으로 되돌립니다.</small></div>
          <button className="button button-primary" onClick={resetDashboardTasks} type="button"><RotateCcw size={16} />초기화</button>
        </div>
        {message && <p className="settings-success" role="status">{message}</p>}
      </section>
    </AppShell>
  );
}
