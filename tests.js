// The tests page (tests.html), in Georgian only.
// Addresses: "" list of tests, #math-t2 one test (start, questions or result).
// Subjects with "mc" follow the structure of the 2026 exam papers: "mc" multiple-choice questions
// worth 1 point, then harder problems with a typed answer worth "open" points each.
// The others have 25 questions. "about" says how our test differs from the real exam.
// "skip" holds topics and questions outside the 2026 exam programme; the problems page still has them.
const ids=(prefix,...n)=>n.map(x=>prefix+x);
const SUBJECTS={
georgian:{name:"ქართული ენა და ლიტერატურა",min:25,about:"ტესტი ამოწმებს ლიტერატურის, გრამატიკისა და ლექსიკის ცოდნას. ნამდვილ გამოცდაზე ტექსტის რედაქტირება, წაკითხული ტექსტის გააზრება და თემის წერაა, რასაც ეს ტესტი ვერ შეამოწმებს."},
math:{name:"მათემატიკა",min:180,mc:37,open:[3,3,4,4],skip:["წარმოებული","ინტეგრალი","ზღვარი","მატრიცები და კომპლექსური რიცხვები"],
  about:"სტრუქტურა 2026 წლის ვარიანტს მიჰყვება: 37 არჩევითი კითხვა და 4 ამოცანა, სულ 51 ქულა. გამოცდაზე ბოლო 4 ამოცანას სრული ამოხსნა სჭირდება, აქ კი მხოლოდ პასუხი მოწმდება."},
englishExam:{name:"ინგლისური ენა",min:100,ready:ENGLISH_EXAMS.length,
  about:"ტესტში ხუთი ნაწილია: ორი ტექსტის გაგებაზე, სიტყვების ჩასმა, ტექსტის შევსება და დიალოგი. გამოცდაზე ამას ემატება მოსმენა და 120–170-სიტყვიანი ესე."},
english:{name:"ინგლისური: გრამატიკა და ლექსიკა",min:25,skip:PROBLEMS.filter(p=>/^If (I had known|he had left)/.test(p.en?.[1])).map(p=>p.id),about:"მოკლე სავარჯიშო ტესტი ცალკეულ წინადადებებზე."},
history:{name:"ისტორია",min:90,mc:35,inOrder:["ძველი სამყარო","შუა საუკუნეები","ახალი ისტორია","XIX საუკუნე","მსოფლიო ომები","XX საუკუნე","საქართველოს ისტორია"],
  skip:["მეცნიერება და კულტურა",...ids("hist-",1,22,34,38,50,96,97,100,102,124,127,128,129,134,135,138,139,150,158,161,162,163,174,182,183,184,192,197,198,199)],
  about:"გამოცდის მსგავსად ტესტში 35 არჩევითი კითხვაა. გამოცდაზე ამას ემატება რუკა, ისტორიული ანალიზი და წყაროზე მუშაობა."},
physics:{name:"ფიზიკა",min:150,mc:35,open:[3,5,5,5],skip:["ატომი და ბირთვი",...ids("phys-",64,107,154,172)],
  about:"35 არჩევითი კითხვა და 4 ამოცანა, როგორც 2026 წლის ვარიანტში. გამოცდაზე არის შესაბამისობის ორი დავალებაც, ამოცანებს კი ამოხსნა სჭირდება. აქ მხოლოდ პასუხი მოწმდება."},
chemistry:{name:"ქიმია",min:120,mc:30,open:[3,3,4,4],
  about:"30 არჩევითი კითხვა, როგორც 2026 წლის ვარიანტში, და 4 ამოცანა. გამოცდაზე 10 ღია დავალებაა, მათ შორის რეაქციების ტოლობები და ნაერთების დასახელება."}
};
// The first questions of each subject have titles of their own. These are the topics they belong to.
const TOPICS={"math-1":"წრფივი განტოლებები","math-2":"არითმეტიკული პროგრესია","math-3":"კვადრატული განტოლებები","math-4":"ალბათობა","math-5":"წარმოებული","math-6":"გაყოფადობა","math-7":"პლანიმეტრია",
"phys-1":"თანაბარი მოძრაობა","phys-2":"ძალები","phys-3":"ელექტრული დენი","phys-4":"თავისუფალი ვარდნა","phys-5":"მუშაობა და ენერგია","phys-6":"ელექტრული წრედები","phys-7":"ფიზიკის ცნებები",
"chem-1":"ელემენტების სიმბოლოები","chem-2":"მოლური მასა","chem-3":"მჟავები და ფუძეები","chem-4":"რეაქციის გათანაბრება","chem-5":"მოლი","chem-6":"მჟავები და ფუძეები","chem-7":"ნივთიერებები და რეაქციები",
"hist-1":"XX საუკუნე","hist-2":"ძველი სამყარო","hist-3":"საქართველოს ისტორია","hist-4":"შუა საუკუნეები","hist-5":"შუა საუკუნეები","hist-6":"შუა საუკუნეები","hist-7":"საქართველოს ისტორია"};
const ROMAN=["I","II","III","IV","V","VI","VII","VIII","IX","X"], LETTERS=["ა","ბ","გ","დ"], LATIN=[..."ABCDEFGHIJKLMN"];
const byId=Object.fromEntries(PROBLEMS.map(p=>[p.id,p]));
const topic=p=>TOPICS[p.base||p.id]||p.ka[0];
const app=document.getElementById("app"), sheet=document.getElementById("sheet");
let runs=load("gt-runs",{}), results=load("gt-results",{}), clock=null, onlyWrong=true;

