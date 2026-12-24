// Helpers used by both pages: app.js (problems) and tests.js (tests).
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
document.getElementById("theme").onclick=()=>{
  const next=document.documentElement.dataset.theme==="light"?"dark":"light";
  document.documentElement.dataset.theme=next;save("px-theme",next);themeLabel();
};
themeLabel();
