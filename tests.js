// The tests page (tests.html), in Georgian only.
// Addresses: "" list of tests, #math-t2 one test (start, questions or result).
const SIZE=25; // questions in one test
const SUBJECTS={
georgian:{name:"ქართული ენა და ლიტერატურა",min:25},
math:{name:"მათემატიკა",min:60,skip:["წარმოებული","ინტეგრალი","ზღვარი","მატრიცები და კომპლექსური რიცხვები"]}, // not in the national exam programme
english:{name:"ინგლისური ენა",min:25},
history:{name:"ისტორია",min:25},
physics:{name:"ფიზიკა",min:50},
chemistry:{name:"ქიმია",min:45}
};
// The first questions of each subject have titles of their own. These are the topics they belong to.
const TOPICS={"math-1":"წრფივი განტოლებები","math-2":"არითმეტიკული პროგრესია","math-3":"კვადრატული განტოლებები","math-4":"ალბათობა","math-5":"წარმოებული","math-6":"გაყოფადობა","math-7":"პლანიმეტრია",
"phys-1":"თანაბარი მოძრაობა","phys-2":"ძალები","phys-3":"ელექტრული დენი","phys-4":"თავისუფალი ვარდნა","phys-5":"მუშაობა და ენერგია","phys-6":"ელექტრული წრედები","phys-7":"ფიზიკის ცნებები",
"chem-1":"ელემენტების სიმბოლოები","chem-2":"მოლური მასა","chem-3":"მჟავები და ფუძეები","chem-4":"რეაქციის გათანაბრება","chem-5":"მოლი","chem-6":"მჟავები და ფუძეები","chem-7":"ნივთიერებები და რეაქციები",
"hist-1":"XX საუკუნე","hist-2":"ძველი სამყარო","hist-3":"საქართველოს ისტორია","hist-4":"შუა საუკუნეები","hist-5":"შუა საუკუნეები","hist-6":"შუა საუკუნეები","hist-7":"საქართველოს ისტორია"};
const ROMAN=["I","II","III","IV","V","VI","VII","VIII","IX","X"], LETTERS=["ა","ბ","გ","დ"];
const byId=Object.fromEntries(PROBLEMS.map(p=>[p.id,p]));
const topic=p=>TOPICS[p.id]||p.ka[0];
const app=document.getElementById("app"), sheet=document.getElementById("sheet");
let runs=load("gt-runs",{}), results=load("gt-results",{}), clock=null, onlyWrong=true;

// Every test gets an equal share of each topic, and runs from easy to hard.
const TESTS={};
for(const [key,s] of Object.entries(SUBJECTS)){
  const names=[...new Set(PROBLEMS.filter(p=>p.subject===key).map(topic))];
  const all=PROBLEMS.filter(p=>p.subject===key&&p.type!=="essay"&&!s.skip?.includes(topic(p)))
    .sort((a,b)=>names.indexOf(topic(a))-names.indexOf(topic(b))||a.level-b.level);
  s.count=Math.min(ROMAN.length,Math.floor(all.length/SIZE));
  const used=Array.from({length:s.count*SIZE},(_,i)=>all[Math.floor(i*all.length/(s.count*SIZE))]);
  for(let v=0;v<s.count;v++)TESTS[key+"-t"+(v+1)]={id:key+"-t"+(v+1),subject:s,title:`${s.name}, ${ROMAN[v]} ვარიანტი`,ids:used.filter((_,i)=>i%s.count===v).sort((a,b)=>a.level-b.level).map(p=>p.id)};
}
const test=()=>TESTS[location.hash.slice(1)];
const correct=r=>r.ids.filter(id=>right(byId[id],r.answers[id])).length;
const percent=r=>Math.round(100*correct(r)/r.ids.length);
const time=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const left=run=>Math.max(0,Math.ceil((run.end-Date.now())/1000));

function right(p,a){
  if(a===undefined||a==="")return false;
  const given=p.type==="mc"?a:p.type==="text"?norm(a):parse(a);
  return p.type==="text"?[...(p.en?.[4]||[]),...p.ka[4]].some(x=>norm(x)===given):isRight(p,given);
}
function shown(p,a){
  if(a===undefined||a==="")return "უპასუხოდ";
  return p.type==="mc"?`${LETTERS[a]}) ${p.ka[4][a]}`:a+(p.unit?" "+p.unit[1]:"");
}
function answer(p){
  if(p.type==="mc")return shown(p,p.ans);
  if(p.type==="text")return p.subject==="english"?p.en[4][0]:p.ka[4].find(x=>/[ა-ჰ]/.test(x))||[...p.en[4],...p.ka[4]][0];
  const n=Math.round(p.ans*1000)/1000;
  return String(n).replace("-","−")+(p.unit?" "+p.unit[1]:"");
}