// "40%" and "70°" have no space, "5 კგ" does.
const unit=p=>p.unit?(/^[%°]$/.test(p.unit[1])?"":" ")+p.unit[1]:"";

// In the exam numbers are chosen from four options, so the wrong ones are worked out here.
const fmt=n=>String(Math.round(n*1e4)/1e4).replace("-","−");
function fraction(n){for(let d=2;d<100;d++)if(Math.abs(n*d-Math.round(n*d))<1e-9)return [Math.round(n*d),d]}
function choices(p){
  // The place of the right answer comes from the question's id, so it is spread evenly over the four options.
  let seed=[...p.id].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261); seed=(seed^(seed>>>13))>>>0;
  const a=p.ans, size=Math.abs(a), whole=Number.isInteger(a), sign=p.unit?.[1];
  const show=n=>fmt(n)+unit(p);
  const turn=l=>[...l.slice(seed%l.length),...l.slice(0,seed%l.length)];
  let near, text=show, top=Infinity;
  if(p.subject==="history"&&a>=100){near=turn([4,7,11,16,9]).flatMap(d=>[a-d,a+d]);top=2026}
  else if(!whole&&Math.abs(a*1000-Math.round(a*1000))>1e-6){
    const [n,d]=fraction(a), g=(m,k)=>k?g(k,m%k):m;
    text=v=>{const [x,y]=fraction(v)||[v,1],q=g(x,y);return y/q===1?String(x/q):`${x/q}/${y/q}`};
    near=[[n+1,d],[n-1,d],[n,d+1],[n,d-1],[n+2,d],[n,d+2],[n-2,d],[n+1,d+1],[n,2*d]].map(([x,y])=>x/y);
    if(a<1)top=0.999;
  }
  else{
    const step=whole?(size<10?1:size<30?2:size<100?5:10**Math.floor(Math.log10(size))/(size%100?10:2)):10**-(String(a).split(".")[1].length)*(size<1?1:5);
    near=[...turn([a-step,a+step,a/2,2*a,a+2*step,a-2*step]),a+3*step,a-3*step,a+4*step,a+5*step];
    if(/ალბათობ/.test(topic(p)+p.ka[1]))top=1;else if(sign==="%"&&a<=100)top=100;
  }
  const seen=new Set([text(a)]), low=[], high=[];
  for(const n of near)if(n<=top&&(a<0||(a?n>0:n>=0))&&(!whole||Number.isInteger(n))&&!seen.has(text(n))){seen.add(text(n));(n<a?low:high).push(n)}
  const before=Math.max(3-high.length,Math.min(seed%4,low.length));
  const values=[...low.slice(0,before),a,...high.slice(0,3-before)].sort((x,y)=>x-y);
  return {opts:values.map(text),ans:values.indexOf(a)};
}
function asChoice(p){
  if(p.type==="mc")return p.id;
  const id=p.id+"-c", {opts,ans}=choices(p);
  byId[id]={...p,id,base:p.id,type:"mc",ans,unit:undefined,ka:[p.ka[0],p.ka[1].replace(/ ჩაწერეთ (რიცხვი|წილადით)[^.]*\./,""),"",p.ka[3],opts]};
  return id;
}

