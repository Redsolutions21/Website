/* ---------- demo: made-up business, made-up people, nothing leaves the phone ---------- */
let D=null,DS=null;
async function demoApi(a,o){
  const s=demoStudio(a,o);if(s){await wait(180);return s}
  await wait(180);const now=Date.now(),H=36e5,A="d1",B="d2";
  D??=(()=>{const c=[],m={},add=(ag,ph,min,l)=>{const id="c"+c.length;c.push({id,agent:ag,phone:ph,start:(now-min*6e4)/1e3,status:"done",n:l.filter(x=>x[0]==="them").length,title:"",cost:400+c.length*310});m[id]=l.map((x,i)=>({who:x[0],t:now-min*6e4+i*7e4,x:x[1],...(x[2]||{})}))};
    add(A,"96500000001",14,[["them","هلا، عندكم توصيل اليوم؟"],["agent","هلا وغلا! إي عندنا، لي الساعة 9 بالليل. وين المنطقة؟"],["them","السالمية. وأبي خصم حق 10 علب",{v:"note",at:12}],["agent","ثواني أتأكد لك من الخصم."]]);
    add(A,"96500000002",46,[["them","Can I speak to someone from the team please?"],["agent","Of course. I've asked them to join this chat."]]);
    add(A,"96500000003",190,[["them","Do you do corporate gift boxes?"],["agent","Yes, from 20 boxes. When do you need them?"],["them","Mid January, 40 boxes, like this one",{f:[{u:"demo-box.svg",n:"box",m:"image/svg"}]}],["agent","Got it. The team will send you options today."]]);
    add(B,"96500000004",75,[["them","أبي أحجز طاولة حق 6 باچر"],["agent","أبشر. أي ساعة؟"],["them","8 ونص"],["agent","تم الحجز، 6 أشخاص باچر 8:30."]]);
    add(B,"96500000005",1500,[["agent","Hi Noor, your table for Thursday is confirmed."]]);
    return{c,m,id:10,rows:[{id:1,assistant:A,about:"96500000001",kind:"task",text:"QUESTION: They want a discount on 10 boxes. How much can I offer?",status:"open",createdAt:new Date(now-9*6e4).toISOString()},{id:2,assistant:A,about:"96500000002",kind:"task",text:"HUMAN REQUESTED: She wants to talk to someone about a late order.",status:"open",createdAt:new Date(now-44*6e4).toISOString()},{id:3,assistant:A,about:ALL,kind:"guidance",text:"Delivery is free this week for orders above 15 KD.",status:"open",createdAt:new Date(now-DAY).toISOString()}]}})();
  const row=r=>D.rows.push({id:++D.id,status:"open",createdAt:new Date().toISOString(),...r});
  if(a==="list")return{ok:true,me:{owner:true,name:"Demo"},team:DS?.team||[{email:"noura@example.com",name:"Noura",agents:["d2"],phones:[]}],own:[],agents:[{id:A,name:"Sara",pause:true,look:{ar:"هلا {n} 👋 وياك سارة. {t}",en:"Hi {n} 👋 This is Sara. {t}"},noName:{ar:"والله",en:"there"}},{id:B,name:"Bookings",pause:false,look:{ar:"هلا {n} 👋 {t}",en:"Hi {n} 👋 {t}"},noName:{ar:"والله",en:"there"}}],names:{"96500000001":["أم خالد","Customer"],"96500000002":["Dana","Customer"],"96500000003":["Gulf Office Co.","Company"],"96500000004":["بدر","Booking"],"96500000005":["Noor","Booking"]},convs:structuredClone(D.c),rows:structuredClone(D.rows)};
  if(a==="chats")return{ok:true,chats:o.ids.map(id=>({id,status:"done",msgs:D.m[id]||[]}))};
  if(a==="note")row({assistant:o.agent,about:o.to,kind:o.kind,text:o.text});
  if(a==="close")for(const r of D.rows)if(o.ids.includes(r.id))r.status="done";
  if(a==="send"){if(o.paid){const id="c"+D.c.length;D.c.push({id,agent:o.agent,phone:o.to,start:Date.now()/1e3,status:"done",n:0,title:""});D.m[id]=[{who:"agent",t:Date.now(),x:o.text}];if(o.saveName)row({assistant:o.agent,about:o.to,kind:"contact",text:o.saveName,status:"log"})}else row({assistant:o.agent,about:o.to,kind:"human_msg",text:o.text,status:"log"})}
  return{ok:true}}

