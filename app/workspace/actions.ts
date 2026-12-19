"use server";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function createWorkspace(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  if (!name || name.length > 100) redirect("/workspace?error=name");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: workspace, error } = await supabase.from("aura_workspaces").insert({ name, owner_id: user.id }).select("id").single();
  if (error || !workspace) redirect("/workspace?error=create");
  const agents = [
    {workspace_id:workspace.id,name:"Orchestrator",agent_type:"orchestrator",description:"Plans and coordinates approved work."},
    {workspace_id:workspace.id,name:"Research",agent_type:"research",description:"Collects and summarises information."},
    {workspace_id:workspace.id,name:"Browser",agent_type:"browser",description:"For future approved browser workflows."},
    {workspace_id:workspace.id,name:"Communications",agent_type:"communications",description:"Drafts messages for human review."},
    {workspace_id:workspace.id,name:"Verification",agent_type:"verification",description:"Checks outputs and task completion."}
  ];
  const { error: agentError } = await supabase.from("aura_agents").insert(agents);
  if (agentError) redirect("/workspace?error=agents");
  await supabase.from("aura_activity_logs").insert({workspace_id:workspace.id,actor_id:user.id,event_type:"workspace.created",summary:"Workspace created."});
  redirect("/workspace");
}