// Every test gets an equal share of each topic, and runs from easy to hard (history: from ancient to modern).
const TESTS={};
const spread=(list,n)=>Array.from({length:n},(_,i)=>list[Math.floor(i*list.length/n)]);
for(const [key,s] of Object.entries(SUBJECTS)){
  const own=PROBLEMS.filter(p=>p.subject===key), names=s.inOrder||[...new Set(own.map(topic))];
  const all=own.filter(p=>p.type!=="essay"&&!(s.mc&&p.type==="text")&&!s.skip?.includes(topic(p))&&!s.skip?.includes(p.id))
    .sort((a,b)=>names.indexOf(topic(a))-names.indexOf(topic(b))||a.level-b.level);
  const tasks=s.open?.length||0, size=s.mc||25;
  s.count=s.ready||Math.min(ROMAN.length,Math.floor(all.length/(size+tasks)));
  s.points=s.open?[...Array(size).fill(1),...s.open]:null;
  const hard=all.filter(p=>p.type==="num"&&p.level===3), open=tasks?spread(hard,s.count*tasks):[];
  const used=s.ready?[]:spread(all.filter(p=>!open.includes(p)),s.count*size);
  for(let v=0;v<s.count;v++){
    const mine=used.filter((_,i)=>i%s.count===v);
    if(!s.inOrder)mine.sort((a,b)=>a.level-b.level);
    const id=key+(s.mc?"-v":"-t")+(v+1); // "-v": tests with the exam structure
    TESTS[id]={id,subject:s,title:`${s.name}, ${ROMAN[v]} ვარიანტი`,
      ids:s.ready?own.filter(p=>p.variant===v).map(p=>p.id):[...mine.map(p=>s.mc?asChoice(p):p.id),...open.filter((_,i)=>i%s.count===v).map(p=>p.id)]};
    s.size=TESTS[id].ids.length;(s.tests??=[]).push(id);
  }
}
const test=()=>TESTS[location.hash.slice(1)];
const correct=r=>r.ids.filter(id=>right(byId[id],r.answers[id])).length;
const worth=(r,i)=>r.points?.[i]??1;
const total=r=>r.ids.reduce((n,_,i)=>n+worth(r,i),0);
const score=r=>r.ids.reduce((n,id,i)=>n+(right(byId[id],r.answers[id])?worth(r,i):0),0);
const percent=r=>Math.round(100*score(r)/total(r));
const letters=p=>p.subject==="englishExam"?LATIN:LETTERS;
const passage=p=>esc(p.text).replace(p.gap||"\0",`<mark>${p.gap}</mark>`);
const time=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const left=run=>Math.max(0,Math.ceil((run.end-Date.now())/1000));

function right(p,a){
  if(a===undefined||a==="")return false;
  const given=p.type==="mc"?a:p.type==="text"?norm(a):parse(a);
  return p.type==="text"?[...(p.en?.[4]||[]),...p.ka[4]].some(x=>norm(x)===given):isRight(p,given);
}
function shown(p,a){
  if(a===undefined||a==="")return "უპასუხოდ";
  return p.type==="mc"?`${letters(p)[a]}${p.ka[4][a]===letters(p)[a]?"":") "+p.ka[4][a]}`:a+unit(p);
}
function answer(p){
  if(p.type==="mc")return shown(p,p.ans);
  if(p.type==="text")return p.subject==="english"?p.en[4][0]:p.ka[4].find(x=>/[ა-ჰ]/.test(x))||[...p.en[4],...p.ka[4]][0];
  const n=Math.round(p.ans*1000)/1000;
  return String(n).replace("-","−")+unit(p);
}

