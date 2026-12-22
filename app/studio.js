// Approvals, Instagram accounts, quotes, costs, results, team, settings.
let ST=null,stErr="",paneKey="",keep={};
const sapi=(a,o)=>api(a,o,CFG.studio);
const KIND={topic:"Topics",script:"Script",voice:"Voice",video:"Video",post:"Post",decision:"Decision",price:"Price"};
const accName=i=>ST?.accounts.find(a=>a.id===i)?.name||(i==="work"?t("Work"):i);
const waiting=()=>(ST?.items||[]).filter(i=>i.status==="waiting");
window.todoCount=()=>waiting().length;
const when=s=>{if(!s)return"";const d=new Date(s.replace(" ","T")+":00+03:00"),x=Math.round((new Date(d.toLocaleDateString("en-CA",{timeZone:"Asia/Kuwait"}))-new Date(new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Kuwait"})))/DAY);return(x===0?t("today"):x===1?t("tomorrow"):dayOf(d))+" "+d.toLocaleTimeString(loc(),{hour:"numeric",minute:"2-digit",timeZone:"Asia/Kuwait"})};
let stRun=false;
window.studioLoad=async()=>{if(!ME.owner||!loaded||stRun)return;stRun=true;try{ST=await sapi("studio");stErr=""}catch(e){stErr=e.message}stRun=false;draw()};
window.studioOpen=v=>{$("pane").hidden=true;if(!ST&&ME.owner)window.studioLoad()};
window.studioRedo=()=>{if(sel&&view!=="chats"&&PANES[sel])PANES[sel]();else if(sel&&view==="todo")item(sel);else if(sel&&view==="acc")account(sel)};
let fAcc="";
window.studioDraw=()=>{
  const L=$("list"),out=[],y=L.scrollTop;$("filters").hidden=true;$("sum").className="";
  if(view==="more"){$("sum").textContent=t("More");
    for(const [k,l,s]of[...(ME.owner?[["quotes","Supplier quotes","Prices side by side"],["costs","Costs","Credits and paid messages"],["results","Results","Chats, replies and leads this week"],["team","Team","Who can sign in, and what they see"]]:[]),["settings","Settings","Notifications, language, sign out"]]){const b=btn("row","",()=>{sel=k;PANES[k]();draw()});b.setAttribute("aria-current",sel===k);b.append(el("b","",t(l)),el("div","r2",t(s)));out.push(b)}
    L.replaceChildren(...out);return}
  if(!ST){$("sum").textContent=stErr?t("Couldn't load this"):t("Loading…");L.replaceChildren(...(stErr?[el("p","note err",stErr)]:[]));return}
  if(view==="todo"){const w=waiting(),hot=people().filter(q=>q.hot);
    $("sum").textContent=w.length?(w.length>1?t("{n} things wait for your yes",{n:w.length}):t("1 thing waits for your yes")):t("Nothing waits for you");
    const accs=[...new Set(w.map(i=>i.account))];if(accs.length>1){$("filters").hidden=false;$("filters").replaceChildren(pills([["",t("All")],...accs.map(a=>[a,accName(a)])].map(([a,l])=>pill(l+" "+w.filter(i=>!a||i.account===a).length,fAcc===a,()=>{fAcc=a;draw()}))))}
    if(!accs.includes(fAcc))fAcc="";
    for(const q of fAcc?[]:hot){const b=btn("row hot","",()=>open(q.k));const a=el("div","r1");a.append(el("b","",q.name));b.append(a,el("div","r2",q.ask.text.replace(NEED,"")),el("span","tag hot",label(q.ask,q)));out.push(b)}
    for(const i of w.filter(i=>!fAcc||i.account===fAcc))out.push(card(i));
    const done=ST.items.filter(i=>i.status!=="waiting"&&(!fAcc||i.account===fAcc)).sort((a,b)=>a.answered<b.answered?1:-1);
    if(done.length)out.push(el("p","h",t("Answered this week")),...done.map(card));
    if(!w.length&&!hot.length)out.unshift(el("p","note",t("When something needs your yes, it shows up here.")))}
  if(view==="acc"){const A=ST.accounts,bad=A.filter(a=>state(a)[0]==="b").length;
    $("sum").textContent=!ST.up?t("The posting sheet didn't open"):bad?(bad>1?t("{n} accounts are quiet",{n:bad}):t("1 account is quiet")):t("All accounts are active");
    for(const a of A){const [d,x]=state(a),b=btn("row","",()=>{sel=a.id;account(a.id);draw()});b.setAttribute("aria-current",sel===a.id);const r=el("div","r1"),h=el("b","",a.name);h.prepend(el("i","dot "+d));r.append(h,el("span","",a.gap==null?t("never posted"):a.gap===0?t("posted today"):t("{n} d ago",{n:a.gap})));
      b.append(r,el("div","r2",x));out.push(b)}
    if(ST.up)out.push(el("p","note",t("Green: posting. Yellow: slowing down. Red: quiet for too long.")))}
  L.replaceChildren(...out);L.scrollTop=y;
};
const state=a=>{const late=a.gap==null||a.gap>a.every,d=!late?"":a.queued?"w":"b",p=[];
  if(a.next)p.push(t("Next: {x}",{x:when(a.next)}));if(a.wait)p.push(t("{n} waiting for your yes",{n:a.wait}));if(a.holds)p.push(t("{n} ready posts on hold",{n:a.holds}));if(a.failed)p.push(t("{n} failed this week",{n:a.failed}));
  if(!p.length)p.push(late?t("Nothing ready. It needs new ideas."):t("{n} posts in the last 7 days",{n:a.week}));return[d,p.join(" · ")]};
const side=x=>/[a-z]{3}/i.test(x)?"ltr":"auto";
const thumb=i=>{const m=i.media.find(m=>m.t==="image")||i.media.find(m=>m.cover);if(m){const g=el("img");g.src=m.cover||m.u;g.alt="";g.loading="lazy";return g}const p=el("div","ph");p.append(svg({video:"M8 5l11 7-11 7z",voice:"M12 3v12M8 7v4M16 7v4M4 9v1M20 9v1",script:"M6 4h12v16H6zM9 9h6M9 13h6",topic:"M12 3a6 6 0 0 1 3 11v3H9v-3a6 6 0 0 1 3-11M10 21h4",price:"M5 5h9l6 7-6 7H5zM9 12h.01"}[i.kind]||"M12 4v9M12 18h.01"));return p};
const STAT={approved:["Approved","good"],edit:["Change requested","mine"],dropped:["Dropped",""]};
function card(i){const b=btn("row pic","",()=>{sel=i.ref;item(i.ref);draw()});b.setAttribute("aria-current",sel===i.ref);const d=el("div"),h=el("div","r1"),n=el("b","",i.title);n.dir=side(i.title);h.append(n);const s=STAT[i.status];
  d.append(h,el("div","r2",s?i.answer||i.why:i.why),el("span","tag "+(s?s[1]:""),(s?t(s[0])+" · ":t(KIND[i.kind]||i.kind)+" · ")+accName(i.account)));b.append(thumb(i),d);return b}
function pane(title,sub,body,foot){$("chat").hidden=true;$("empty").hidden=true;$("pane").hidden=false;$("paneT").textContent=title;$("paneT").dir=side(title);$("paneS").textContent=sub||"";$("paneB").replaceChildren(...body);$("paneB").scrollTop=0;$("paneF").hidden=!foot;if(foot)$("paneF").replaceChildren(...foot)}
const block=(h,x,d)=>{const s=el("section");if(h)s.append(el("h3","",h));const p=el("div","txt",x);if(d)p.dir=d;s.append(p);return s};

/* ---------- one thing to approve ---------- */
function media(list,only){const o=[],im=list.filter(m=>m.t==="image");let n=0;
  for(const m of list){if(m.t==="video"){const v=el("video"),k=n++;v.src=m.u;v.controls=true;v.playsInline=true;v.preload=m.cover?"none":"metadata";if(m.cover)v.poster=m.cover;v.onplay=()=>document.querySelectorAll("#paneB video").forEach(z=>z!==v&&z.pause());
      if(!only){o.push(v);continue}
      const w=el("div","take"),l=el("label","opt"),c=el("input"),d=el("span","",m.label||t("Video {n}",{n:k+1}));d.dir="auto";c.type="checkbox";c.checked=true;c.onchange=()=>{c.checked?only.add(k):only.delete(k);only.show?.()};only.add(k);l.style.padding="0";l.style.margin="0";l.append(c,d);w.append(v,l);o.push(w)}
    if(m.t==="link"){const a=el("a","btn");a.href=m.u;a.target="_blank";a.rel="noopener";a.textContent=t(m.label||"Open");a.style.cssText="display:inline-grid;place-items:center;text-decoration:none";o.push(a)}}
  if(im.length){const g=el("div","pics");for(const m of im){const i=el("img");i.src=m.u;i.alt=m.label||"";i.loading="lazy";i.onclick=()=>zoom(m.u);g.append(i)}o.push(g)}return o}
function item(ref){
  const i=ST.items.find(x=>x.ref===ref);if(!i){shut();return}const body=[],done=i.status!=="waiting",takes=i.media.filter(m=>m.t==="audio");
  if(done){const s=STAT[i.status];body.push(el("p",s?.[1]||"",t(s?.[0]||i.status)+(i.answer?": "+i.answer:"")))}
  const only=!done&&i.posts>1?new Set():null;body.push(...media(i.media,only));if(only)body.splice(done?1:0,0,el("p","lead",t("Same reel with different openings. Untick any you don't want.")));if(i.why){const p=el("p","lead",i.why);p.dir="auto";body.push(p)}
  let picked="";const pick=[];for(const [n,m]of takes.entries()){const w=el("div","take"),a=el("audio");a.src=m.u;a.controls=true;a.preload="none";w.append(el("b","",m.label||t("Take {n}",{n:n+1})),a);if(m.text){const x=el("div","",m.text);x.dir="auto";w.append(x)}if(!done){const b=btn("btn",t("Use this one"),()=>{picked=m.label||"take "+(n+1);pick.forEach(z=>z.className="btn");b.className="btn fill"});pick.push(b);w.append(b)}body.push(w)}
  for(const s of i.sections){if(s.fold){const d=el("details"),q=el("summary","",t(s.h||"Details")),x=el("div","",s.x);x.dir="auto";d.append(q,x);body.push(d)}else body.push(block(t(s.h||""),s.x,"auto"))}
  let cap=null;if(i.caption){const s=el("section");s.append(el("h3","",t("Caption")));if(done)s.append(el("div","txt",i.caption));else{cap=el("textarea");cap.dir="auto";cap.value=keep[ref+"c"]??i.caption;cap.style.maxHeight="none";cap.oninput=()=>{keep[ref+"c"]=cap.value;grow(cap)};s.append(cap)}body.push(s)}
  const st=el("p","st"),foot=[];
  if(!done){
    const note=el("textarea");note.dir="auto";note.rows=1;note.placeholder=t("Write a change or a note (optional)");note.value=keep[ref]||"";note.oninput=()=>{keep[ref]=note.value;grow(note)};
    if(i.posts){const sh=()=>{st.className="st";st.textContent=only&&!only.size?t("Tick at least one."):only&&only.size>1?t("If you approve, {n} go out, the first {x}.",{n:only.size,x:when(i.when)}):t("If you approve, it posts {x}.",{x:when(i.when)||t("at the next free time")})};if(only)only.show=sh;sh()}
    const bs=[],send=async(answer)=>{if(answer==="approve"&&only&&!only.size){only.show();return}if(answer==="approve"&&takes.length&&!picked&&!note.value.trim()){st.className="st err";st.textContent=t("Pick a take first.");return}
      bs.forEach(b=>b.disabled=true);st.className="st";st.textContent=t("Saving…");
      try{const r=await sapi("answer",{ref,answer,note:[picked,note.value.trim()].filter(Boolean).join(" · "),caption:cap?.value.trim()||"",...(only?{only:[...only].sort()}:{})});delete keep[ref];delete keep[ref+"c"];
        Object.assign(i,{status:{approve:"approved",edit:"edit",drop:"dropped"}[answer],answer:[picked,note.value.trim()].filter(Boolean).join(" · ")||(r.when?t("Posts {x}",{x:when(r.when)}):""),answered:new Date().toISOString()});
        const w=waiting().filter(x=>!fAcc||x.account===fAcc);document.querySelectorAll("#paneB video,#paneB audio").forEach(v=>v.pause());if(w.length){sel=w[0].ref;item(sel)}else{sel=null;$("pane").hidden=true}draw();window.studioLoad()}
      catch(e){st.className="st err";st.textContent=e.message;bs.forEach(b=>b.disabled=false)}};
    const a=btn("btn fill big",i.posts?t("Approve and post"):t("Approve"),()=>send("approve")),c=btn("btn",t("Change"),()=>{if(!note.value.trim()){note.focus();st.className="st err";st.textContent=t("Write what to change first.");return}send("edit")}),d=btn("btn no",t("Drop"),()=>{if(d.dataset.s){send("drop");return}d.dataset.s=1;d.textContent=t("Sure?");setTimeout(()=>{delete d.dataset.s;d.textContent=t("Drop")},3500)});
    bs.push(a,c,d);const r=el("div","acts");r.append(d,c,a);foot.push(st,note,r);setTimeout(()=>{grow(note);if(cap)grow(cap)})}
  else if(!(i.posts&&i.status==="approved"))foot.push(btn("btn",t("Put it back to waiting"),async e=>{e.target.disabled=true;try{await sapi("answer",{ref,answer:"undo"});i.status="waiting";i.answer="";item(ref);draw()}catch(x){st.textContent=x.message;st.className="st err";foot[0].before(st);e.target.disabled=false}}));
  pane(i.title,t(KIND[i.kind]||i.kind)+" · "+accName(i.account),body,foot.length?foot:null)}

/* ---------- one account ---------- */
const holds={};
async function account(id){
  const a=ST.accounts.find(x=>x.id===id);if(!a)return;const w=waiting().filter(i=>i.account===id),next=ST.coming.filter(c=>c.account===id),b=[];
  const nums=el("div","nums");for(const [n,l]of[[a.gap==null?"–":a.gap===0?t("today"):t("{n} d",{n:a.gap}),"since the last post"],[a.week,"posts in the last 7 days"]]){const d=el("div");d.append(el("b","",n),el("span","",t(l)));nums.append(d)}b.push(nums);
  if(w.length){const s=el("section");s.append(el("h3","",t("Waiting for your yes")),...w.map(i=>{const c=card(i);c.onclick=()=>{view="todo";sel=i.ref;item(i.ref);draw()};return c}));b.push(s)}
  const s1=el("section");s1.append(el("h3","",t("Coming up")));if(!next.length)s1.append(el("p","lead",t("Nothing is scheduled.")));
  for(const c of next){const r=el("div","row pic");const g=c.type.includes("reel")||c.type.includes("video")?thumb({media:c.cover?[{t:"image",u:c.cover}]:[],kind:"video"}):thumb({media:[{t:"image",u:c.media[0]}],kind:"post"}),d=el("div"),n=el("div","r2",c.caption);n.dir="auto";const stop=btn("link",t("Stop it"),async()=>{stop.disabled=true;try{await sapi("hold_stop",{id:c.id});await window.studioLoad();account(id)}catch(e){stop.textContent=e.message}});d.append(el("b","",when(c.at)||t("next hour")),n,stop);r.append(g,d);s1.append(r)}b.push(s1);
  const s2=el("section");if(a.holds){s2.append(el("h3","",t("{n} ready posts on hold",{n:a.holds})),el("p","lead",t("Finished earlier and paused. Tap one to look, then send it out.")));const box=el("div");box.append(el("p","note",t("Loading…")));s2.append(box);b.push(s2);
    pane(a.name,"@"+id,b);paneKey=id;try{holds[id]??=await sapi("holds",{account:id})}catch(e){box.replaceChildren(el("p","note err",e.message));return}if(paneKey!==id||sel!==id)return;
    const list=holds[id].holds;let shown=0;box.replaceChildren();const more=btn("btn",t("Show more"),()=>add());
    const add=()=>{more.remove();for(const h of list.slice(shown,shown+12)){const c=btn("row pic","",()=>hold(id,h));const d=el("div"),n=el("div","r2",h.caption);n.dir="auto";d.append(n,el("span","tag",h.old.length?t("Old wording, check it"):t("{n} slides",{n:h.media.length})));c.append(thumb({media:[{t:"image",u:h.media[0]}],kind:"post"}),d);box.append(c)}shown+=12;if(shown<list.length)box.append(more)};add();return}
  pane(a.name,"@"+id,b)}
function hold(id,h){const cap=el("textarea");cap.dir="auto";cap.value=h.caption;cap.style.maxHeight="none";cap.oninput=()=>grow(cap);const s=el("section");s.append(el("h3","",t("Caption")),cap);const st=el("p","st",t("If you send it out, it posts {x}.",{x:when(holds[id].when)}));
  const go=btn("btn fill big",t("Post it"),async()=>{go.disabled=true;st.className="st";st.textContent=t("Saving…");try{const r=await sapi("hold_go",{id:h.id,caption:cap.value.trim()});delete holds[id];await window.studioLoad();await account(id);$("paneB").prepend(el("p","good",t("Done. It posts {x}.",{x:when(r.when)})))}catch(e){st.className="st err";st.textContent=e.message;go.disabled=false}}),r=el("div","acts");r.append(btn("btn no",t("Back"),()=>account(id)),go);
  const b=[...media(h.media.map(u=>({t:"image",u})))];if(h.old.length)b.push(el("p","err",t("This post uses wording you don't use any more: {w}. It may also be inside the images.",{w:h.old.join("، ")})));b.push(s);pane(accName(id),t("Ready post"),b,[st,r]);setTimeout(()=>grow(cap))}

/* ---------- more ---------- */
const bars=(rows,f)=>{const m=Math.max(...rows.map(r=>r[1]),1e-9),d=el("div","bars");for(const [l,v]of rows){const p=el("p"),u=el("u");u.style.width=Math.max(1,v/m*100)+"%";p.append(el("span","",l),u,el("b","",f(v)));d.append(p)}return d};
const cards=a=>{const d=el("div","nums");for(const [n,l]of a){const x=el("div");x.append(el("b","",n),el("span","",l));d.append(x)}return d};
const slow=async(k,title,f)=>{paneKey=k;pane(t(title),"",[el("p","note",t("Loading…"))]);try{const b=await f();if(paneKey===k&&sel===k)pane(t(title),"",b)}catch(e){if(paneKey===k&&sel===k)pane(t(title),"",[el("p","note err",e.message)])}};
const PANES={
  quotes:()=>slow("quotes","Supplier quotes",async()=>{const {quotes}=await sapi("quotes"),b=[];
    for(const c of[...new Set(["Scaffolding","Raw wire","Finished hangers",...quotes.map(q=>q.category)])]){const q=quotes.filter(x=>x.category===c);if(!q.length)continue;q.sort((x,y)=>(y.price?1:0)-(x.price?1:0)||(x.delivered_usd||1e9)-(y.delivered_usd||1e9));const s=el("section"),got=q.filter(x=>x.price&&x.status==="Quoted").length;s.append(el("h3","",t(c)+" · "+(got?t("{n} prices",{n:got}):t("no prices yet"))));
      const best={};for(const x of q)if(x.delivered_usd&&(!best[x.item]||x.delivered_usd<best[x.item].delivered_usd))best[x.item]=x;const more={};for(const x of q)if(x.delivered_usd)more[x.item]=(more[x.item]||0)+1;
      for(const x of q){const d=el("div","quote"+(best[x.item]===x&&more[x.item]>1?" best":""));const h=el("div","r1");h.append(el("b","",x.supplier),el("span","",[x.country&&t(x.country),x.status&&t(x.status)].filter(Boolean).join(" · ")));d.append(h);const l=el("dl");for(const [k,v]of[["Item",x.item],["Price",x.price],["Delivery",x.delivery],["Payment",x.terms],["Valid until",x.valid],["Note",x.note]])if(v)l.append(el("dt","",t(k)),el("dd","",v));if(l.children.length)d.append(l);
        const p=people().find(q=>q.p===x.phone);if(p)d.append(btn("link",t("Open the chat"),()=>open(p.k)));s.append(d)}b.push(s)}
    if(!b.length)b.push(el("p","note",t("No quotes yet.")));return b}),
  costs:()=>slow("costs","Costs",async()=>{const {wa}=await sapi("costs"),b=[],now=new Date(),ym=now.toLocaleDateString("en-CA",{timeZone:"Asia/Kuwait"}).slice(0,7);
    const pts=wa.flatMap(a=>(a.points||[]).filter(p=>p.day.startsWith(ym)).map(p=>({...p,a:a.name}))),usd=v=>"$"+v.toFixed(2),paid=pts.filter(p=>p.cost>0),sum=(l,f)=>l.reduce((s,x)=>s+f(x),0);
    const m0=new Date(now.getFullYear(),now.getMonth(),1)/1e3,all=[...convs,...OWN].filter(c=>c.start>=m0),cr=sum(all,c=>c.cost||0),k=v=>v>=1e3?(v/1e3).toFixed(1)+"k":String(Math.round(v));
    b.push(el("h3","",t("This month")),cards([[usd(sum(paid,p=>p.cost)),t("paid to WhatsApp")],[sum(paid,p=>p.n),t("paid messages")],[k(cr),t("credits used by the chats")],[sum(pts.filter(p=>p.cat==="SERVICE"),p=>p.n),t("free replies (first 1,000 a month per number)")]]));
    if(wa.some(a=>!a.points))b.push(el("p","err",t("One WhatsApp number didn't answer, so the total is missing something.")));
    const by={};for(const q of people())by[q.name]=(by[q.name]||0)+sum(q.cs.filter(c=>c.start>=m0),c=>c.cost||0);const me=sum(OWN.filter(c=>c.start>=m0),c=>c.cost||0);if(me)by[t("You")]=me;
    const top=Object.entries(by).filter(x=>x[1]).sort((a,z)=>z[1]-a[1]).slice(0,8);if(top.length){const s=el("section");s.append(el("h3","",t("Credits by person")),bars(top,k));b.push(s)}
    const co={};for(const p of paid)co[p.country]=(co[p.country]||0)+p.cost;const c2=Object.entries(co).sort((a,z)=>z[1]-a[1]);if(c2.length){let n;try{n=new Intl.DisplayNames([lang],{type:"region"})}catch{}const s=el("section");s.append(el("h3","",t("Paid messages by country")),bars(c2.map(([c,v])=>[n?.of(c)||c,v]),usd));b.push(s)}
    b.push(el("p","lead",t("WhatsApp amounts come from Meta. Credits come from ElevenLabs, for the last 100 chats of each agent.")));return b}),
  results:()=>slow("results","Results",async()=>{const now=Date.now()/1e3,w=7*86400,ps=people(),b=[];const {orders}=await sapi("costs");
    const seg=(a,z)=>convs.filter(c=>c.start>=now-z&&c.start<now-a),uniq=l=>new Set(l.filter(c=>c.n||det[c.id]?.msgs.some(m=>m.who==="them")).map(c=>c.phone)),A=seg(0,w),B=seg(w,2*w),ua=uniq(A),ub=uniq(B),first={};for(const c of convs)first[c.phone]=Math.min(first[c.phone]??1e12,c.start);
    const news=[...ua].filter(p=>first[p]>=now-w).length,ids=A.map(c=>c.id).filter(i=>!det[i]).slice(0,20);if(ids.length)try{await read(ids)}catch{}
    const gaps=[];for(const c of A){const m=det[c.id]?.msgs||[];for(let i=1;i<m.length;i++)if(m[i].who==="agent"&&m[i-1].who==="them")gaps.push((m[i].t-m[i-1].t)/1e3)}gaps.sort((a,z)=>a-z);const med=gaps[Math.floor(gaps.length/2)];
    const need=rows.filter(r=>NEED.test(r.text||"")&&Date.parse(r.createdAt)/1e3>now-w),os=(orders||[]).filter(o=>Date.parse(o.created)/1e3>now-w).length;
    b.push(el("h3","",t("Last 7 days")),cards([[ua.size,t("people wrote ({n} the week before)",{n:ub.size})],[news,t("new people")],[med==null?"–":med<60?t("{n} s",{n:Math.round(med)}):t("{n} min",{n:Math.round(med/60)}),t("usual reply time")],[os,t("orders")],[need.length,t("asked for you")],[need.filter(r=>r.status!=="open").length,t("of those answered")]]));
    const day={};for(let i=6;i>=0;i--){const d=new Date(Date.now()-i*DAY);day[dayOf(d)]=0}for(const c of A){const d=dayOf(c.start*1e3);if(d in day)day[d]++}const s=el("section");s.append(el("h3","",t("Conversations per day")),bars(Object.entries(day),v=>v));b.push(s);return b}),
  team:()=>{paneKey="team";const b=[el("p","lead",t("Staff sign in with their own email. They only see the agents or chats you give them, and can't see approvals, costs or paid messages."))];
    for(const u of TEAM){const d=el("div","quote"),h=el("div","r1");h.append(el("b","",u.name),el("span","",u.email));d.append(h,el("p","lead",[...(u.agents||[]).map(a=>t("All of {n}'s chats",{n:AG[a]?.name||""})),...(u.phones||[]).map(p=>people().find(q=>q.k===p)?.name||p.split("|")[1])].join("، ")||t("No chats yet")));d.append(btn("link",t("Change"),()=>person(u)));b.push(d)}
    if(!TEAM.length)b.push(el("p","note",t("Nobody but you yet.")));b.push(btn("btn fill",t("Add a person"),()=>person(null)));pane(t("Team"),"",b)},
  settings:()=>{paneKey="settings";const b=[el("h3","",t("Notifications"))];
    if(DEMO)b.push(el("p","lead",t("In the real app, notifications are switched on here.")));else if(!ME.owner)b.push(el("p","lead",t("Notifications are for the owner for now.")));
    else if(!canPush())b.push(el("p","lead",IOS?t("Add the app to your Home Screen first: tap Share in Safari, then Add to Home Screen. Open it from the icon and come back here."):t("This browser can't show notifications.")));
    else{const box=el("div"),m=el("p","st");for(const [v,l,s]of[["need","Only when I'm needed","A question, a problem, someone asking for a person, a reply in a chat you took over, and one reminder a day if approvals are waiting"],["all","Every message","Also each new message to {n}"],["off","Off",""]]){const o=el("label","opt"),i=el("input"),d=el("span","",t(l));i.type="radio";i.name="lv";i.checked=(level||"off")===v;if(s)d.append(el("small","",t(s,{n:bn()})));i.onchange=async()=>{m.className="st";m.textContent=t("Saving…");try{await setPush(v);m.textContent=v==="off"?t("Notifications are off."):t("Saved.")}catch(e){m.className="st err";m.textContent=e.message;box.querySelectorAll("input").forEach((x,n)=>x.checked=["need","all","off"][n]===(level||"off"))}drawAsk()};o.append(i,d);box.append(o)}b.push(box,m)}
    b.push(el("h3","",t("Language")));const lg=el("div");for(const [v,l]of[["en","English"],["ar","العربية"]]){const o=el("label","opt"),i=el("input");i.type="radio";i.name="lg";i.checked=lang===v;i.onchange=()=>setLang(v);o.append(i,el("span","",l));lg.append(o)}b.push(lg);
    b.push(el("h3","",t("This phone")),btn("btn",DEMO?t("Leave the demo"):t("Sign out"),async()=>{if(DEMO){location.href="./";return}try{if(canPush()&&level&&level!=="off")await setPush("off")}catch{}try{await api("logout")}catch{}mem.set("rs-push",null);mem.set(STORE,null);location.reload()}));pane(t("Settings"),"",b)}
};
function person(u){const f=(l,v,ty)=>{const w=el("section"),i=el("input","field");i.type=ty||"text";i.value=v||"";i.dir=ty?"ltr":"auto";i.setAttribute("aria-label",t(l));w.append(el("h3","",t(l)),i);return[w,i]};const [w1,nm]=f("Name",u?.name),[w2,em]=f("Email",u?.email,"email");em.disabled=!!u;em.autocapitalize="off";
  const w3=el("section");w3.append(el("h3","",t("What they see")));const cs=[],opt=(k,l,s,on)=>{const o=el("label","opt"),i=el("input"),d=el("span","",l);i.type="checkbox";i.checked=on;i.value=k;if(s)d.append(el("small","",s));o.append(i,d);cs.push(i);w3.append(o)};
  for(const [i,a]of Object.entries(AG))opt(i,t("All of {n}'s chats",{n:a.name}),"",!!u?.agents?.includes(i));w3.append(el("p","lead",t("Or pick single chats:")));for(const q of people())opt(q.k,q.name,q.ag.name,!!u?.phones?.includes(q.k));
  const st=el("p","st"),r=el("div","acts"),go=async(o)=>{r.querySelectorAll("button").forEach(b=>b.disabled=true);st.className="st";st.textContent=t("Saving…");try{await api("team",{who:em.value.trim(),name:nm.value.trim(),agents:cs.filter(c=>c.checked&&!c.value.includes("|")).map(c=>c.value),phones:cs.filter(c=>c.checked&&c.value.includes("|")).map(c=>c.value),...o});await load(true);PANES.team()}catch(e){st.className="st err";st.textContent=e.message;r.querySelectorAll("button").forEach(b=>b.disabled=false)}};
  if(u)r.append(btn("btn no",t("Remove"),()=>go({remove:true})));else r.append(btn("btn no",t("Back"),PANES.team));r.append(btn("btn fill big",t("Save"),()=>go()));pane(u?.name||t("Add a person"),"",[w1,w2,w3],[st,r])}
