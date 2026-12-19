import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { createWorkspace } from "./actions";

export default async function WorkspacePage({searchParams}:{searchParams:Promise<{error?:string}>}) {
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:workspaces}=await supabase.from("aura_workspaces").select("id,name,autonomy_mode,created_at").order("created_at",{ascending:false});
 const params=await searchParams;
 return <main style={{minHeight:"100vh",background:"#080a12",color:"#f1f2fa",fontFamily:"Arial,sans-serif",padding:24}}><div style={{maxWidth:900,margin:"40px auto"}}>
 <p style={{color:"#a99bff",letterSpacing:3,fontWeight:700}}>A U R A</p><h1>Your workspaces</h1><p style={{color:"#9ba3b8"}}>Signed in as {user.email}. Choose a workspace or create one.</p>
 {params.error&&<p role="alert" style={{color:"#ffb4a9"}}>We couldn't complete that step. Please retry or check your workspace settings.</p>}
 <section style={{background:"#101321",border:"1px solid #292d40",borderRadius:14,padding:22,marginTop:24}}><h2>Create a workspace</h2><form action={createWorkspace} style={{display:"flex",gap:10,flexWrap:"wrap"}}><input name="name" required maxLength={100} placeholder="e.g. Personal workspace" style={{flex:"1 1 240px",padding:13,borderRadius:8,border:"1px solid #353b51",background:"#0b0f1b",color:"white"}}/><button style={{padding:"12px 18px",border:0,borderRadius:8,background:"#8172e9",color:"white",fontWeight:700}}>Create workspace</button></form></section>
 <h2 style={{marginTop:32}}>Existing workspaces</h2>{workspaces?.length?<div style={{display:"grid",gap:10}}>{workspaces.map(w=><article key={w.id} style={{padding:18,background:"#101321",border:"1px solid #292d40",borderRadius:10}}><b>{w.name}</b><p style={{color:"#9ba3b8",fontSize:13}}>Autonomy: {w.autonomy_mode.replaceAll("_"," ")}</p><small style={{color:"#6fd6a9"}}>Private workspace</small></article>)}</div>:<p style={{color:"#9ba3b8"}}>No workspaces yet. Create your first one above.</p>}
 <form action={async()=>{"use server";const c=await createClient();await c.auth.signOut();redirect("/login");}} style={{marginTop:28}}><button style={{padding:10,border:"1px solid #353b51",borderRadius:8,background:"transparent",color:"#c7cce0"}}>Sign out</button></form>
 </div></main>;
}
