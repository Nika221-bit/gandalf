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
