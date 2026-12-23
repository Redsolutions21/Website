// Red Solutions app: sign-in, chats, notifications. Brand and server addresses live in config.json.
const OUT=/^(?:MESSAGE SENT|QUOTE REQUEST sent) \S+ to .*? \(WhatsApp (\d+)\), asked by [^:]*: ([\s\S]*?)\.? When this number replies/;
const DEMO=/[?&]demo\b/.test(location.search),STORE="rs-app-token";
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),HOME=navigator.standalone===true||matchMedia("(display-mode:standalone)").matches;
const ARX=/[\u0600-\u06FF]/,DAY=864e5,ALL="everyone",NEW="new",SENT="Already sent to them: ",NEED=/^(HUMAN REQUESTED|QUESTION|PROBLEM)\s*:\s*/i;
// Meta's marketing rate per first message by country, from 1 Oct 2026 (USD, rounded).
const RATE=[["965","$0.08"],["971","$0.06"],["966","$0.06"],["86","$0.08"],["967","$0.04"],["968","$0.04"],["20","$0.06"]];
const $=i=>document.getElementById(i),dig=s=>String(s??"").replace(/\D/g,""),wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=el("button",c,x);b.type="button";b.onclick=f;return b};
const svg=d=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",d);s.append(p);return s};
const mem={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
let lang=mem.get("rs-lang")||(/^ar/i.test(navigator.language)&&DEMO?"ar":"en");
const t=(s,o)=>{let x=lang==="ar"?AR[s]||s:s;if(o)for(const k in o)x=x.split("{"+k+"}").join(o[k]);return x};
const cost=p=>t("about {c}",{c:RATE.find(x=>p.startsWith(x[0]))?.[1]||"$0.10"});
let CFG={},token=mem.get(STORE),ME={owner:true,name:""},TEAM=[],OWN=[],AG={},NAMES={},convs=[],rows=[],LIVE=[],AGAIN=null,loaded=false,view="chats",sel=null,tab="all",agent="",mode="them",armed="",busy=false,msg="",isErr=false,draft={},want="";
const det={};
const loc=()=>lang==="ar"?"ar-KW-u-nu-latn":"en-GB";
const ago=x=>{const m=Math.max(0,(Date.now()-x)/6e4);return m<1?t("now"):m<60?t("{n} min",{n:Math.floor(m)}):m<1440?t("{n} h",{n:Math.floor(m/60)}):t("{n} d",{n:Math.floor(m/1440)})};
const clock=x=>new Date(x).toLocaleTimeString(loc(),{hour:"numeric",minute:"2-digit",hour12:true});
const stamp=x=>{const d=new Date(x).toDateString();return d===new Date().toDateString()?clock(x):d===new Date(Date.now()-DAY).toDateString()?t("Yesterday")+" "+clock(x):new Date(x).toLocaleDateString(loc(),{day:"numeric",month:"short"})+" "+clock(x)};
// keep the nodes that did not change, so nothing flashes, jumps or loses a tap
const sync=(box,out)=>{const w=new Set(out);for(const c of[...box.children])if(!w.has(c))c.remove();out.forEach((e,i)=>{if(box.children[i]!==e)box.insertBefore(e,box.children[i]||null)})};
const same=(box,out)=>{const o=[...box.children],used=new Set();sync(box,out.map(e=>{const h=e.outerHTML,k=o.find(x=>!used.has(x)&&x.h===h);if(k){used.add(k);return k}e.h=h;return e}))};
const dayOf=x=>new Date(x).toLocaleDateString(loc(),{weekday:"short",day:"numeric",month:"short"});

async function api(action,o={},url){
  if(DEMO)return demoApi(action,o);
  let r;try{const c=new AbortController(),k=setTimeout(()=>c.abort(),6e4);r=await fetch(url||CFG.api,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,token,...o}),signal:c.signal});clearTimeout(k);r=await r.json()}
  catch(e){const x=new Error(navigator.onLine===false?t("No internet connection."):t("The server didn't answer. Try again."));x.unsure=true;throw x}
  if(r?.signedOut){token=null;mem.set(STORE,null);show();throw new Error(t("Sign in again."))}
  if(!r?.ok)throw new Error(r?.error?t(r.error):t("That didn't work. Try again."));return r}

