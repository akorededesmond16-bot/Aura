"use server";

import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";

export async function submitObjective(formData: FormData) {
  const goal = String(formData.get("goal") || "").trim();
  if (!goal || goal.length > 4000) redirect("/?error=input");

  const client = await createClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");

  let { data: workspace, error: workspaceError } = await client
    .from("aura_workspaces")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (workspaceError) redirect("/?error=workspace");

  if (!workspace) {
    const { data: created, error } = await client
      .from("aura_workspaces")
      .insert({ name: "Personal workspace", owner_id: user.id })
      .select("id")
      .single();
    if (error || !created) redirect("/?error=workspace");

    workspace = created;
    const agents = [
      { workspace_id: created.id, name: "Orchestrator", agent_type: "orchestrator", description: "Plans and coordinates approved work." },
      { workspace_id: created.id, name: "Research", agent_type: "research", description: "Collects and summarises information." },
      { workspace_id: created.id, name: "Browser", agent_type: "browser", description: "Reserved for future approved browser workflows." },
      { workspace_id: created.id, name: "Communications", agent_type: "communications", description: "Drafts messages for human review." },
      { workspace_id: created.id, name: "Verification", agent_type: "verification", description: "Checks outputs and task completion." }
    ];
    const { error: agentError } = await client.from("aura_agents").insert(agents);
    if (agentError) redirect("/?error=workspace");
  }

  const { error } = await client.functions.invoke("aura-orchestrator", {
    body: { workspaceId: workspace.id, goal }
  });
  if (error) redirect("/?error=orchestration");

  redirect("/workspace?created=1");
}
