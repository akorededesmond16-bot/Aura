"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import { Activity, ArrowUpRight, Bot, Check, CircleHelp, Clock3, Command, Compass, FileText, Globe2, LockKeyhole, LogOut, Menu, Search, Send, Settings2, ShieldCheck, Sparkles, Workflow, X } from "lucide-react";

type Task = { id: string; title: string; status: string; created_at: string };
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [goal, setGoal] = useState("");
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  const refreshTasks = useCallback(async (id: string) => {
    if (!supabase) return;
    const { data, error } = await supabase.from("aura_tasks").select("id,title,status,created_at").eq("workspace_id", id).order("created_at", { ascending: false }).limit(30);
    if (error) { setNotice(error.message); return; }
    setTasks(data || []);
  }, []);

  const initialiseWorkspace = useCallback(async (userId: string) => {
    if (!supabase) return;
    const { data: existing, error: readError } = await supabase.from("aura_workspaces").select("id,name").order("created_at", { ascending: true }).limit(1);
    if (readError) { setNotice("Unable to load your workspace: " + readError.message); return; }
    let id = existing?.[0]?.id as string | undefined;
    if (!id) {
      const { data: created, error } = await supabase.from("aura_workspaces").insert({ name: "Personal workspace", owner_id: userId, autonomy_mode: "approval_required" }).select("id").single();
      if (error || !created) { setNotice("Workspace setup failed: " + (error?.message || "Unknown error")); return; }
      id = created.id;
    }
    if (!id) { setNotice("Workspace setup returned no ID. Please refresh and try again."); return; }
    setWorkspaceId(id);
    await refreshTasks(id);
  }, [refreshTasks]);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      setSession(data.session);
      if (data.session?.user) await initialiseWorkspace(data.session.user.id);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) window.setTimeout(() => { if (alive) void initialiseWorkspace(nextSession.user.id); }, 0);
      else { setWorkspaceId(null); setTasks([]); }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [initialiseWorkspace]);

  async function signIn() {
    if (!supabase || !email.trim()) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (error) setNotice(error.message);
    else setMagicLinkSent(true);
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setNotice("You have signed out.");
  }

  async function submitGoal() {
    if (!supabase || !session || !goal.trim() || busy) return;
    if (!workspaceId) { setNotice("Your workspace is not ready yet. Please refresh the page."); return; }
    setBusy(true); setNotice("");
    const { data, error } = await supabase.functions.invoke("aura-orchestrator", {
      body: { workspaceId, goal: goal.trim() },
      headers: { Authorization: "Bearer " + session.access_token }
    });
    setBusy(false);
    if (error) {
      const detail = data?.error || error.message || "Task planning failed.";
      setNotice("AURA could not plan this task: " + detail);
      return;
    }
    setGoal("");
    setNotice("AURA created your task plan using " + (data?.provider || "the configured AI provider") + ". It is saved in your workspace.");
    await refreshTasks(workspaceId);
  }

  function go(id: string) {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function say(message: string) {
    setMenuOpen(false);
    setNotice(message);
    window.setTimeout(() => document.getElementById("notice")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
  }

  const soon = (name: string) => say(name + " is coming soon.");
  const help = () => say("Type a goal in the box, then tap Plan task. Your saved plans appear under Recent tasks.");

  const running = tasks.filter(t => ["running", "planning", "queued"].includes(t.status)).length;
  const waiting = tasks.filter(t => t.status === "awaiting_approval").length;
  const done = tasks.filter(t => t.status === "completed").length;

  if (!supabase) return <main className="shell"><section className="main"><div className="content"><h1>AURA setup required</h1><p>Supabase connection settings are missing. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to the Vercel Production environment, then redeploy.</p></div></section></main>;

  if (loading) return <main className="shell"><section className="main"><div className="content"><p>Connecting securely to AURA…</p></div></section></main>;

  if (!session) return <main className="shell"><section className="main"><div className="content auth-panel"><div className="brand-mark"><Sparkles size={22}/></div><div className="eyebrow">AURA INTELLIGENCE SYSTEM</div><h1>Sign in to AURA</h1><p className="subheading">Enter your email and we’ll send you a secure sign-in link.</p><div className="goal-box"><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" onKeyDown={e => { if (e.key === "Enter") void signIn(); }}/><button onClick={signIn} disabled={busy || !email.trim()}>{busy ? "Sending…" : "Send sign-in link"} <ArrowUpRight size={17}/></button></div>{magicLinkSent && <p>Check your inbox for your secure sign-in link.</p>}{notice && <p role="alert">{notice}</p>}<small>Your workspace is private. External actions require your approval.</small></div></section></main>;

  return <main className="shell">
    <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><div><b>AURA</b><small>INTELLIGENCE SYSTEM</small></div><button className="mobile-close" onClick={() => setMenuOpen(false)}><X size={18}/></button></div>
      <div className="workspace"><div className="workspace-avatar">A</div><div><b>Personal workspace</b><small>Secure workspace</small></div></div>
      <div className="nav-label">WORKSPACE</div><nav><button type="button" onClick={() => go("overview")} className="nav-item active"><Command size={17}/> Overview</button><button type="button" onClick={() => go("tasks")} className="nav-item"><Workflow size={17}/> Tasks <span className="nav-count">{tasks.length}</span></button><button type="button" onClick={() => go("team")} className="nav-item"><Bot size={17}/> Agent team</button><button type="button" onClick={() => soon("Approvals")} className="nav-item"><ShieldCheck size={17}/> Approvals</button><button type="button" onClick={() => soon("Activity")} className="nav-item"><Activity size={17}/> Activity</button></nav>
      <div className="nav-label second-label">PREFERENCES</div><nav><button type="button" onClick={() => soon("Settings")} className="nav-item"><Settings2 size={17}/> Settings</button><button type="button" onClick={() => help()} className="nav-item"><CircleHelp size={17}/> Help centre</button></nav>
      <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Bot size={16}/></div><b>AI orchestration</b><p>Task plans are generated by your configured AI provider and saved securely.</p><div className="plan-progress"><span/></div><small>Approval required for external actions</small></div><div className="profile"><div className="profile-avatar">{(session.user.email || "A").slice(0,1).toUpperCase()}</div><div><b>{session.user.email}</b><small>Signed in</small></div><button className="icon-btn" onClick={signOut} aria-label="Sign out"><LogOut size={17}/></button></div></div>
    </aside>
    <section className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>Overview</b></div><div className="top-actions"><button className="icon-btn" aria-label="Search" onClick={() => soon("Search")}><Search size={17}/></button><button className="icon-btn" aria-label="Help" onClick={help}><CircleHelp size={17}/></button><div className="top-avatar">{(session.user.email || "A").slice(0,1).toUpperCase()}</div></div></header>
      <div className="content" id="overview">
        <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR AI COMMAND CENTRE</div><h1>Good to see you.</h1><p className="subheading">What would you like AURA to work on today?</p></div><div className="date-pill"><LockKeyhole size={14}/> Private workspace</div></div>
        <section className="hero-card"><div className="hero-content"><div className="hero-kicker"><Sparkles size={14}/> AURA ORCHESTRATOR</div><h2>Turn your goals into<br/><span>coordinated action.</span></h2><p>Describe an outcome. AURA will generate a structured plan and save it to your workspace.</p><div className="goal-box"><textarea value={goal} onChange={e => setGoal(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submitGoal(); } }} placeholder="Describe a goal for AURA…"/><button onClick={submitGoal} disabled={!goal.trim() || busy}>{busy ? "Planning…" : "Plan task"} <ArrowUpRight size={17}/></button></div><div className="hero-foot"><span><LockKeyhole size={12}/> External actions remain approval-gated</span><span>Press Enter to submit</span></div></div><div className="hero-visual"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="core"><Sparkles size={32}/></div><div className="satellite sat-a"><Bot size={17}/></div><div className="satellite sat-b"><Globe2 size={17}/></div><div className="satellite sat-c"><FileText size={17}/></div></div></section>
        {notice && <div className="notice" id="notice" role="status"><Check size={15}/>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={14}/></button></div>}
        <div className="section-heading"><div><h3>Workspace pulse</h3><p>Live records from your secure workspace.</p></div></div>
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-top"><span>Active tasks</span><span className="stat-icon purple"><Workflow size={17}/></span></div><div className="stat-number">{String(running).padStart(2,"0")}</div><small>Queued or in progress</small></div>
          <div className="stat-card"><div className="stat-top"><span>Awaiting approval</span><span className="stat-icon amber"><ShieldCheck size={17}/></span></div><div className="stat-number">{String(waiting).padStart(2,"0")}</div><small>Requires your review</small></div>
          <div className="stat-card"><div className="stat-top"><span>Provider routing</span><span className="stat-icon blue"><Bot size={17}/></span></div><div className="stat-number">AUTO</div><small>Configured provider fallback</small></div>
          <div className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon green"><Check size={17}/></span></div><div className="stat-number">{String(done).padStart(2,"0")}</div><small>Saved task records</small></div>
        </div>
        <div className="lower-grid"><section className="panel" id="tasks"><div className="panel-heading"><div><h3>Recent tasks</h3><p>Persisted task records.</p></div></div><div className="task-list">{tasks.length ? tasks.slice(0,8).map(task => <div className="task-row" key={task.id}><div className="task-symbol"><FileText size={17}/></div><div className="task-info"><b>{task.title}</b><small>{new Date(task.created_at).toLocaleString()}</small></div><div className={`status status-${task.status.replaceAll("_","-")}`}><i/>{task.status.replaceAll("_"," ")}</div></div>) : <p className="empty-state">No tasks yet. Describe a goal above to create your first plan.</p>}</div><button className="panel-link" onClick={() => workspaceId && void refreshTasks(workspaceId)}>Refresh tasks <ArrowUpRight size={14}/></button></section>
        <section className="panel" id="team"><div className="panel-heading"><div><h3>Agent team</h3><p>Specialised planning roles.</p></div><span className="team-count">05 ROLES</span></div><div className="agent-list">{[{name:"Orchestrator",detail:"Plans and coordinates work",icon:Command},{name:"Research",detail:"Structures research tasks",icon:Compass},{name:"Browser",detail:"Reserved for supervised browsing",icon:Globe2},{name:"Communications",detail:"Drafts messages for review",icon:Send},{name:"Verification",detail:"Checks task outputs",icon:ShieldCheck}].map(agent => {const Icon=agent.icon;return <div className="agent-row" key={agent.name}><div className="agent-icon"><Icon size={17}/></div><div className="agent-info"><b>{agent.name}</b><small>{agent.detail}</small></div><span className="agent-state"><i/>Planning</span></div>;})}</div></section></div>
        <div className="safety-note"><ShieldCheck size={17}/><div><b>You’re in control</b><p>AURA currently plans and stores tasks. Sending messages, browsing authenticated sites, purchases and other external actions are not enabled until their integrations and approval workflows are configured.</p></div></div>
        <footer>© 2026 AURA Intelligence <span>CONTROLLED AI ORCHESTRATION</span></footer>
      </div>
    </section>
  </main>;
}
