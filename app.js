const T={
en:{intro:"Practice problems",sub:"Math, physics, chemistry, history and English. Pick a problem, answer it, see why.",math:"Math",physics:"Physics",chemistry:"Chemistry",history:"History",english:"English",
search:"Search problems",allS:"All subjects",allL:"All levels",allT:"Any status",l1:"Easy",l2:"Medium",l3:"Hard",solved:"Solved",tried:"Attempted",new:"Not started",
status:"Status",problem:"Problem",subject:"Subject",level:"Level",none:"No problems match. Clear the search or change a filter.",back:"All problems",hint:"Hint",solution:"Solution",
your:"Your answer",check:"Check answer",right:"Correct",wrong:"Not correct yet. Try again or open the hint.",empty:"Enter a number first, for example 2.5 or 1/2.",pick:"Choose an option first.",
write:"Write your explanation",compare:"Compare with a model answer",short:"Write something first.",model:"Model answer",tick:"Tick each point your answer covers. All points ticked counts as solved.",saveCheck:"Save my check",partial:"Saved. Improve your answer to cover the missing points.",kind:"Answer type",allK:"All answer types",num:"Number",mc:"Choice",text:"Short answer",essay:"Explanation",notes:"Scratch paper",notesPh:"Work it out here",attempts:"Attempts",prev:"Previous",next:"Next",reset:"Reset progress",confirm:"Press again to erase all progress",local:"Progress is saved only in this browser.",sheet:"Answer sheet",of:"solved",q:"Question",all:"All",pts:"points",pages:"Pages",found:"questions",above:"Practice with",close:"Close",filter:"Filters",nextQ:"Next question",app:"Android app",lead:"Math, physics, chemistry, history and English, one question at a time.",start:"Start solving",scroll:"SCROLL"},
ka:{intro:"სავარჯიშო ამოცანები",sub:"მათემატიკა, ფიზიკა, ქიმია, ისტორია და ინგლისური. აირჩიეთ ამოცანა, უპასუხეთ და ნახეთ ახსნა.",math:"მათემატიკა",physics:"ფიზიკა",chemistry:"ქიმია",history:"ისტორია",english:"ინგლისური",
search:"ამოცანის ძებნა",allS:"ყველა საგანი",allL:"ყველა დონე",allT:"ყველა სტატუსი",l1:"მარტივი",l2:"საშუალო",l3:"რთული",solved:"ამოხსნილი",tried:"ნაცადი",new:"დაუწყებელი",
status:"სტატუსი",problem:"ამოცანა",subject:"საგანი",level:"დონე",none:"ამოცანა ვერ მოიძებნა. წაშალეთ საძიებო სიტყვა ან შეცვალეთ ფილტრი.",back:"ყველა ამოცანა",hint:"მინიშნება",solution:"ამოხსნა",
your:"თქვენი პასუხი",check:"შემოწმება",right:"სწორია",wrong:"ჯერ არ არის სწორი. სცადეთ თავიდან ან ნახეთ მინიშნება.",empty:"ჯერ ჩაწერეთ რიცხვი, მაგალითად 2.5 ან 1/2.",pick:"ჯერ აირჩიეთ ვარიანტი.",
write:"დაწერეთ თქვენი ახსნა",compare:"ნიმუშთან შედარება",short:"ჯერ დაწერეთ პასუხი.",model:"ნიმუში პასუხი",tick:"მონიშნეთ, რომელ პუნქტებს მოიცავს თქვენი პასუხი. ყველა პუნქტის მონიშვნისას ამოცანა ამოხსნილად ითვლება.",saveCheck:"შეფასების შენახვა",partial:"შენახულია. შეავსეთ პასუხი დარჩენილი პუნქტებით.",kind:"პასუხის ტიპი",allK:"ყველა ტიპი",num:"რიცხვი",mc:"არჩევა",text:"მოკლე პასუხი",essay:"ახსნა",notes:"შავი ფურცელი",notesPh:"აქ იმუშავეთ",attempts:"ცდები",prev:"წინა",next:"შემდეგი",reset:"პროგრესის წაშლა",confirm:"ყველაფრის წასაშლელად დააჭირეთ ხელახლა",local:"პროგრესი ინახება მხოლოდ ამ ბრაუზერში.",sheet:"პასუხების ფურცელი",of:"ამოხსნილი",q:"კითხვა",all:"ყველა",pts:"ქულა",pages:"გვერდები",found:"კითხვა",above:"ივარჯიშე",close:"დახურვა",filter:"ფილტრი",nextQ:"შემდეგი კითხვა",app:"Android აპლიკაცია",lead:"მათემატიკა, ფიზიკა, ქიმია, ისტორია და ინგლისური, კითხვა კითხვის მიყოლებით.",start:"დაწყება",scroll:"ჩამოსქროლე"}};
const SUBJECTS=["math","physics","chemistry","history","english"];
PROBLEMS.sort((a,b)=>SUBJECTS.indexOf(a.subject)-SUBJECTS.indexOf(b.subject));
const PAGE=25;
let page=1;
const GROUP=100; // numbered circles shown at a time on the answer sheet
let group=null, filtersOpen=false, listTop=0;
let lang=load("px-lang",(navigator.language||"").startsWith("ka")?"ka":"en");
save("px-lang",lang); // the lessons and tests open in the same language
let progressKey="px-progress", progress=load("px-progress",{}), notes=load("px-notes",{});
const filters={q:"",subject:"",level:"",status:"",kind:""};
const app=document.getElementById("app");
const t=k=>T[lang][k];
const status=p=>progress[p.id]?.solved?"solved":progress[p.id]?"tried":"new";
const points=()=>PROBLEMS.reduce((n,p)=>n+(p.type!=="essay"&&status(p)==="solved"?p.level:0),0);
const option=(v,label,cur)=>`<option value="${v}"${v===cur?" selected":""}>${label}</option>`;