/* ---------- people and list ---------- */
function people(){
  const by={};for(const c of convs)(by[c.agent+"|"+c.phone]??=[]).push(c);
  return Object.entries(by).map(([k,cs])=>{const [aid,p]=k.split("|"),ag=AG[aid];cs.sort((a,b)=>a.start-b.start);
    const mine=rows.filter(r=>r.assistant===aid&&/^\+?\d+$/.test(String(r.about).trim())&&dig(r.about)===p);
    const sw=mine.filter(r=>r.kind==="takeover"||r.kind==="handback").sort((a,b)=>b.id-a.id)[0];
    const lastAct=Math.max(0,...mine.filter(r=>["takeover","handback","human_msg","guidance"].includes(r.kind)).map(r=>r.id));
    const needs=mine.filter(r=>NEED.test(r.text||"")&&r.status==="open").sort((a,b)=>b.id-a.id),ask=needs[0];
    const own=mine.filter(r=>r.kind==="human_msg"||(r.kind==="guidance"&&r.text.startsWith(SENT))).map(r=>({who:"me",by:r.by,t:Date.parse(r.createdAt),x:r.text.replace(SENT,"")}));
    // what the agent sent first: the same message also opens the conversation, so each one is shown once, at the time it really went out
    const flat=x=>String(x||"").replace(/\s+/g," ").trim(),out=rows.filter(r=>r.assistant===aid).map(r=>[r,OUT.exec(r.text||"")]).filter(([,m])=>m&&m[1]===p).map(([r,m])=>({who:"agent",t:Date.parse(r.createdAt),x:m[2],id:"o"+r.id})).sort((a,b)=>b.t-a.t),used=new Set();
    for(const c of cs){const f=det[c.id]?.msgs.find(m=>m.who==="agent");if(!f||f!==det[c.id].msgs[0])continue;f.t0??=f.t;const o=out.find(o=>!used.has(o)&&o.t<=f.t0+6e4&&flat(f.x).includes(flat(o.x)));if(o){used.add(o);f.t=Math.min(f.t0,o.t)}}
    const sent=out.filter(o=>!used.has(o)&&!cs.some(c=>Math.abs(c.start*1e3-o.t)<6e4&&(!det[c.id]?.msgs.length||det[c.id].msgs[0].who==="agent")));
    const told=mine.filter(r=>r.kind==="guidance"&&!r.text.startsWith(SENT)&&r.status==="open").map(r=>({who:"tell",t:Date.parse(r.createdAt),x:r.text,id:r.id}));
    let lastIn=0,last=0,n=0,prev="";
    for(const c of cs){const s=c.start*1e3,d=det[c.id];
      if(d)for(const m of d.msgs){if(m.who==="them"){n++;lastIn=Math.max(lastIn,m.t)}if(m.t>=last){last=m.t;prev=(m.v==="note"?"🎤 ":"")+(m.x||(m.f?(m.f[0].m.startsWith("image")?t("Photo"):t("File")):""))}}
      else{n+=c.n;if(c.n)lastIn=Math.max(lastIn,s);if(s>=last){last=s;if(c.title)prev=c.title}}}
    for(const o of own)if(o.t>=last){last=o.t;prev=t("You: ")+o.x}
    const wrote=cs.flatMap(c=>det[c.id]?det[c.id].msgs.filter(m=>m.who==="them").map(m=>m.t):c.n?[c.start*1e3]:[]);
    for(const o of sent){o.lost=!wrote.some(w=>w<=o.t+6e4&&o.t-w<DAY)&&cs.every(c=>det[c.id]||c.start*1e3<o.t);if(o.t>=last){last=o.t;prev=(o.lost?t("Not delivered")+": ":"")+o.x}}
    // a chat that is still running has no transcript yet: these rows come from the agent as it happens
    const upTo=Math.max(0,...cs.flatMap(c=>det[c.id]?.msgs.length?[det[c.id].msgs.at(-1).t]:[]))+2e4;let at=0;
    const live=LIVE.filter(m=>m.agent===aid&&m.phone===p&&m.t>upTo).sort((a,b)=>a.id-b.id).map(m=>{if(m.who==="them"){at=m.t;return{who:"them",t:m.t,x:m.x||t("New message"),id:"l"+m.id}}return{who:"agent",t:at?at+8e3:m.t,x:m.x,id:"l"+m.id}});
    for(const m of live){if(m.who==="them"){n++;lastIn=Math.max(lastIn,m.t)}if(m.t>=last){last=m.t;prev=m.x}}
    const runs=cs.filter(c=>c.status!=="done"&&det[c.id]&&!det[c.id].msgs.length),now=runs.length>0||live.some(m=>Date.now()-m.t<9e5);
    if(runs.length&&!live.length){const s=Math.max(...runs.map(c=>c.start*1e3));lastIn=Math.max(lastIn,s);n=n||1;if(s>=last){last=s;prev=t("Talking now")}}
    const saved=mine.find(r=>r.kind==="contact")?.text,on=sw?.kind==="takeover";
    return{k,aid,ag,p,cs,sw,ask,needs,own,told,sent,live,now,on,hot:!!ask&&ask.id>lastAct,n,last,lastIn,prev,saved,name:NAMES[p]?.[0]||saved||"+"+p,cat:NAMES[p]?.[1]||"New number"};
  }).filter(q=>q.ag).sort((a,b)=>(b.hot-a.hot)||(b.on-a.on)||(b.now-a.now)||(b.last-a.last));
}
const boss=()=>Object.keys(AG).find(i=>AG[i].pause)||"",bn=()=>AG[boss()]?.name||"";
const greet=(q,x)=>{const n=/Prospect|Test/.test(q.cat)?"":(NAMES[q.p]?.[0]||q.saved||"").replace(/\s*\(.*?\)/g,"").trim();return n||q.ag.noName[ARX.test(x)?"ar":"en"]};
const again=q=>!!AGAIN&&q.ag===AG[boss()]&&(q.cs.length>0||people().some(x=>x.aid===q.aid&&x.p===q.p));
const form=(q,x)=>{if(again(q)){const l=!ARX.test(x)?"en":AGAIN.eg.includes(q.p)?"ar_EG":"ar";if(AGAIN.langs.includes(l))return AGAIN[l]}return q.ag.look[ARX.test(x)?"ar":"en"]};
const look=(q,x)=>form(q,x).replace("{n}",()=>greet(q,x)).replace("{t}",()=>x);
const phone=()=>{const d=dig($("nTo").value).replace(/^00/,"");return d.length===8?"965"+d:d};
const fresh=()=>{const a=$("nAg").value||boss()||Object.keys(AG)[0];return{k:NEW,p:phone(),aid:a,ag:AG[a],cat:"",saved:$("nName").value.trim(),own:[],told:[],sent:[],live:[],needs:[],cs:[],lastIn:0}};
const rules=()=>rows.filter(r=>r.assistant===boss()&&r.kind==="guidance"&&r.about===ALL&&r.status==="open").sort((a,b)=>a.id-b.id);
const label=(r,q)=>/^HUMAN/i.test(r.text)?t("Wants to talk to a person"):/^PROBLEM/i.test(r.text)?t("Problem"):t("{n} has a question",{n:q.ag.name});
const TABS=[["all","All",()=>true],["hot","Needs you",q=>q.hot],["mine","You're in",q=>q.on],["yes","Replied",q=>q.n],["no","No reply",q=>!q.n]];
const pill=(l,on,f)=>{const b=btn("",l,f);b.setAttribute("aria-pressed",on);return b};
const setBars=(...n)=>{const f=$("filters"),x=[...f.children].map(e=>e.scrollLeft);f.replaceChildren(...n);[...f.children].forEach((e,i)=>e.scrollLeft=x[i]||0)};
const pills=a=>{const d=el("div","scroll");d.append(...a);return d};
const ICON={chats:"M4 5h16v11H9l-5 4z",todo:"M5 12.5l4.5 4.5L19 7",acc:"M4 20V10M10 20V4M16 20v-7M21 20H3",more:"M4 7h16M4 12h16M4 17h16"};
function nav(){
  const hot=people().filter(q=>q.hot).length,todo=ME.owner?window.todoCount?.()||0:0;
  same($("nav"),[["chats","Chats",hot],...(ME.owner?[["todo","To approve",todo],["acc","Accounts",0]]:[]),["more","More",0]].map(([k,l,n])=>{const b=btn("","",()=>go(k));b.append(svg(ICON[k]),el("span","",t(l)));if(n)b.append(el("i","",n));b.setAttribute("aria-pressed",view===k);return b}));
  try{const n=hot+todo;(n?navigator.setAppBadge?.(n):navigator.clearAppBadge?.())?.catch?.(()=>{})}catch{}
}
function go(v){if(sel)draft[sel]=$("text").value;view=v;sel=null;msg="";$("list").scrollTop=0;draw();if(v!=="chats")window.studioOpen?.(v)}
function draw(){
  nav();const C=view==="chats";$("newb").hidden=!C||!ME.owner;$("filters").hidden=!C;$("app").classList.toggle("open",!!sel);
  $("empty").textContent=C?t("Pick a chat to read it."):view==="todo"?t("Pick something to approve."):t("Pick something from the list.");
  if(C&&loaded){
    const every=people(),ps=agent?every.filter(q=>q.aid===agent):every,hot=ps.filter(q=>q.hot).length;
    $("sum").className="";$("sum").textContent=hot?(hot>1?t("{n} chats need you",{n:hot}):t("1 chat needs you")):t("No chat needs you right now");
    const ags=Object.entries(AG);
    setBars(...(ags.length>1?[pills([["",t("All")],...ags.map(([i,a])=>[i,a.name])].map(([i,l])=>pill(l+" "+every.filter(q=>!i||q.aid===i).length,agent===i,()=>{agent=i;draw()})))]:[]),pills(TABS.map(([k,l,f])=>pill(t(l)+" "+ps.filter(f).length,tab===k,()=>{tab=k;draw()}))));
    const list=ps.filter(TABS.find(x=>x[0]===tab)[2]),y=$("list").scrollTop,out=[];
    if(ME.owner&&boss()&&(!agent||agent===boss())){const n=rules().length,g=btn("row","",()=>open(ALL));g.setAttribute("aria-current",sel===ALL);g.append(el("b","",t("Rules for {n}",{n:bn()})),el("div","r2",n?t("{n} rules from you, for every chat",{n}):t("Tell her something for every chat")));out.push(g)}
    for(const q of list){const b=btn("row"+(q.hot?" hot":""),"",()=>open(q.k));b.setAttribute("aria-current",sel===q.k);
      const a=el("div","r1"),nm=el("b","",q.name),pv=el("div","r2",q.hot?q.ask.text.replace(NEED,""):q.prev||t(q.cat));nm.dir=pv.dir="auto";a.append(nm,el("span","",stamp(q.last)));
      b.append(a,pv,el("span","tag"+(q.hot?" hot":q.on||q.now?" mine":""),q.hot?label(q.ask,q):q.on?t("A person is in this chat"):q.now?t("Talking now"):(agent||ags.length<2?"":q.ag.name+" · ")+t(q.cat)+(q.n?"":" · "+t("no reply yet"))));out.push(b)}
    if(!list.length)out.push(el("p","note",t("Nobody here right now.")));
    same($("list"),out);$("list").scrollTop=y}
  else if(C){$("sum").textContent=t("Loading the chats…");$("list").replaceChildren()}
  else window.studioDraw?.();
  drawAsk();
  drawChat(!C||!sel?null:sel===ALL?{p:ALL,k:ALL,rules:rules()}:sel===NEW?fresh():people().find(q=>q.k===sel));
}
/* ---------- one chat ---------- */
let sig="",held=new Map();const kept=(use,k,f)=>{const e=held.get(k)||f();use.set(k,e);return e};
const tellBox=r=>{const d=el("div","tell",r.text);d.dir="auto";d.prepend(el("small","",t("You told {n}",{n:bn()})));if(r.t)d.append(el("small","",clock(r.t)));d.append(btn("link",t("Remove"),()=>act(async()=>{msg=t("Removing…");draw();await api("close",{ids:[r.id]});await load(true);msg=t("Removed.")})));return d};
const zoom=u=>{$("zoom").querySelector("img").src=u;$("zoom").hidden=false};$("zoom").onclick=()=>{$("zoom").hidden=true};
/* voice: the recording holds the agent's own voice; voice notes people send are saved one by one, since 23 Dec 2026 */
const NOTES=1797991540000;
let player=null,playing="",stage="";const sound={},cut={};
// iPhone only lets sound start inside the tap itself, so a silent clip starts there and the reply follows on the same player
const HUSH="data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==";
const face=b=>{const on=b.dataset.k===playing;b.firstChild.replaceChildren(svg(on&&stage!=="load"?"M8 5v14M16 5v14":"M8 5l11 7-11 7z"));b.classList.toggle("load",on&&stage==="load");b.lastChild.textContent=!on?(b.dataset.e||t(b.dataset.n?"Voice note":"Voice reply")):stage==="load"?t("Loading…"):t("Playing, tap to stop")};
const draw2=()=>document.querySelectorAll(".vn").forEach(face);
const hush=()=>{playing="";stage="";player?.pause();draw2()};
const decode=async buf=>{for(const hz of[16e3,44100])try{return await new OfflineAudioContext(1,1,hz).decodeAudioData(buf.slice(0))}catch{}
  // older iPhones can't read WhatsApp's voice format, so a small reader does it
  try{if(!window["ogg-opus-decoder"])await new Promise((y,n)=>{const e=el("script");e.src="opus.js?v=9";e.onload=y;e.onerror=n;document.head.append(e)});
    const o=new window["ogg-opus-decoder"].OggOpusDecoder();await o.ready;const r=await o.decodeFile(new Uint8Array(buf));o.free();if(!r.samplesDecoded)throw 0;
    return{sampleRate:r.sampleRate,duration:r.samplesDecoded/r.sampleRate,getChannelData:()=>r.channelData[0]}}catch{throw new Error("bad")}};
