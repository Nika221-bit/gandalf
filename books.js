// The books page (books.html). The list is in books/list.js, the texts come from the Georgian Wikisource (books/reader.js).
// Addresses: #c19 one period, #by=vazha one author, #poems=vazha his short poems, #read=ბახტრიონი one work.
let lang=load("px-lang","ka");
const say=(ka,en)=>lang==="en"?en:ka;
const app=document.getElementById("app"), sheet=document.getElementById("sheet"), tabs=document.getElementById("tabs");
let marks=load("gl-books",{}); // page: {at: the block where the reader stopped, of: all blocks, done, when, by}
let size=load("gl-size",1), turn=0, stop=()=>{};
const SIZES=[16,18,20,23,26];
const author=a=>say(a.ka,a.en), years=a=>say(a.years[0],a.years[1]||a.years[0]);
const kindName=k=>say(...KINDS[k]);
// "(ცისა ფერს, ლურჯსა ფერს...)" and "ლოცვა (ილია ჭავჭავაძე)" are Wikisource's own ways to name pages.
const clean=t=>t.startsWith("(")?t.replace(/^\(|\)$/g,""):t.replace(/ \([^)]*[ა-ჰ][^)]*\)$/,"");
const nameOf=page=>WORKS[page]?.name||clean(page);
const share=m=>m?m.done?100:Math.min(99,Math.round(100*m.at/Math.max(1,m.of-1))):0;

function menu(part){
  tabs.innerHTML=Object.entries(PARTS).map(([p,n])=>`<button type="button" data-p="${p}" aria-pressed="${p===part}">${say(...n)}</button>`).join("");
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{location.hash=b.dataset.p});
  const on=tabs.querySelector("[aria-pressed=true]");
  if(on)tabs.scrollLeft=on.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-on.offsetWidth)/2;
}
function row(w){
  const m=w.page&&marks[w.page];
  return w.link?`<li><a href="${w.link}" target="_blank" rel="noopener"><span></span><span class="item">${esc(w.name)}</span><span class="soft out">${say("ეროვნული ბიბლიოთეკა","National Library")}</span></a></li>`
    :`<li><a href="#read=${encodeURIComponent(w.page)}"><span class="bubble ${m?.done?"solved":m?"tried":""}"></span><span class="item">${esc(w.name)}</span><span class="soft">${m?m.done?say("წაკითხულია","read"):share(m)+"%":""}</span></a></li>`;
}
const versesRow=a=>a.verses?`<li><a href="#poems=${a.id}"><span></span><span class="item">${say("ლექსები","Short poems")}</span><span class="soft">${say("სრული სია","full list")}</span></a></li>`:"";

function side(){
  const open=Object.entries(marks).filter(([,m])=>!m.done).sort((a,b)=>b[1].when-a[1].when).slice(0,4);
  sheet.innerHTML=`<h2>${say("ვკითხულობ","Reading now")}</h2>${open.length?open.map(([p,m])=>`<div class="block"><a class="line" href="#read=${encodeURIComponent(p)}"><span>${esc(nameOf(p))}</span><span class="soft">${share(m)}%</span></a><div class="bar"><i style="width:${share(m)}%"></i></div></div>`).join("")
    :`<p class="soft">${say("გახსენით წიგნი და ის აქ გამოჩნდება. საიტი დაიმახსოვრებს, სად გაჩერდით.","Open a book and it will show here. The site remembers where you stopped.")}</p>`}
  <div class="block"><h3>${say("რატომ ეს წიგნები","Why these books")}</h3><p class="soft">${say("საქართველოში საავტორო უფლება ავტორის გარდაცვალებიდან 70 წელი მოქმედებს. აქ მხოლოდ ის ნაწარმოებებია, რომელთა ვადაც უკვე გავიდა, და ძველი ტექსტები.","In Georgia copyright lasts for 70 years after the author's death. Only works whose term is over, and old texts, are here.")}</p>
  <p class="soft">${say("ტექსტები მოდის ქართული ვიკიწყაროდან. ნაწილი ეროვნული ბიბლიოთეკის საიტზე იხსნება.","The texts come from the Georgian Wikisource. Some open on the National Library's site.")}</p></div>`;
}