const bubble=(p,extra="",n="")=>`<span class="bubble ${status(p)} ${extra}">${n}</span>`;
// First, last and the pages around the current one; "…" stands for the rest.
function pageNumbers(last){
  const near=[...new Set([1,2,3,4].filter(()=>page<4).concat([page-1,page,page+1],[last-3,last-2,last-1,last].filter(()=>page>last-3),1,last))].filter(n=>n>=1&&n<=last).sort((a,b)=>a-b);
  const list=near.flatMap((n,i)=>{const gap=i?n-near[i-1]:1;return gap===2?[n-1,n]:gap>2?["…",n]:[n]});
  const button=(n,label,name,off)=>`<button type="button" data-page="${n}"${name?` aria-label="${name}"`:""}${off?" disabled":""}${n===page&&!name?' aria-current="page"':""}>${label}</button>`;
  return `<nav class="pages" aria-label="${t("pages")}">${button(page-1,"‹",t("prev"),page===1)}${list.map(n=>n==="…"?"<span>…</span>":button(n,n)).join("")}${button(page+1,"›",t("next"),page===last)}</nav>`;
}
function rows(){
  const q=filters.q.trim().toLowerCase();
  const list=PROBLEMS.filter(p=>(!filters.subject||p.subject===filters.subject)&&(!filters.level||p.level==filters.level)&&(!filters.status||status(p)===filters.status)&&(!filters.kind||p.type===filters.kind)&&(!q||(p[lang][0]+" "+p[lang][1]).toLowerCase().includes(q)));
  if(!list.length)return `<li class="soft">${t("none")}</li>`;
  const last=Math.ceil(list.length/PAGE);
  page=Math.min(page,last);
  return `<li class="soft count">${list.length} ${t("found")}</li>`+list.slice((page-1)*PAGE,page*PAGE).map(p=>`<li><a href="#${p.id}"><span role="img" aria-label="${t(status(p))}">${bubble(p)}</span><span class="item">${esc(p[lang][0])}<span class="soft clip">${esc(p[lang][1])}</span></span><span class="soft">${t("l"+p.level)}</span></a></li>`).join("")+
    (last>1?`<li>${pageNumbers(last)}</li>`:"");
}
const current=()=>PROBLEMS.find(p=>"#"+p.id===location.hash);
function drawHero(){
  const hero=document.getElementById("hero");
  hero.hidden=!(location.hash===""||location.hash==="#home");
  if(hero.hidden)return;
  hero.innerHTML=`<div class="lead" style="margin:0">${t("above")}</div><h1 aria-label="Gandalf">${[..."GANDALF"].map((l,i)=>`<span aria-hidden="true" style="--i:${i}">${l}</span>`).join("")}</h1><p class="lead">${t("lead")}</p><button type="button" class="btn" data-go>${t("start")}</button>${inApp?"":`<a class="get" href="app.html">${t("app")}</a>`}<button type="button" class="scroll" data-go>${t("scroll")}</button><div class="subjects">${SUBJECTS.map(x=>`<button type="button" data-s="${x}">${t(x)}</button>`).join("")}</div>`;
  hero.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>openSubject(b.dataset.s));
  hero.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>document.getElementById("list").scrollIntoView());
}
function circles(all,cur,fresh){
  const g=group??Math.max(0,Math.floor(all.indexOf(cur)/GROUP));
  const tabs=Array.from({length:Math.ceil(all.length/GROUP)},(_,i)=>`<button type="button" data-g="${i}" aria-pressed="${i===g}">${i*GROUP+1}–${Math.min(all.length,(i+1)*GROUP)}</button>`).join("");
  return `<div class="groups">${tabs}</div><div class="bubbles">${all.slice(g*GROUP,(g+1)*GROUP).map((p,i)=>`<a href="#${p.id}" title="${esc(p[lang][0])}" aria-label="${g*GROUP+i+1}. ${esc(p[lang][0])}: ${t(status(p))}">${bubble(p,(p===cur?"current ":"")+(p.id===fresh?"fill":""),g*GROUP+i+1)}</a>`).join("")}</div>`;
}
function drawSheet(fresh){
  const cur=current();
  const sheet=document.getElementById("sheet");
  sheet.classList.toggle("panel",!!cur);sheet.classList.toggle("away",Account.isPage());
  sheet.innerHTML=`${sheetTop(t("sheet"),t("close"))}<div class="soft">${PROBLEMS.filter(p=>status(p)==="solved").length} / ${PROBLEMS.length} ${t("of")}, ${points()} ${t("pts")}</div>`+
  SUBJECTS.map(sub=>{
    // Only the subject in use shows a bubble per question; the others show a bar.
    const all=PROBLEMS.filter(p=>p.subject===sub), done=all.filter(p=>status(p)==="solved").length, open=sub===(cur?cur.subject:filters.subject);
    return `<div class="block"><button type="button" class="line" data-s="${sub}"><span>${t(sub)}</span><span class="soft">${done} / ${all.length}</span></button><div class="bar"><i style="width:${100*done/all.length}%"></i></div>`+
    (open?circles(all,cur,fresh):"")+`</div>`}).join("")+
  (Account.loggedIn?"":`<p class="soft">${t("local")}</p><button type="button" class="btn" id="reset">${t("reset")}</button>`)+(inApp||cur?"":`<p><a class="get" href="app.html">${t("app")}</a></p>`);
  document.querySelectorAll("#sheet [data-s]").forEach(b=>b.onclick=()=>openSubject(b.dataset.s));
  document.querySelectorAll("#sheet [data-g]").forEach(b=>b.onclick=()=>{group=Number(b.dataset.g);drawSheet();document.querySelector(`#sheet [data-g="${group}"]`).focus()});
  const r=document.getElementById("reset");let armed=false;
  if(r)r.onclick=()=>{if(!armed){armed=true;r.textContent=t("confirm");return}progress={};save(progressKey,progress);render()};
}
function openSubject(x){openSheet(false);filters.subject=x;page=1;listTop=0;if(location.hash!=="#problems")location.hash="problems";else render()}
function drawTabs(){
  const cur=current(), on=cur?cur.subject:filters.subject, tabs=document.getElementById("tabs");
  tabs.hidden=Account.isPage();tabs.classList.toggle("solo",!!cur);
  tabs.innerHTML=["",...SUBJECTS].map(x=>`<button type="button" data-s="${x}" aria-pressed="${x===on}">${t(x||"all")}</button>`).join("");
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>openSubject(b.dataset.s));
  const active=tabs.querySelector("[aria-pressed=true]");
  if(active)tabs.scrollLeft=active.offsetLeft-tabs.offsetLeft-40;
}
function home(){
  app.innerHTML=`<h1>${t("intro")}</h1><div class="soft">${t("sub")}</div>
  <div class="filters${filtersOpen?" open":""}">
   <input id="q" type="search" placeholder="${t("search")}" aria-label="${t("search")}" value="${esc(filters.q)}" enterkeyhint="search">
   <button type="button" id="more" class="phone" aria-expanded="${filtersOpen}"></button>
   <select id="level" aria-label="${t("level")}">${option("",t("allL"),filters.level)}${["1","2","3"].map(n=>option(n,t("l"+n),filters.level)).join("")}</select>
   <select id="status" aria-label="${t("status")}">${option("",t("allT"),filters.status)}${["new","tried","solved"].map(x=>option(x,t(x),filters.status)).join("")}</select>
   <select id="kind" aria-label="${t("kind")}">${option("",t("allK"),filters.kind)}${["num","mc","text","essay"].map(k=>option(k,t(k),filters.kind)).join("")}</select>
  </div>
  <ol id="rows">${rows()}</ol>`;
  const box=document.getElementById("rows"), more=document.getElementById("more");
  const count=()=>{const n=["level","status","kind"].filter(k=>filters[k]).length;more.textContent=t("filter")+(n?` (${n})`:"")};
  count();
  more.onclick=()=>{filtersOpen=!filtersOpen;more.parentNode.classList.toggle("open",filtersOpen);more.setAttribute("aria-expanded",filtersOpen)};
  for(const k of ["q","level","status","kind"]){const el=document.getElementById(k);el.oninput=()=>{filters[k]=el.value;page=1;box.innerHTML=rows();count()}}
  box.onclick=e=>{
    if(e.target.closest("a"))listTop=scrollY;
    const n=e.target.closest("[data-page]")?.dataset.page;
    if(!n)return;
    page=Number(n);box.innerHTML=rows();
    document.getElementById("list").scrollIntoView();
    box.querySelector("[aria-current=page]").focus({preventScroll:true});
  };
}
function solve(p){
  const [title,text,hint,sol,opts]=p[lang], i=PROBLEMS.indexOf(p), prev=PROBLEMS[i-1], next=PROBLEMS[i+1];
  const unit=p.unit?p.unit[lang==="en"?0:1]:"";
  const written=()=>`<label for="w">${t("write")}</label><textarea id="w">${esc(notes[p.id+":w"]||"")}</textarea><button class="btn">${t("compare")}</button><div id="review"></div>`;
  const input=p.type==="essay"?written():p.type==="mc"
    ?`<fieldset style="border:0;padding:0;margin:0 0 10px"><legend>${t("your")}</legend>${opts.map((o,n)=>`<label class="opt"><input type="radio" name="o" value="${n}"> ${esc(o)}</label>`).join("")}</fieldset><button class="btn">${t("check")}</button>`
    :`<div class="answer"><label for="a">${t("your")}</label><input id="a" autocomplete="off" ${typing(p)}><span>${unit}</span>${signKeys(p)}<button class="btn">${t("check")}</button></div>`;
  const same=PROBLEMS.filter(x=>x.subject===p.subject), place=`${t("q")} ${same.indexOf(p)+1} / ${same.length}`;
  const help=`<details><summary>${t("hint")}</summary><p>${esc(hint)}</p></details>
    <details id="sol"${p.type==="essay"?" hidden":""}><summary>${t("solution")}</summary><p>${esc(sol)}</p></details>`;
  const area=`<textarea id="n" aria-label="${t("notes")}" placeholder="${t("notesPh")}">${esc(notes[p.id]||"")}</textarea>`;
  const paper=p.type==="essay"?"":isPhone()?`<details${notes[p.id]?" open":""}><summary>${t("notes")}</summary>${area}</details>`:`<label for="n" class="soft">${t("notes")}</label>${area}`;
  const form=`<form id="f">${input}</form>
    <div class="result" id="res" role="status">${progress[p.id]?.solved?`<span class="ok">${t("solved")}</span>`:""}</div>
    <p class="soft" id="att">${t("attempts")}: ${progress[p.id]?.n||0}</p>`;
  app.innerHTML=`<div class="meta soft"><span><span class="desktop">${place}</span>${pull(place)}<span class="desktop">, </span> ${t("l"+p.level)}</span><span>${p.level} ${t("pts")}</span></div>
    <h1>${esc(title)}</h1><p class="statement">${esc(text)}</p>
    ${isPhone()?form+help+paper:help+paper+form /* a phone shows the answer box right under the question */}
  <section id="comments"></section>
  <div class="pager"><span>${prev?`<a href="#${prev.id}">${t("prev")}</a>`:""}</span><a href="#problems">${t("back")}</a><span>${next?`<a href="#${next.id}">${t("next")}</a>`:""}</span></div>`;
  Comments.show(p);
  const n=document.getElementById("n");if(n)n.oninput=e=>{notes[p.id]=e.target.value;save("px-notes",notes)};
  const record=ok=>{
    const old=progress[p.id]||{n:0};progress[p.id]={n:old.n+1,solved:old.solved||ok};save(progressKey,progress);
    drawSheet(ok&&!old.solved?p.id:null);
    document.getElementById("att").textContent=`${t("attempts")}: ${progress[p.id].n}`;
  };
  const w=document.getElementById("w");
  if(w)w.oninput=()=>{notes[p.id+":w"]=w.value;save("px-notes",notes)};
  document.getElementById("f").onsubmit=async e=>{
    e.preventDefault();const res=document.getElementById("res");let ok;
    if(p.type==="essay"){
      if(!w.value.trim()){res.textContent=t("short");return}
      res.textContent="";
      const box=document.getElementById("review");
      box.innerHTML=`<h2>${t("model")}</h2><p>${esc(sol)}</p><p class="soft">${t("tick")}</p>${opts.map(o=>`<label class="opt"><input type="checkbox"> ${esc(o)}</label>`).join("")}<button type="button" class="btn" id="grade">${t("saveCheck")}</button>`;
      document.getElementById("grade").onclick=()=>{const ok=[...box.querySelectorAll("input")].every(c=>c.checked);record(ok);res.innerHTML=`<span class="${ok?"stamp":"bad"}">${t(ok?"solved":"partial")}</span>`};
      return;
    }
    let given;
    if(p.type==="text"){given=norm(document.getElementById("a").value);if(!given){res.textContent=t("short");return}}
    else if(p.type==="mc"){const c=e.target.querySelector("input:checked");if(!c){res.textContent=t("pick");return}given=Number(c.value)}
    else{given=parse(document.getElementById("a").value);if(Number.isNaN(given)){res.textContent=t("empty");return}}
    if(Account.loggedIn){
      // Logged in: the database decides, so scores cannot be faked from the page.
      try{ok=await Account.check(p.id,given)}catch(err){res.textContent=err.message;return}
      if(current()!==p)return;
    }
    else ok=isRight(p,given);
    record(ok);Account.bar();
    res.innerHTML=`<span class="${ok?"stamp":"bad"}">${t(ok?"right":"wrong")}</span>${ok&&next?`<a class="btn phone" href="#${next.id}">${t("nextQ")}</a>`:""}`;
    if(ok)document.getElementById("sol").open=true;
  };
}
function render(){
  document.documentElement.lang=lang;themeLabel();
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang));
  const p=current();
  if(p)solve(p);else if(!Account.page())home();
  Account.bar();
  group=null;
  drawTabs();drawSheet();drawHero();
}
document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{lang=b.dataset.lang;save("px-lang",lang);render()});
addEventListener("hashchange",e=>{
  openSheet(false);Account.from(e.oldURL);render();
  // Coming back from a problem opens the list where it was left.
  const back=location.hash==="#problems"&&PROBLEMS.some(p=>e.oldURL.endsWith("#"+p.id));
  scrollTo({top:back?listTop:0,behavior:"instant"});app.classList.remove("turn");void app.offsetWidth;app.classList.add("turn");
});
render();
Account.init();
