/* NurseQ add-on: header links, footer, answered list, cheat sheet, backup, resume button.
   Needs window.NQ from app.js. Delete this file and its <script> tag to remove all of it. */
(()=>{"use strict";
const NQ=window.NQ,KEY="nurseq1",$=s=>document.querySelector(s),app=$("#app");
if(!NQ)return;
const esc=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const ok=q=>NQ.P.st[q.id][2]===1,A=q=>q.a.map(i=>q.o[i]).join("; ");
const ans=()=>NQ.D.filter(q=>NQ.P.st[q.id]).sort((a,b)=>a.w.localeCompare(b.w,undefined,{numeric:true}));
const dl=(name,type,text)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()};
function shell(t,sub,body){app.innerHTML=`<p><button class="chip" id="xh">← Back to games</button></p><h1>${t}</h1><p class="mu">${sub}</p>${body}`;$("#xh").onclick=()=>NQ.home();window.scrollTo(0,0)}
function answered(f="all",term=""){
 const P=NQ.P,L=ans().filter(q=>(f=="all"||(f=="ok"&&ok(q))||(f=="bad"&&!ok(q))||(f=="bm"&&P.bm.includes(q.id)))&&(!term||(q.q+q.r+q.n+q.w).toLowerCase().includes(term)));
 shell("My answered questions",`${ans().length} answered so far`,`<div class="row"><input type="search" id="xs" placeholder="Search answered questions…" value="${esc(term)}"></div><div class="chips">${[["all","All"],["ok","Last answer correct"],["bad","Last answer wrong"],["bm","Bookmarked"]].map(x=>`<button class="chip${f==x[0]?" on":""}" data-f="${x[0]}">${x[1]}</button>`).join("")}</div>${L.length?L.map(q=>{const s=P.st[q.id];return `<details class="card"><summary><span class="dot ${ok(q)?"g":"x"}"></span>${esc(q.q)}</summary><p class="mu">${esc(q.w)} · seen ${s[0]+s[1]}× (${s[0]} right, ${s[1]} wrong)</p><p><b>Answer:</b> ${esc(A(q))}</p><p>${esc(q.r)}</p><div class="tp"><b>NCLEX tip:</b> ${esc(q.n)}</div></details>`}).join(""):"<p>No answered questions match yet.</p>"}`);
 document.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>answered(b.dataset.f,term));
 $("#xs").oninput=e=>{const c=e.target.selectionStart;answered(f,e.target.value.toLowerCase().trim());const n=$("#xs");n.focus();n.setSelectionRange(c,c)};
}
function sheet(m="all"){
 const L=ans().filter(q=>m=="all"||!ok(q)),g={};L.forEach(q=>(g[q.w]=g[q.w]||[]).push(q));
 shell("Cheat sheet",`${L.length} questions: answers, rationales and NCLEX tips`,`<div class="chips"><button class="chip${m=="all"?" on":""}" data-m="all">All answered</button><button class="chip${m=="bad"?" on":""}" data-m="bad">Only missed</button></div><div class="row"><button class="btn" id="pr">Print / Save PDF</button><button class="btn alt" id="dt">Download .txt</button><button class="btn alt" id="cp">Copy</button></div>${Object.entries(g).map(([w,a])=>`<h3>${esc(w)}</h3>${a.map(q=>`<div class="card"><b>${esc(q.q)}</b><p><b>Answer:</b> ${esc(A(q))}</p><p>${esc(q.r)}</p><div class="tp"><b>NCLEX tip:</b> ${esc(q.n)}</div></div>`).join("")}`).join("")||"<p>Answer some questions to build your cheat sheet.</p>"}`);
 const txt=()=>Object.entries(g).map(([w,a])=>w.toUpperCase()+"\n\n"+a.map(q=>`Q: ${q.q}\nAnswer: ${A(q)}\nWhy: ${q.r}\nNCLEX tip: ${q.n}`).join("\n\n")).join("\n\n\n");
 document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>sheet(b.dataset.m));
 $("#pr").onclick=()=>print();$("#dt").onclick=()=>dl("nclex-cheat-sheet.txt","text/plain",txt());
 $("#cp").onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(txt()).then(()=>$("#cp").textContent="Copied");
}
const CFG=window.NQ_FIREBASE||{},G="https://www.gstatic.com/firebasejs/10.12.2/";let fb=null,user=null,tmr;
async function fire(){if(fb)return fb;if(!CFG.apiKey)throw new Error("not-configured");
 const[ap,au,fs]=await Promise.all([import(G+"firebase-app.js"),import(G+"firebase-auth.js"),import(G+"firebase-firestore.js")]);
 const x=ap.initializeApp(CFG),auth=au.getAuth(x);fb={u:au,s:fs,auth,db:fs.getFirestore(x)};
 au.onAuthStateChanged(auth,async u=>{user=u;try{if(u)await pull()}catch(e){}if($("#acct"))account()});return fb}
function merge(a,b){const o=JSON.parse(JSON.stringify(a));o.st=o.st||{};for(const[k,v]of Object.entries(b.st||{})){const c=o.st[k];if(!c||v[0]+v[1]>c[0]+c[1])o.st[k]=v}
 o.bm=[...new Set([...(a.bm||[]),...(b.bm||[])])];o.xp=Math.max(a.xp||0,b.xp||0);o.best=Math.max(a.best||0,b.best||0);return o}
