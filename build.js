// Joins the script files into a few big ones in site/, so that a visit needs 4 or 5 requests, not 20. Also writes sw.js (offline support).
// Run this after every change to a .js or .css file:  node build.js
const fs=require("fs"), path=require("path"), crypto=require("crypto");
const at=f=>path.join(__dirname,f), read=f=>fs.readFileSync(at(f),"utf8");
const five=["math","physics","chemistry","history","english"];
const lessons=[...five,"georgian"];
const FILES={
  base:["common","problems","questions/add",...five.map(s=>"questions/"+s)],
  practice:[...five.map(s=>`questions/${s}-more`),"config","auth","comments","app"],
  exam:["questions/georgian","questions/exam","questions/exam-en","school"],
  tests:["tests"],
  app:["common","download"],
  lessons:["lessons/add",...lessons.map(s=>"lessons/"+s),...five.map(s=>`lessons/${s}-en`),"lessons/more",...lessons.map(s=>`lessons/${s}-more`),...lessons.map(s=>`lessons/${s}-extra`).filter(f=>fs.existsSync(at(f+".js"))),"lessons"],
  books:["common","books/list","books/reader","books"]};
const PAGES={index:["base","SUPABASE","practice"],tests:["base","exam","tests"],lessons:["base","exam","lessons"],books:["books"],app:["app"]};
const SUPABASE='<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>';
// The mark after "?v=" changes with the content, so browsers can keep a file until it really changes (see vercel.json).
const mark=text=>crypto.createHash("sha256").update(text).digest("hex").slice(0,10);
fs.mkdirSync(at("site"),{recursive:true});
const tag={SUPABASE};
for(const [name,list] of Object.entries(FILES)){
  const text=list.map(f=>`// ${f}.js\n${read(f+".js").trimEnd()}\n`).join("");
  fs.writeFileSync(at(`site/${name}.js`),text);
  tag[name]=`<script src="site/${name}.js?v=${mark(text)}"></script>`;
}
for(const [page,list] of Object.entries(PAGES)){
  const html=read(page+".html")
    .replace(/<!-- scripts -->[\s\S]*<\/body>/,`<!-- scripts -->\n${list.map(n=>tag[n]).join("\n")}\n</body>`)
    .replace(/styles\.css(\?v=\w+)?"/,`styles.css?v=${mark(read("styles.css"))}"`);
  fs.writeFileSync(at(page+".html"),html);
}
// The list of files that work offline. A new mark makes phones fetch the new files.
const offline=[...Object.keys(PAGES).map(p=>`/${p}.html`),"/icons/icon.svg",...new Set(Object.keys(PAGES).flatMap(p=>[...read(p+".html").matchAll(/(site\/\w+\.js|styles\.css)\?v=\w+/g)].map(m=>"/"+m[0])))];
const worker=read("sw-source.js").replace("/*FILES*/",()=>offline.map(f=>JSON.stringify(f)).join(",")), all=mark(worker+Object.keys(PAGES).map(p=>read(p+".html")).join(""));
fs.writeFileSync(at("sw.js"),worker.replace("MARK",all));
console.log("site/ is ready");
