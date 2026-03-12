import { useState, useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// localStorage helper
// ─────────────────────────────────────────────────────────────────────────────
function useLS(key, init) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key, v]);
  return [v, setV];
}

// ─────────────────────────────────────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────────────────────────────────────
const INIT_USERS = [
  { id: 1, name: "Leena Bhandari", username: "leena",  password: "leena@CPC2025",  role: "admin",     active: true },
  { id: 2, name: "Raji Thind",     username: "raji",   password: "raji@CPC2025",   role: "recruiter", active: true },
  { id: 3, name: "Risil Cabral",   username: "risil",  password: "risil@CPC2025",  role: "recruiter", active: true },
  { id: 4, name: "Nikita Bhandari",username: "nikita", password: "nikita@CPC2025", role: "recruiter", active: true },
];
const INIT_CLIENTS = [];
const INIT_REQS = [];
const INIT_CANDS = [];
const INIT_IVS  = [];
const INIT_INVS = [];

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const CPC_L = ["","⭐ Unverified","⭐⭐ Basic","⭐⭐⭐ Verified","⭐⭐⭐⭐ Premium","⭐⭐⭐⭐⭐ Elite"];
const CPC_C = ["","#ef4444","#f97316","#eab308","#3b82f6","#10b981"];
const CPC_N = ["","Unverified","Basic","Verified","Premium","Elite"];
const SC = { Available:"#10b981",Submitted:"#3b82f6",Interviewing:"#f59e0b",Selected:"#8b5cf6",Joined:"#10b981",Rejected:"#ef4444",Active:"#10b981",Closed:"#6b7280",Scheduled:"#3b82f6",Pending:"#f59e0b",Paid:"#10b981",Overdue:"#ef4444" };
const fmt = n => "₹"+Number(n).toLocaleString("en-IN");
const today = new Date().toISOString().split("T")[0];