function list(){
  document.title="Gandalf: ტესტები აბიტურიენტებისთვის";
  app.innerHTML=`<h1>ტესტები აბიტურიენტებისთვის</h1>
  <p class="soft">აირჩიეთ საგანი და ვარიანტი.</p>
  <ul class="exams">${Object.values(SUBJECTS).map(s=>`<li><div><h2>${s.name}</h2><span class="soft">${s.size} კითხვა, ${s.min} წუთი</span></div><div class="variants">${
    s.tests.map((id,v)=>{
      const r=results[id], state=runs[id]?"გრძელდება":r?percent(r)+"%":"";
      return `<a href="#${id}" class="${runs[id]?"open":r?"done":""}" aria-label="${s.name}, ${ROMAN[v]} ვარიანტი${state?", "+state:""}"><b>${ROMAN[v]}</b><span>${state}</span></a>`}).join("")}</div></li>`).join("")}</ul>
  <p class="soft">ეს სავარჯიშო ტესტებია და არა ოფიციალური საგამოცდო ვარიანტები. თემები და კითხვების ტიპები 2026 წლის საგამოცდო პროგრამებსა და ვარიანტებს მიჰყვება, კითხვები და დრო კი ჩვენია.</p>`;
  const done=Object.entries(results).filter(([id])=>TESTS[id]).sort((a,b)=>b[1].at-a[1].at);
  sheet.innerHTML=`<h2>ჩემი შედეგები</h2>${done.length?`<p class="soft">დასრულებულია ${done.length} / ${Object.keys(TESTS).length} ტესტი</p>${
    Object.values(SUBJECTS).map(s=>{
      const mine=done.filter(([id])=>TESTS[id].subject===s);if(!mine.length)return "";
      const avg=Math.round(mine.reduce((n,[,r])=>n+percent(r),0)/mine.length);
      return `<div class="block"><div class="line" style="cursor:default"><span>${s.name}</span><span class="soft">${avg}%</span></div><div class="bar"><i style="width:${avg}%"></i></div></div>`}).join("")}`
    :`<p class="soft">აქ გამოჩნდება თქვენი შედეგები საგნების მიხედვით.</p>`}<p class="soft">შედეგები ინახება მხოლოდ ამ ბრაუზერში.</p>`;
}

function start(x){
  app.innerHTML=`<p class="soft"><a href="#">ყველა ტესტი</a></p><h1>${x.title}</h1>
  <p class="statement">${x.ids.length} კითხვა, ${x.subject.min} წუთი, ${total({ids:x.ids,points:x.subject.points})} ქულა</p>
  <p>${x.subject.about}</p>
  <ul class="rules"><li>დრო აითვლება ღილაკზე დაჭერისთანავე და გვერდის დახურვისას არ ჩერდება.</li>
  <li>კითხვებს შორის თავისუფლად გადადით და პასუხები შეცვალეთ, სანამ ტესტს დაასრულებთ.</li>
  <li>სწორ პასუხებს და განმარტებებს ტესტის ბოლოს ნახავთ.</li></ul>
  <button type="button" class="btn" id="go">ტესტის დაწყება</button>`;
  sheet.innerHTML=`<h2>თემები</h2><ul class="rules soft">${[...new Set(x.ids.map(id=>topic(byId[id])))].map(n=>`<li>${esc(n)}</li>`).join("")}</ul>`;
  document.getElementById("go").onclick=()=>{
    runs[x.id]={ids:x.ids,points:x.subject.points,answers:{},at:0,end:Date.now()+x.subject.min*60000};
    save("gt-runs",runs);render();
  };
}

