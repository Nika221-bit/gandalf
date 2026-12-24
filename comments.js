// Comments under each problem, and the moderator's list on the account page.
// The database decides who may write, delete or report (database/social.sql).
const Comments=(()=>{
const S={
en:{title:"Comments",note:"Comments can contain the answer.",write:"Write a comment",post:"Post comment",rule:"Everyone can read comments. Don't write phone numbers, addresses or anything private.",login:"Log in to write a comment",none:"No comments yet.",
del:"Delete",sure:"Press again to delete",report:"Report",reported:"Reported",more:"Show older comments",empty:"Write something first.",fast:"You are posting too often. Try again in a minute.",down:"The comments did not load. Check your internet connection.",fail:"That did not work. Check your internet connection and try again.",
mod:"Comments to check",modNote:"Only moderators see this list. Reported comments come first. After three reports a comment is hidden until you keep it.",reports:"Reports",keep:"Keep",face:"Remove picture"},
ka:{title:"კომენტარები",note:"კომენტარებში შეიძლება პასუხი ეწეროს.",write:"დაწერეთ კომენტარი",post:"გამოქვეყნება",rule:"კომენტარებს ყველა ხედავს. ნუ დაწერთ ტელეფონის ნომერს, მისამართს და სხვა პირად ინფორმაციას.",login:"კომენტარის დასაწერად შედით ანგარიშზე",none:"კომენტარები ჯერ არ არის.",
del:"წაშლა",sure:"წასაშლელად დააჭირეთ ხელახლა",report:"საჩივარი",reported:"საჩივარი მიღებულია",more:"ძველი კომენტარების ჩვენება",empty:"ჯერ დაწერეთ კომენტარი.",fast:"ძალიან ხშირად წერთ. სცადეთ ერთ წუთში.",down:"კომენტარები ვერ ჩაიტვირთა. შეამოწმეთ ინტერნეტი.",fail:"ვერ შესრულდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.",
mod:"შესამოწმებელი კომენტარები",modNote:"ამ სიას მხოლოდ მოდერატორები ხედავენ. ჯერ გასაჩივრებული კომენტარებია. სამი საჩივრის შემდეგ კომენტარი იმალება, სანამ არ დატოვებთ.",reports:"საჩივრები",keep:"დატოვება",face:"სურათის წაშლა"}};
const w=k=>S[lang][k];
const date=s=>{const d=new Date(s),two=n=>String(n).padStart(2,"0");return `${two(d.getDate())}.${two(d.getMonth()+1)}.${d.getFullYear()}, ${two(d.getHours())}:${two(d.getMinutes())}`};
const button=(act,label)=>`<button type="button" class="link" data-act="${act}">${label}</button>`;
const row=(c,actions,extra="")=>`<li class="comment" data-id="${c.id}">${Account.face(c.username,c.picture)}<div><p class="soft"><b>${esc(c.username)}</b> ${date(c.created_at)}${extra}</p><p class="said">${esc(c.body)}</p><p class="soft acts">${actions}</p></div></li>`;
// A button that deletes asks for a second press.
const sure=b=>{if(b.dataset.armed)return true;b.dataset.armed=1;b.textContent=w("sure");return false};

function show(p){
  const box=document.getElementById("comments");
  if(!box||!Account.on)return;
  let last=null;
  box.innerHTML=`<details><summary>${w("title")} <span id="many"></span></summary><p class="soft">${w("note")}</p>
  ${Account.loggedIn?`<form id="say"><label for="body">${w("write")}</label><textarea id="body" maxlength="1000"></textarea><p class="soft">${w("rule")}</p><button class="btn">${w("post")}</button><p class="soft" id="told" role="status"></p></form>`:`<p><a href="#login">${w("login")}</a></p>`}
  <ul id="said"></ul><button type="button" class="link" id="older" hidden>${w("more")}</button></details>`;
  const list=box.querySelector("#said"), older=box.querySelector("#older"), told=box.querySelector("#told"), form=box.querySelector("#say");
  const open=()=>box.isConnected&&box.contains(list);
  async function load(fresh){
    if(fresh)last=null;
    const {data,error}=await Account.call("problem_comments",{p_id:p.id,p_before:last});
    if(!open())return;
    if(error?.code==="PGRST202"){box.innerHTML="";return} // the database has no comments yet: run database/social.sql
    if(error){if(fresh)list.innerHTML=`<li class="soft">${w("down")}</li>`;else if(told)told.textContent=w("fail");return}
    if(fresh){box.querySelector("#many").textContent=data.length?`(${data[0].total})`:"";list.innerHTML=data.length?"":`<li class="soft">${w("none")}</li>`}
    list.insertAdjacentHTML("beforeend",data.map(c=>row(c,(c.mine||Account.admin?button("del",w("del")):"")+(!c.mine&&Account.loggedIn?button("report",w("report")):""))).join(""));
    last=data.at(-1)?.id??last;
    older.hidden=data.length<20;
  }
  older.onclick=()=>load();
  if(form)form.onsubmit=async e=>{
    e.preventDefault();
    const area=form.querySelector("textarea"), b=form.querySelector(".btn"), body=area.value.trim();
    if(!body){told.textContent=w("empty");return}
    b.disabled=true;told.textContent="";
    const {error}=await Account.call("add_comment",{p_id:p.id,p_body:body});
    b.disabled=false;
    if(error){told.textContent=w(/too fast/.test(error.message)?"fast":"fail");return}
    area.value="";load(true);
  };
  list.onclick=async e=>{
    const b=e.target.closest("[data-act]");if(!b)return;
    const id=Number(b.closest("li").dataset.id), del=b.dataset.act==="del";
    if(del&&!sure(b))return;
    b.disabled=true;
    const {error}=await Account.call(del?"delete_comment":"report_comment",{p_comment:id});
    if(error){b.disabled=false;told.textContent=w("fail");return}
    if(del)load(true);else b.outerHTML=`<span>${w("reported")}</span>`;
  };
  load(true);
}

async function moderate(box){
  const {data,error}=await Account.call("moderation");
  if(!box.isConnected)return;
  box.innerHTML=`<h2>${w("mod")}</h2><p class="soft">${w("modNote")}</p><ul>${error?`<li class="soft">${w("down")}</li>`:data.map(c=>row(c,
    `<a href="#${c.problem_id}">${t("problem")} ${c.problem_id}</a>`+button("del",w("del"))+(c.reports?button("keep",w("keep")):"")+(c.picture?button("face",w("face")):""),
    c.reports?`, <span class="no">${w("reports")}: ${c.reports}</span>`:"")).join("")||`<li class="soft">${w("none")}</li>`}</ul><p class="soft" role="status"></p>`;
  box.onclick=async e=>{
    const b=e.target.closest("[data-act]");if(!b)return;
    const act=b.dataset.act, id=Number(b.closest("li").dataset.id);
    if(act!=="keep"&&!sure(b))return;
    b.disabled=true;
    const {error}=act==="face"?await Account.removePicture(data.find(c=>c.id===id).user_id):await Account.call(act==="del"?"delete_comment":"keep_comment",{p_comment:id});
    if(error){b.disabled=false;box.lastElementChild.textContent=w("fail");return}
    moderate(box);
  };
}
return{show,moderate};
})();