// one reply as its own small sound file: from its first sound to its last, before the next message starts
function clip(a,from,to){
  const hz=a.sampleRate,d=a.getChannelData(0),q=Math.round(hz/50);let i=Math.max(0,Math.floor(from*hz)),j=Math.min(d.length,Math.ceil(to*hz));
  const loud=k=>{for(let x=k;x<Math.min(k+q,d.length);x+=4)if(Math.abs(d[x])>.004)return true;return false};
  while(i<j&&!loud(i))i+=q;while(j>i&&!loud(j-q))j-=q;if(j-i<hz/5)return null;
  i=Math.max(0,i-q*5);j=Math.min(d.length,j+q*15);const n=j-i,v=new DataView(new ArrayBuffer(44+n*2)),w=(o,x)=>[...x].forEach((c,k)=>v.setUint8(o+k,c.charCodeAt(0)));
  w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,hz,true);v.setUint32(28,hz*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);
  for(let k=0;k<n;k++)v.setInt16(44+k*2,Math.max(-1,Math.min(1,d[i+k]))*32767,true);
  return URL.createObjectURL(new Blob([v.buffer],{type:"audio/wav"}))}
async function voice(cid,m,b){
  const note=m.v==="note",key=(note?"n":"")+cid+m.at,src=note?key:cid;if(playing===key){hush();return}
  player??=new Audio();player.onended=null;player.pause();playing=key;stage="load";delete b.dataset.e;
  if(!cut[key]&&!DEMO){player.src=HUSH;player.play().catch(()=>{})}draw2();
  const mine=()=>playing===key;
  try{
    if(!cut[key]){if(DEMO)throw new Error(t("No sound in the demo"));
      sound[src]??=api("audio",{id:cid,...(note?{t:m.t}:{})}).then(r=>decode(Uint8Array.from(atob(r.audio),c=>c.charCodeAt(0)).buffer));
      let a;try{a=await sound[src]}catch(e){delete sound[src];throw e}
      cut[key]=note?clip(a,0,a.duration):clip(a,Math.max(m.at-2,m.from||0),m.end||a.duration);if(!mine())return;if(!cut[key])throw new Error(t("No sound was saved for this one."))}
    if(player.src!==cut[key]){player.src=cut[key];player.load()}else player.currentTime=0;
    await player.play();if(!mine())return;stage="on";player.onended=hush;draw2()}
  catch(e){if(!mine())return;b=[...document.querySelectorAll(".vn")].find(x=>x.dataset.k===key)||b;b.dataset.e=e.name==="NotAllowedError"?t("Ready. Tap again to play"):e.message==="bad"||e.name!=="Error"?t("Couldn't play it. Tap to try again."):e.message;hush()}}