async function pull(){const r=await fb.s.getDoc(fb.s.doc(fb.db,"users",user.uid));let c={};if(r.exists())try{c=JSON.parse(r.data().p)}catch(e){}
 Object.assign(NQ.P,merge(NQ.P,c));localStorage.setItem(KEY,JSON.stringify(NQ.P));await push(true)}
function push(now){if(!fb||!user)return Promise.resolve();clearTimeout(tmr);const go=()=>fb.s.setDoc(fb.s.doc(fb.db,"users",user.uid),{p:JSON.stringify(NQ.P),at:Date.now()});if(now)return go();tmr=setTimeout(()=>go().catch(()=>{}),1500);return Promise.resolve()}
const _si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){_si.call(this,k,v);if(k===KEY)push()};
const ERR={"auth/invalid-credential":"Wrong email or password.","auth/email-already-in-use":"That email already has an account. Use Sign in.","auth/weak-password":"Use a password of at least 6 characters.","auth/invalid-email":"That email address is not valid.","auth/too-many-requests":"Too many tries. Wait a few minutes.","auth/unauthorized-domain":"Add this website's address to Firebase > Authentication > Settings > Authorized domains."};
function resetAll(){if(!confirm("Reset ALL progress"+(user?" on this device and in your account":" on this device")+"? This cannot be undone. Tip: export a backup first."))return;
 const P=NQ.P;P.st={};P.bm=[];P.xp=0;P.best=0;P.day={d:"",n:0};localStorage.setItem(KEY,JSON.stringify(P));localStorage.removeItem(KEY+"s");
 push(true).catch(()=>{}).then(()=>{NQ.home();account("Progress reset.")})}
function account(note=""){
 const form=!CFG.apiKey?`<div class="card"><b>Accounts are not switched on yet.</b><p class="mu">Your progress is still saved in this browser. See README.md (Firebase setup) to add sign-in and sync across devices.</p></div>`:user?`<div class="card"><b>Signed in as ${esc(user.email)}</b><p class="mu">Progress syncs automatically.</p><button class="btn alt" id="so">Sign out</button></div>`:`<div class="card"><h3>Sign in or create an account</h3><input type="email" id="em" placeholder="Email" autocomplete="email"><input type="password" id="pw" placeholder="Password (6+ characters)" autocomplete="current-password"><div class="row"><button class="btn" id="si">Sign in</button><button class="btn alt" id="su">Create account</button><button class="chip" id="fp">Forgot password</button></div></div>`;
 shell("Account and progress","Save your progress, move it between devices, or start over.",`<div id="acct">${form}<div class="card"><h3>Back up or move progress</h3><div class="row"><button class="btn" id="ex">Export progress</button><label class="btn alt">Import progress<input type="file" id="im" accept=".json" hidden></label></div></div><div class="card"><h3>Reset progress</h3><p class="mu">Clears answers, bookmarks, XP and streaks.</p><button class="btn" id="rz" style="border-color:#c8452f;color:#c8452f">Reset all progress</button></div><p id="bm" class="mu">${esc(note)}</p></div>`);
 const say=t=>$("#bm").textContent=t,E=()=>[$("#em").value.trim(),$("#pw").value];
 const run=fn=>async()=>{try{say("Working…");const f=await fire();await fn(f);say("")}catch(e){say(ERR[e.code]||"Could not complete that: "+(e.code||e.message))}};
 if($("#si")){$("#si").onclick=run(f=>f.u.signInWithEmailAndPassword(f.auth,...E()));$("#su").onclick=run(f=>f.u.createUserWithEmailAndPassword(f.auth,...E()));$("#fp").onclick=run(async f=>{await f.u.sendPasswordResetEmail(f.auth,E()[0]);say("Password reset email sent.")})}
 if($("#so"))$("#so").onclick=run(f=>f.u.signOut(f.auth));
 $("#rz").onclick=resetAll;
 $("#ex").onclick=()=>dl("nurseq-progress.json","application/json",JSON.stringify({v:1,p:NQ.P}));
 $("#im").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d.p||!d.p.st)throw 0;localStorage.setItem(KEY,JSON.stringify(d.p));say("Imported. Reloading…");setTimeout(()=>location.reload(),600)}catch(x){say("That file is not a NurseQ backup.")}};r.readAsText(f)};
}
if(CFG.apiKey)fire().catch(()=>{});
const w=$(".hd .w"),xp=$("#xp");
[["Resume",()=>NQ.resume()],["My answers",()=>answered()],["Cheat sheet",()=>sheet()],["Week 13 photos",()=>{location.href="lecture-wk13.html"}],["Account",()=>account()]].forEach(([t,f])=>{const b=document.createElement("button");b.className="chip nv";b.textContent=t;b.onclick=()=>{if(NQ.D.length)f()};w.insertBefore(b,xp)});
$("footer").insertAdjacentHTML("beforeend",`<div class="fl"><a href="./">Home</a><a href="#" id="fa">My answers</a><a href="#" id="fc">Cheat sheet</a><a href="#top" id="ft">Back to top</a></div><small>NCLEX® is a registered trademark of NCSBN. NurseQ is not affiliated with NCSBN, UWorld, HESI or SimpleNursing. Questions are original study material.</small><small>© ${new Date().getFullYear()} NurseQ</small>`);
$("#fa").onclick=e=>{e.preventDefault();if(NQ.D.length)answered()};$("#fc").onclick=e=>{e.preventDefault();if(NQ.D.length)sheet()};$("#ft").onclick=e=>{e.preventDefault();window.scrollTo(0,0)};
})();
