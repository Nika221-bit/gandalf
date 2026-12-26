// The lessons page (lessons.html).
// Addresses: #math the lessons of one subject, #math-3 one lesson, #q=math-20 the lesson that teaches this question.
const TABS={georgian:["ქართული","Georgian"],math:["მათემატიკა","Math"],english:["ინგლისური","English"],history:["ისტორია","History"],physics:["ფიზიკა","Physics"],chemistry:["ქიმია","Chemistry"]};
const tab=s=>say(...TABS[s]), title=x=>say(x.title,x.titleEn);
const PART=5; // practice questions shown at a time
const app=document.getElementById("app"), sheet=document.getElementById("sheet"), tabs=document.getElementById("tabs");
let read=load("gl-read",{}), answers=load("gl-answers",{}), texts=load("gl-texts",{});
const all=Object.values(LESSONS).flat();

// Practice questions, from easy to hard. Those outside the exam programme are left out, as in the tests.
for(const x of all){
  if(x.tasks){x.pool=[...x.tasks].sort((a,b)=>a.level-b.level);continue} // lessons with questions of their own
  const skip=SUBJECTS[x.subject].skip||[], only=x.only&&new RegExp(x.only), not=x.not&&new RegExp(x.not);
  x.pool=PROBLEMS.filter(p=>p.subject===x.subject&&p.type!=="essay"&&!skip.includes(topic(p))&&!skip.includes(p.id)&&(x.ids?x.ids.includes(p.id):x.topics?.includes(topic(p)))
    &&(!only||only.test(p.ka[1]))&&(!not||!not.test(p.ka[1]))).sort((a,b)=>a.level-b.level);
}
const lessonOf=p=>p&&(p.subject==="englishExam"?all.find(x=>x.subject==="english"&&x.topics?.includes("ტექსტის გაგება")):all.find(x=>x.pool.includes(p)));
const solved=x=>x.pool.filter(p=>answers[p.id]!==undefined&&right(p,answers[p.id])).length;
const readIn=s=>LESSONS[s].filter(x=>read[x.id]).length;

function body(text){
  const out=[];let table=null, items=null;
  const close=()=>{
    if(table){const [h,...rows]=table;out.push(`<div class="wide"><table><thead><tr>${h.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`)}
    if(items)out.push(`<ul>${items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>`);
    table=items=null;
  };
  for(const line of text.split("\n")){
    const sign=line[0], rest=line.slice(1).trim();
    if(sign==="|"){if(!table)close();(table??=[]).push(rest.split("|"));continue}
    if(sign==="-"&&line[1]===" "){if(!items)close();(items??=[]).push(rest);continue}
    close();
    if(sign==="#")out.push(`<h2>${esc(rest)}</h2>`);
    else if(sign==="=")out.push(`<p class="rule">${esc(rest)}</p>`);
    else if(sign==="?")out.push(`<div class="example"><p>${esc(rest)}</p></div>`);
    else if(sign==="!")out.push(out.pop().replace(/<\/div>$/,`<details><summary>${say("ამოხსნა","Solution")}</summary><p>${esc(rest)}</p></details></div>`));
    else out.push(`<p>${esc(line)}</p>`);
  }
  close();
  return out.join("");
}

function menu(subject){
  tabs.innerHTML=Object.entries(TABS).map(([s,n])=>`<button type="button" data-s="${s}" aria-pressed="${s===subject}">${say(...n)}</button>`).join("");
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{location.hash=b.dataset.s});
  const on=tabs.querySelector("[aria-pressed=true]");
  tabs.scrollLeft=on.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-on.offsetWidth)/2;
}

function list(subject){
  document.title=say("Gandalf: გაკვეთილები აბიტურიენტებისთვის","Gandalf: lessons for the Georgian exams");
  const mine=LESSONS[subject], next=mine.find(x=>!read[x.id]);
  app.innerHTML=`<h1>${say(...SUBJECTS[subject].name)}</h1>
  <p class="soft">${say("ჯერ წაიკითხეთ წესი და სცადეთ მაგალითი, შემდეგ უპასუხეთ კითხვებს.","Read the rule and try the example first, then answer the questions.")}${subject==="georgian"?say(""," The exam in this subject is in Georgian, so these lessons and questions are in Georgian too."):""}</p>
  <ol>${mine.map(x=>`<li><a href="#${x.id}"><span class="bubble ${read[x.id]?"solved":""}">${x.n}</span><span class="item">${esc(title(x))}${read[x.id]?`<span class="hide">${say(", წაკითხულია",", read")}</span>`:""}</span><span class="soft">${x.pool.length?`${solved(x)} / ${x.pool.length}`:say("წერა","writing")}</span></a></li>`).join("")}</ol>
  <p class="soft">${say("მარჯვნივ წერია, რამდენ კითხვას უპასუხეთ სწორად. გაკვეთილები მოკლე კონსპექტებია: ისინი სახელმძღვანელოსა და საპროგრამო ნაწარმოებების წაკითხვას ვერ ჩაანაცვლებს.","The numbers on the right show how many questions you answered correctly. The lessons are short notes: they don't replace the textbooks and the books on the exam programme.")}</p>`;
  const total=all.filter(x=>read[x.id]).length;
  sheet.innerHTML=`<h2>${say("ჩემი პროგრესი","My progress")}</h2><p class="soft">${say("წაკითხული გაკვეთილები:","Lessons read:")} ${total} / ${all.length}</p>${Object.keys(TABS).map(s=>`<div class="block"><a class="line" href="#${s}"><span>${tab(s)}</span><span class="soft">${readIn(s)} / ${LESSONS[s].length}</span></a><div class="bar"><i style="width:${100*readIn(s)/LESSONS[s].length}%"></i></div></div>`).join("")}
  ${next?`<p><a class="btn" href="#${next.id}">${readIn(subject)?say("გაგრძელება","Continue"):say("დაწყება","Start")}</a></p>`:`<p><a class="btn" href="tests.html">${say("ტესტებზე გადასვლა","Go to the tests")}</a></p>`}
  <p class="soft">${say("პროგრესი ინახება მხოლოდ ამ ბრაუზერში.","Progress is saved only in this browser.")}</p>`;
}