function bubble(m,q,nm){
  const e=el("div","m "+(m.who==="them"?"":m.who==="me"?"me":"us"));e.dir="auto";
  const x=m.x||"",qt=x.match(/^\[In reply to (?:user|agent) message: "([\s\S]*?)"\]\s*/);if(qt)e.append(el("span","q",qt[1].slice(0,90)));
  for(const f of m.f||[]){if(f.m.startsWith("image")){const i=el("img");i.src=f.u;i.alt=t("Photo");i.onclick=()=>zoom(i.src);e.append(i)}else{const a=el("a","file");a.href=f.u;a.target="_blank";a.rel="noopener";a.append(svg("M7 3h7l5 5v13H7zM14 3v5h5"),el("span","",f.n));e.append(a)}}
  const heard=m.v==="note"&&q.ag.pause&&m.t>=NOTES;
  if(m.v==="note"&&!heard)e.append(el("small","",t("Voice note, saved as text")));
  if(m.v==="said"||heard){const b=btn("vn","",()=>voice(m.c,m,b));b.dataset.k=(heard?"n":"")+m.c+m.at;if(heard)b.dataset.n=1;b.append(el("span"),el("span"));e.append(b);face(b)}
  e.append(x.slice(qt?qt[0].length:0).replace(/^User reacted with /,t("Reacted ")),el("small","",(m.who==="them"?(m.v==="call"?t("On a call")+" · ":""):m.who==="me"?(m.by&&m.by!==ME.name?m.by:t("You"))+" · ":nm+" · ")+clock(m.t)));if(m.lost)e.append(el("small","lost",t("Not delivered. Their 24 hours had passed.")));return e}
