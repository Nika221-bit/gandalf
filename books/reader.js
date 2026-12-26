// Reads one text from the Georgian Wikisource (a free library) and turns it into simple blocks.
// Only plain text is taken from there, never its HTML, so nothing from outside can run on our pages.
const LIBRARY="https://ka.wikisource.org";
const ask=async(q,tries=3)=>{
  const r=await fetch(`${LIBRARY}/w/api.php?${new URLSearchParams({format:"json",formatversion:2,origin:"*",maxage:86400,smaxage:86400,...q})}`);
  if(r.status===429&&tries>1){await new Promise(ok=>setTimeout(ok,1500));return ask(q,tries-1)} // too many readers at once: wait and ask again
  if(!r.ok)throw new Error(r.status);
  const j=await r.json();
  if(j.error)throw new Error(j.error.code);
  return j;
};
// Every text of one category: the poems of one poet.
async function poems(category){
  const all=[];let more={};
  do{
    const j=await ask({action:"query",list:"categorymembers",cmtitle:"კატეგორია:"+category,cmtype:"page",cmnamespace:0,cmlimit:500,...more});
    all.push(...j.query.categorymembers.map(x=>x.title));more=j.continue;
  }while(more);
  return all;
}
// The result is a list of [kind, text]: "h" a heading, "p" a paragraph, "v" a verse (its lines are split with \n).
async function text(page,verse){
  const j=await ask({action:"parse",page,prop:"text",redirects:1,disableeditsection:1,disabletoc:1,disablelimitreport:1});
  return blocks(new DOMParser().parseFromString(j.parse.text,"text/html").body,verse);
}
// Some texts keep their paragraphs only as line ends. If the lines are long, each one is a paragraph. If they are short, the text was
// cut to fit a page, so the lines are joined again and a paragraph ends only after a full stop.
function lineEnds(s){
  const rows=s.split("\n").map(r=>r.trim()).filter(Boolean);
  if(s.length<800||rows.length<3)return null;
  const usual=rows.map(r=>r.length).sort((a,b)=>a-b)[rows.length>>1];
  if(s.length/rows.length>100)return rows;
  const out=[];
  for(const r of rows){
    const last=out.at(-1), before=out.last||"";
    if(last===undefined||(/[.!?:…][”“"»)]*$/.test(before)&&(before.length<usual*.85||/^[-–—„]/.test(r))))out.push(r);
    else out[out.length-1]=/[ა-ჰ]-$/.test(last)?last.slice(0,-1)+r:last+" "+r;
    out.last=r;
  }
  return out;
}
const TAIL=/^(წყაროები?|წყარო:.*|რესურსები ინტერნეტში|შენიშვნები|იხილეთ აგრეთვე|სქოლიო)$/, NOTE=/^(პირვანდელი (ესკიზი|ვარიანტი) მოთხრობისა|ეს ლექსი ვაჟამ თავის ცოლს)/;
function blocks(root,verse){
  const doc=root.ownerDocument;
  root.querySelectorAll("table.poetry").forEach(t=>{const d=doc.createElement("div");d.append(...[...t.querySelectorAll("td")].flatMap(c=>[...c.childNodes]));t.replaceWith(d)});
  // The header box, menus, pictures and the notes of editors are left out: only the work itself stays.
  root.querySelectorAll('table,style,script,figure,img,.thumb,.mw-editsection,.reference,.references,.mw-references-wrap,.noprint,.toc,#toc,math,.mwe-math-element,a.new[title^="თარგი:"]').forEach(e=>e.remove());
  const out=[];let line="", bold=true, lines=[];
  const endLine=()=>{const t=line.replace(/[\u200b\u00ad\u2060]/g,"").replace(/[\s\u00a0]+/g," ").trim();lines.push([t,!!t&&bold&&!/\d{4}/.test(t)]);line="";bold=true};
  const endBlock=()=>{
    endLine();
    if(lines.every(l=>!l[0])){if(lines.length>1&&out.length&&out.at(-1)[0]!=="gap")out.push(["gap",""]);lines=[];return}
    const stanza=[];
    const flush=()=>{
      if(!stanza.length)return;
      if(stanza.some(l=>l.length>75)||(!verse&&stanza.some(l=>/^[-–—]/.test(l))))stanza.forEach(l=>out.push(["p",l]));else out.push([stanza.length>1?"v":"p",stanza.join("\n")]);
      stanza.length=0;
    };
    for(const [t,strong] of lines){
      if(!t){flush();continue}
      if(/^[-–—_*•\s=~]+$/.test(t)){flush();out.push(["p","* * *"]);continue}
      if((strong&&t.length<90&&/[\p{L}\d]/u.test(t))||/^[IVXLCІ]{1,7}\.?$/.test(t)||(!verse&&/^\d{1,3}\.?$/.test(t))){flush();out.push(["h",t]);continue}
      stanza.push(t);
    }
    flush();lines=[];
  };
  const walk=(node,strong)=>{
    for(const n of node.childNodes){
      if(n.nodeType===3){
        const rows=verse?null:lineEnds(n.data);
        if(rows){rows.forEach((r,i)=>{if(i)endLine();line+=r;bold=false});line+=" ";continue}
        const s=n.data.replace(/\n/g," ");line+=s;if(!strong&&s.trim())bold=false;continue;
      }
      if(n.nodeType!==1)continue;
      const tag=n.tagName;
      if(tag==="BR"){endLine();continue}
      if(/^H[1-6]$/.test(tag)){endBlock();const t=n.textContent.replace(/\s+/g," ").trim();if(t)out.push(["h",t]);continue}
      if(/^(P|DIV|LI|UL|OL|DL|DD|DT|CENTER|BLOCKQUOTE|PRE|HR)$/.test(tag)){if(line.trim())endBlock();else{line="";bold=true}walk(n,strong);endBlock();continue}
      walk(n,strong||tag==="B"||tag==="STRONG");
    }
  };
  walk(root,false);endBlock();
  while(out.length&&out.at(-1)[0]==="h")out.pop(); // a page number left at the end
  const end=out.findIndex(([k,t],i)=>i>2&&TAIL.test(t));
  const all=(end<0?out:out.slice(0,end)).filter(([,t])=>!NOTE.test(t));
  if(!verse)return all.filter(b=>b[0]!=="gap");
  // Poems where every line is a paragraph of its own: the lines are put back together.
  const alone=all.filter(([k,t])=>k==="p"&&t.length<60).length, poem=alone>12&&alone>.6*all.filter(b=>b[0]!=="gap").length, joined=[];
  for(const [k,t] of all){
    if(poem&&k==="p"&&t.length<60&&t!=="* * *"&&joined.at(-1)?.[0]==="v")joined.at(-1)[1]+="\n"+t;
    else joined.push([poem&&k==="p"&&t.length<60&&t!=="* * *"?"v":k,t]);
  }
  return joined.filter(b=>b[0]!=="gap");
}