function question(x,run){
  const p=byId[run.ids[run.at]], a=run.answers[p.id];
  const go=n=>{run.at=n;save("gt-runs",runs);question(x,run);if(p.text&&byId[run.ids[n]].text===p.text)return;if(app.getBoundingClientRect().top<0)scrollTo(0,0)};
  app.innerHTML=`<div class="meta soft"><span>${x.title}</span><span>${run.at+1} / ${run.ids.length}<b class="mini"></b></span></div>
  <h1>კითხვა ${run.at+1}</h1>${run.points?`<p class="soft">${worth(run,run.at)} ქულა</p>`:""}
  ${p.text?`<p class="soft">${esc(p.task)}</p><div class="passage" tabindex="0">${passage(p)}</div>`:""}<p class="statement">${esc(p.ka[1])}</p>
  <form id="f">${p.type==="mc"
    ?`<fieldset aria-label="პასუხები"${p.ka[4].length>4?' class="many"':""}>${p.ka[4].map((o,n)=>`<label class="opt"><input type="radio" name="o" value="${n}"${a===n?" checked":""}>${o===letters(p)[n]?"":`<span class="letter">${letters(p)[n]})</span> `}${esc(o)}</label>`).join("")}</fieldset>`
    :`<div class="answer"><label for="a">პასუხი</label><input id="a" autocomplete="off" value="${esc(a??"")}"><span>${p.unit?p.unit[1]:""}</span></div><p class="soft">${p.type==="num"?"ჩაწერეთ რიცხვი. შეგიძლიათ გამოიყენოთ ათწილადი ან წილადი, მაგალითად 3/4.":"დიდ და პატარა ასოებს მნიშვნელობა არ აქვს."}</p>`}
  <div class="pager"><button type="button" class="btn" id="prev"${run.at?"":" disabled"}>წინა</button><button class="btn" id="next">${run.at<run.ids.length-1?"შემდეგი":"დასრულება"}</button></div></form><div id="ask" role="status"></div>`;
  const text=app.querySelector(".passage"), mark=text?.querySelector("mark");
  if(mark)text.scrollTop=mark.offsetTop-text.clientHeight/2;
  const keep=v=>{if(v===""||v===undefined)delete run.answers[p.id];else run.answers[p.id]=v;save("gt-runs",runs);bubbles()};
  document.querySelectorAll("[name=o]").forEach(i=>i.onchange=()=>keep(Number(i.value)));
  const box=document.getElementById("a");if(box)box.oninput=()=>keep(box.value.trim());
  document.getElementById("prev").onclick=()=>go(run.at-1);
  const ask=()=>{
    const empty=run.ids.findIndex(id=>run.answers[id]===undefined), n=run.ids.filter(id=>run.answers[id]===undefined).length;
    const el=document.getElementById("ask");
    el.innerHTML=`<p>${n?`უპასუხოდ დარჩა ${n} კითხვა.`:"ყველა კითხვას უპასუხეთ."} დავასრულოთ ტესტი?</p><button type="button" class="btn" id="yes">დიახ, დასრულება</button> <button type="button" class="link" id="no">${n?"უპასუხო კითხვაზე გადასვლა":"გაგრძელება"}</button>`;
    document.getElementById("yes").onclick=()=>finish(x);
    document.getElementById("no").onclick=()=>n?go(empty):(el.innerHTML="");
    el.scrollIntoView({block:"nearest"});document.getElementById("yes").focus({preventScroll:true});
  };
  document.getElementById("f").onsubmit=e=>{e.preventDefault();run.at<run.ids.length-1?go(run.at+1):ask()};

  sheet.innerHTML=`<h2>დარჩენილი დრო</h2><p id="clock" role="timer"></p><div class="bubbles"></div><p class="soft" id="count"></p><button type="button" class="btn" id="end">დასრულება</button>`;
  document.getElementById("end").onclick=ask;
  function bubbles(){
    const box=sheet.querySelector(".bubbles");
    box.innerHTML=run.ids.map((id,i)=>`<button type="button" class="bubble ${run.answers[id]!==undefined?"solved":""} ${i===run.at?"current":""}" aria-label="კითხვა ${i+1}${run.answers[id]!==undefined?", პასუხი მონიშნულია":""}">${i+1}</button>`).join("");
    [...box.children].forEach((b,i)=>b.onclick=()=>go(i));
    document.getElementById("count").textContent=`პასუხი გაცემულია: ${Object.keys(run.answers).length} / ${run.ids.length}`;
  }
  bubbles();tick();
  clearInterval(clock);clock=setInterval(tick,500);
  function tick(){
    const s=left(run), el=document.getElementById("clock");
    if(el){el.textContent=time(s);el.className=s<300?"hurry":"";app.querySelector(".mini").textContent=time(s)}
    if(!s)finish(x);
  }
}