function drawChat(q){
  $("chat").hidden=!q;$("empty").hidden=!!q||!$("pane").hidden;if(!q){sig="";held=new Map();return}$("pane").hidden=true;
  const R=q.p===ALL,N=q.k===NEW,full=R||q.ag.pause,tell=R||(mode==="reem"&&!q.on&&full),nm=R?bn():q.ag.name;
  $("take").hidden=R||N||!full;$("modes").hidden=R||N||q.on||!full;$("newf").hidden=!N;$("mReem").textContent=t("Tell {n} privately",{n:bn()});
  $("mThem").setAttribute("aria-pressed",!tell);$("mReem").setAttribute("aria-pressed",tell);$("send").textContent=tell?t("Save"):t("Send");
  $("text").placeholder=R?t("A rule for every chat"):tell?t("What should she say?"):t("Your reply");$("text").setAttribute("aria-label",$("text").placeholder);
  $("need").hidden=R||!q.hot;if(!R&&q.hot)$("need").replaceChildren(el("b","",label(q.ask,q)),q.ask.text.replace(NEED,""));
  $("send").disabled=busy;const st=$("state");st.className=isErr?"err":"";
  if(R){$("name").textContent=t("Rules for {n}",{n:nm});$("sub").textContent=t("She follows these in every chat");const s=lang+"R"+q.rules.map(x=>x.id);if(s!==sig){sig=s;$("msgs").replaceChildren(...(q.rules.length?q.rules.map(tellBox):[el("p","day",t("No extra rules yet. Write one below."))]))}st.textContent=msg||t("She reads these before each reply.");return}
  const left=q.lastIn+DAY-Date.now(),free=q.lastIn&&left>0,pay=!free&&!tell,txt=$("text").value.trim().replace(/\s+/g," ");
  if(pay)$("send").textContent=armed===q.k+txt?t("Tap to pay"):t("Send, paid");if(pay&&!ME.owner)$("send").disabled=true;
  const time=left>36e5?t("{n} more h",{n:Math.floor(left/36e5)}):t("{n} more min",{n:Math.max(1,Math.ceil(left/6e4))});
  st.textContent=msg||(tell?t("Only {n} sees this. She uses it the next time they write.",{n:nm}):pay?(N?"":(q.lastIn?t("More than 24 hours since they wrote."):t("They haven't replied yet."))+" ")+(ME.owner?t("This goes as a paid WhatsApp message, {c}.",{c:cost(q.p||"965")}):t("Only the owner can message them now.")):(q.on?t("{n} is quiet here.",{n:nm}):full?t("Goes out as {n}, and she keeps answering.",{n:nm}):t("Goes out as {n}. He keeps answering.",{n:nm}))+" "+t("Free for {x}.",{x:time}));
  const pre=pay&&txt&&ME.owner?look(q,txt):"";
  if(N){$("name").textContent=t("New chat");$("sub").textContent=t("Message someone first");if(sig!=="new"){sig="new";$("msgs").replaceChildren()}preview(pre);return}
  $("name").textContent=q.name;$("sub").textContent=nm+" · +"+q.p;
  const k=$("take");k.textContent=q.on?t("Hand back"):t("Take over");k.className="btn"+(q.on?"":" fill");k.disabled=busy;
  const all=[...q.own,...q.told,...q.sent,...q.live],miss=q.cs.filter(c=>!det[c.id]).length;for(const c of q.cs)all.push(...(det[c.id]?.msgs||[]));all.sort((a,b)=>a.t-b.t);
  const s=lang+q.k+"|"+miss+(q.now?q.live.length?"L":"W":"")+all.map(m=>m.t+m.who+(m.x||"").length+(m.id||"")+(m.f?"f":"")+(m.lost?"x":"")).join();
  if(s!==sig){const box=$("msgs"),was=sig.startsWith(lang+q.k+"|"),low=()=>box.scrollHeight-box.scrollTop-box.clientHeight,gap=low(),end=!was||gap<90;sig=s;let d="";const out=[],use=new Map(),n={};
    if(miss)out.push(kept(use,"miss",()=>el("p","day",t("Loading earlier messages…"))));
    for(const m of all){const k=dayOf(m.t);if(k!==d){d=k;out.push(kept(use,"d"+k,()=>el("p","day",k)))}
      let id=[m.t,m.who,m.c||"",m.id||"",(m.x||"").length,m.lost?1:0].join();n[id]=(n[id]||0)+1;id+="#"+n[id];
      const e=kept(use,id,()=>m.who==="tell"?tellBox({id:m.id,text:m.x,t:m.t}):bubble(m,q,nm));
      if(m.f)e.querySelectorAll("img,a.file").forEach((x,i)=>{const f=m.f[i];if(f&&(x.tagName==="A"||(x.complete&&!x.naturalWidth))&&(x.href||x.src)!==f.u)x[x.tagName==="A"?"href":"src"]=f.u});out.push(e)}
    if(q.now&&!q.on)out.push(kept(use,"now"+!!q.live.length,()=>el("p","day",q.live.length?t("Talking now. {n}'s newest reply shows with their next message.",{n:nm}):t("Talking now. The messages show about 15 minutes after the chat goes quiet."))));
    if(!was)box.replaceChildren();held=use;sync(box,out);box.scrollTop=end?box.scrollHeight:box.scrollHeight-box.clientHeight-gap}
  preview(pre);
}
function preview(x){const o=$("pv");if(o&&o.dataset.x===x)return;o?.remove();if(!x)return;const e=el("div","tell",x);e.id="pv";e.dir="auto";e.dataset.x=x;e.prepend(el("small","",t("They will see")));e.style.alignSelf="flex-end";const b=$("msgs");b.append(e);b.scrollTop=b.scrollHeight}
const grow=e=>{e.style.height="auto";e.style.height=e.scrollHeight+3+"px"};
async function open(k){if(sel)draft[sel]=$("text").value;if(k!==sel){sig="";held=new Map()}view="chats";sel=k;mode="them";msg="";isErr=false;armed="";$("pane").hidden=true;$("text").value=draft[k]||"";draw();grow($("text"));if(k!==ALL&&k!==NEW)await details(k)}
const shut=()=>{if(sel)draft[sel]=$("text").value;document.activeElement?.blur();hush();document.querySelectorAll("#paneB video,#paneB audio").forEach(v=>v.pause());sel=null;$("pane").hidden=true;draw()};
document.querySelectorAll(".back").forEach(b=>b.onclick=shut);
$("mThem").onclick=()=>{mode="them";msg="";draw()};$("mReem").onclick=()=>{mode="reem";msg="";draw()};
let tick;$("text").oninput=()=>{grow($("text"));if(sel)draft[sel]=$("text").value;armed="";msg="";isErr=false;clearTimeout(tick);tick=setTimeout(draw,200)};
for(const i of["nTo","nName","nAg"])$(i).oninput=()=>{armed="";msg="";isErr=false;draw()};
$("newb").onclick=()=>{if(!loaded)return;$("nAg").replaceChildren(...Object.entries(AG).map(([i,a])=>{const o=el("option","",a.name);o.value=i;return o}));if(agent)$("nAg").value=agent;open(NEW)};
$("refresh").onclick=()=>{msg="";load();window.studioLoad?.()};