function list(part){
  document.title=say("Gandalf: წიგნები","Gandalf: books");
  app.innerHTML=`<h1>${say("წიგნები","Books")}</h1>
  <p class="soft">${say("ქართული კლასიკა, რომლის წაკითხვაც ყველასთვის თავისუფალია.","Georgian classics that everyone is free to read. The books are in Georgian.")}</p>
  <div class="filters find"><input type="search" id="find" autocomplete="off" aria-label="${say("ძებნა","Search")}" placeholder="${say("მოძებნეთ წიგნი ან ავტორი","Search for a book or an author")}"></div><div id="found"></div>`;
  const box=document.getElementById("found"), input=document.getElementById("find");
  const show=()=>{
    const q=input.value.trim().toLowerCase();
    if(q)return search(box,q);
    if(part==="exam"){
      box.innerHTML=`<p class="soft">${say("2027 წლის საგამოცდო პროგრამის ნაწარმოებები.","Works on the 2027 exam programme.")}</p>${PROGRAMME.map(([by,works])=>`<h2 class="who"><a href="#by=${by}">${esc(author(AUTHORS[by]))}</a></h2><ol>${works.map(row).join("")}</ol>`).join("")}
      <h2 class="who">${say("პროგრამაშია, მაგრამ აქ არ არის","On the programme, but not here")}</h2>
      <p>${say("ამ ავტორებს საავტორო უფლება ჯერ იცავს. წიგნი იყიდეთ ან ბიბლიოთეკაში ითხოვეთ.","These authors are still protected by copyright. Buy the book or ask for it in a library.")}</p>
      <ul class="topics">${NOT_FREE.map(([ka,en,y])=>`<li><span>${say(ka,en)}</span><span class="soft">${say(`თავისუფალი იქნება ${y} წლიდან`,`free from ${y}`)}</span></li>`).join("")}${UNSURE.map(([ka,en])=>`<li><span>${say(ka,en)}</span><span class="soft">${say("ვადა ჯერ დასაზუსტებელია","we are still checking")}</span></li>`).join("")}</ul>
      <p class="soft">${say("ილიას ორი ლექსის, „პასუხის პასუხი“ და „რა გითხრათ? რით გაგახაროთ?“, სრული ტექსტი თავისუფალ ბიბლიოთეკებში ვერ ვიპოვეთ.","We could not find the full text of two poems by Ilia, „პასუხის პასუხი“ and „რა გითხრათ? რით გაგახაროთ?“, in the free libraries.")}</p>`;
      return;
    }
    box.innerHTML=`<ol class="people">${Object.values(AUTHORS).filter(a=>a.part===part).map(a=>`<li><a href="#by=${a.id}"><span class="item">${esc(author(a))}<span class="soft">${years(a)}</span></span><span class="soft">${amount(a)}</span></a></li>`).join("")}</ol>`;
  };
  input.oninput=show;show();side();
}
const amount=a=>{const n=a.works.length;return [n?say(`${n} ნაწარმოები`,n===1?"1 work":`${n} works`):"",a.verses?say("ლექსები","poems"):""].filter(Boolean).join(say(" და "," and "))};

function search(box,q){
  const people=Object.values(AUTHORS).filter(a=>(a.ka+" "+a.en).toLowerCase().includes(q));
  const works=[...new Set([...Object.values(AUTHORS).flatMap(a=>a.works),...Object.values(WORKS)])].filter(w=>w.name.toLowerCase().includes(q)||w.page?.toLowerCase().includes(q)).slice(0,60);
  box.innerHTML=people.length||works.length?`${people.length?`<ol class="people">${people.map(a=>`<li><a href="#by=${a.id}"><span class="item">${esc(author(a))}<span class="soft">${years(a)}</span></span><span class="soft">${amount(a)}</span></a></li>`).join("")}</ol>`:""}${works.length?`<ol>${works.map(row).join("")}</ol>`:""}`
    :`<p>${say("ვერაფერი მოიძებნა. მოკლე ლექსები ავტორის გვერდზე ეძებეთ.","Nothing found. Look for short poems on the author's page.")}</p>`;
}

const back=(to,label)=>`<p class="soft where"><a href="#${to}">${label}</a></p>`;
function person(a){
  document.title="Gandalf: "+author(a);
  const kinds=[...new Set(a.works.map(w=>w.kind))];
  app.innerHTML=`${back(a.part,say(...PARTS[a.part]))}<h1>${esc(author(a))}</h1><p class="soft">${years(a)}</p>
  ${a.verses?`<ol>${versesRow(a)}</ol>`:""}${kinds.map(k=>`<h2 class="who">${kindName(k)}</h2><ol>${a.works.filter(w=>w.kind===k).map(row).join("")}</ol>`).join("")}`;
  side();
}