function demoStudio(a,o){
  const now=new Date(),at=(d,h)=>new Date(Date.now()+d*864e5).toLocaleDateString("en-CA",{timeZone:"Asia/Kuwait"})+" "+h;
  DS??={team:[{email:"noura@example.com",name:"Noura",agents:["d2"],phones:[]}],acc:[{id:"yourshop",name:"Your shop",last:"",gap:0,every:1,week:6,next:at(1,"12:00"),queued:1,holds:0,failed:0},{id:"yourcafe",name:"Your café",last:"",gap:9,every:3,week:0,next:"",queued:0,holds:0,failed:0}],
    items:[{ref:"a",account:"yourshop",kind:"post",title:"New gift box",why:"The box people asked about most this week.",sections:[],media:[{t:"image",u:"demo-box.svg"}],caption:"The gift box everyone asked for is back. Message us to order yours.",posts:true,when:at(1,"19:00"),status:"waiting",answer:"",answered:""},
      {ref:"b",account:"yourcafe",kind:"topic",title:"Three post ideas for next week",why:"Pick what you like, or write your own.",sections:[{h:"The idea",x:"1. The corner table everyone fights over\n2. How the breakfast plate is made\n3. Quiet hours for people who work here"}],media:[],caption:"",posts:false,when:"",status:"waiting",answer:"",answered:""},
      {ref:"c",account:"work",kind:"price",title:"40 gift boxes: 5.500 KD each",why:"The supplier's price is 4.200 KD. Approve before Sara sends it to Gulf Office Co.",sections:[],media:[],caption:"",posts:false,when:"",status:"waiting",answer:"",answered:""}]};
  if(a==="studio")return{ok:true,up:true,items:structuredClone(DS.items),accounts:DS.acc.map(x=>({...x,wait:DS.items.filter(i=>i.account===x.id&&i.status==="waiting").length})),coming:[{id:"q1",account:"yourshop",type:"post",at:at(1,"12:00"),media:["demo-box.svg"],cover:"",caption:"Order before 6 and get it the same day."}]};
  if(a==="answer"){const i=DS.items.find(x=>x.ref===o.ref);i.status={approve:"approved",edit:"edit",drop:"dropped",undo:"waiting"}[o.answer];i.answer=o.note;i.answered=now.toISOString();return{ok:true,when:i.posts?i.when:""}}
  if(a==="holds")return{ok:true,holds:[],when:at(1,"12:00")};
  if(a==="quotes")return{ok:true,quotes:[{category:"Scaffolding",supplier:"Supplier A",country:"Kuwait",item:"Frames",price:"12.500 KD each",delivered_usd:41,delivery:"3 days",status:"Quoted"},{category:"Scaffolding",supplier:"Supplier B",country:"UAE",item:"Frames",price:"11.900 KD each",delivered_usd:39,delivery:"2 weeks",status:"Quoted"}]};
  if(a==="costs"){const d=now.toLocaleDateString("en-CA",{timeZone:"Asia/Kuwait"});return{ok:true,wa:[{name:"Sara",points:[{day:d,n:9,cost:.71,cat:"MARKETING",country:"KW"},{day:d,n:2,cost:.12,cat:"MARKETING",country:"AE"},{day:d,n:214,cost:0,cat:"SERVICE",country:"KW"}]}],orders:[{status:"new",created:now.toISOString()}]}}
  if(a==="team"){DS.team=DS.team.filter(u=>u.email!==o.who);if(!o.remove)DS.team.push({email:o.who,name:o.name,agents:o.agents,phones:o.phones});return{ok:true}}
  if(a==="hold_stop"||a==="hold_go")return{ok:true,when:at(1,"12:00")};
  return null}