/* ---------- loading ---------- */
async function read(ids){for(let i=0;i<ids.length;i+=20){const r=await api("chats",{ids:ids.slice(i,i+20)});for(const c of r.chats){const t0=c.msgs.find(m=>m.at!=null),z=t0?t0.t-t0.at*1e3:0;c.msgs.forEach((m,i)=>{m.c=c.id;if(m.v!=="said")return;const n=c.msgs.slice(i+1).find(x=>x.t>m.t),p=c.msgs.slice(0,i).filter(x=>x.t<m.t).at(-1);if(n)m.end=(n.t-z)/1e3;if(p)m.from=(p.t-z)/1e3});det[c.id]={at:Date.now(),status:c.status,msgs:c.msgs}}}}
const old=(c,ms)=>{const d=det[c.id];return!d||((c.status!=="done"||d.status!=="done")&&Date.now()-d.at>ms)||(d.msgs.some(m=>m.f)&&Date.now()-d.at>6e5)};
async function details(k,ms=5e3){const q=people().find(x=>x.k===k);if(!q)return;const ids=q.cs.filter(c=>old(c,ms)).map(c=>c.id).reverse();if(!ids.length)return;
  try{await read(ids)}catch(e){if(sel===k){msg=t("Couldn't load this chat.")+" "+e.message;isErr=true}}draw()}
