"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, LockKeyhole, SearchCheck, MessageCircle, GraduationCap, Radar, ArrowUpRight, Sparkles } from "lucide-react";

const examples: Record<string,string> = {
  message: "Congratulations! You have been selected for a remote job earning Rs. 25,000 per day. Pay a Rs. 1,500 registration fee today to secure your place.",
  link: "https://example.invalid/claim-prize",
};

export default function HomePage() {
  const [mode,setMode]=useState("message"); const [input,setInput]=useState(""); const [checked,setChecked]=useState(false);
  function analyze(){ if(input.trim()){setChecked(true); document.getElementById("analysis-result")?.scrollIntoView({behavior:"smooth",block:"nearest"});} }
  return <>
    <header className="header"><div className="shell header-inner">
      <a className="brand" href="#top"><span className="brand-mark"><ShieldCheck size={23}/></span><span>ScamShield <span style={{color:"#1688a7"}}>LK</span></span></a>
      <nav className="nav" aria-label="Main navigation"><a className="active" href="#top">Home</a><a href="#checker">Check a message</a><a href="#assistant">Ask assistant</a><a href="#learn">Learn</a><a href="#radar">ScamRadar</a></nav>
      <div className="header-actions"><button className="language" aria-label="Choose language">English⌄</button><Link className="button button-outline" href="/sign-in">Sign in</Link></div>
    </div></header>
    <main id="top">
      <section className="hero"><div className="shell"><div className="eyebrow">Digital safety for Sri Lanka</div><h1>Stay one step ahead<br/>of scams.</h1><p>Check a suspicious message, learn what to look for, and choose a safer next step. Simple guidance in English, සිංහල and தமிழ்.</p>
        <div className="checker" id="checker"><div className="tab-list" role="tablist" aria-label="What would you like to check?">{["message","link","screenshot"].map(m=><button key={m} className="tab" role="tab" aria-selected={mode===m} onClick={()=>{setMode(m);setChecked(false);setInput("")}}>{m[0].toUpperCase()+m.slice(1)}</button>)}</div>
          {mode==="screenshot"?<div style={{padding:"20px 8px",color:"#65778a",fontSize:14}}>Screenshot analysis is being connected. For now, paste the message text from the image in the Message tab.</div>:<textarea className="textarea" aria-label={mode==="link"?"Suspicious link":"Suspicious message"} value={input} onChange={e=>{setInput(e.target.value);setChecked(false)}} placeholder={mode==="link"?"Paste a suspicious link here…":"Paste a suspicious message here…"}/>}
          <button className="sample" onClick={()=>{setMode("message");setInput(examples.message);setChecked(false)}}>Try an example: fake job offer ↗</button>
          <div className="checker-bottom"><span className="privacy"><LockKeyhole size={15}/> Never share passwords, PINs or OTPs. This check is advisory.</span><button className="button" onClick={analyze}><SearchCheck size={17}/> Analyze safely</button></div>
          {checked&&<div className="result" id="analysis-result" role="status"><h3>Demo result: suspicious signs to review</h3><p>This local prototype does not yet run an AI check. The example includes a request for an upfront fee and unusually high earnings. Treat this as a prompt to verify independently, not proof of fraud.</p><ul><li>Do not pay a fee to receive a job offer.</li><li>Do not share banking codes or identity details.</li><li>Verify the employer using contact details you find independently.</li></ul><div className="result-actions"><a className="button button-soft" href="#assistant">Ask the assistant</a><a className="button button-outline" href="#learn">Learn about job scams</a></div></div>}
        </div>
      </div></section>
      <section className="section"><div className="shell"><div className="section-title"><div><h2>One place to stay safer</h2><p className="section-intro">Clear support for the moments that matter.</p></div></div>
        <div className="feature-grid"><Feature icon={<SearchCheck size={21}/>} title="Scam Detector" copy="Check a message, link, or offer for common warning signs." href="#checker" action="Check something"/><Feature icon={<MessageCircle size={21}/>} title="AI Assistant" copy="Ask what to do in plain language and get grounded guidance." href="#assistant" action="Ask a question"/><Feature icon={<GraduationCap size={21}/>} title="Scam Academy" copy="Build practical skills with short lessons and safe scenarios." href="#learn" action="Start learning"/><Feature icon={<Radar size={21}/>} title="ScamRadar" copy="See anonymized, reviewed patterns shared by the community." href="#radar" action="Explore trends"/></div>
      </div></section>
      <section className="section" style={{paddingTop:4}}><div className="shell lower-grid"><div className="panel" id="radar"><div className="section-title"><div><h2>Recent community alerts</h2><p className="section-intro">Reviewed patterns; personal details are removed.</p></div><a className="feature-link" href="#radar">View ScamRadar →</a></div><Alert title="Upfront fee in a job offer" meta="Colombo · Reported recently" count="18 reports"/><Alert title="Impersonation of a mobile wallet" meta="Gampaha · Reported recently" count="11 reports"/><Alert title="Parcel delivery fee request" meta="Kandy · Reported this week" count="9 reports"/></div>
        <div className="panel tip"><div className="tip-mark"><Sparkles size={15} style={{verticalAlign:"-3px"}}/> QUICK SAFETY TIP</div><h2 style={{fontSize:21,lineHeight:1.35}}>Never share your OTP — even with someone claiming to be from your bank.</h2><p className="section-intro" style={{lineHeight:1.6}}>If you are unsure, end the call and contact your bank through its official app or card.</p><a className="feature-link" href="#learn" style={{display:"inline-block",marginTop:18}}>More safety tips →</a></div>
      </div></section>
    </main>
    <footer className="footer"><div className="shell footer-inner"><span>© 2026 ScamShield LK · Digital safety for everyone</span><span>Privacy · Accessibility · Contact</span></div></footer>
    <div id="assistant"/><div id="learn"/>
  </>;
}

function Feature({icon,title,copy,href,action}:{icon:React.ReactNode,title:string,copy:string,href:string,action:string}){return <article className="feature-card"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{copy}</p><a className="feature-link" href={href}>{action} <ArrowUpRight size={13} style={{verticalAlign:"-2px"}}/></a></article>}
function Alert({title,meta,count}:{title:string,meta:string,count:string}){return <article className="alert-row"><div><span className="badge">Community pattern</span><h3>{title}</h3><p>{meta}</p></div><span className="count">{count}</span></article>}