const trouble=(again,link)=>{
  app.querySelector(".wait").outerHTML=`<div class="wait"><p>${navigator.onLine===false?say("ინტერნეტი არ არის. წიგნი, რომელიც ერთხელ უკვე გახსენით, ინტერნეტის გარეშეც იხსნება.","There is no internet. A book that you have opened before also opens without it."):say("ტექსტი ახლა ვერ ჩაიტვირთა.","The text did not load.")}</p><p><button type="button" class="btn" id="again">${say("ხელახლა ცდა","Try again")}</button></p><p class="soft"><a href="${link}" target="_blank" rel="noopener">${say("გახსენით ვიკიწყაროზე","Open it on Wikisource")}</a></p></div>`;
  document.getElementById("again").onclick=again;
};
const wiki=page=>`${LIBRARY}/wiki/${encodeURIComponent(page.replace(/ /g,"_"))}`;
const lists={};
async function verses(a){
  const mine=turn;
  document.title=`Gandalf: ${author(a)}`;
  app.innerHTML=`${back("by="+a.id,esc(author(a)))}<h1>${say("ლექსები","Short poems")}</h1><p class="soft wait" role="status">${say("იტვირთება...","Loading...")}</p>`;
  side();
  try{
    const all=lists[a.id]??=await poems(a.verses);
    if(mine!==turn)return;
    for(const p of all)WORKS[p]??={name:clean(p),page:p,by:a.id,kind:"poem",verse:true};
    app.querySelector(".wait").outerHTML=`<div class="filters find"><input type="search" id="find" autocomplete="off" aria-label="${say("ძებნა","Search")}" placeholder="${say("მოძებნეთ ლექსი","Search for a poem")}"></div><ol id="found"></ol>`;
    const input=document.getElementById("find"), box=document.getElementById("found");
    const sorted=all.map(p=>WORKS[p]).sort((x,y)=>x.name.localeCompare(y.name,"ka"));
    input.oninput=()=>{const q=input.value.trim();box.innerHTML=sorted.filter(w=>w.name.includes(q)).map(row).join("")||`<li><p>${say("ვერაფერი მოიძებნა.","Nothing found.")}</p></li>`};
    input.oninput();
  }catch(e){if(mine===turn)trouble(()=>verses(a),wiki("კატეგორია:"+a.verses))}
}