function list(){
  document.title="Gandalf: ტესტები აბიტურიენტებისთვის";
  app.innerHTML=`<h1>ტესტები აბიტურიენტებისთვის</h1>
  <p class="soft">აირჩიეთ საგანი და ვარიანტი. თითოეულ ტესტში ${SIZE} კითხვაა.</p>
  <ul class="exams">${Object.entries(SUBJECTS).map(([key,s])=>`<li><div><h2>${s.name}</h2><span class="soft">${s.min} წუთი</span></div><div class="variants">${
    Array.from({length:s.count},(_,v)=>{
      const id=key+"-t"+(v+1), r=results[id], state=runs[id]?"გრძელდება":r?percent(r)+"%":"";
      return `<a href="#${id}" class="${runs[id]?"open":r?"done":""}" aria-label="${s.name}, ${ROMAN[v]} ვარიანტი${state?", "+state:""}"><b>${ROMAN[v]}</b><span>${state}</span></a>`}).join("")}</div></li>`).join("")}</ul>
  <p class="soft">ეს სავარჯიშო ტესტებია და არა ოფიციალური საგამოცდო ვარიანტები. თემები 2026 წლის საგამოცდო პროგრამებს ეყრდნობა, კითხვების რაოდენობა და დრო კი ჩვენია.</p>`;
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
  <p class="statement">${x.ids.length} კითხვა, ${x.subject.min} წუთი</p>
  <ul class="rules"><li>დრო აითვლება ღილაკზე დაჭერისთანავე და გვერდის დახურვისას არ ჩერდება.</li>
  <li>კითხვებს შორის თავისუფლად გადადით და პასუხები შეცვალეთ, სანამ ტესტს დაასრულებთ.</li>
  <li>სწორ პასუხებს და განმარტებებს ტესტის ბოლოს ნახავთ.</li></ul>
  <button type="button" class="btn" id="go">ტესტის დაწყება</button>`;
  sheet.innerHTML=`<h2>თემები</h2><ul class="rules soft">${[...new Set(x.ids.map(id=>topic(byId[id])))].map(n=>`<li>${esc(n)}</li>`).join("")}</ul>`;
  document.getElementById("go").onclick=()=>{
    runs[x.id]={ids:x.ids,answers:{},at:0,end:Date.now()+x.subject.min*60000};
    save("gt-runs",runs);render();
  };
}

function question(x,run){
  const p=byId[run.ids[run.at]], a=run.answers[p.id];
  const go=n=>{run.at=n;save("gt-runs",runs);question(x,run);if(app.getBoundingClientRect().top<0)scrollTo(0,0)};
  app.innerHTML=`<div class="meta soft"><span>${x.title}</span><span>${run.at+1} / ${run.ids.length}<b class="mini"></b></span></div>
  <h1>კითხვა ${run.at+1}</h1><p class="statement">${esc(p.ka[1])}</p>
  <form id="f">${p.type==="mc"
    ?`<fieldset aria-label="პასუხები">${p.ka[4].map((o,n)=>`<label class="opt"><input type="radio" name="o" value="${n}"${a===n?" checked":""}><span class="letter">${LETTERS[n]})</span> ${esc(o)}</label>`).join("")}</fieldset>`
    :`<div class="answer"><label for="a">პასუხი</label><input id="a" autocomplete="off" value="${esc(a??"")}"><span>${p.unit?p.unit[1]:""}</span></div><p class="soft">${p.type==="num"?"ჩაწერეთ რიცხვი. შეგიძლიათ გამოიყენოთ ათწილადი ან წილადი, მაგალითად 3/4.":"დიდ და პატარა ასოებს მნიშვნელობა არ აქვს."}</p>`}
  <div class="pager"><button type="button" class="btn" id="prev"${run.at?"":" disabled"}>წინა</button><button class="btn" id="next">${run.at<run.ids.length-1?"შემდეგი":"დასრულება"}</button></div></form><div id="ask" role="status"></div>`;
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
  results[x.id]={ids:run.ids,answers:run.answers,at:Date.now(),used:x.subject.min*60-left(run)};
  delete runs[x.id];save("gt-runs",runs);save("gt-results",results);
  onlyWrong=true;render();scrollTo(0,0);
}

function result(x,r){
  const ok=correct(r), wrong=r.ids.filter(id=>!right(byId[id],r.answers[id])), topics={};
  wrong.forEach(id=>{const n=topic(byId[id]);topics[n]=(topics[n]||0)+1});
  const items=onlyWrong&&wrong.length?wrong:r.ids;
  app.innerHTML=`<p class="soft"><a href="#">ყველა ტესტი</a></p><h1>${x.title}</h1>
  <p class="score"><b>${ok}</b> / ${r.ids.length}</p>
  <p class="soft">სწორია პასუხების ${percent(r)}%. დახარჯული დრო: ${time(r.used)}</p>
  <div class="tabs pick"><button type="button" data-w="1" aria-pressed="${items===wrong}"${wrong.length?"":" disabled"}>შეცდომები (${wrong.length})</button><button type="button" data-w="" aria-pressed="${items!==wrong}">ყველა კითხვა (${r.ids.length})</button></div>
  ${items.map(id=>{
    const p=byId[id], good=right(p,r.answers[id]);
    return `<section class="check"><p class="soft">${r.ids.indexOf(id)+1}. ${esc(topic(p))}</p><p class="q">${esc(p.ka[1])}</p>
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
for(const id of Object.keys(runs)){if(!TESTS[id])delete runs[id];else if(!left(runs[id]))finish(TESTS[id])}
render();
