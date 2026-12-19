import Link from "next/link";
import { signIn, signUp } from "./actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#080a12",color:"#f1f2fa",fontFamily:"Arial,sans-serif",padding:24}}>
    <section style={{width:"100%",maxWidth:430,background:"#101321",border:"1px solid #292d40",borderRadius:18,padding:30}}>
      <p style={{color:"#a99bff",letterSpacing:3,fontSize:12,fontWeight:700}}>A U R A</p>
      <h1 style={{fontSize:28,marginBottom:8}}>Welcome to your command centre</h1>
      <p style={{color:"#9ba3b8",lineHeight:1.6}}>Sign in or create an account to start a private AURA workspace.</p>
      {params.error && <p role="alert" style={{color:"#ffb4a9"}}>{params.error==="credentials"?"Email or password was not accepted.":params.error==="missing"?"Enter your email and password.":"Please check your details and try again. Passwords must be at least 10 characters."}</p>}
      {params.message==="check-email" && <p style={{color:"#9ae2bd"}}>Check your email for the confirmation link before signing in.</p>}
      <form action={signIn} style={{display:"grid",gap:12,marginTop:22}}>
        <label>Email<input name="email" type="email" required autoComplete="email" style={field}/></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" style={field}/></label>
        <button style={primary}>Sign in</button>
      </form>
      <form action={signUp} style={{display:"grid",gap:12,marginTop:14}}>
        <input name="email" type="email" required placeholder="Email for new account" autoComplete="email" style={field}/>
        <input name="password" type="password" required minLength={10} placeholder="Create password (10+ characters)" autoComplete="new-password" style={field}/>
        <button style={secondary}>Create account</button>
      </form>
      <p style={{color:"#7f879e",fontSize:12,marginTop:20}}>AURA is in development. External actions remain disabled until individually connected and authorised.</p>
      <Link href="/" style={{color:"#b6aaff",fontSize:12}}>← Back to overview</Link>
    </section>
  </main>;
}
const field: React.CSSProperties = {display:"block",width:"100%",marginTop:7,padding:13,borderRadius:9,border:"1px solid #353b51",background:"#0b0f1b",color:"#fff"};
const primary: React.CSSProperties = {padding:13,border:0,borderRadius:9,background:"linear-gradient(110deg,#8c7aff,#6e8de9)",color:"white",fontWeight:700,cursor:"pointer"};
const secondary: React.CSSProperties = {padding:13,border:"1px solid #514878",borderRadius:9,background:"#211d35",color:"#c8bdff",fontWeight:700,cursor:"pointer"};