let running=null;
async function load(must){
  if(running){await running;if(!must)return}
  let end;running=new Promise(r=>end=r);
  try{const r=await api("list");ME=r.me||{owner:true,name:""};TEAM=r.team||[];OWN=r.own||[];AG=Object.fromEntries(r.agents.map(a=>[a.id,a]));NAMES=r.names||{};convs=r.convs.filter(c=>AG[c.agent]);rows=r.rows;LIVE=r.live||[];AGAIN=r.again||null;loaded=true;$("at").textContent=t("Updated {x}",{x:clock(Date.now())});$("at").className="";
    if(want){const q=people().find(x=>x.p===want);want="";if(q){end();running=null;await open(q.k);return}}
    draw();
    const ids=[...new Set([...convs.filter(c=>sel===c.agent+"|"+c.phone&&old(c,5e3)),...convs.filter(c=>c.status!=="done"&&old(c,3e5))].map(c=>c.id))].slice(0,20);
    if(ids.length){try{await read(ids)}catch{}draw()}
  }catch(e){if(must)throw e;$("at").textContent=e.message;$("at").className="err";if(!loaded&&view==="chats")$("sum").textContent=t("Couldn't load the chats")}
  finally{end();running=null}
}
/* ---------- actions ---------- */
async function act(f){if(busy)return;busy=true;isErr=false;draw();try{await f()}catch(e){msg=e.message;isErr=true}busy=false;draw()}
const settle=async q=>{const ids=(q?.needs||[]).map(r=>r.id);if(ids.length)try{await api("close",{ids})}catch{}};
$("take").onclick=()=>act(async()=>{
  const q=people().find(x=>x.k===sel);if(!q)return;const n=q.ag.name,now=()=>people().find(x=>x.k===q.k);
  if(!q.on){msg=t("Taking over…");draw();await api("note",{agent:q.aid,to:q.p,kind:"takeover",text:"{owner} is handling this chat himself. Stay silent."});await settle(q);await load(true);if(!now()?.on)throw new Error(t("The takeover didn't save. {n} is still answering.",{n}));msg="";return}
  msg=t("Handing back…");draw();const said=q.own.filter(m=>m.t>=Date.parse(q.sw.createdAt)-5e3).map(m=>m.x);
  await api("note",{agent:q.aid,to:q.p,kind:"handback",text:"{owner} handed this chat back. "+(said.length?"He told them: "+said.map(x=>"“"+x+"”").join(" | "):"He sent nothing.")});
  await load(true);if(now()?.on)throw new Error(t("The hand-back didn't save. Try again."));msg=t("{n} has this chat again. She answers their next message.",{n});
});
$("form").onsubmit=e=>{e.preventDefault();const k=sel,text=$("text").value.trim();if(!text)return;act(async()=>{
  const q=k===NEW?fresh():people().find(x=>x.k===k),done=()=>{draft[k]="";if(sel===k){$("text").value="";grow($("text"))}};
  if(k===ALL||(mode==="reem"&&!q.on&&q.ag.pause)){msg=t("Saving…");draw();await api("note",{agent:boss(),to:k===ALL?ALL:q.p,kind:"guidance",text});done();if(q)await settle(q);await load(true);msg=k===ALL?t("Saved. {n} follows it from her next reply.",{n:bn()}):t("Saved. {n} uses it the next time they write.",{n:bn()});return}
  const pay=!q.lastIn||Date.now()-q.lastIn>DAY,one=text.replace(/\s+/g," ");
  if(k===NEW){if(q.p.length<10||q.p.length>15)throw new Error(t("Check the number: 8 digits for Kuwait, or with the country code."));if(!q.saved)throw new Error(t("Add their name for the greeting."));
    const had=people().find(x=>x.aid===q.aid&&x.p===q.p);if(had&&had.lastIn&&Date.now()-had.lastIn<DAY){done();draft[had.k]=text;await open(had.k);msg=t("You already have an open chat with them, so this one is free. Tap Send.");return}}
  if(pay){if(one.length<8)throw new Error(t("Write a little more, at least 8 characters."));if(one.length>700)throw new Error(t("Too long for a paid message. Keep it under 700 characters."));
    if(armed!==q.k+one){armed=q.k+one;msg=t("Costs {c}. Tap again to send it.",{c:cost(q.p)});return}armed=""}
  msg=t("Sending…");draw();
  try{await api("send",{agent:q.aid,to:q.p,text:pay?one:text,paid:pay,takenOver:q.on,name:pay?greet(q,one):"",saveName:k===NEW?q.saved:"",again:pay&&again(q)})}
  catch(x){throw x.unsure?new Error(t("Not sure it went out. Check the chat before sending it again.")):x}
  done();await settle(q);if(k===NEW){$("nTo").value=$("nName").value=""}
  msg=pay?t("Sent, {c}. Their answer shows up here.",{c:cost(q.p)}):t("Sent.");
  try{await load(true);if(k===NEW){const h=q.aid+"|"+q.p;for(let i=0;i<3&&!people().some(x=>x.k===h);i++){await wait(3e3);await load(true)}if(sel===NEW&&people().some(x=>x.k===h)){const m=msg;await open(h);msg=m}}}catch{}
})};

/* ---------- notifications ---------- */
const canPush=()=>!DEMO&&"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window;
let level=mem.get("rs-push")||"";
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
async function setPush(l){
  if(l==="off"){const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(s){await api("push",{level:"off",sub:s.toJSON()});await s.unsubscribe()}level="off";mem.set("rs-push",level);return}
  const p=await Notification.requestPermission();if(p!=="granted")throw new Error(t("Notifications are blocked. Turn them on in iPhone Settings, Notifications, {app}.",{app:CFG.name}));
  const reg=await navigator.serviceWorker.ready,key=(await api("pushkey")).key;
  const s=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(key)});
  await api("push",{level:l,sub:s.toJSON()});level=l;mem.set("rs-push",l)}