function lesson(x){
  document.title="Gandalf: "+title(x);
  const mine=LESSONS[x.subject], next=mine[x.n];
  app.innerHTML=`<p class="soft where"><a href="#${x.subject}">${tab(x.subject)}: ${say("ყველა გაკვეთილი","all lessons")}</a>${pull(`${x.n} / ${mine.length}`)}</p><h1>${esc(title(x))}</h1>
  <article class="lesson">${body(say(x.text,x.textEn))}</article>
  <section id="practice" aria-label="${say("სავარჯიშო","Practice")}"></section>
  <div class="pager end"><button type="button" class="btn" id="done">${read[x.id]?(next?say("შემდეგი გაკვეთილი","Next lesson"):say("ყველა გაკვეთილი","All lessons")):next?say("გავიგე, შემდეგი გაკვეთილი","Got it, next lesson"):say("გავიგე, ყველა გაკვეთილი","Got it, all lessons")}</button>${read[x.id]?`<button type="button" class="link" id="undo">${say("მონიშვნის მოხსნა","Mark as not read")}</button>`:""}</div>`;
  document.getElementById("done").onclick=()=>{read[x.id]=1;save("gl-read",read);location.hash=next?next.id:x.subject};
  const undo=document.getElementById("undo");
  if(undo)undo.onclick=()=>{delete read[x.id];save("gl-read",read);location.hash=x.subject};
  sheet.innerHTML=`${sheetTop(tab(x.subject),say("დახურვა","Close"))}<ol class="plan">${mine.map(l=>`<li><a href="#${l.id}"${l===x?' aria-current="page"':""}><span class="bubble ${read[l.id]?"solved":""}">${l.n}</span><span>${esc(title(l))}</span></a></li>`).join("")}</ol>`;
  const here=sheet.querySelector("[aria-current]");
  if(!isPhone()&&sheet.scrollHeight>sheet.clientHeight)sheet.scrollTop=here.offsetTop-sheet.clientHeight/2;
  if(x.write)writing(x);else practice(x,Math.max(PART,Math.ceil(x.pool.filter(p=>answers[p.id]!==undefined).length/PART)*PART));
}

function practice(x,count){
  const box=document.getElementById("practice"), items=x.pool.slice(0,count);
  const status=()=>{box.querySelector(".state").textContent=`${say("სწორია","Correct:")} ${solved(x)} / ${x.pool.length}`};
  box.innerHTML=`<div class="meta"><h2>${say("სავარჯიშო","Practice")}</h2><span class="soft state" role="status"></span></div>${items.map((p,i)=>`<div class="task" id="t-${p.id}"></div>`).join("")}
  <div class="more">${count<x.pool.length?`<button type="button" class="btn" id="more">${say(`კიდევ ${Math.min(PART,x.pool.length-count)} კითხვა`,`Show ${Math.min(PART,x.pool.length-count)} more`)}</button>`:""}<button type="button" class="link" id="clear">${say("პასუხების გასუფთავება","Clear answers")}</button></div>`;
  items.forEach((p,i)=>task(p,i,status));status();
  const more=document.getElementById("more");
  if(more)more.onclick=()=>{practice(x,count+PART);document.getElementById("t-"+x.pool[count].id).querySelector("button,input").focus()};
  document.getElementById("clear").onclick=()=>{x.pool.forEach(p=>delete answers[p.id]);save("gl-answers",answers);practice(x,PART);box.scrollIntoView()};
}