async function read(page){
  const mine=turn, w=WORKS[page]||{name:clean(page),page,by:marks[page]?.by,verse:true}, a=AUTHORS[w.by];
  document.title=`Gandalf: ${w.name}`;
  app.innerHTML=`<p class="soft where">${a?`<a href="#by=${a.id}">${esc(author(a))}</a>`:`<a href="#exam">${say("წიგნები","Books")}</a>`}${pull(say("თავები და შრიფტი","Chapters and text size"))}</p><h1 lang="ka">${esc(w.name)}</h1><p class="soft wait" role="status">${say("იტვირთება...","Loading...")}</p>`;
  sheet.innerHTML=`${sheetTop(say("კითხვა","Reading"),say("დახურვა","Close"))}`;
  let parts;
  try{parts=await text(page,w.verse)}catch(e){if(mine===turn)trouble(render,wiki(page));return}
  if(mine!==turn)return;
  const plain=t=>t.replace(/[^ა-ჰ]/g,"");
  if(parts.length>1&&plain(parts[0][1])===plain(w.name))parts.shift(); // the title is above already
  if(!parts.length)return trouble(render,wiki(page));
  // Long verses are cut into pieces that look like one, so that the site can remember the place more exactly.
  parts=parts.flatMap(([k,t])=>{
    const rows=t.split("\n");if(k!=="v"||rows.length<14)return [[k,t]];
    const out=[];for(let i=0;i<rows.length;i+=8)out.push([i+8<rows.length?"part":"v",rows.slice(i,i+8).join("\n")]);
    return out;
  });
  const heads=parts.map(([k,t],i)=>k==="h"?[i,t]:0).filter(Boolean);
  app.querySelector(".wait").outerHTML=`<article class="book" lang="ka">${parts.map(([k,t],i)=>k==="h"?`<h2 id="b${i}">${esc(t)}</h2>`:k!=="p"?`<p class="verse${k==="part"?" part":""}" id="b${i}">${esc(t)}</p>`:`<p id="b${i}">${esc(t)}</p>`).join("")}</article>
  <div class="pager end"><button type="button" class="btn" id="done"></button></div>
  <p class="soft">${say("ტექსტი:","Text:")} <a href="${wiki(page)}" target="_blank" rel="noopener">${say("ქართული ვიკიწყარო","Georgian Wikisource")}</a>. ${say("ნაწარმოების საავტორო ვადა გასულია.","The copyright term of this work is over.")}</p>`;
  const book=app.querySelector(".book"), kids=book.children, m=marks[page];
  sheet.innerHTML=`${sheetTop(say("კითხვა","Reading"),say("დახურვა","Close"))}<p class="line"><span id="pct"></span><span class="soft">${`≈ ${minutes(parts)}`}</span></p><div class="bar"><i id="how"></i></div>
  <div class="block sizes" role="group" aria-label="${say("შრიფტის ზომა","Text size")}"><span>${say("შრიფტი","Text")}</span><button type="button" id="less" aria-label="${say("უფრო პატარა","Smaller")}">ა−</button><button type="button" id="plus" aria-label="${say("უფრო დიდი","Larger")}">ა+</button></div>
  ${heads.length>1?`<h3>${say("თავები","Chapters")}</h3><ol class="plan chapters" lang="ka">${heads.map(([i,t])=>`<li><a href="#b${i}" data-to="${i}">${esc(t)}</a></li>`).join("")}</ol>`:""}`;
  const pct=document.getElementById("pct"), how=document.getElementById("how"), done=document.getElementById("done");
  const jump=i=>{const el=kids[i];if(el)scrollTo({top:el.getBoundingClientRect().top+scrollY-topBar()-14,behavior:"instant"})};
  // The block under the top bar is where the reader is now.
  const here=()=>{let a=0,b=kids.length-1;const line=topBar()+40;while(a<b){const c=(a+b)>>1;if(kids[c].getBoundingClientRect().bottom<line)a=c+1;else b=c}return a};
  const atEnd=()=>kids[kids.length-1].getBoundingClientRect().bottom<innerHeight+40;
  const show=()=>{
    const x=marks[page], now=here(), p=atEnd()?100:Math.round(100*now/Math.max(1,kids.length-1));
    pct.textContent=`${p}%`;how.style.width=p+"%";
    done.textContent=x?.done?say("მონიშვნის მოხსნა","Mark as not read"):say("წავიკითხე","I have read it");
    sheet.querySelectorAll("[data-to]").forEach(l=>{const i=+l.dataset.to, next=heads[heads.findIndex(h=>h[0]===i)+1];l.toggleAttribute("aria-current",i<=now&&(!next||next[0]>now))});
  };
  const keep=()=>{const now=here();if(!marks[page]&&!now)return;marks[page]={at:now,of:kids.length,when:Date.now(),by:w.by,...(marks[page]?.done&&{done:1})};save("gl-books",marks)};
  let timer=0, frame=0;
  const moved=()=>{frame||=requestAnimationFrame(()=>{frame=0;show()});clearTimeout(timer);timer=setTimeout(keep,400)};
  addEventListener("scroll",moved,{passive:true});
  stop=()=>{removeEventListener("scroll",moved);clearTimeout(timer);cancelAnimationFrame(frame);stop=()=>{}};
  const grow=by=>{const now=here();size=Math.max(0,Math.min(SIZES.length-1,size+by));save("gl-size",size);fit();jump(now)};
  const fit=()=>{book.style.fontSize=SIZES[size]+"px";document.getElementById("less").disabled=!size;document.getElementById("plus").disabled=size===SIZES.length-1};
  document.getElementById("less").onclick=()=>grow(-1);document.getElementById("plus").onclick=()=>grow(1);
  sheet.querySelectorAll("[data-to]").forEach(l=>l.onclick=e=>{e.preventDefault();openSheet(false);jump(+l.dataset.to)});
  done.onclick=()=>{
    if(marks[page]?.done){delete marks[page];save("gl-books",marks);return show()}
    marks[page]={at:kids.length-1,of:kids.length,when:Date.now(),by:w.by,done:1};save("gl-books",marks);
    location.hash=a?"by="+a.id:"exam";
  };
  fit();if(m&&!m.done&&m.at)jump(m.at);show();
}
const topBar=()=>{const h=document.querySelector("header");return getComputedStyle(h).position==="sticky"?h.offsetHeight:0};
const minutes=parts=>{const n=Math.max(1,Math.round(parts.reduce((s,[,t])=>s+t.length,0)/900));return n<60?say(`${n} წუთი`,`${n} min`):say(`${Math.round(n/60)} საათი`,`${Math.round(n/60)} h`)};

function render(){
  stop();turn++;
  document.documentElement.lang=lang;themeLabel();
  document.querySelectorAll("[data-en]").forEach(e=>e.textContent=say(e.dataset.ka,e.dataset.en));
  document.querySelectorAll("[data-label]").forEach(e=>{e.dataset.labelKa??=e.getAttribute("aria-label");e.setAttribute("aria-label",say(e.dataset.labelKa,e.dataset.label))});
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang));
  const [kind,value]=decodeURIComponent(location.hash.slice(1)).split(/=(.*)/s), a=AUTHORS[value], reading=kind==="read"&&!!value;
  const part=PARTS[kind]?kind:a?a.part:load("gl-part","exam");
  if(PARTS[kind])save("gl-part",kind);
  openSheet(false);sheet.classList.toggle("panel",reading);tabs.classList.toggle("solo",reading);menu(part);
  if(reading)read(value);else if(kind==="poems"&&a?.verses)verses(a);else if(kind==="by"&&a)person(a);else list(part);
}
document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{lang=b.dataset.lang;save("px-lang",lang);render()});
addEventListener("hashchange",()=>{render();if(!location.hash.startsWith("#read="))scrollTo(0,0);else scrollTo({top:0,behavior:"instant"})});
render();