// ─────────────────────────────────────────────────────────────────────────────
// GLOBAL CSS
// ─────────────────────────────────────────────────────────────────────────────
const G = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:#1a1d27}::-webkit-scrollbar-thumb{background:#3a3f55;border-radius:3px}
input,select,textarea{outline:none}
.btn{cursor:pointer;border:none;border-radius:8px;font-family:inherit;font-weight:600;transition:all .15s}
.btn:hover{transform:translateY(-1px);filter:brightness(1.1)}.btn:active{transform:translateY(0)}
.ni{display:flex;align-items:center;gap:10px;padding:11px 16px;border-radius:10px;cursor:pointer;transition:all .15s;font-weight:500;font-size:14px;color:#94a3b8}
.ni:hover{background:#1e2235;color:#e2e8f0}
.ni.on{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;box-shadow:0 4px 15px rgba(99,102,241,.4)}
.card{background:#1a1d27;border:1px solid #2a2d3e;border-radius:14px;padding:20px}
.badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600}
.fi{background:#0f1117;border:1px solid #2a2d3e;color:#e2e8f0;border-radius:8px;padding:9px 12px;font-family:inherit;font-size:14px;width:100%;transition:border .2s}
.fi:focus{border-color:#6366f1}
.tr:hover{background:#1e2235}
.ov{position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:100;display:flex;align-items:center;justify-content:center;padding:20px}
.mo{background:#1a1d27;border:1px solid #2a2d3e;border-radius:16px;padding:28px;width:600px;max-height:90vh;overflow-y:auto}
.dot{width:10px;height:10px;border-radius:50%;flex-shrink:0;margin-top:4px}
body{background:#0f1117;color:#e2e8f0;font-family:'DM Sans',sans-serif}
`;

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
// Convert file to base64
const toBase64 = file => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(r.result);
  r.onerror = rej;
  r.readAsDataURL(file);
});

// Open WhatsApp click-to-send
const openWA = (phone, msg) => {
  const clean = phone.replace(/\D/g,"");
  const num = clean.startsWith("91") ? clean : "91"+clean;
  window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, "_blank");
};

// Open Gmail compose
const openGmail = (to, subject, body) => {
  const url = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(url, "_blank");
};

// Build candidate email body for company
const buildCandidateEmailBody = (cand, req, companyName, adminName) => `
Dear HR Team,
${companyName ? `\nGreeting from Career Planet Consultancy!\n\nWe are pleased to share the following candidate profile for the position of ${req?.title || "the open role"} at ${companyName}.\n` : ""}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CANDIDATE PROFILE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name            : ${cand.name}
Location        : ${cand.city}
Experience      : ${cand.experience} Years
Current CTC     : ${fmt(cand.currentSalary)} per month
Expected CTC    : ${fmt(cand.expectedSalary)} per month
Key Skills      : ${cand.skills}

CPC Rating      : ${CPC_L[cand.cpcRating]} (Career Planet Certified)
Recruiter Notes : ${cand.cpcNotes || "N/A"}

Work Score      : ${cand.workScore}/5
Communication   : ${cand.commScore}/5
Behaviour       : ${cand.behavScore}/5
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${cand.cvDriveLink ? `CV Link: ${cand.cvDriveLink}` : "(CV to be shared separately)"}

Please review the profile and let us know a convenient time for the interview.

Warm regards,
${adminName || "Career Planet Consultancy"}
Career Planet Consultancy
Maharashtra | Real Estate Recruitment Specialists
`.trim();

const buildInterviewEmailBody = (cand, iv, req, clientName) => `
Dear ${cand.name},

Greetings from Career Planet Consultancy!

We are pleased to inform you that your interview has been scheduled. Please find the details below:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
INTERVIEW DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Company     : ${clientName}
Position    : ${req?.title || "—"}
Date        : ${iv.date}
Time        : ${iv.time}
Location    : ${iv.location}
Round       : ${iv.round}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Please carry the following documents:
• Updated Resume (3 copies)
• Original + Photocopies of all certificates
• Passport size photographs (2)
• Government ID proof (Aadhar/PAN)

Important:
• Please arrive 10 minutes before the scheduled time
• Dress in formal/business attire
• Confirm your attendance by replying to this message

For any queries, contact us immediately.

Best of luck!
Career Planet Consultancy
Maharashtra | Real Estate Recruitment Specialists
`.trim();

const buildWAReminderMsg = (cand, iv, req, clientName) =>
`Hello ${cand.name}! 👋

*Interview Reminder – Career Planet Consultancy*

This is a reminder for your upcoming interview:

🏢 *Company:* ${clientName}
💼 *Position:* ${req?.title || "—"}
📅 *Date:* ${iv.date}
⏰ *Time:* ${iv.time}
📍 *Location:* ${iv.location}
🔁 *Round:* ${iv.round}

Please carry your resume, certificates, and ID proof.
Arrive 10 minutes early. Dress formally.

*All the best! 🌟*
– Career Planet Consultancy`;

const buildWASelectionMsg = (cand, companyName, req) =>
`Hello ${cand.name}! 🎉

*Congratulations from Career Planet Consultancy!*

We are happy to inform you that you have been *SELECTED* for the position of *${req?.title || "the role"}* at *${companyName}*!

Please wait for the official offer letter from the company.
Our team will follow up with you shortly regarding the joining process.

Keep your documents ready and stay in touch.

*Best wishes for your new journey! 🚀*
– Career Planet Consultancy`;

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────────────────────────
function Login({ users, onLogin }) {
  const [u,setU]=useState(""); const [p,setP]=useState(""); const [err,setErr]=useState(""); const [sp,setSp]=useState(false);
  const go = () => {
    const user = users.find(x => x.username===u.trim() && x.password===p && x.active);
    if (user) { onLogin(user); setErr(""); } else setErr("Invalid username or password.");
  };
  return (
    <div style={{minHeight:"100vh",background:"#0f1117",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Sans',sans-serif"}}>
      <style>{G}</style>
      <div style={{width:420}}>
        <div style={{textAlign:"center",marginBottom:36}}>
          <div style={{width:64,height:64,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",borderRadius:18,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,margin:"0 auto 14px"}}>🏢</div>
          <div style={{fontFamily:"'Sora',sans-serif",fontWeight:800,fontSize:26,color:"#fff"}}>Career Planet</div>
          <div style={{fontSize:12,color:"#6366f1",fontWeight:600,letterSpacing:"1.5px",marginTop:3}}>CONSULTANCY · CRM v3.0</div>
          <div style={{fontSize:13,color:"#4a5568",marginTop:6}}>Real Estate Recruitment · Maharashtra</div>
        </div>
        <div className="card" style={{padding:32}}>
          <div style={{fontWeight:700,fontSize:17,color:"#fff",marginBottom:22}}>Sign In</div>
          <div style={{marginBottom:14}}>
            <label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:6}}>USERNAME</label>
            <input className="fi" placeholder="Enter username" value={u} onChange={e=>setU(e.target.value)} onKeyDown={e=>e.key==="Enter"&&go()} style={{fontSize:15,padding:"12px 14px"}}/>
          </div>
          <div style={{marginBottom:18}}>
            <label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:6}}>PASSWORD</label>
            <div style={{position:"relative"}}>
              <input className="fi" type={sp?"text":"password"} placeholder="Enter password" value={p} onChange={e=>setP(e.target.value)} onKeyDown={e=>e.key==="Enter"&&go()} style={{fontSize:15,padding:"12px 14px",paddingRight:42}}/>
              <button onClick={()=>setSp(!sp)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:16,color:"#64748b"}}>{sp?"🙈":"👁️"}</button>
            </div>
          </div>
          {err&&<div style={{background:"#2d1515",border:"1px solid #ef444433",borderRadius:8,padding:"10px 14px",fontSize:13,color:"#ef4444",marginBottom:14}}>⚠️ {err}</div>}
          <button className="btn" onClick={go} style={{width:"100%",background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"13px",fontSize:15,borderRadius:10}}>Sign In →</button>
          <div style={{marginTop:20,padding:12,background:"#0f1117",borderRadius:10,border:"1px solid #1e2235"}}>
            <div style={{fontSize:11,color:"#4a5568",fontWeight:600,marginBottom:6,textTransform:"uppercase"}}>Access</div>
            <div style={{fontSize:12,color:"#64748b"}}>Enter your username and password provided by the admin. Contact <span style={{color:"#6366f1",fontWeight:600}}>hrcareerplanet@gmail.com</span> if you need help.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [cu,setCu] = useLS("cpc_session", null);
  const [pg,setPg] = useState("dashboard");
  const [users,setUsers]   = useLS("cpc_users",  INIT_USERS);
  const [clients,setClients] = useLS("cpc_clients",INIT_CLIENTS);
  const [reqs,setReqs]     = useLS("cpc_reqs",   INIT_REQS);
  const [cands,setCands]   = useLS("cpc_cands",  INIT_CANDS);
  const [ivs,setIvs]       = useLS("cpc_ivs",    INIT_IVS);
  const [invs,setInvs]     = useLS("cpc_invs",   INIT_INVS);
  const [toast,setToast]   = useState(null);

  const isAdmin = cu?.role==="admin";
  const adminNav = ["dashboard","clients","requirements","candidates","interviews","billing","reports","staff","settings"];
  const recNav   = ["dashboard","requirements","candidates","interviews"];
  const nav = isAdmin ? adminNav : recNav;
  const NM = {
    dashboard:{i:"📊",l:"Dashboard"}, clients:{i:"🏢",l:"Clients"},
    requirements:{i:"📋",l:"Requirements"}, candidates:{i:"👤",l:"Candidates"},
    interviews:{i:"📅",l:"Interviews"}, billing:{i:"💰",l:"Billing"},
    reports:{i:"📈",l:"Reports"}, staff:{i:"👥",l:"Staff"},
    settings:{i:"⚙️",l:"Settings"},
  };

  const [settings,setSettings] = useLS("cpc_settings", {
    companyName:"Career Planet Consultancy",
    adminName:"Leena Bhandari",
    adminEmail:"hrcareerplanet@gmail.com",
    adminPhone:"",
    gmailNote:"Your Gmail will open automatically with the email pre-filled. Just click Send.",
  });

  const toast2 = (msg,type="success") => { setToast({msg,type}); setTimeout(()=>setToast(null),3500); };
  const logout = () => { setCu(null); setPg("dashboard"); };
  useEffect(()=>{ if(!isAdmin && !recNav.includes(pg)) setPg("dashboard"); },[pg,isAdmin]);

  if(!cu) return <Login users={users} onLogin={u=>setCu(u)}/>;

  const shared = { cu, isAdmin, clients, reqs, cands, setCands, ivs, setIvs, users, settings, toast2 };

  return (
    <div style={{display:"flex",height:"100vh",background:"#0f1117",color:"#e2e8f0",fontFamily:"'DM Sans',sans-serif",overflow:"hidden"}}>
      <style>{G}</style>
      {/* SIDEBAR */}
      <div style={{width:222,background:"#13151f",borderRight:"1px solid #1e2235",display:"flex",flexDirection:"column",padding:"20px 12px",flexShrink:0}}>
        <div style={{padding:"8px 8px 20px"}}>
          <div style={{fontFamily:"'Sora',sans-serif",fontWeight:800,fontSize:16,color:"#fff"}}>Career Planet</div>
          <div style={{fontSize:11,color:"#6366f1",fontWeight:600,letterSpacing:"1px",marginTop:2}}>CONSULTANCY · CRM</div>
        </div>
        <div style={{background:"#1a1d27",border:"1px solid #2a2d3e",borderRadius:10,padding:"10px 12px",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,background:isAdmin?"linear-gradient(135deg,#f59e0b,#ef4444)":"linear-gradient(135deg,#6366f1,#8b5cf6)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,flexShrink:0}}>{cu.name[0]}</div>
          <div style={{overflow:"hidden"}}>
            <div style={{fontSize:13,fontWeight:700,color:"#fff",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{cu.name}</div>
            <div style={{fontSize:10,color:isAdmin?"#f59e0b":"#6366f1",fontWeight:600,textTransform:"uppercase"}}>{cu.role}</div>
          </div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:3,flex:1}}>
          {nav.map(n=>(
            <div key={n} className={`ni ${pg===n?"on":""}`} onClick={()=>setPg(n)}>
              <span>{NM[n].i}</span><span>{NM[n].l}</span>
            </div>
          ))}
        </div>
        <button className="btn" onClick={logout} style={{background:"#1e2235",color:"#94a3b8",padding:"10px",fontSize:13,marginTop:8,width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>🚪 Sign Out</button>
      </div>

      {/* MAIN */}
      <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
        <div style={{background:"#13151f",borderBottom:"1px solid #1e2235",padding:"13px 28px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:18,color:"#fff"}}>
            {NM[pg]?.i} {NM[pg]?.l}
            {!isAdmin&&<span style={{fontSize:12,color:"#64748b",fontWeight:400,marginLeft:10}}>— Your work only</span>}
          </div>
          <div style={{background:"#1a1d27",border:"1px solid #2a2d3e",borderRadius:8,padding:"6px 14px",fontSize:13,color:"#94a3b8"}}>📍 Maharashtra</div>
        </div>
        <div style={{flex:1,overflow:"auto",padding:"22px 26px"}}>
          {pg==="dashboard"    && <Dashboard {...shared} invs={invs} setPg={setPg}/>}
          {pg==="clients"      && isAdmin && <Clients clients={clients} setClients={setClients} toast2={toast2} settings={settings}/>}
          {pg==="requirements" && <Reqs {...shared} setReqs={setReqs}/>}
          {pg==="candidates"   && <CandsPage {...shared} reqs={reqs} setCands={setCands}/>}
          {pg==="interviews"   && <IvsPage {...shared} setIvs={setIvs}/>}
          {pg==="billing"      && isAdmin && <Billing invs={invs} setInvs={setInvs} clients={clients} cands={cands} toast2={toast2}/>}
          {pg==="reports"      && isAdmin && <Reports clients={clients} reqs={reqs} cands={cands} ivs={ivs} invs={invs}/>}
          {pg==="staff"        && isAdmin && <Staff users={users} setUsers={setUsers} toast2={toast2}/>}
          {pg==="settings"     && isAdmin && <Settings settings={settings} setSettings={setSettings} toast2={toast2}/>}
        </div>
      </div>
      {toast&&<div style={{position:"fixed",bottom:28,right:28,background:toast.type==="success"?"#10b981":"#ef4444",color:"#fff",padding:"12px 20px",borderRadius:10,fontWeight:600,fontSize:14,zIndex:999,boxShadow:"0 8px 24px rgba(0,0,0,.4)"}}>{toast.type==="success"?"✅":"❌"} {toast.msg}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function Dashboard({cu,isAdmin,clients,reqs,cands,ivs,invs,setPg,settings}){
  const mc=isAdmin?cands:cands.filter(c=>c.assignedTo===cu.name);
  const mi=isAdmin?ivs:ivs.filter(i=>i.assignedTo===cu.name);
  const pipeline=[
    {l:"Available",c:mc.filter(c=>c.status==="Available").length,col:"#10b981"},
    {l:"Submitted",c:mc.filter(c=>c.status==="Submitted").length,col:"#3b82f6"},
    {l:"Interviewing",c:mc.filter(c=>c.status==="Interviewing").length,col:"#f59e0b"},
    {l:"Selected",c:mc.filter(c=>c.status==="Selected").length,col:"#8b5cf6"},
    {l:"Joined",c:mc.filter(c=>c.status==="Joined").length,col:"#10b981"},
    {l:"Rejected",c:mc.filter(c=>c.status==="Rejected").length,col:"#ef4444"},
  ];
  const stats=isAdmin?[
    {l:"Active Clients",v:clients.filter(c=>c.status==="Active").length,i:"🏢",col:"#3b82f6"},
    {l:"Open Requirements",v:reqs.filter(r=>r.status==="Active").length,i:"📋",col:"#f59e0b"},
    {l:"Total Candidates",v:cands.length,i:"👥",col:"#6366f1"},
    {l:"Placed",v:cands.filter(c=>c.status==="Selected"||c.status==="Joined").length,i:"🎯",col:"#10b981"},
    {l:"CVs Uploaded",v:cands.filter(c=>c.cvName).length,i:"📎",col:"#8b5cf6"},
  ]:[
    {l:"My Requirements",v:(isAdmin?reqs:reqs.filter(r=>r.assignedTo===cu.name)).filter(r=>r.status==="Active").length,i:"📋",col:"#f59e0b"},
    {l:"My Candidates",v:mc.length,i:"👥",col:"#6366f1"},
    {l:"Placed by Me",v:mc.filter(c=>c.status==="Selected"||c.status==="Joined").length,i:"🎯",col:"#10b981"},
    {l:"CVs Uploaded",v:mc.filter(c=>c.cvName).length,i:"📎",col:"#8b5cf6"},
  ];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      {!isAdmin&&<div style={{background:"linear-gradient(135deg,#1a1d3a,#1a2035)",border:"1px solid #3b3f5c",borderRadius:14,padding:"14px 20px",display:"flex",alignItems:"center",gap:12}}>
        <span style={{fontSize:26}}>👋</span>
        <div><div style={{fontWeight:700,fontSize:15,color:"#fff"}}>Welcome, {cu.name}!</div><div style={{fontSize:13,color:"#64748b",marginTop:2}}>You see only your assigned candidates & interviews. Upload CVs directly from candidate profiles.</div></div>
      </div>}
      <div style={{display:"grid",gridTemplateColumns:`repeat(${stats.length},1fr)`,gap:14}}>
        {stats.map((s,i)=>(
          <div key={i} className="card">
            <div style={{fontSize:22,marginBottom:8}}>{s.i}</div>
            <div style={{fontSize:26,fontWeight:800,color:s.col,fontFamily:"'Sora',sans-serif"}}>{s.v}</div>
            <div style={{fontSize:12,color:"#64748b",marginTop:4,fontWeight:500}}>{s.l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
        <div className="card">
          <div style={{fontWeight:700,fontSize:15,marginBottom:14,color:"#fff"}}>{isAdmin?"Overall":"My"} Pipeline</div>
          {pipeline.map((p,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
              <div className="dot" style={{background:p.col}}/>
              <div style={{flex:1,fontSize:13,color:"#94a3b8"}}>{p.l}</div>
              <div style={{width:110,height:6,background:"#2a2d3e",borderRadius:3}}><div style={{height:"100%",width:`${Math.min(100,(p.c/Math.max(mc.length,1))*100)}%`,background:p.col,borderRadius:3}}/></div>
              <div style={{fontSize:13,fontWeight:700,color:"#fff",width:20,textAlign:"right"}}>{p.c}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <div style={{fontWeight:700,fontSize:15,marginBottom:14,color:"#fff"}}>Upcoming Interviews</div>
          {mi.filter(i=>i.status==="Scheduled").length===0&&<div style={{color:"#4a5568",fontSize:13}}>No scheduled interviews</div>}
          {mi.filter(i=>i.status==="Scheduled").slice(0,5).map(iv=>{
            const c=cands.find(x=>x.id===iv.candidateId);
            return(<div key={iv.id} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:"1px solid #1e2235"}}>
              <div style={{width:34,height:34,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,flexShrink:0}}>{c?.name?.[0]}</div>
              <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600,color:"#fff"}}>{c?.name}</div><div style={{fontSize:11,color:"#64748b"}}>{iv.date} · {iv.time} · {iv.round}</div></div>
              <div style={{fontSize:11,color:"#f59e0b",fontWeight:600}}>{iv.location?.split(",")[0]}</div>
            </div>);
          })}
        </div>
      </div>
      {isAdmin&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
        <div className="card">
          <div style={{fontWeight:700,fontSize:15,color:"#fff",marginBottom:12}}>Quick Actions</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
            {[["➕ Add Candidate","candidates","#6366f1"],["📋 New Requirement","requirements","#f59e0b"],["📅 Schedule Interview","interviews","#10b981"],["💰 Create Invoice","billing","#8b5cf6"]].map(([lb,p,col])=>(
              <button key={lb} className="btn" onClick={()=>setPg(p)} style={{background:col+"22",border:`1px solid ${col}44`,color:col,padding:"10px",fontSize:13,borderRadius:10,fontFamily:"inherit"}}>{lb}</button>
            ))}
          </div>
        </div>
        <div className="card">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div style={{fontWeight:700,fontSize:15,color:"#fff"}}>Pending Payments</div>
            <div style={{fontSize:17,fontWeight:800,color:"#f59e0b",fontFamily:"'Sora',sans-serif"}}>{fmt(invs.filter(i=>i.status==="Pending").reduce((s,i)=>s+Number(i.amount),0))}</div>
          </div>
          {invs.filter(i=>i.status==="Pending").map(inv=>{
            const cl=clients.find(c=>c.id===inv.clientId); const ca=cands.find(c=>c.id===inv.candidateId);
            return(<div key={inv.id} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid #1e2235",fontSize:13}}>
              <div><div style={{fontWeight:600,color:"#fff"}}>{cl?.name}</div><div style={{fontSize:11,color:"#64748b"}}>{ca?.name} · Due: {inv.dueDate}</div></div>
              <div style={{fontWeight:700,color:"#f59e0b"}}>{fmt(inv.amount)}</div>
            </div>);
          })}
        </div>
      </div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CLIENTS
// ─────────────────────────────────────────────────────────────────────────────
function Clients({clients,setClients,toast2,settings}){
  const [sm,setSm]=useState(false); const [form,setForm]=useState({name:"",contact:"",phone:"",email:"",city:"",status:"Active"}); const [srch,setSrch]=useState(""); const [eid,setEid]=useState(null);
  const fl=clients.filter(c=>c.name.toLowerCase().includes(srch.toLowerCase())||c.city.toLowerCase().includes(srch.toLowerCase()));
  const save=()=>{
    if(!form.name||!form.contact)return toast2("Name and contact required","error");
    if(eid){setClients(clients.map(c=>c.id===eid?{...form,id:eid}:c));toast2("Client updated!");}
    else{setClients([...clients,{...form,id:Date.now()}]);toast2("Client added!");}
    setSm(false);setForm({name:"",contact:"",phone:"",email:"",city:"",status:"Active"});setEid(null);
  };
  const emailClient=(cl)=>{
    const subj=`Greetings from ${settings.companyName} – Recruitment Partnership`;
    const body=`Dear ${cl.contact},\n\nGreetings from ${settings.companyName}!\n\nWe specialize in Real Estate recruitment across Maharashtra and would love to assist ${cl.name} with your hiring needs.\n\nPlease feel free to reach out to discuss your current requirements.\n\nWarm regards,\n${settings.adminName}\n${settings.companyName}`;
    openGmail(cl.email, subj, body);
    toast2("Gmail opened for "+cl.name);
  };
  return(<div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:18,alignItems:"center"}}>
      <input className="fi" placeholder="🔍 Search clients..." value={srch} onChange={e=>setSrch(e.target.value)} style={{width:280}}/>
      <button className="btn" onClick={()=>{setSm(true);setEid(null);setForm({name:"",contact:"",phone:"",email:"",city:"",status:"Active"});}} style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"10px 20px",fontSize:14}}>+ Add Client</button>
    </div>
    <div className="card" style={{padding:0,overflow:"hidden"}}>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead><tr style={{background:"#13151f",borderBottom:"1px solid #2a2d3e"}}>
          {["Company","Contact","Phone","Email","City","Status","Actions"].map(h=><th key={h} style={{padding:"11px 14px",textAlign:"left",fontSize:11,fontWeight:600,color:"#64748b",textTransform:"uppercase",letterSpacing:"0.5px"}}>{h}</th>)}
        </tr></thead>
        <tbody>{fl.map(c=>(
          <tr key={c.id} className="tr" style={{borderBottom:"1px solid #1e2235"}}>
            <td style={{padding:"13px 14px",fontWeight:600,color:"#fff",fontSize:14}}>{c.name}</td>
            <td style={{padding:"13px 14px",color:"#94a3b8",fontSize:13}}>{c.contact}</td>
            <td style={{padding:"13px 14px",color:"#94a3b8",fontSize:13}}>{c.phone}</td>
            <td style={{padding:"13px 14px",color:"#94a3b8",fontSize:13}}>{c.email}</td>
            <td style={{padding:"13px 14px",color:"#94a3b8",fontSize:13}}>{c.city}</td>
            <td style={{padding:"13px 14px"}}><span className="badge" style={{background:(SC[c.status]||"#6b7280")+"22",color:SC[c.status]||"#6b7280"}}>{c.status}</span></td>
            <td style={{padding:"13px 14px"}}><div style={{display:"flex",gap:6}}>
              <button className="btn" onClick={()=>emailClient(c)} style={{background:"#0d2035",color:"#3b82f6",padding:"6px 10px",fontSize:12,border:"1px solid #3b82f633"}}>✉️ Email</button>
              <button className="btn" onClick={()=>{setEid(c.id);setForm({...c});setSm(true);}} style={{background:"#2a2d3e",color:"#94a3b8",padding:"6px 10px",fontSize:12}}>Edit</button>
            </div></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
    {sm&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setSm(false)}><div className="mo">
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:18,color:"#fff",marginBottom:18}}>{eid?"Edit":"Add"} Client</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13}}>
        {[["Company Name","name"],["Contact Person","contact"],["Phone","phone"],["Email","email"],["City","city"]].map(([l,k])=>(
          <div key={k}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>{l}</label><input className="fi" value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
        ))}
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Status</label><select className="fi" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Active</option><option>Inactive</option></select></div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:18}}>
        <button className="btn" onClick={save} style={{flex:1,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"11px",fontSize:14}}>Save</button>
        <button className="btn" onClick={()=>setSm(false)} style={{flex:1,background:"#2a2d3e",color:"#94a3b8",padding:"11px",fontSize:14}}>Cancel</button>
      </div>
    </div></div>}
  </div>);
}

// ─────────────────────────────────────────────────────────────────────────────
// REQUIREMENTS
// ─────────────────────────────────────────────────────────────────────────────
function Reqs({cu,isAdmin,reqs,setReqs,clients,toast2}){
  const [sm,setSm]=useState(false); const ef={clientId:"",title:"",positions:1,experience:"",salaryMin:"",salaryMax:"",location:"",skills:"",status:"Active",date:today,assignedTo:""}; const [form,setForm]=useState(ef); const [srch,setSrch]=useState(""); const [eid,setEid]=useState(null);
  const vis=isAdmin?reqs:reqs.filter(r=>r.assignedTo===cu.name);
  const fl=vis.filter(r=>r.title.toLowerCase().includes(srch.toLowerCase()));
  const save=()=>{
    if(!form.clientId||!form.title)return toast2("Client and title required","error");
    if(eid){setReqs(reqs.map(r=>r.id===eid?{...form,id:eid,clientId:Number(form.clientId)}:r));toast2("Updated!");}
    else{setReqs([...reqs,{...form,id:Date.now(),clientId:Number(form.clientId)}]);toast2("Requirement added!");}
    setSm(false);setEid(null);
  };
  return(<div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:18}}>
      <input className="fi" placeholder="🔍 Search..." value={srch} onChange={e=>setSrch(e.target.value)} style={{width:280}}/>
      {isAdmin&&<button className="btn" onClick={()=>{setSm(true);setEid(null);setForm(ef);}} style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"10px 20px",fontSize:14}}>+ Add Requirement</button>}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:14}}>
      {fl.map(r=>{
        const cl=clients.find(c=>c.id===r.clientId);
        return(<div key={r.id} className="card">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
            <div><div style={{fontWeight:700,fontSize:15,color:"#fff"}}>{r.title}</div>
              <div style={{fontSize:12,color:"#6366f1",fontWeight:600,marginTop:2}}>{cl?.name} · {r.location}</div>
            </div>
            <span className="badge" style={{background:(SC[r.status]||"#6b7280")+"22",color:SC[r.status]}}>{r.status}</span>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,fontSize:12,color:"#94a3b8"}}>
            <div>👥 {r.positions} positions</div><div>💼 {r.experience}</div>
            <div>💰 {fmt(r.salaryMin)}–{fmt(r.salaryMax)}</div><div>📅 {r.date}</div>
            {isAdmin&&<div>🧑 {r.assignedTo}</div>}
          </div>
          {r.skills&&<div style={{marginTop:9,fontSize:11,color:"#64748b",background:"#0f1117",borderRadius:6,padding:"5px 9px"}}>🏷️ {r.skills}</div>}
          {isAdmin&&<button className="btn" onClick={()=>{setEid(r.id);setForm({...r});setSm(true);}} style={{marginTop:10,background:"#2a2d3e",color:"#94a3b8",padding:"7px",fontSize:12,width:"100%"}}>Edit</button>}
        </div>);
      })}
    </div>
    {sm&&isAdmin&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setSm(false)}><div className="mo">
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:18,color:"#fff",marginBottom:18}}>{eid?"Edit":"New"} Requirement</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13}}>
        <div style={{gridColumn:"1/-1"}}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Client Company</label>
          <select className="fi" value={form.clientId} onChange={e=>setForm({...form,clientId:e.target.value})}><option value="">Select...</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </div>
        {[["Job Title","title"],["No. of Positions","positions"],["Experience Required","experience"],["Min Salary (₹)","salaryMin"],["Max Salary (₹)","salaryMax"],["Location","location"],["Required Skills","skills"],["Assign To Recruiter","assignedTo"]].map(([l,k])=>(
          <div key={k}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>{l}</label>
            <input className="fi" type={["positions","salaryMin","salaryMax"].includes(k)?"number":"text"} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/>
          </div>
        ))}
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Status</label>
          <select className="fi" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Active</option><option>On Hold</option><option>Closed</option></select>
        </div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:18}}>
        <button className="btn" onClick={save} style={{flex:1,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"11px",fontSize:14}}>Save</button>
        <button className="btn" onClick={()=>setSm(false)} style={{flex:1,background:"#2a2d3e",color:"#94a3b8",padding:"11px",fontSize:14}}>Cancel</button>
      </div>
    </div></div>}
  </div>);
}

// ─────────────────────────────────────────────────────────────────────────────
// CANDIDATES PAGE  (with CV upload + email + WhatsApp)
// ─────────────────────────────────────────────────────────────────────────────
function CandsPage({cu,isAdmin,cands,setCands,reqs,clients,users,settings,toast2}){
  const ef={name:"",phone:"",email:"",city:"",experience:"",currentSalary:"",expectedSalary:"",skills:"",source:"Naukri",cpcRating:3,cpcNotes:"",workScore:3,commScore:3,behavScore:3,status:"Available",reqId:"",assignedTo:cu.name,cvName:"",cvData:"",cvDriveLink:""};
  const [sm,setSm]=useState(false); const [prof,setProf]=useState(null); const [cvMo,setCvMo]=useState(null);
  const [emailMo,setEmailMo]=useState(null);
  const [form,setForm]=useState(ef); const [srch,setSrch]=useState(""); const [sf,setSf]=useState("All"); const [eid,setEid]=useState(null);
  const cvRef=useRef();
  const sts=["All","Available","Submitted","Interviewing","Selected","Joined","Rejected"];
  const srcs=["Naukri","Reference","WhatsApp","Direct Call","Social Media","Email","Database"];
  const recs=users.filter(u=>u.role==="recruiter").map(u=>u.name);
  const vis=isAdmin?cands:cands.filter(c=>c.assignedTo===cu.name);
  const fl=vis.filter(c=>(c.name.toLowerCase().includes(srch.toLowerCase())||c.skills.toLowerCase().includes(srch.toLowerCase()))&&(sf==="All"||c.status===sf));

  const save=()=>{
    if(!form.name||!form.phone)return toast2("Name and phone required","error");
    const dup=cands.find(c=>c.phone===form.phone&&c.id!==eid);
    if(dup)return toast2("Duplicate: Phone exists for "+dup.name,"error");
    if(eid){setCands(cands.map(c=>c.id===eid?{...form,id:eid,reqId:Number(form.reqId)}:c));toast2("Candidate updated!");}
    else{setCands([...cands,{...form,id:Date.now(),reqId:Number(form.reqId)}]);toast2("Candidate added!");}
    setSm(false);setEid(null);
  };

  // Upload CV
  const handleCVUpload = async(candId, file) => {
    if(!file) return;
    if(file.size > 5*1024*1024) return toast2("CV file too large (max 5MB)","error");
    const b64 = await toBase64(file);
    setCands(cands.map(c=>c.id===candId?{...c,cvName:file.name,cvData:b64,cvDriveLink:c.cvDriveLink||""}:c));
    toast2("CV uploaded: "+file.name);
  };

  // Download CV
  const downloadCV = (c) => {
    if(!c.cvData) return toast2("No CV uploaded","error");
    const a=document.createElement("a"); a.href=c.cvData; a.download=c.cvName||"CV.pdf"; a.click();
  };

  // Open email modal for sending candidate to company
  const openEmailModal = (cand) => {
    const req=reqs.find(r=>r.id===cand.reqId);
    const cl=clients.find(c=>c.id===req?.clientId);
    setEmailMo({cand,req,cl});
  };

  // Send email via Gmail
  const sendCandidateEmail = (cand,req,cl,customMsg) => {
    if(!cl?.email) return toast2("No email found for this client","error");
    const subj=`Candidate Profile – ${cand.name} for ${req?.title||"Open Position"} | ${settings.companyName}`;
    const body = customMsg || buildCandidateEmailBody(cand,req,cl?.name,settings.adminName);
    openGmail(cl.email, subj, body);
    setCands(cands.map(c=>c.id===cand.id?{...c,status:c.status==="Available"?"Submitted":c.status}:c));
    toast2("Gmail opened – CV email ready to send to "+cl.name);
    setEmailMo(null);
  };

  // WhatsApp to candidate
  const waCandidate = (cand, type) => {
    let msg="";
    if(type==="general") msg=`Hello ${cand.name}! 👋\n\nGreetings from Career Planet Consultancy!\n\nWe have a suitable job opportunity matching your profile.\n\nKindly confirm your interest so we can share details.\n\nThank you!\n– Career Planet Consultancy`;
    if(type==="selected") { const req=reqs.find(r=>r.id===cand.reqId); const cl=clients.find(c=>c.id===req?.clientId); msg=buildWASelectionMsg(cand,cl?.name||"the company",req); }
    openWA(cand.phone, msg);
    toast2("WhatsApp opened for "+cand.name);
  };

  return(<div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:14,alignItems:"center",gap:8,flexWrap:"wrap"}}>
      <input className="fi" placeholder="🔍 Search..." value={srch} onChange={e=>setSrch(e.target.value)} style={{width:200}}/>
      <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
        {sts.map(s=><button key={s} className="btn" onClick={()=>setSf(s)} style={{padding:"6px 10px",fontSize:12,background:sf===s?"#6366f1":"#1e2235",color:sf===s?"#fff":"#64748b",border:"1px solid "+(sf===s?"#6366f1":"#2a2d3e")}}>{s}</button>)}
      </div>
      <button className="btn" onClick={()=>{setSm(true);setEid(null);setForm({...ef,assignedTo:cu.name});}} style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"9px 16px",fontSize:14,flexShrink:0}}>+ Add</button>
    </div>

    <div className="card" style={{padding:0,overflow:"hidden"}}>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead><tr style={{background:"#13151f",borderBottom:"1px solid #2a2d3e"}}>
          {["Candidate","Phone","Exp","CTC Exp","CPC","CV","Status",isAdmin?"By":"","Actions"].filter(Boolean).map(h=><th key={h} style={{padding:"11px 13px",textAlign:"left",fontSize:11,fontWeight:600,color:"#64748b",textTransform:"uppercase",letterSpacing:"0.4px"}}>{h}</th>)}
        </tr></thead>
        <tbody>
          {fl.map(c=>(
            <tr key={c.id} className="tr" style={{borderBottom:"1px solid #1e2235"}}>
              <td style={{padding:"11px 13px"}}><div style={{fontWeight:600,color:"#fff",fontSize:13}}>{c.name}</div><div style={{fontSize:11,color:"#64748b"}}>{c.city}</div></td>
              <td style={{padding:"11px 13px",fontSize:13,color:"#94a3b8"}}>{c.phone}</td>
              <td style={{padding:"11px 13px",fontSize:13,color:"#94a3b8"}}>{c.experience}y</td>
              <td style={{padding:"11px 13px",fontSize:13,color:"#94a3b8"}}>{fmt(c.expectedSalary)}</td>
              <td style={{padding:"11px 13px"}}><span style={{fontSize:11,color:CPC_C[c.cpcRating]||"#64748b",fontWeight:600}}>{CPC_L[c.cpcRating]}</span></td>
              <td style={{padding:"11px 13px"}}>
                {c.cvName
                  ?<button className="btn" onClick={()=>setCvMo(c)} style={{background:"#0d2416",color:"#10b981",padding:"5px 9px",fontSize:11,border:"1px solid #10b98133"}}>📎 {c.cvName.substring(0,12)}{c.cvName.length>12?"…":""}</button>
                  :<button className="btn" onClick={()=>{setEid(c.id);document.getElementById("cvup_"+c.id)?.click();}} style={{background:"#1e2235",color:"#64748b",padding:"5px 9px",fontSize:11}}>+ Upload</button>
                }
                <input id={"cvup_"+c.id} type="file" accept=".pdf,.doc,.docx" style={{display:"none"}} onChange={e=>handleCVUpload(c.id,e.target.files[0])}/>
              </td>
              <td style={{padding:"11px 13px"}}><span className="badge" style={{background:(SC[c.status]||"#6b7280")+"22",color:SC[c.status]}}>{c.status}</span></td>
              {isAdmin&&<td style={{padding:"11px 13px",fontSize:11,color:"#64748b"}}>{c.assignedTo}</td>}
              <td style={{padding:"11px 13px"}}>
                <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                  <button className="btn" onClick={()=>setProf(c)} style={{background:"#1e2235",color:"#6366f1",padding:"5px 8px",fontSize:11}}>👁 View</button>
                  <button className="btn" onClick={()=>{setEid(c.id);setForm({...c});setSm(true);}} style={{background:"#2a2d3e",color:"#94a3b8",padding:"5px 8px",fontSize:11}}>✏️</button>
                  <button className="btn" onClick={()=>waCandidate(c,"general")} style={{background:"#0d2416",color:"#10b981",padding:"5px 8px",fontSize:11,border:"1px solid #10b98133"}} title="WhatsApp">💬</button>
                  {isAdmin&&<button className="btn" onClick={()=>openEmailModal(c)} style={{background:"#0d1a2e",color:"#3b82f6",padding:"5px 8px",fontSize:11,border:"1px solid #3b82f633"}} title="Email to Company">✉️</button>}
                </div>
              </td>
            </tr>
          ))}
          {fl.length===0&&<tr><td colSpan={9} style={{padding:"28px",textAlign:"center",color:"#4a5568",fontSize:14}}>No candidates found</td></tr>}
        </tbody>
      </table>
    </div>

    {/* CV detail modal */}
    {cvMo&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setCvMo(null)}><div className="mo" style={{width:480}}>
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:17,color:"#fff",marginBottom:18}}>📎 CV – {cvMo.name}</div>
      <div style={{background:"#0f1117",borderRadius:10,padding:16,border:"1px solid #2a2d3e",marginBottom:16}}>
        <div style={{fontSize:13,color:"#94a3b8",marginBottom:8}}>File: <span style={{color:"#fff",fontWeight:600}}>{cvMo.cvName}</span></div>
        {cvMo.cvDriveLink&&<div style={{fontSize:13,color:"#94a3b8",marginBottom:8}}>Drive Link: <a href={cvMo.cvDriveLink} target="_blank" rel="noreferrer" style={{color:"#3b82f6"}}>{cvMo.cvDriveLink}</a></div>}
      </div>
      <div style={{marginBottom:14}}>
        <label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:6}}>Google Drive Link (optional – paste after uploading to Drive)</label>
        <input className="fi" placeholder="https://drive.google.com/file/d/..." value={cvMo.cvDriveLink||""} onChange={e=>{const updated={...cvMo,cvDriveLink:e.target.value};setCvMo(updated);setCands(cands.map(c=>c.id===cvMo.id?updated:c));}}/>
      </div>
      <div style={{display:"flex",gap:10}}>
        <button className="btn" onClick={()=>downloadCV(cvMo)} style={{flex:1,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"10px",fontSize:14}}>⬇️ Download CV</button>
        <button className="btn" onClick={()=>{document.getElementById("cvup_modal")?.click();}} style={{flex:1,background:"#1e2235",color:"#94a3b8",padding:"10px",fontSize:14}}>🔄 Replace CV</button>
        <button className="btn" onClick={()=>setCvMo(null)} style={{background:"#2a2d3e",color:"#94a3b8",padding:"10px 16px",fontSize:14}}>Close</button>
      </div>
      <input id="cvup_modal" type="file" accept=".pdf,.doc,.docx" style={{display:"none"}} onChange={async e=>{await handleCVUpload(cvMo.id,e.target.files[0]);setCvMo(cands.find(c=>c.id===cvMo.id)||cvMo);}}/>
    </div></div>}

    {/* Email to Company modal */}
    {emailMo&&<EmailModal emailMo={emailMo} reqs={reqs} clients={clients} settings={settings} onSend={sendCandidateEmail} onClose={()=>setEmailMo(null)}/>}

    {/* Profile view */}
    {prof&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setProf(null)}><div className="mo" style={{width:640}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
        <div>
          <div style={{fontFamily:"'Sora',sans-serif",fontWeight:800,fontSize:22,color:"#fff"}}>{prof.name}</div>
          <div style={{fontSize:13,color:"#64748b",marginTop:3}}>{prof.city} · {prof.experience} yrs exp · {prof.skills?.split(",")[0]}</div>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:17,color:CPC_C[prof.cpcRating]}}>{CPC_L[prof.cpcRating]}</div>
          <div style={{fontSize:11,fontWeight:700,color:CPC_C[prof.cpcRating],background:CPC_C[prof.cpcRating]+"22",padding:"3px 10px",borderRadius:20,marginTop:3}}>CPC {CPC_N[prof.cpcRating]} Certified</div>
        </div>
      </div>
      {/* CPC scores */}
      <div style={{background:"#0f1117",borderRadius:10,padding:14,marginBottom:14,border:"1px solid #2a2d3e"}}>
        <div style={{fontSize:11,fontWeight:700,color:"#6366f1",textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:10}}>CPC Evaluation</div>
        {[["Work History",prof.workScore],["Communication",prof.commScore],["Behaviour",prof.behavScore]].map(([l,sc])=>(
          <div key={l} style={{display:"flex",alignItems:"center",gap:10,marginBottom:7}}>
            <div style={{width:108,fontSize:12,color:"#94a3b8"}}>{l}</div>
            <div style={{flex:1,height:6,background:"#2a2d3e",borderRadius:3}}><div style={{height:"100%",width:`${(sc/5)*100}%`,background:"linear-gradient(90deg,#6366f1,#8b5cf6)",borderRadius:3}}/></div>
            <div style={{fontSize:12,fontWeight:700,color:"#fff",width:24}}>{sc}/5</div>
          </div>
        ))}
        {prof.cpcNotes&&<div style={{marginTop:8,fontSize:12,color:"#94a3b8",fontStyle:"italic"}}>📝 {prof.cpcNotes}</div>}
      </div>
      {/* Details grid */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,fontSize:13,marginBottom:14}}>
        {[["📞 Phone",prof.phone],["📧 Email",prof.email],["💼 Current CTC",fmt(prof.currentSalary)],["💰 Expected CTC",fmt(prof.expectedSalary)],["🏷️ Skills",prof.skills],["📡 Source",prof.source]].map(([l,v])=>(
          <div key={l} style={{background:"#0f1117",borderRadius:8,padding:"9px 12px",border:"1px solid #1e2235"}}><div style={{fontSize:11,color:"#64748b",marginBottom:2}}>{l}</div><div style={{color:"#fff",fontWeight:500}}>{v}</div></div>
        ))}
      </div>
      {/* CV section */}
      <div style={{background:"#0f1117",borderRadius:10,padding:14,border:"1px solid #2a2d3e",marginBottom:14}}>
        <div style={{fontSize:12,fontWeight:700,color:"#64748b",marginBottom:8,textTransform:"uppercase"}}>CV / Resume</div>
        {prof.cvName
          ?<div style={{display:"flex",gap:10,alignItems:"center"}}>
            <span style={{fontSize:13,color:"#10b981"}}>📎 {prof.cvName}</span>
            <button className="btn" onClick={()=>downloadCV(prof)} style={{background:"#0d2416",color:"#10b981",padding:"6px 12px",fontSize:12,border:"1px solid #10b98133"}}>⬇️ Download</button>
            {prof.cvDriveLink&&<a href={prof.cvDriveLink} target="_blank" rel="noreferrer" style={{color:"#3b82f6",fontSize:12}}>🔗 Drive Link</a>}
          </div>
          :<div style={{fontSize:13,color:"#4a5568"}}>No CV uploaded yet</div>
        }
      </div>
      {/* Action buttons */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:9}}>
        <button className="btn" onClick={()=>{openWA(prof.phone,`Hello ${prof.name}! 👋\n\nGreetings from Career Planet Consultancy!\n\nWe have an exciting job opportunity for you in Real Estate. Please let us know your availability to discuss.\n\n– Career Planet Consultancy`);toast2("WhatsApp opened");}} style={{background:"#0d2416",color:"#10b981",padding:"9px",fontSize:13,border:"1px solid #10b98133"}}>💬 WhatsApp</button>
        <button className="btn" onClick={()=>{openGmail(prof.email,`Job Opportunity – Career Planet Consultancy`,`Dear ${prof.name},\n\nGreetings from Career Planet Consultancy!\n\nWe have a suitable job opportunity for you.\n\nPlease share your updated CV and confirm your interest.\n\nBest regards,\n${settings.adminName}\nCareer Planet Consultancy`);toast2("Gmail opened for candidate");}} style={{background:"#0d1a2e",color:"#3b82f6",padding:"9px",fontSize:13,border:"1px solid #3b82f633"}}>✉️ Email</button>
        {isAdmin&&<button className="btn" onClick={()=>{setProf(null);openEmailModal(prof);}} style={{background:"#1a1020",color:"#8b5cf6",padding:"9px",fontSize:13,border:"1px solid #8b5cf633"}}>📤 Send to Company</button>}
      </div>
      <button className="btn" onClick={()=>setProf(null)} style={{marginTop:12,width:"100%",background:"#2a2d3e",color:"#94a3b8",padding:"10px",fontSize:14}}>Close</button>
    </div></div>}

    {/* Add/Edit modal */}
    {sm&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setSm(false)}><div className="mo" style={{width:640}}>
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:18,color:"#fff",marginBottom:18}}>{eid?"Edit":"Add"} Candidate</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13}}>
        {[["Full Name","name","text"],["Phone","phone","text"],["Email","email","text"],["City","city","text"],["Experience (yrs)","experience","number"],["Current CTC (₹)","currentSalary","number"],["Expected CTC (₹)","expectedSalary","number"],["Skills","skills","text"]].map(([l,k,t])=>(
          <div key={k}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>{l}</label><input className="fi" type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
        ))}
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Source</label><select className="fi" value={form.source} onChange={e=>setForm({...form,source:e.target.value})}>{srcs.map(s=><option key={s}>{s}</option>)}</select></div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Status</label><select className="fi" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{["Available","Submitted","Interviewing","Selected","Joined","Rejected"].map(s=><option key={s}>{s}</option>)}</select></div>
        {isAdmin&&<div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Assign To</label><select className="fi" value={form.assignedTo} onChange={e=>setForm({...form,assignedTo:e.target.value})}>{recs.map(r=><option key={r}>{r}</option>)}</select></div>}
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>CPC Rating</label><select className="fi" value={form.cpcRating} onChange={e=>setForm({...form,cpcRating:Number(e.target.value)})}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{CPC_L[n]}</option>)}</select></div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Work Score(1-5)</label><select className="fi" value={form.workScore} onChange={e=>setForm({...form,workScore:Number(e.target.value)})}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Comm Score(1-5)</label><select className="fi" value={form.commScore} onChange={e=>setForm({...form,commScore:Number(e.target.value)})}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Behaviour Score(1-5)</label><select className="fi" value={form.behavScore} onChange={e=>setForm({...form,behavScore:Number(e.target.value)})}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></div>
        <div style={{gridColumn:"1/-1"}}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>CPC Notes / Recruiter Remarks</label><textarea className="fi" rows={2} value={form.cpcNotes} onChange={e=>setForm({...form,cpcNotes:e.target.value})}/></div>
        <div style={{gridColumn:"1/-1"}}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Google Drive CV Link (paste after uploading CV to your Drive)</label>
          <input className="fi" placeholder="https://drive.google.com/file/d/..." value={form.cvDriveLink} onChange={e=>setForm({...form,cvDriveLink:e.target.value})}/>
        </div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:18}}>
        <button className="btn" onClick={save} style={{flex:1,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"11px",fontSize:14}}>Save Candidate</button>
        <button className="btn" onClick={()=>setSm(false)} style={{flex:1,background:"#2a2d3e",color:"#94a3b8",padding:"11px",fontSize:14}}>Cancel</button>
      </div>
    </div></div>}
  </div>);
}

// ─────────────────────────────────────────────────────────────────────────────
// EMAIL MODAL  (send candidate profile to company)
// ─────────────────────────────────────────────────────────────────────────────
function EmailModal({emailMo,reqs,clients,settings,onSend,onClose}){
  const {cand,req,cl}=emailMo;
  const [body,setBody]=useState(()=>buildCandidateEmailBody(cand,req,cl?.name,settings.adminName));
  const [to,setTo]=useState(cl?.email||"");
  return(<div className="ov" onClick={e=>e.target===e.currentTarget&&onClose()}><div className="mo" style={{width:680}}>
    <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:18,color:"#fff",marginBottom:6}}>📤 Send Candidate Profile to Company</div>
    <div style={{fontSize:13,color:"#64748b",marginBottom:18}}>This will open Gmail with the candidate details pre-filled. Just click Send in Gmail.</div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13,marginBottom:13}}>
      <div style={{gridColumn:"1/-1"}}>
        <label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Sending To (Company Email)</label>
        <input className="fi" value={to} onChange={e=>setTo(e.target.value)} placeholder="hr@company.com"/>
      </div>
    </div>
    <div style={{background:"#0f1117",borderRadius:10,padding:14,marginBottom:14,border:"1px solid #2a2d3e"}}>
      <div style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",marginBottom:8}}>Candidate Summary</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,fontSize:12}}>
        {[["Name",cand.name],["Position",req?.title||"—"],["City",cand.city],["Experience",cand.experience+" yrs"],["Expected CTC",fmt(cand.expectedSalary)],["CPC Rating",CPC_L[cand.cpcRating]]].map(([l,v])=>(
          <div key={l} style={{color:"#94a3b8"}}>{l}: <span style={{color:"#fff",fontWeight:600}}>{v}</span></div>
        ))}
      </div>
      {cand.cvDriveLink&&<div style={{marginTop:8,fontSize:12,color:"#10b981"}}>📎 CV Drive Link attached</div>}
    </div>
    <div style={{marginBottom:14}}>
      <label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Email Body (editable)</label>
      <textarea className="fi" rows={10} value={body} onChange={e=>setBody(e.target.value)} style={{fontSize:12,lineHeight:1.6}}/>
    </div>
    <div style={{background:"#0d1a0d",border:"1px solid #10b98133",borderRadius:8,padding:"10px 14px",fontSize:12,color:"#10b981",marginBottom:14}}>
      ✅ Clicking "Open Gmail" will open your Gmail account with this email pre-filled. Just press Send!
    </div>
    <div style={{display:"flex",gap:10}}>
      <button className="btn" onClick={()=>onSend(cand,req,{...cl,email:to},body)} style={{flex:1,background:"linear-gradient(135deg,#3b82f6,#6366f1)",color:"#fff",padding:"12px",fontSize:14}}>📧 Open Gmail & Send</button>
      <button className="btn" onClick={onClose} style={{background:"#2a2d3e",color:"#94a3b8",padding:"12px 20px",fontSize:14}}>Cancel</button>
    </div>
  </div></div>);
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERVIEWS  (with WhatsApp + Email reminders)
// ─────────────────────────────────────────────────────────────────────────────
function IvsPage({cu,isAdmin,ivs,setIvs,cands,reqs,clients,settings,toast2}){
  const ef={candidateId:"",reqId:"",clientId:"",date:today,time:"10:00",location:"",round:"Round 1",status:"Scheduled",result:"",assignedTo:cu.name};
  const [sm,setSm]=useState(false); const [form,setForm]=useState(ef); const [eid,setEid]=useState(null);
  const [remMo,setRemMo]=useState(null);
  const vis=isAdmin?ivs:ivs.filter(i=>i.assignedTo===cu.name);
  const grp={Scheduled:vis.filter(i=>i.status==="Scheduled"),Completed:vis.filter(i=>i.status==="Completed"),Cancelled:vis.filter(i=>i.status==="Cancelled")};

  const save=()=>{
    if(!form.candidateId||!form.date)return toast2("Candidate and date required","error");
    if(eid){setIvs(ivs.map(i=>i.id===eid?{...form,id:eid,candidateId:Number(form.candidateId),reqId:Number(form.reqId),clientId:Number(form.clientId)}:i));toast2("Interview updated!");}
    else{setIvs([...ivs,{...form,id:Date.now(),candidateId:Number(form.candidateId),reqId:Number(form.reqId),clientId:Number(form.clientId)}]);toast2("Interview scheduled!");}
    setSm(false);setEid(null);
  };

  const sendWAReminder=(iv)=>{
    const c=cands.find(x=>x.id===iv.candidateId); const r=reqs.find(x=>x.id===iv.reqId); const cl=clients.find(x=>x.id===iv.clientId);
    if(!c)return toast2("Candidate not found","error");
    openWA(c.phone, buildWAReminderMsg(c,iv,r,cl?.name||"the company"));
    toast2("WhatsApp reminder opened for "+c.name);
  };

  const sendEmailReminder=(iv)=>{
    const c=cands.find(x=>x.id===iv.candidateId); const r=reqs.find(x=>x.id===iv.reqId); const cl=clients.find(x=>x.id===iv.clientId);
    if(!c)return toast2("Candidate not found","error");
    openGmail(c.email, `Interview Scheduled – ${r?.title||"Position"} at ${cl?.name||"Company"} | ${settings.companyName}`, buildInterviewEmailBody(c,iv,r,cl?.name||"the company"));
    toast2("Gmail reminder opened for "+c.name);
  };

  const notifyCompany=(iv)=>{
    const c=cands.find(x=>x.id===iv.candidateId); const r=reqs.find(x=>x.id===iv.reqId); const cl=clients.find(x=>x.id===iv.clientId);
    if(!cl?.email)return toast2("No email for this client","error");
    const subj=`Interview Confirmation – ${c?.name} for ${r?.title} | ${settings.companyName}`;
    const body=`Dear ${cl.contact||"HR Team"},\n\nThis is to confirm the interview details:\n\nCandidate : ${c?.name}\nPosition  : ${r?.title}\nDate      : ${iv.date}\nTime      : ${iv.time}\nLocation  : ${iv.location}\nRound     : ${iv.round}\n\nCandidate CPC Rating: ${CPC_L[c?.cpcRating||0]}\n\nPlease confirm the schedule.\n\nWarm regards,\n${settings.adminName}\n${settings.companyName}`;
    openGmail(cl.email, subj, body);
    toast2("Company notification opened in Gmail");
  };

  return(<div>
    <div style={{display:"flex",justifyContent:"flex-end",marginBottom:18}}>
      <button className="btn" onClick={()=>{setSm(true);setEid(null);setForm({...ef,assignedTo:cu.name});}} style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"10px 20px",fontSize:14}}>+ Schedule Interview</button>
    </div>
    {Object.entries(grp).map(([g,list])=>list.length===0?null:(
      <div key={g} style={{marginBottom:22}}>
        <div style={{fontSize:13,fontWeight:700,color:"#64748b",textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:12}}>{g} ({list.length})</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:13}}>
          {list.map(iv=>{
            const c=cands.find(x=>x.id===iv.candidateId); const r=reqs.find(x=>x.id===iv.reqId); const cl=clients.find(x=>x.id===iv.clientId);
            return(<div key={iv.id} className="card">
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                <div style={{fontWeight:700,color:"#fff",fontSize:15}}>{c?.name||"—"}</div>
                <span className="badge" style={{background:(SC[iv.status]||"#6b7280")+"22",color:SC[iv.status]}}>{iv.status}</span>
              </div>
              <div style={{fontSize:12,color:"#94a3b8",display:"flex",flexDirection:"column",gap:4,marginBottom:12}}>
                <div>📋 {r?.title||"—"} {isAdmin&&cl&&`· ${cl.name}`}</div>
                <div>📅 {iv.date} at {iv.time}</div>
                <div>📍 {iv.location}</div>
                <div>🔁 {iv.round} {isAdmin&&`· 🧑 ${iv.assignedTo}`}</div>
                {iv.result&&<div style={{color:iv.result==="Selected"?"#10b981":iv.result==="Rejected"?"#ef4444":"#f59e0b",fontWeight:600}}>Result: {iv.result}</div>}
              </div>
              {/* Reminder buttons */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:7}}>
                <button className="btn" onClick={()=>sendWAReminder(iv)} style={{background:"#0d2416",color:"#10b981",padding:"7px",fontSize:12,border:"1px solid #10b98133"}}>💬 WA Reminder</button>
                <button className="btn" onClick={()=>sendEmailReminder(iv)} style={{background:"#0d1a2e",color:"#3b82f6",padding:"7px",fontSize:12,border:"1px solid #3b82f633"}}>✉️ Email Reminder</button>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7}}>
                {isAdmin&&<button className="btn" onClick={()=>notifyCompany(iv)} style={{background:"#1a0d2e",color:"#8b5cf6",padding:"7px",fontSize:12,border:"1px solid #8b5cf633"}}>🏢 Notify Company</button>}
                <button className="btn" onClick={()=>{setEid(iv.id);setForm({...iv});setSm(true);}} style={{background:"#2a2d3e",color:"#94a3b8",padding:"7px",fontSize:12}}>✏️ Edit</button>
              </div>
            </div>);
          })}
        </div>
      </div>
    ))}
    {sm&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setSm(false)}><div className="mo">
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:18,color:"#fff",marginBottom:18}}>{eid?"Edit":"Schedule"} Interview</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13}}>
        <div style={{gridColumn:"1/-1"}}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Candidate</label>
          <select className="fi" value={form.candidateId} onChange={e=>setForm({...form,candidateId:e.target.value})}>
            <option value="">Select...</option>
            {(isAdmin?cands:cands.filter(c=>c.assignedTo===cu.name)).map(c=><option key={c.id} value={c.id}>{c.name} – {c.phone}</option>)}
          </select>
        </div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Job Role</label>
          <select className="fi" value={form.reqId} onChange={e=>setForm({...form,reqId:e.target.value})}>
            <option value="">Select...</option>
            {(isAdmin?reqs:reqs.filter(r=>r.assignedTo===cu.name)).map(r=><option key={r.id} value={r.id}>{r.title}</option>)}
          </select>
        </div>
        {isAdmin&&<div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Client Company</label>
          <select className="fi" value={form.clientId} onChange={e=>setForm({...form,clientId:e.target.value})}>
            <option value="">Select...</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>}
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Date</label><input className="fi" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Time</label><input className="fi" type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></div>
        <div style={{gridColumn:"1/-1"}}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Interview Location / Address</label><input className="fi" value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Round</label>
          <select className="fi" value={form.round} onChange={e=>setForm({...form,round:e.target.value})}>
            {["Round 1","Round 2","Round 3","HR Round","Final Round","Walk-in"].map(r=><option key={r}>{r}</option>)}
          </select>
        </div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Status</label>
          <select className="fi" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
            {["Scheduled","Completed","Cancelled","Rescheduled"].map(s=><option key={s}>{s}</option>)}
          </select>
        </div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Result</label>
          <select className="fi" value={form.result} onChange={e=>setForm({...form,result:e.target.value})}>
            <option value="">Pending</option>{["Selected","Rejected","Next Round","Hold"].map(s=><option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:18}}>
        <button className="btn" onClick={save} style={{flex:1,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"11px",fontSize:14}}>Save</button>
        <button className="btn" onClick={()=>setSm(false)} style={{flex:1,background:"#2a2d3e",color:"#94a3b8",padding:"11px",fontSize:14}}>Cancel</button>
      </div>
    </div></div>}
  </div>);
}

// ─────────────────────────────────────────────────────────────────────────────
// BILLING
// ─────────────────────────────────────────────────────────────────────────────
function Billing({invs,setInvs,clients,cands,toast2}){
  const [sm,setSm]=useState(false); const ef={clientId:"",candidateId:"",amount:"",date:today,dueDate:"",status:"Pending",notes:""}; const [form,setForm]=useState(ef); const [eid,setEid]=useState(null);
  const tp=invs.filter(i=>i.status==="Pending").reduce((s,i)=>s+Number(i.amount),0);
  const td=invs.filter(i=>i.status==="Paid").reduce((s,i)=>s+Number(i.amount),0);
  const save=()=>{
    if(!form.clientId||!form.amount)return toast2("Client and amount required","error");
    if(eid){setInvs(invs.map(i=>i.id===eid?{...form,id:eid,clientId:Number(form.clientId),candidateId:Number(form.candidateId),amount:Number(form.amount)}:i));toast2("Updated!");}
    else{setInvs([...invs,{...form,id:Date.now(),clientId:Number(form.clientId),candidateId:Number(form.candidateId),amount:Number(form.amount)}]);toast2("Invoice created!");}
    setSm(false);setEid(null);
  };
  return(<div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14,marginBottom:22}}>
      {[{l:"Pending",v:fmt(tp),c:"#f59e0b",i:"⏳"},{l:"Collected",v:fmt(td),c:"#10b981",i:"✅"},{l:"Total Invoices",v:invs.length,c:"#6366f1",i:"🧾"}].map((s,i)=>(
        <div key={i} className="card" style={{display:"flex",alignItems:"center",gap:14}}><div style={{fontSize:28}}>{s.i}</div><div><div style={{fontSize:21,fontWeight:800,color:s.c,fontFamily:"'Sora',sans-serif"}}>{s.v}</div><div style={{fontSize:12,color:"#64748b",marginTop:2}}>{s.l}</div></div></div>
      ))}
    </div>
    <div style={{display:"flex",justifyContent:"flex-end",marginBottom:14}}>
      <button className="btn" onClick={()=>{setSm(true);setEid(null);setForm(ef);}} style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"10px 20px",fontSize:14}}>+ Create Invoice</button>
    </div>
    <div className="card" style={{padding:0,overflow:"hidden"}}>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead><tr style={{background:"#13151f",borderBottom:"1px solid #2a2d3e"}}>
          {["#","Client","Candidate","Amount","Invoice Date","Due Date","Status","Action"].map(h=><th key={h} style={{padding:"11px 14px",textAlign:"left",fontSize:11,fontWeight:600,color:"#64748b",textTransform:"uppercase"}}>{h}</th>)}
        </tr></thead>
        <tbody>{invs.map((inv,idx)=>{
          const cl=clients.find(c=>c.id===inv.clientId); const ca=cands.find(c=>c.id===inv.candidateId);
          return(<tr key={inv.id} className="tr" style={{borderBottom:"1px solid #1e2235"}}>
            <td style={{padding:"12px 14px",color:"#64748b",fontSize:13}}>INV-{String(idx+1).padStart(3,"0")}</td>
            <td style={{padding:"12px 14px",fontWeight:600,color:"#fff"}}>{cl?.name}</td>
            <td style={{padding:"12px 14px",color:"#94a3b8"}}>{ca?.name}</td>
            <td style={{padding:"12px 14px",fontWeight:700,color:"#10b981"}}>{fmt(inv.amount)}</td>
            <td style={{padding:"12px 14px",color:"#94a3b8",fontSize:13}}>{inv.date}</td>
            <td style={{padding:"12px 14px",color:"#94a3b8",fontSize:13}}>{inv.dueDate}</td>
            <td style={{padding:"12px 14px"}}><span className="badge" style={{background:(SC[inv.status]||"#6b7280")+"22",color:SC[inv.status]}}>{inv.status}</span></td>
            <td style={{padding:"12px 14px"}}><div style={{display:"flex",gap:6}}>
              {inv.status==="Pending"&&<button className="btn" onClick={()=>{setInvs(invs.map(i=>i.id===inv.id?{...i,status:"Paid"}:i));toast2("Marked Paid!");}} style={{background:"#0d2e1a",color:"#10b981",padding:"6px 10px",fontSize:12}}>✅ Paid</button>}
              <button className="btn" onClick={()=>{setEid(inv.id);setForm({...inv});setSm(true);}} style={{background:"#2a2d3e",color:"#94a3b8",padding:"6px 10px",fontSize:12}}>Edit</button>
            </div></td>
          </tr>);
        })}</tbody>
      </table>
    </div>
    {sm&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setSm(false)}><div className="mo">
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:18,color:"#fff",marginBottom:18}}>{eid?"Edit":"Create"} Invoice</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13}}>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Client</label><select className="fi" value={form.clientId} onChange={e=>setForm({...form,clientId:e.target.value})}><option value="">Select...</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Candidate</label><select className="fi" value={form.candidateId} onChange={e=>setForm({...form,candidateId:e.target.value})}><option value="">Select...</option>{cands.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        {[["Amount (₹)","amount","number"],["Invoice Date","date","date"],["Due Date","dueDate","date"]].map(([l,k,t])=>(
          <div key={k}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>{l}</label><input className="fi" type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
        ))}
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Status</label><select className="fi" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Pending</option><option>Paid</option><option>Overdue</option></select></div>
        <div style={{gridColumn:"1/-1"}}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Notes</label><textarea className="fi" rows={2} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:18}}>
        <button className="btn" onClick={save} style={{flex:1,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"11px",fontSize:14}}>Save</button>
        <button className="btn" onClick={()=>setSm(false)} style={{flex:1,background:"#2a2d3e",color:"#94a3b8",padding:"11px",fontSize:14}}>Cancel</button>
      </div>
    </div></div>}
  </div>);
}

// ─────────────────────────────────────────────────────────────────────────────
// STAFF
// ─────────────────────────────────────────────────────────────────────────────
function Staff({users,setUsers,toast2}){
  const [sm,setSm]=useState(false); const [form,setForm]=useState({name:"",username:"",password:"",role:"recruiter",active:true}); const [eid,setEid]=useState(null);
  const save=()=>{
    if(!form.name||!form.username||!form.password)return toast2("All fields required","error");
    const dup=users.find(u=>u.username===form.username&&u.id!==eid);
    if(dup)return toast2("Username already exists","error");
    if(eid){setUsers(users.map(u=>u.id===eid?{...form,id:eid}:u));toast2("Staff updated!");}
    else{setUsers([...users,{...form,id:Date.now()}]);toast2("Staff added!");}
    setSm(false);setEid(null);
  };
  return(<div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:18,alignItems:"center"}}>
      <div style={{fontSize:14,color:"#64748b"}}>Manage staff logins and access</div>
      <button className="btn" onClick={()=>{setSm(true);setEid(null);setForm({name:"",username:"",password:"",role:"recruiter",active:true});}} style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"10px 20px",fontSize:14}}>+ Add Staff</button>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))",gap:14}}>
      {users.map(u=>(
        <div key={u.id} className="card">
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
            <div style={{width:46,height:46,background:u.role==="admin"?"linear-gradient(135deg,#f59e0b,#ef4444)":"linear-gradient(135deg,#6366f1,#8b5cf6)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:800}}>{u.name[0]}</div>
            <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15,color:"#fff"}}>{u.name}</div><div style={{fontSize:11,color:u.role==="admin"?"#f59e0b":"#6366f1",fontWeight:600,textTransform:"uppercase"}}>{u.role}</div></div>
            <span className="badge" style={{background:u.active?"#10b98122":"#6b728022",color:u.active?"#10b981":"#6b7280"}}>{u.active?"Active":"Inactive"}</span>
          </div>
          <div style={{fontSize:12,color:"#64748b",marginBottom:12}}>
            <div>👤 Login: <span style={{color:"#94a3b8",fontWeight:600}}>{u.username}</span></div>
            <div style={{marginTop:3}}>🔐 <span style={{color:"#94a3b8"}}>{u.role==="admin"?"Full Access":"Own Candidates & Interviews only"}</span></div>
          </div>
          <div style={{display:"flex",gap:7}}>
            <button className="btn" onClick={()=>{setEid(u.id);setForm({...u});setSm(true);}} style={{flex:1,background:"#2a2d3e",color:"#94a3b8",padding:"7px",fontSize:13}}>Edit</button>
            <button className="btn" onClick={()=>{setUsers(users.map(x=>x.id===u.id?{...x,active:!x.active}:x));toast2(u.active?u.name+" deactivated":u.name+" activated");}} style={{flex:1,background:u.active?"#2d1515":"#0d2416",color:u.active?"#ef4444":"#10b981",padding:"7px",fontSize:13}}>{u.active?"Deactivate":"Activate"}</button>
          </div>
        </div>
      ))}
    </div>
    {sm&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setSm(false)}><div className="mo" style={{width:440}}>
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:18,color:"#fff",marginBottom:18}}>{eid?"Edit":"Add"} Staff</div>
      <div style={{display:"flex",flexDirection:"column",gap:13}}>
        {[["Full Name","name","text"],["Username (login ID)","username","text"],["Password","password","password"]].map(([l,k,t])=>(
          <div key={k}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>{l}</label><input className="fi" type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
        ))}
        <div><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>Role & Access</label>
          <select className="fi" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
            <option value="recruiter">Recruiter – Limited Access</option>
            <option value="admin">Admin – Full Access</option>
          </select>
        </div>
        <div style={{background:"#0f1117",borderRadius:8,padding:"11px",border:"1px solid #1e2235",fontSize:12,color:"#64748b"}}>
          {form.role==="admin"
            ?<div style={{color:"#10b981"}}>✅ Full access – All modules including Clients, Billing, Reports, Staff, Settings</div>
            :<div>✅ Dashboard (own stats)<br/>✅ Requirements (assigned, no client contacts)<br/>✅ Candidates (own only, can upload CV)<br/>✅ Interviews (own only, WA & email reminders)<br/><span style={{color:"#ef4444"}}>❌ No client details, billing, reports</span></div>}
        </div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:18}}>
        <button className="btn" onClick={save} style={{flex:1,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"11px",fontSize:14}}>Save</button>
        <button className="btn" onClick={()=>setSm(false)} style={{flex:1,background:"#2a2d3e",color:"#94a3b8",padding:"11px",fontSize:14}}>Cancel</button>
      </div>
    </div></div>}
  </div>);
}

// ─────────────────────────────────────────────────────────────────────────────
// SETTINGS
// ─────────────────────────────────────────────────────────────────────────────
function Settings({settings,setSettings,toast2}){
  const [form,setForm]=useState({...settings});
  const save=()=>{ setSettings({...form}); toast2("Settings saved!"); };
  return(<div style={{maxWidth:640}}>
    <div className="card" style={{marginBottom:18}}>
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:16,color:"#fff",marginBottom:16}}>🏢 Company Information</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13}}>
        {[["Company Name","companyName"],["Admin / Your Name","adminName"],["Your Email (Gmail)","adminEmail"],["Your Phone","adminPhone"]].map(([l,k])=>(
          <div key={k}><label style={{fontSize:12,color:"#64748b",fontWeight:600,display:"block",marginBottom:5}}>{l}</label><input className="fi" value={form[k]||""} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
        ))}
      </div>
    </div>
    <div className="card" style={{marginBottom:18}}>
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:16,color:"#fff",marginBottom:14}}>📧 Gmail Email Setup</div>
      <div style={{background:"#0d1a2e",border:"1px solid #3b82f633",borderRadius:10,padding:16,fontSize:13,color:"#94a3b8",lineHeight:1.7}}>
        <div style={{color:"#3b82f6",fontWeight:700,marginBottom:8}}>How Gmail sending works in this CRM:</div>
        <div>1. When you click "Send to Company" or "Email Reminder", Gmail opens automatically in a new tab.</div>
        <div>2. The email is <b style={{color:"#fff"}}>pre-filled</b> with the candidate details, subject, and message body.</div>
        <div>3. You just click <b style={{color:"#10b981"}}>Send</b> in Gmail — completely free, no limits.</div>
        <div style={{marginTop:8,color:"#f59e0b"}}>⚡ Make sure you are logged into Gmail in your browser before clicking send.</div>
      </div>
    </div>
    <div className="card" style={{marginBottom:18}}>
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:16,color:"#fff",marginBottom:14}}>💬 WhatsApp Setup</div>
      <div style={{background:"#0d2416",border:"1px solid #10b98133",borderRadius:10,padding:16,fontSize:13,color:"#94a3b8",lineHeight:1.7}}>
        <div style={{color:"#10b981",fontWeight:700,marginBottom:8}}>How WhatsApp click-to-send works:</div>
        <div>1. Click the 💬 WhatsApp button next to any candidate or interview.</div>
        <div>2. WhatsApp Web (or app on mobile) opens with the message <b style={{color:"#fff"}}>pre-typed</b>.</div>
        <div>3. Just press <b style={{color:"#10b981"}}>Send</b> — completely free, no API needed.</div>
        <div style={{marginTop:8,color:"#f59e0b"}}>⚡ On desktop: WhatsApp Web must be open. On mobile: WhatsApp app opens directly.</div>
      </div>
    </div>
    <div className="card" style={{marginBottom:18}}>
      <div style={{fontFamily:"'Sora',sans-serif",fontWeight:700,fontSize:16,color:"#fff",marginBottom:14}}>📎 CV / Google Drive Setup</div>
      <div style={{background:"#150d2e",border:"1px solid #8b5cf633",borderRadius:10,padding:16,fontSize:13,color:"#94a3b8",lineHeight:1.7}}>
        <div style={{color:"#8b5cf6",fontWeight:700,marginBottom:8}}>How CV upload & sharing works:</div>
        <div>1. Recruiters upload CV files directly from the Candidates page (PDF, DOC, DOCX, max 5MB).</div>
        <div>2. CVs are stored in the browser. Admin can download any CV with one click.</div>
        <div>3. <b style={{color:"#fff"}}>For larger CVs or online sharing:</b> Upload the CV to your Google Drive → right-click → "Get link" → paste the link in the candidate's Drive Link field.</div>
        <div>4. When emailing a candidate profile to a company, the Drive link is automatically included in the email.</div>
        <div style={{marginTop:8,color:"#f59e0b"}}>⚡ Google Drive gives 15GB free storage — enough for thousands of CVs.</div>
      </div>
    </div>
    <button className="btn" onClick={save} style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",color:"#fff",padding:"12px 28px",fontSize:15}}>💾 Save Settings</button>
  </div>);
}

// ─────────────────────────────────────────────────────────────────────────────
// REPORTS
// ─────────────────────────────────────────────────────────────────────────────
function Reports({clients,reqs,cands,ivs,invs}){
  const placed=cands.filter(c=>c.status==="Joined"||c.status==="Selected").length;
  const total=cands.length;
  const sr=total>0?Math.round((placed/total)*100):0;
  const rev=invs.filter(i=>i.status==="Paid").reduce((s,i)=>s+Number(i.amount),0);
  const pend=invs.filter(i=>i.status==="Pending").reduce((s,i)=>s+Number(i.amount),0);
  const bySrc={};cands.forEach(c=>{bySrc[c.source]=(bySrc[c.source]||0)+1;});
  const bySt={};cands.forEach(c=>{bySt[c.status]=(bySt[c.status]||0)+1;});
  const byRec={};cands.forEach(c=>{if(!byRec[c.assignedTo])byRec[c.assignedTo]={t:0,p:0,cv:0};byRec[c.assignedTo].t++;if(c.status==="Selected"||c.status==="Joined")byRec[c.assignedTo].p++;if(c.cvName)byRec[c.assignedTo].cv++;});
  return(<div style={{display:"flex",flexDirection:"column",gap:18}}>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
      {[{l:"Total Placed",v:placed,c:"#10b981",i:"🎯"},{l:"Success Rate",v:sr+"%",c:"#6366f1",i:"📊"},{l:"Revenue Collected",v:fmt(rev),c:"#10b981",i:"💰"},{l:"Pending Revenue",v:fmt(pend),c:"#f59e0b",i:"⏳"}].map((s,i)=>(
        <div key={i} className="card"><div style={{fontSize:22}}>{s.i}</div><div style={{fontSize:23,fontWeight:800,color:s.c,fontFamily:"'Sora',sans-serif",marginTop:6}}>{s.v}</div><div style={{fontSize:12,color:"#64748b",marginTop:4}}>{s.l}</div></div>
      ))}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
      <div className="card">
        <div style={{fontWeight:700,fontSize:15,color:"#fff",marginBottom:14}}>Recruiter Performance</div>
        {Object.entries(byRec).map(([n,s])=>(
          <div key={n} style={{marginBottom:13}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:5}}><span style={{color:"#fff",fontWeight:600}}>{n}</span><span style={{color:"#64748b"}}>{s.p}/{s.t} placed · {s.cv} CVs</span></div>
            <div style={{height:7,background:"#2a2d3e",borderRadius:4}}><div style={{height:"100%",width:`${s.t>0?(s.p/s.t)*100:0}%`,background:"linear-gradient(90deg,#6366f1,#10b981)",borderRadius:4}}/></div>
          </div>
        ))}
      </div>
      <div className="card">
        <div style={{fontWeight:700,fontSize:15,color:"#fff",marginBottom:14}}>Candidate Sources</div>
        {Object.entries(bySrc).map(([src,cnt])=>(
          <div key={src} style={{display:"flex",alignItems:"center",gap:10,marginBottom:9}}>
            <div style={{width:88,fontSize:12,color:"#94a3b8"}}>{src}</div>
            <div style={{flex:1,height:7,background:"#2a2d3e",borderRadius:4}}><div style={{height:"100%",width:`${(cnt/total)*100}%`,background:"linear-gradient(90deg,#6366f1,#8b5cf6)",borderRadius:4}}/></div>
            <div style={{fontSize:13,fontWeight:700,color:"#fff",width:18,textAlign:"right"}}>{cnt}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div style={{fontWeight:700,fontSize:15,color:"#fff",marginBottom:14}}>Pipeline Status</div>
        {Object.entries(bySt).map(([st,cnt])=>(
          <div key={st} style={{display:"flex",alignItems:"center",gap:10,marginBottom:9}}>
            <div className="dot" style={{background:SC[st]||"#6b7280"}}/>
            <div style={{width:88,fontSize:12,color:"#94a3b8"}}>{st}</div>
            <div style={{flex:1,height:7,background:"#2a2d3e",borderRadius:4}}><div style={{height:"100%",width:`${(cnt/total)*100}%`,background:SC[st]||"#6b7280",borderRadius:4}}/></div>
            <div style={{fontSize:13,fontWeight:700,color:"#fff",width:18}}>{cnt}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div style={{fontWeight:700,fontSize:15,color:"#fff",marginBottom:14}}>CPC Ratings</div>
        {[5,4,3,2,1].map(r=>{
          const cnt=cands.filter(c=>c.cpcRating===r).length;
          return(<div key={r} style={{display:"flex",alignItems:"center",gap:10,marginBottom:9}}>
            <div style={{width:105,fontSize:11,color:CPC_C[r]}}>{CPC_L[r]}</div>
            <div style={{flex:1,height:7,background:"#2a2d3e",borderRadius:4}}><div style={{height:"100%",width:total>0?`${(cnt/total)*100}%`:"0%",background:CPC_C[r],borderRadius:4}}/></div>
            <div style={{fontSize:13,fontWeight:700,color:"#fff",width:18}}>{cnt}</div>
          </div>);
        })}
      </div>
    </div>
  </div>);
}