function task(p,i,status){
  const el=document.getElementById("t-"+p.id), a=answers[p.id], done=a!==undefined, good=done&&right(p,a), l=letters(p);
  el.innerHTML=`<p class="q">${i+1}. ${esc(q(p)[1])}</p>${p.type==="mc"
    ?`<div class="picks">${q(p)[4].map((o,n)=>`<button type="button" class="pick-one ${done&&n===p.ans?"yes":done&&n===a?"wrong":""}" data-n="${n}"${done?" disabled":""}><span class="letter">${l[n]})</span> ${esc(o)}</button>`).join("")}</div>`
    :`<form class="answer"><label for="a-${p.id}">${say("პასუხი","Answer")}</label><input id="a-${p.id}" autocomplete="off" ${typing(p)} value="${esc(a??"")}"${done?" readonly":""}><span>${sign(p)}</span>${done?"":signKeys(p)}${done?"":`<button class="btn">${say("შემოწმება","Check")}</button>`}</form><p class="soft hint"></p>`}
  ${done?`<p class="${good?"ok":"no"}">${good?say("სწორია","Correct"):say("არასწორია","Wrong")+(p.type==="mc"?"":`. ${say("სწორი პასუხი:","Correct answer:")} ${esc(answer(p))}`)}</p>${q(p)[3]?`<p class="soft">${esc(q(p)[3])}</p>`:""}${good?"":`<button type="button" class="link again">${say("ხელახლა ცდა","Try again")}</button>`}`:""}`;
  const set=v=>{if(v===undefined)delete answers[p.id];else answers[p.id]=v;save("gl-answers",answers);task(p,i,status);status()};
  el.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{set(Number(b.dataset.n));el.tabIndex=-1;el.focus({preventScroll:true})});
  const form=el.querySelector("form");
  if(form)form.onsubmit=e=>{
    e.preventDefault();if(done)return;
    const v=form.querySelector("input").value.trim();
    if(!v||(p.type==="num"&&Number.isNaN(parse(v)))){el.querySelector(".hint").textContent=p.type==="num"?say("ჩაწერეთ რიცხვი, მაგალითად 12, 0.5 ან 3/4.","Type a number, for example 12, 0.5 or 3/4."):say("ჯერ ჩაწერეთ პასუხი.","Type an answer first.");return}
    set(v);
  };
  const again=el.querySelector(".again");
  if(again)again.onclick=()=>{set(undefined);el.querySelector("button,input").focus()};
}

function writing(x){
  const box=document.getElementById("practice"), w={...x.write,...(lang==="en"&&x.writeEn)};
  box.innerHTML=`<div class="meta"><h2>${say("სავარჯიშო","Practice")}</h2><span class="soft state"></span></div><p class="q">${esc(w.task)}</p>
  <textarea aria-label="${say("თქვენი ტექსტი","Your text")}" spellcheck="false">${esc(texts[x.id]||"")}</textarea>
  <button type="button" class="btn" id="compare" aria-expanded="false">${w.sample?say("სწორი ტექსტის ჩვენება","Show the corrected text"):say("შემოწმების სია","Checklist")}</button>
  <div id="points" hidden>${w.sample?`<h3>${say("გასწორებული ტექსტი","Corrected text")}</h3><p class="rule">${esc(w.sample)}</p><h3>${say("რა შეიცვალა","What changed")}</h3>`:`<h3>${say("წაიკითხეთ თქვენი ტექსტი და შეამოწმეთ","Read your text and check it")}</h3>`}<ul>${w.points.map(i=>`<li>${esc(i)}</li>`).join("")}</ul></div>
  <p class="soft">${say("ტექსტს საიტი ვერ ასწორებს. ის მხოლოდ ამ ბრაუზერში ინახება, ამიტომ შეფასება მასწავლებელს სთხოვეთ.","The site can't mark your text. It is saved only in this browser, so ask a teacher to read it.")}</p>`;
  const area=box.querySelector("textarea"), state=box.querySelector(".state");
  const words=()=>{const n=area.value.trim().split(/\s+/).filter(Boolean).length;state.textContent=w.min?say(`${n} სიტყვა (საჭიროა ${w.max?`${w.min}–${w.max}`:`მინიმუმ ${w.min}`})`,`Words: ${n} (you need ${w.max?`${w.min}–${w.max}`:`at least ${w.min}`})`):""};
  area.oninput=()=>{texts[x.id]=area.value;save("gl-texts",texts);words()};words();
  document.getElementById("compare").onclick=e=>{const p=document.getElementById("points");p.hidden=!p.hidden;e.currentTarget.setAttribute("aria-expanded",!p.hidden)};
}

function render(){
  translatePage();
  let at=decodeURIComponent(location.hash.slice(1));
  if(at.startsWith("q=")){const x=lessonOf(byId[at.slice(2)]);at=x?x.id:"";history.replaceState(null,"","#"+at)}
  const x=all.find(l=>l.id===at), subject=x?x.subject:LESSONS[at]?at:load("gl-subject","georgian");
  save("gl-subject",subject);menu(subject);
  openSheet(false);sheet.classList.toggle("panel",!!x);tabs.classList.toggle("solo",!!x);
  x?lesson(x):list(subject);
}
addEventListener("hashchange",()=>{render();scrollTo(0,0)});
render();
