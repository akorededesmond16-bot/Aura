import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { createWorkspace, createTask } from "./actions";

type Workspace = { id: string; name: string; autonomy_mode: string; created_at: string };
type Task = { id: string; workspace_id: string; title: string; status: string; created_at: string };\ntype Step = { id: string; task_id: string; step_number: number; title: string; instructions: string; status: string };

export default async function WorkspacePage({ searchParams }: { searchParams: Promise<{ error?: string; created?: string }> }) {
  const c = await createClient();
  const { data: { user } } = await c.auth.getUser();
  if (!user) redirect("/login");
  const { data: workspaces } = await c.from("aura_workspaces").select("id,name,autonomy_mode,created_at").order("created_at", { ascending: false });
  const ws = (workspaces || []) as Workspace[];
  const ids = ws.map((w) => w.id);
  let tasks: Task[] = [];
  if (ids.length) {
    const { data } = await c.from("aura_tasks").select("id,workspace_id,title,status,created_at").in("workspace_id", ids).order("created_at", { ascending: false }).limit(30);
    tasks = (data || []) as Task[];
  }
  const taskIds = tasks.map((t) => t.id);\n  let steps: Step[] = [];\n  if (taskIds.length) {\n    const { data } = await c.from("aura_task_steps").select("id,task_id,step_number,title,instructions,status").in("task_id", taskIds).order("step_number", { ascending: true });\n    steps = (data || []) as Step[];\n  }\n  const p = await searchParams;
  const errorMessage = p.error === "orchestration"
    ? "AURA could not create a plan. Check that at least one AI provider key and model are configured."
    : p.error ? "We couldn't complete that step. Please retry." : "";
  return <main style={{ minHeight: "100vh", background: "#080a12", color: "#f1f2fa", fontFamily: "Arial,sans-serif", padding: 24 }}>
    <div style={{ maxWidth: 960, margin: "40px auto" }}>
      <p style={{ color: "#a99bff", letterSpacing: 3, fontWeight: 700 }}>A U R A</p>
      <h1>Your workspaces</h1>
      <p style={{ color: "#9ba3b8" }}>Signed in as {user.email}. AURA can now turn goals into saved, reviewable task plans.</p>
      {errorMessage && <p role="alert" style={{ color: "#ffb4a9" }}>{errorMessage}</p>}
      {p.created === "1" && <p role="status" style={{ color: "#9ae2bd" }}>AURA saved your task plan.</p>}
      <section style={{ background: "#101321", border: "1px solid #292d40", borderRadius: 14, padding: 22, marginTop: 24 }}>
        <h2>Create a workspace</h2>
        <form action={createWorkspace} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input name="name" required maxLength={100} placeholder="e.g. Personal workspace" style={field} />
          <button style={primary}>Create workspace</button>
        </form>
      </section>
      <h2 style={{ marginTop: 32 }}>Your workspaces</h2>
      {ws.length ? <div style={{ display: "grid", gap: 16 }}>
        {ws.map((w) => <article key={w.id} style={{ padding: 20, background: "#101321", border: "1px solid #292d40", borderRadius: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div><h3 style={{ margin: 0 }}>{w.name}</h3><p style={{ color: "#9ba3b8", fontSize: 12 }}>Mode: {w.autonomy_mode.replaceAll("_", " ")}</p></div>
            <small style={{ color: "#6fd6a9" }}>Private workspace</small>
          </div>
          <form action={createTask} style={{ display: "grid", gap: 10, marginTop: 14 }}>
            <input type="hidden" name="workspaceId" value={w.id} />
            <label htmlFor={"goal-" + w.id} style={{ color: "#bfc4d5", fontSize: 13 }}>Give AURA a goal</label>
            <textarea id={"goal-" + w.id} name="goal" required maxLength={4000} rows={3} placeholder="Describe the outcome you want AURA to plan..." style={textarea} />
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <small style={{ color: "#828ba3" }}>AI creates a plan only. External actions still require your approval.</small>
              <button style={primary}>Create AI plan</button>
            </div>
          </form>
          <div style={{ marginTop: 18, borderTop: "1px solid #292d40", paddingTop: 14 }}>
            <b style={{ fontSize: 13 }}>Recent tasks</b>
            {tasks.filter((t) => t.workspace_id === w.id).length ? <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
              {tasks.filter((t) => t.workspace_id === w.id).map((t) => <div key={t.id} style={{ padding: 12, borderRadius: 8, background: "#0b0f1b" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12 }}>{t.title}</span><small style={{ color: "#a99bff", whiteSpace: "nowrap" }}>{t.status.replaceAll("_", " ")}</small>
                </div>
                {steps.filter((s) => s.task_id === t.id).length > 0 && <ol style={{ margin: "10px 0 0", paddingLeft: 20, display: "grid", gap: 8 }}>
                  {steps.filter((s) => s.task_id === t.id).map((s) => <li key={s.id} style={{ color: "#c8cce0", fontSize: 12 }}>
                    <b>{s.title}</b><p style={{ color: "#858da3", lineHeight: 1.5, margin: "4px 0" }}>{s.instructions}</p>
                  </li>)}
                </ol>}
              </div>)}
            </div> : <p style={{ color: "#858da3", fontSize: 12 }}>No tasks yet. Describe a goal above to create your first plan.</p>}
          </div>
        </article>)}
      </div> : <p style={{ color: "#9ba3b8" }}>Create your first workspace above.</p>}
    </div>
  </main>;
}
const field: React.CSSProperties = { flex: "1 1 240px", padding: 13, borderRadius: 8, border: "1px solid #353b51", background: "#0b0f1b", color: "white" };
const textarea: React.CSSProperties = { width: "100%", resize: "vertical", padding: 13, borderRadius: 8, border: "1px solid #353b51", background: "#0b0f1b", color: "white", font: "inherit", lineHeight: 1.5 };
const primary: React.CSSProperties = { padding: "12px 18px", border: 0, borderRadius: 8, background: "#8172e9", color: "white", fontWeight: 700, cursor: "pointer" };