function drawAsk(){
  const a=$("ask"),x=$("askt"),b=$("askb");b.hidden=false;x.className="";
  if(DEMO){a.hidden=view!=="chats";x.textContent=t("Demo with made-up chats. Nothing here is sent.");b.hidden=true;return}
  if(IOS&&!HOME){a.hidden=false;x.textContent=t("For notifications, tap Share in Safari, then Add to Home Screen, and open it from the icon.");b.hidden=true;return}
  a.hidden=!loaded||!ME.owner||!canPush()||!!level;x.textContent=t("Get a notification when someone writes.");b.textContent=t("Turn on notifications")}
$("askb").onclick=async()=>{const b=$("askb");b.disabled=true;try{await setPush("all");mem.set("rs-push-all","1");draw()}catch(e){$("askt").textContent=e.message;$("askt").className="err"}b.disabled=false};

/* ---------- sign in ---------- */
function words(){document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));document.querySelectorAll("[data-l]").forEach(e=>e.setAttribute("aria-label",t(e.dataset.l)));document.querySelectorAll(".lang").forEach(e=>e.textContent=lang==="ar"?"English":"العربية");$("nTo").placeholder=t("8 digits, or with country code");$("nName").placeholder=t("Used in the greeting")}
function setLang(l){lang=l;mem.set("rs-lang",l);sig="";held=new Map();words();draw();window.studioRedo?.()}
document.querySelector(".lang").onclick=()=>setLang(lang==="ar"?"en":"ar");
function show(){const s=DEMO||!!token;$("in").hidden=s;$("app").hidden=!s;$("inst").hidden=!IOS||HOME}
const say=(x,bad)=>{$("inE").textContent=x;$("inE").className=bad?"err":""};
$("ask1").onclick=async()=>{const b=$("ask1"),email=$("em").value.trim().toLowerCase();if(!/^[^ @]+@[^ @]+\.[^ @]+$/.test(email))return say(t("Write your email first."),1);b.disabled=true;say(t("Sending…"));try{await api("code",{email});mem.set("rs-mail",email);$("cf").hidden=false;b.className="link";b.textContent=t("Send a new code");say(t("Sent, if that email has access. It works for 10 minutes."));$("code").focus()}catch(e){say(e.message,1)}b.disabled=false};
$("cf").onsubmit=async e=>{e.preventDefault();const c=dig($("code").value);if(c.length!==8)return say(t("The code has 8 digits."),1);$("go").disabled=true;say(t("Checking…"));
  try{const r=await api("login",{email:$("em").value.trim().toLowerCase(),code:c,device:(IOS?"iPhone/iPad":"Browser")+(HOME?" app":"")});token=r.token;mem.set(STORE,token);$("code").value="";say("");show();draw();await load();window.studioLoad?.()}catch(x){say(x.message,1)}$("go").disabled=false};
$("code").oninput=e=>{if(dig(e.target.value).length===8&&!$("go").disabled)$("cf").requestSubmit()};
$("demo").onclick=()=>location.href="./?demo";

/* ---------- start ---------- */
const vv=window.visualViewport;vv?.addEventListener("resize",()=>{const kb=innerHeight-vv.height>120,s=document.documentElement.style;s.setProperty("--h",kb?vv.height+"px":"100dvh");s.setProperty("--sb",kb?"0px":"env(safe-area-inset-bottom)");if(kb)scrollTo(0,0)});
const jump=p=>{if(p==="todo"){go("todo");window.studioLoad?.();return}p=dig(p);if(!p)return;const q=people().find(x=>x.p===p);if(q){open(q.k);load()}else{want=p;load()}};
addEventListener("load",async()=>{
  try{CFG=await(await fetch("config.json?v=9")).json()}catch{CFG={}}
  document.title=CFG.name||"App";document.querySelectorAll(".logo").forEach(i=>{i.src=CFG.logo;i.alt=CFG.name});
  if(CFG.blue){document.documentElement.style.setProperty("--blue",`light-dark(${CFG.blue[0]},${CFG.blue[1]})`)}
  if(DEMO)$("mf").href="manifest-demo.json";$("em").value=mem.get("rs-mail")||"";words();
  if(!DEMO&&"serviceWorker"in navigator){navigator.serviceWorker.register("sw.js").catch(()=>{});navigator.serviceWorker.addEventListener("message",e=>{if(!token)return;if(e.data?.open)jump(e.data.open);else if(!document.hidden){load();window.studioLoad?.()}})}
  const h=location.hash.match(/^#c=(\w+)/)?.[1]||"";if(h==="todo")view="todo";else want=dig(h);if(location.hash)history.replaceState(null,"",location.pathname+location.search);
  show();if(!(DEMO||token))return;draw();await load();window.studioLoad?.();
  if(canPush()&&ME.owner&&level==="need"&&!mem.get("rs-push-all")&&Notification.permission==="granted")try{await setPush("all");mem.set("rs-push-all","1")}catch{}
  if(canPush()&&level&&level!=="off"&&Notification.permission==="granted")try{if(!await(await navigator.serviceWorker.ready).pushManager.getSubscription()){level="";mem.set("rs-push",null);draw()}}catch{}
});
let n=0;setInterval(()=>{if(document.hidden||busy||!(DEMO||token))return;n++;if((view==="chats"&&sel)||n%3===0){if(!isErr)msg=armed?msg:"";load()}},6e4);
let hid=0;document.addEventListener("visibilitychange",()=>{if(document.hidden)hid=Date.now();else if((DEMO||token)&&Date.now()-hid>8e3){load();if(Date.now()-hid>3e5)window.studioLoad?.()}});
