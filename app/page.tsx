"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, ArrowUpRight, Bot, Check, ChevronDown, CircleHelp, Clock3, Command, Compass, FileText, Globe2, LockKeyhole, Menu, MoreHorizontal, Plus, Search, Send, Settings2, ShieldCheck, Sparkles, Workflow, X } from "lucide-react";

type Task = { id: number; title: string; status: "Running" | "Awaiting approval" | "Completed"; agent: string };
const startingTasks: Task[] = [
  { id: 1, title: "Prepare market research brief", status: "Running", agent: "Research Agent" },
  { id: 2, title: "Draft supplier outreach email", status: "Awaiting approval", agent: "Communication Agent" },
  { id: 3, title: "Organise project requirements", status: "Completed", agent: "Planner Agent" }
];
const agents = [
  { name: "Orchestrator", detail: "Plans and coordinates tasks", icon: Command, state: "Online" },
  { name: "Research", detail: "Finds and analyses information", icon: Compass, state: "Online" },
  { name: "Browser", detail: "Works with approved websites", icon: Globe2, state: "Standby" },
  { name: "Communications", detail: "Prepares messages for review", icon: Send, state: "Standby" }
];

export default function Home() {
  const [goal, setGoal] = useState("");
  const [tasks, setTasks] = useState(startingTasks);
  const [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  function submitGoal() {
    if (!goal.trim()) return;
    setTasks(current => [{ id: Date.now(), title: goal.trim(), status: "Running", agent: "Orchestrator" }, ...current]);
    setGoal("");
    setNotice("Goal added to the local prototype queue.");
  }
  function approve(id: number) {
    setTasks(current => current.map(task => task.id === id ? { ...task, status: "Completed" } : task));
    setNotice("Approval recorded in this prototype. No external action was performed.");
  }
  const running = tasks.filter(t => t.status === "Running").length;
  const waiting = tasks.filter(t => t.status === "Awaiting approval").length;
  const done = tasks.filter(t => t.status === "Completed").length;
  return <main className="shell">
    <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><div><b>AURA</b><small>INTELLIGENCE SYSTEM</small></div><button className="mobile-close" onClick={() => setMenuOpen(false)}><X size={18}/></button></div>
      <div className="workspace"><div className="workspace-avatar">A</div><div><b>Personal workspace</b><small>Prototype environment</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div><nav>
        <a className="nav-item active"><Command size={17}/> Overview</a><a className="nav-item"><Workflow size={17}/> Tasks <span className="nav-count">{tasks.length}</span></a><a className="nav-item"><Bot size={17}/> Agent team</a><a className="nav-item"><ShieldCheck size={17}/> Approvals <span className="dot"/></a><a className="nav-item"><Activity size={17}/> Activity</a>
      </nav>
      <div className="nav-label second-label">PREFERENCES</div><nav><a className="nav-item"><Settings2 size={17}/> Settings</a><a className="nav-item"><CircleHelp size={17}/> Help centre</a></nav>
      <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Bot size={16}/></div><b>Prototype mode</b><p>Connect an AI provider and backend to enable live execution.</p><div className="plan-progress"><span/></div><small>Development stage 01 / 06</small></div><div className="profile"><div className="profile-avatar">A</div><div><b>Workspace owner</b><small>Personal account</small></div><MoreHorizontal size={18}/></div></div>
    </aside>
    <section className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>Overview</b></div><div className="top-actions"><button className="icon-btn"><Search size={17}/></button><button className="icon-btn"><CircleHelp size={17}/></button><div className="top-avatar">A</div></div><Link href="/login" style={{color:"#b6aaff",fontSize:11,textDecoration:"none",border:"1px solid #35304d",padding:"8px 12px",borderRadius:8}}>Sign in</Link></header>
      <div className="content">
        <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR AI COMMAND CENTRE</div><h1>Good to see you.</h1><p className="subheading">What would you like AURA to work on today?</p></div><button className="date-pill"><Clock3 size={14}/> Personal workspace <ChevronDown size={14}/></button></div>
        <section className="hero-card"><div className="hero-content"><div className="hero-kicker"><Sparkles size={14}/> AURA ORCHESTRATOR</div><h2>Turn your goals into<br/><span>coordinated action.</span></h2><p>Describe an outcome. AURA will help break it into steps and coordinate the right agents.</p><div className="goal-box"><textarea value={goal} onChange={e => setGoal(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submitGoal(); } }} placeholder="Describe a goal for AURA..."/><button onClick={submitGoal} disabled={!goal.trim()}>Plan task <ArrowUpRight size={17}/></button></div><div className="hero-foot"><span><LockKeyhole size={12}/> You stay in control of external actions</span><span>Press Enter to submit</span></div></div><div className="hero-visual"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="core"><Sparkles size={32}/></div><div className="satellite sat-a"><Bot size={17}/></div><div className="satellite sat-b"><Globe2 size={17}/></div><div className="satellite sat-c"><FileText size={17}/></div></div></section>
        {notice && <div className="notice"><Check size={15}/>{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
        <div className="section-heading"><div><h3>Workspace pulse</h3><p>A quick look at what is happening across your workspace.</p></div><button className="text-button">View activity <ArrowUpRight size={14}/></button></div>
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-top"><span>Active tasks</span><span className="stat-icon purple"><Workflow size={17}/></span></div><div className="stat-number">{String(running).padStart(2,"0")}</div><small>Local prototype queue</small></div>
          <div className="stat-card"><div className="stat-top"><span>Awaiting approval</span><span className="stat-icon amber"><ShieldCheck size={17}/></span></div><div className="stat-number">{String(waiting).padStart(2,"0")}</div><small>Actions requiring review</small></div>
          <div className="stat-card"><div className="stat-top"><span>Available agents</span><span className="stat-icon blue"><Bot size={17}/></span></div><div className="stat-number">04</div><small>2 online · 2 on standby</small></div>
          <div className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon green"><Check size={17}/></span></div><div className="stat-number">{String(done).padStart(2,"0")}</div><small>Prototype records</small></div>
        </div>
        <div className="lower-grid"><section className="panel"><div className="panel-heading"><div><h3>Recent tasks</h3><p>Track your agents' work in one place.</p></div><MoreHorizontal size={19}/></div><div className="task-list">{tasks.slice(0,6).map(task => <div className="task-row" key={task.id}><div className="task-symbol"><FileText size={17}/></div><div className="task-info"><b>{task.title}</b><small>{task.agent}</small></div><div className={`status status-${task.status.toLowerCase().replaceAll(" ","-")}`}><i/>{task.status}</div>{task.status === "Awaiting approval" && <button className="approve-btn" onClick={() => approve(task.id)}>Review</button>}</div>)}</div><button className="panel-link">Open task manager <ArrowUpRight size={14}/></button></section>
        <section className="panel"><div className="panel-heading"><div><h3>Agent team</h3><p>Your specialised AI workforce.</p></div><span className="team-count">04 AGENTS</span></div><div className="agent-list">{agents.map(agent => { const Icon = agent.icon; return <div className="agent-row" key={agent.name}><div className="agent-icon"><Icon size={17}/></div><div className="agent-info"><b>{agent.name}</b><small>{agent.detail}</small></div><span className={`agent-state ${agent.state === "Online" ? "online" : ""}`}><i/>{agent.state}</span></div>; })}</div><button className="panel-link">Manage agents <ArrowUpRight size={14}/></button></section></div>
        <div className="safety-note"><ShieldCheck size={17}/><div><b>You're in control</b><p>This is a frontend prototype. Tasks and approvals are simulated locally; no emails are sent and no external websites are operated.</p></div><button onClick={() => setNotice("Safety information is included in the project README.")}><X size={15}/></button></div>
        <footer>© 2026 AURA Intelligence <span>BUILT FOR CONTROLLED AUTONOMY</span></footer>
      </div>
    </section>
  </main>;
}
