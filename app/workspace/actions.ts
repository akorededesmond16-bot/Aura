"use server";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function createWorkspace(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  if (!name || name.length > 100) redirect("/workspace?error=name");
  const c = await createClient();
  const { data: { user } } = await c.auth.getUser();
  if (!user) redirect("/login");
  const { data: w, error } = await c.from("aura_workspaces").insert({ name, owner_id: user.id }).select("id").single();
  if (error || !w) redirect("/workspace?error=create");
  const agents = [
    { workspace_id: w.id, name: "Orchestrator", agent_type: "orchestrator", description: "Plans and coordinates approved work." },
    { workspace_id: w.id, name: "Research", agent_type: "research", description: "Collects and summarises information." },
    { workspace_id: w.id, name: "Browser", agent_type: "browser", description: "Reserved for future approved browser workflows." },
    { workspace_id: w.id, name: "Communications", agent_type: "communications", description: "Drafts messages for human review." },
    { workspace_id: w.id, name: "Verification", agent_type: "verification", description: "Checks outputs and task completion." }
  ];
  const { error: ae } = await c.from("aura_agents").insert(agents);
  if (ae) redirect("/workspace?error=agents");
  await c.from("aura_activity_logs").insert({ workspace_id: w.id, actor_id: user.id, event_type: "workspace.created", summary: "Workspace created." });
  redirect("/workspace");
}

export async function createTask(formData: FormData) {
  const workspaceId = String(formData.get("workspaceId") || "");
  const goal = String(formData.get("goal") || "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(workspaceId) || !goal || goal.length > 4000) redirect("/workspace?error=task-input");
  const c = await createClient();
  const { data: { user } } = await c.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await c.functions.invoke("aura-orchestrator", { body: { workspaceId, goal } });
  if (error) redirect("/workspace?error=orchestration");
  redirect("/workspace?created=1");
}