function finish(x){
  const run=runs[x.id];if(!run)return;
  results[x.id]={ids:run.ids,points:run.points,answers:run.answers,at:Date.now(),used:x.subject.min*60-left(run)};
  delete runs[x.id];save("gt-runs",runs);save("gt-results",results);
  onlyWrong=true;render();scrollTo(0,0);
}

function result(x,r){
  const ok=correct(r), wrong=r.ids.filter(id=>!right(byId[id],r.answers[id])), topics={};
  wrong.forEach(id=>{const n=topic(byId[id]);topics[n]=(topics[n]||0)+1});
  const items=onlyWrong&&wrong.length?wrong:r.ids;
  app.innerHTML=`<p class="soft"><a href="#">ყველა ტესტი</a></p><h1>${x.title}</h1>
  <p class="score"><b>${score(r)}</b> / ${total(r)}</p>
  <p class="soft">${r.points?"ქულა. ":""}სწორია ${ok} პასუხი ${r.ids.length}-დან. დახარჯული დრო: ${time(r.used)}</p>
  <div class="tabs pick"><button type="button" data-w="1" aria-pressed="${items===wrong}"${wrong.length?"":" disabled"}>შეცდომები (${wrong.length})</button><button type="button" data-w="" aria-pressed="${items!==wrong}">ყველა კითხვა (${r.ids.length})</button></div>
  ${items.map(id=>{
    const p=byId[id], good=right(p,r.answers[id]);
    return `<section class="check"><p class="soft">${r.ids.indexOf(id)+1}. ${esc(topic(p))}</p>${p.text&&r.ids.slice(0,r.ids.indexOf(id)).every(o=>byId[o].text!==p.text||!items.includes(o))?`<details><summary>ტექსტი</summary><div class="passage">${esc(p.text)}</div></details>`:""}<p class="q">${esc(p.ka[1])}</p>
    <p class="${good?"ok":"no"}">თქვენი პასუხი: ${esc(shown(p,r.answers[id]))}</p>${good?"":`<p>სწორი პასუხი: <b>${esc(answer(p))}</b></p>`}${p.ka[3]?`<p class="soft">${esc(p.ka[3])}</p>`:""}</section>`}).join("")}`;
  app.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{onlyWrong=!!b.dataset.w;result(x,r);app.querySelector(`[data-w="${b.dataset.w}"]`).focus({preventScroll:true})});
  sheet.innerHTML=`<h2>გასამეორებელი თემები</h2>${wrong.length?`<ul class="topics">${Object.entries(topics).sort((a,b)=>b[1]-a[1]).map(([n,c])=>`<li><span>${esc(n)}</span><span class="soft">${c}</span></li>`).join("")}</ul>`:`<p class="soft">ყველა პასუხი სწორია.</p>`}
  <button type="button" class="btn" id="again">თავიდან დაწყება</button>`;
  document.getElementById("again").onclick=()=>{start(x);scrollTo(0,0)};
}

function render(){
  clearInterval(clock);
  const x=test();
  if(!x)return list();
  document.title="Gandalf: "+x.title;
  if(runs[x.id])question(x,runs[x.id]);
  else if(results[x.id])result(x,results[x.id]);
  else start(x);
}
addEventListener("hashchange",()=>{onlyWrong=true;render();scrollTo(0,0)});
// A test left open past its time is marked as finished with the answers given.
for(const id of Object.keys(results))if(!results[id].ids.every(q=>byId[q]))delete results[id];
for(const id of Object.keys(runs)){if(!TESTS[id]||!runs[id].ids.every(q=>byId[q]))delete runs[id];else if(!left(runs[id]))finish(TESTS[id])}
render();
