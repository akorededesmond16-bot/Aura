import Link from "next/link";
import { Activity, ArrowRight, Bot, BrainCircuit, CheckCircle2, ChevronRight, CircleHelp, Command, Globe2, LockKeyhole, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import { submitObjective } from "./actions";

const examples = [
  { label: "Research and report", prompt: "Research the leading competitors in my market, compare their offers and prepare a concise report with sources." },
  { label: "Plan a business workflow", prompt: "Design a step-by-step customer onboarding workflow for my business, identify the tools needed and prepare the implementation checklist." },
  { label: "Prepare outreach", prompt: "Identify the information needed to qualify potential business leads and draft personalised outreach messages for my review." }
];

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const errorMessage = params.error === "input"
    ? "Enter an objective of up to 4,000 characters."
    : params.error === "orchestration"
      ? "AURA could not create the plan. Sign in and check that an AI provider is configured."
      : params.error
        ? "AURA could not prepare your workspace. Please try again."
        : "";

  return (
    <main className="aura-shell">
      <header className="aura-header">
        <Link href="/" className="aura-brand"><span className="aura-brand-icon"><Sparkles size={19}/></span><span><b>AURA</b><small>AUTONOMOUS INTELLIGENCE</small></span></Link>
        <nav className="aura-nav"><a href="#how-it-works">How it works</a><a href="#capabilities">Capabilities</a><Link href="/workspace">Workspace</Link></nav>
        <Link className="aura-signin" href="/login">Sign in <ArrowRight size={15}/></Link>
      </header>

      <section className="aura-hero">
        <div className="aura-hero-copy">
          <div className="aura-eyebrow"><span/> OBJECTIVE-DRIVEN AI AGENT</div>
          <h1>Give AURA an objective.<br/><em>Not just a command.</em></h1>
          <p className="aura-lede">Describe the outcome you want. AURA analyses the request, breaks it into steps, chooses the right specialist roles and prepares a plan you can review.</p>
          <div className="aura-points"><span><CheckCircle2 size={15}/> Multi-provider AI planning</span><span><CheckCircle2 size={15}/> Step-by-step task breakdown</span><span><CheckCircle2 size={15}/> Human approval boundaries</span></div>
        </div>
        <div className="aura-orbit-art" aria-hidden="true"><div className="aura-orbit aura-orbit-one"/><div className="aura-orbit aura-orbit-two"/><div className="aura-orbit aura-orbit-three"/><div className="aura-orbit-core"><Sparkles size={35}/></div><span className="aura-node node-one"><BrainCircuit size={18}/></span><span className="aura-node node-two"><Globe2 size={18}/></span><span className="aura-node node-three"><Workflow size={18}/></span></div>
      </section>

      <section className="aura-command-section">
        <div className="aura-command-heading"><div><div className="aura-eyebrow">01 / NEW OBJECTIVE</div><h2>What should AURA accomplish?</h2><p>Write the desired result in your own words. Include context, constraints and what a successful result looks like.</p></div><div className="aura-secure"><LockKeyhole size={15}/> Private workspace</div></div>
        {errorMessage && <div className="aura-error" role="alert">{errorMessage}</div>}
        <form action={submitObjective} className="aura-composer">
          <textarea name="goal" required maxLength={4000} rows={5} placeholder="Example: Research 15 relevant companies in the UK, compare their services, organise verified findings into a structured report and draft an individual introduction for each company. Do not send anything without my approval."/>
          <div className="aura-composer-footer"><span><Command size={14}/> Natural-language objectives · Up to 4,000 characters</span><button type="submit">Create objective <ArrowRight size={17}/></button></div>
        </form>
        <div className="aura-example-heading">START WITH AN EXAMPLE</div>
        <div className="aura-examples">{examples.map((item) => <div className="aura-example" key={item.label}><span>{item.label}</span><p>{item.prompt}</p><ChevronRight size={16}/></div>)}</div>
      </section>

      <section className="aura-capabilities" id="capabilities">
        <div className="aura-section-title"><div className="aura-eyebrow">02 / AGENT ARCHITECTURE</div><h2>From objective to organised work.</h2></div>
        <div className="aura-capability-grid">
          <article><span>01</span><BrainCircuit/><h3>Understand</h3><p>Interpret the objective, context, constraints and expected deliverables.</p></article>
          <article><span>02</span><Workflow/><h3>Plan</h3><p>Break complex goals into ordered steps and assign specialist roles.</p></article>
          <article><span>03</span><Bot/><h3>Coordinate</h3><p>Use the configured AI provider to prepare and refine task plans.</p></article>
          <article><span>04</span><ShieldCheck/><h3>Verify</h3><p>Keep actions reviewable and require approval before consequential external activity.</p></article>
        </div>
      </section>

      <section className="aura-status-strip" id="how-it-works"><div><Activity size={18}/><b>Controlled execution</b></div><p>AURA turns objectives into structured, multi-step plans and keeps execution under your control. External tools and communications operate only when their integrations are configured and approved.</p><Link href="/workspace">Open task workspace <ArrowRight size={15}/></Link></section>
      <footer className="aura-footer"><span>© 2026 AURA Intelligence</span><span>BUILT FOR CONTROLLED AUTONOMY</span><Link href="/login"><CircleHelp size={14}/> Account access</Link></footer>
    </main>
  );
}
