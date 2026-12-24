// common.js
// Helpers used by every page: problems, tests and lessons.
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
function parse(s){
  s=s.trim().replace(/,/g,".").replace(/−/g,"-");
  const m=s.match(/^(-?\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?$/);
  return m?Number(m[1])/(m[2]?Number(m[2]):1):NaN;
}
const norm=s=>s.toLowerCase().replace(/₂/g,"2").replace(/[.,!?;:"'’‘`()]/g,"").replace(/\s+/g," ").trim();
// "given" is already read with parse() or norm(), or is the number of the chosen option.
const isRight=(p,given)=>p.type==="text"?[...p.en[4],...p.ka[4]].some(x=>norm(x)===given):p.type==="mc"?given===p.ans:Math.abs(given-p.ans)<=(p.tol??0.001);
// Light and dark mode. The choice is applied early, by a small script in the head of each page.
function themeLabel(){
  const light=document.documentElement.dataset.theme==="light", ka=document.documentElement.lang==="ka", b=document.getElementById("theme");
  b.title=ka?(light?"მუქი რეჟიმი":"ღია რეჟიმი"):(light?"Dark mode":"Light mode");
  b.setAttribute("aria-label",b.title);
  document.querySelector("[name=theme-color]").content=light?"#dcdfe5":"#1f2024"; // the browser's own bar on phones
  window.GandalfApp?.theme(light); // the bars of the Android app
}
document.getElementById("theme").onclick=e=>{
  const next=document.documentElement.dataset.theme==="light"?"dark":"light";
  const apply=()=>{document.documentElement.dataset.theme=next;themeLabel()};
  save("px-theme",next);
  if(!document.startViewTransition||matchMedia("(prefers-reduced-motion:reduce)").matches)return apply();
  // The new theme opens as a circle from the middle of the button.
  const b=e.currentTarget.getBoundingClientRect(), x=b.left+b.width/2, y=b.top+b.height/2;
  const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  const root=document.documentElement;
  root.classList.add("switching"); // buttons and tabs change at once, without their own fade
  const change=document.startViewTransition(apply);
  change.finished.finally(()=>root.classList.remove("switching"));
  change.ready.then(()=>root.animate(
    {clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},
    {duration:550,easing:"cubic-bezier(.4,0,.2,1)",pseudoElement:"::view-transition-new(root)"})).catch(()=>{});
};
themeLabel();

// Phones. While a question is open, the answer sheet is a panel that a button pulls up from the bottom.
const isPhone=()=>matchMedia("(max-width:700px)").matches;
const pull=label=>`<button type="button" class="pull phone" aria-expanded="false" aria-controls="sheet">${label}</button>`;
const sheetTop=(title,close)=>`<div class="top"><h2>${title}</h2><button type="button" class="close phone" aria-label="${close}"></button></div>`;
function openSheet(on){
  const panel=document.getElementById("sheet"), was=panel.classList.contains("open");
  if(was===on)return;
  panel.classList.toggle("open",on);
  document.documentElement.classList.toggle("locked",on);
  const button=document.querySelector(".pull");
  button?.setAttribute("aria-expanded",on);
  if(!on)return button?.focus({preventScroll:true});
  panel.focus({preventScroll:true});
  const here=panel.querySelector(".current,[aria-current]");
  if(here)panel.scrollTop=here.getBoundingClientRect().top-panel.getBoundingClientRect().top-panel.clientHeight/2;
}
addEventListener("click",e=>{
  const open=document.getElementById("sheet")?.classList.contains("open");
  if(e.target.closest(".pull"))openSheet(!open);
  else if(open&&(e.target.closest(".close")||!e.target.closest("#sheet"))){e.preventDefault();e.stopPropagation();openSheet(false)}
},true);
addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("sheet"))openSheet(false)});
// The number keyboard of a phone has no minus and no slash, so the answer box gets its own keys for them.
const typing=p=>p.type==="num"?'inputmode="decimal" enterkeyhint="go"':'autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"';
const signKeys=p=>p.type==="num"?`<span class="keys">${["−","/"].map(k=>`<button type="button" data-key="${k}">${k}</button>`).join("")}</span>`:"";
addEventListener("pointerdown",e=>{if(e.target.closest("[data-key]"))e.preventDefault()}); // keeps the keyboard open
addEventListener("click",e=>{
  const key=e.target.closest("[data-key]"), box=key?.closest(".answer").querySelector("input");
  if(!box||box.readOnly)return;
  box.focus();
  box.setRangeText(key.dataset.key,box.selectionStart,box.selectionEnd,"end");
  box.dispatchEvent(new Event("input",{bubbles:true}));
});
// Offline: sw.js keeps a copy of the site on the phone or computer.
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
const inApp=/GandalfApp/.test(navigator.userAgent); // the page is open in our Android app
// download.js
// The page that offers the Android app (app.html).
let lang=load("px-lang",(navigator.language||"").startsWith("ka")?"ka":"en");
const APP={file:"gandalf.apk",version:"1.0"};
const TEXT={
en:{title:"Gandalf for Android",lead:"All the problems, lessons and tests, full screen and with an icon on your phone. After you open it once, the lessons and tests also work without internet.",get:"Download the app",info:`Version ${APP.version}, less than 1 MB, for Android 8 and newer. Free.`,
how:"How to install",steps:["Open this page on your phone and press the download button.","Open the downloaded file, gandalf.apk.","If Android asks, allow your browser to install apps, then go back and press Install.","If Google Play Protect says it doesn't know the app, that is because it isn't from the Play Store. You can choose to install it anyway."],
more:"Good to know",notes:["Log in to the same account and your points will be there. Progress made without an account stays in the browser where you made it.","New problems and changes appear in the app by themselves.","The app can use the internet and nothing else on your phone. It sees a photo only when you choose one as your profile picture."],
ios:"iPhone",iosText:"There is no iPhone app. Open the site in Safari, press Share and then Add to Home Screen. You get the same icon and full screen."},
ka:{title:"Gandalf Android-ისთვის",lead:"ყველა ამოცანა, გაკვეთილი და ტესტი მთელ ეკრანზე, ხატულით თქვენს ტელეფონში. ერთხელ გახსნის შემდეგ გაკვეთილები და ტესტები ინტერნეტის გარეშეც მუშაობს.",get:"აპლიკაციის ჩამოტვირთვა",info:`ვერსია ${APP.version}, 1 მბ-ზე ნაკლები, Android 8 და უფრო ახალი. უფასოა.`,
how:"როგორ დავაყენოთ",steps:["გახსენით ეს გვერდი ტელეფონში და დააჭირეთ ჩამოტვირთვის ღილაკს.","გახსენით ჩამოტვირთული ფაილი gandalf.apk.","თუ Android გკითხავთ, მიეცით ბრაუზერს აპლიკაციების დაყენების უფლება, შემდეგ დაბრუნდით და დააჭირეთ დაყენებას.","თუ Google Play Protect დაწერს, რომ აპლიკაციას არ იცნობს, მიზეზი ისაა, რომ ის Play Store-იდან არ არის. შეგიძლიათ მაინც დააყენოთ."],
more:"კარგია იცოდეთ",notes:["შედით იმავე ანგარიშზე და თქვენი ქულები იქაც იქნება. ანგარიშის გარეშე დაგროვილი პროგრესი რჩება იმ ბრაუზერში, სადაც ივარჯიშეთ.","ახალი ამოცანები და ცვლილებები აპლიკაციაში თავისით ჩნდება.","აპლიკაცია მხოლოდ ინტერნეტს იყენებს. ფოტოს ხედავს მხოლოდ მაშინ, როცა მას პროფილის სურათად აირჩევთ."],
ios:"iPhone",iosText:"iPhone-ის აპლიკაცია არ არის. გახსენით საიტი Safari-ში, დააჭირეთ გაზიარებას და შემდეგ „Add to Home Screen“. მიიღებთ იმავე ხატულას და მთელ ეკრანს."}};
function render(){
  const x=TEXT[lang], list=(tag,items)=>`<${tag} class="rules">${items.map(i=>`<li>${i}</li>`).join("")}</${tag}>`;
  document.documentElement.lang=lang;document.title=x.title;themeLabel();
  document.querySelectorAll("[data-en]").forEach(e=>e.textContent=e.dataset[lang]);
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang));
  document.getElementById("app").innerHTML=`<div class="card"><img class="icon" src="icons/icon.svg" alt="" width="96" height="96"><div><h1>${x.title}</h1></div></div>
  <p class="statement">${x.lead}</p>
  <p><a class="btn" href="${APP.file}" download>${x.get}</a></p><p class="soft">${x.info}</p>
  <h2>${x.how}</h2>${list("ol",x.steps)}<h2>${x.more}</h2>${list("ul",x.notes)}<h2>${x.ios}</h2><p>${x.iosText}</p>`;
}
document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{lang=b.dataset.lang;save("px-lang",lang);render()});
render();
