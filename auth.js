// Accounts and leaderboard (Supabase). app.js defines the shared helpers used here.
const Account=(()=>{
const S={
en:{list:"Problems",lessons:"Lessons",tests:"Tests",books:"Books",login:"Log in",register:"Register",logout:"Log out",profile:"Profile",place:"Place",guest:"Points you collect without an account stay in this browser and do not count on the leaderboard.",board:"Leaderboard",email:"Email",password:"Password (at least 8 characters)",name:"Username (3–20 Latin letters, digits or _)",
have:"I have an account",none:"Create a new account",off:"Accounts are not connected yet. Add your Supabase values to config.js.",down:"Could not reach the server. Check your internet connection and try again.",
taken:"That username may already be taken. Try another.",bad:"Wrong email or password.",mail:"Check your email to confirm the account, then log in.",hi:"You are logged in as",player:"Player",pts:"Points",solved:"Solved",empty:"No scores yet. Solve a question to take first place.",note:"Explanation questions are self-checked, so they give no points.",add:"Add a picture",change:"Change picture",remove:"Remove picture",pic:"Everyone can see your picture next to your comments and on the leaderboard.",badPic:"This file did not open. Choose a JPG or PNG picture.",noPic:"The picture was not saved. Check your internet connection and try again."},
ka:{list:"ამოცანები",lessons:"გაკვეთილები",tests:"ტესტები",books:"წიგნები",login:"შესვლა",register:"რეგისტრაცია",logout:"გასვლა",profile:"პროფილი",place:"ადგილი",guest:"ანგარიშის გარეშე დაგროვილი ქულები ამ ბრაუზერში რჩება და რეიტინგში არ ითვლება.",board:"რეიტინგი",email:"ელფოსტა",password:"პაროლი (მინიმუმ 8 სიმბოლო)",name:"მომხმარებლის სახელი (3–20 ლათინური ასო, ციფრი ან _)",
have:"უკვე მაქვს ანგარიში",none:"ახალი ანგარიშის შექმნა",off:"ანგარიშები ჯერ არ არის დაკავშირებული. ჩაწერეთ Supabase-ის მონაცემები config.js ფაილში.",down:"სერვერთან დაკავშირება ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.",
taken:"ეს სახელი შესაძლოა დაკავებულია. სცადეთ სხვა.",bad:"ელფოსტა ან პაროლი არასწორია.",mail:"დაადასტურეთ ანგარიში ელფოსტიდან და შემდეგ შედით.",hi:"შესული ხართ როგორც",player:"მოთამაშე",pts:"ქულა",solved:"ამოხსნილი",empty:"ქულები ჯერ არ არის. ამოხსენით ამოცანა და დაიკავეთ პირველი ადგილი.",note:"ახსნის ტიპის ამოცანებს თავად ამოწმებთ, ამიტომ ქულას არ იძლევა.",add:"სურათის დამატება",change:"სურათის შეცვლა",remove:"სურათის წაშლა",pic:"თქვენს სურათს ყველა ხედავს კომენტარებსა და რეიტინგში.",badPic:"ფაილი ვერ გაიხსნა. აირჩიეთ JPG ან PNG სურათი.",noPic:"სურათი ვერ შეინახა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან."}};
const w=k=>S[lang][k];
const db=(CONFIG.url&&CONFIG.key&&window.supabase)?window.supabase.createClient(CONFIG.url,CONFIG.key):null;
let user=null, me={}, back=null; // back: the problem to return to after logging in
const name=()=>user?.user_metadata?.username||user?.email;
const picture=()=>me.avatar?user.id+"?v="+me.avatar:"";
// A round picture, or the first letter of the name when there is none.
const face=(who,pic,cls="")=>`<span class="face ${cls}" aria-hidden="true">${esc(String(who)[0].toUpperCase())}${pic?`<img src="${esc(CONFIG.url)}/storage/v1/object/public/avatars/${esc(pic)}" alt="" loading="lazy" onerror="this.remove()">`:""}</span>`;
// Cuts the middle square out of the photo and makes it small, so a picture is about 10 KB. This also removes the place and date stored in the photo.
async function small(file){
  const img=await createImageBitmap(file), side=Math.min(img.width,img.height), c=document.createElement("canvas"), g=c.getContext("2d");
  c.width=c.height=192;g.fillStyle="#fff";g.fillRect(0,0,192,192);g.imageSmoothingQuality="high";
  g.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,192,192);
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),"image/jpeg",.85));
}
async function removePicture(id){
  const {error}=await db.storage.from("avatars").remove([id]);
  return error?{error}:db.rpc("set_avatar",{p_on:false,p_user:id});
}

function bar(){
  const link=(to,label,cls="")=>`<a href="#${to}"${cls?` class="${cls}"`:""}${location.hash==="#"+to||(to==="problems"&&current())?' aria-current="page"':""}>${label}</a>`;
  document.getElementById("account").innerHTML=link("problems",w("list"))+`<a href="lessons.html">${w("lessons")}</a><a href="tests.html">${w("tests")}</a><a href="books.html">${w("books")}</a>`+
    (user?link("login",face(name(),picture())+`<span class="who">${esc(name())}</span>`):link("login",w("profile"))+link("register",w("register"),"join"));
}
async function setUser(next){
  if((next?.id)===(user?.id))return;
  user=next;me={};
  progressKey=user?"px-progress-"+user.id:"px-progress";
  progress=load(progressKey,{});
  if(user){
    me=(await db.from("profiles").select("avatar,admin").eq("id",user.id).maybeSingle()).data||{off:true}; // off: database/social.sql has not been run yet
    // The server gives at most 1000 rows at a time.
    for(let from=0;;from+=1000){
      const {data}=await db.from("solves").select("problem_id").order("problem_id").range(from,from+999);
      (data||[]).forEach(r=>progress[r.problem_id]={n:progress[r.problem_id]?.n||1,solved:true});
      if((data||[]).length<1000)break;
    }
    save(progressKey,progress);
  }
  render();
}
// The points, and the place among the players when there is one.
const stats=()=>`<dl class="stats"><div><dt>${w("pts")}</dt><dd>${points()}</dd></div><div><dt>${w("solved")}</dt><dd>${PROBLEMS.filter(p=>p.type!=="essay"&&status(p)==="solved").length}</dd></div><div id="place" hidden><dt>${w("place")}</dt><dd></dd></div></dl>`;
const ranking=()=>`<section class="ranking"><h2>${w("board")}</h2><p class="soft">${w("note")}</p><div id="board">${db?"…":`<p>${w("off")}</p>`}</div></section>`;
function form(){
  if(user){
    app.innerHTML=`<div class="card">${face(name(),picture(),"big")}<div><h1>${esc(name())}</h1><p class="soft">${w("hi")} ${esc(user.email)}</p></div></div>
    ${stats()}
    ${me.off?"":`<p class="acts"><label class="btn" id="pick">${w(me.avatar?"change":"add")}<input type="file" class="hide" accept="image/jpeg,image/png,image/webp"></label>${me.avatar?`<button type="button" class="link" id="nopic">${w("remove")}</button>`:""}</p>
    <p class="soft">${w("pic")}</p><p class="soft" id="picmsg" role="status"></p>`}
    <button type="button" class="btn" id="out">${w("logout")}</button>${ranking()}${me.admin?'<section id="mod"></section>':""}`;
    const say=k=>{const m=document.getElementById("picmsg");if(m)m.textContent=k?w(k):""}, pick=document.querySelector("#pick input");
    const done=v=>{me.avatar=v;bar();if(location.hash==="#login")form()};
    if(pick)pick.onchange=async()=>{
      const file=pick.files[0], id=user.id;let blob;
      if(!file)return;
      say();pick.disabled=true;
      try{blob=await small(file)}catch{say("badPic");pick.disabled=false;pick.value="";return}
      const up=await db.storage.from("avatars").upload(id,blob,{upsert:true,contentType:"image/jpeg",cacheControl:"31536000"});
      const {data,error}=up.error?up:await db.rpc("set_avatar",{p_on:true});
      pick.disabled=false;pick.value="";
      error?say("noPic"):done(data);
    };
    const no=document.getElementById("nopic");
    if(no)no.onclick=async()=>{no.disabled=true;const {error}=await removePicture(user.id);if(error){no.disabled=false;say("noPic")}else done(null)};
    if(me.admin)Comments.moderate(document.getElementById("mod"));
    document.getElementById("out").onclick=async()=>{await db.auth.signOut();location.hash="problems"};
    board();
    return;
  }
  const reg=location.hash==="#register", mode=reg?"register":"login";
  app.innerHTML=`${reg?`<h1>${w(mode)}</h1>`:`<h1>${w("profile")}</h1>${stats()}<p class="soft">${w("guest")}</p><h2>${w(mode)}</h2>`}${db?"":`<p class="bad">${w("off")}</p>`}
  <form id="auth">
   ${reg?`<label>${w("name")}<input name="username" required pattern="[A-Za-z0-9_]{3,20}" autocomplete="username"></label>`:""}
   <label>${w("email")}<input name="email" type="email" required autocomplete="email"></label>
   <label>${w("password")}<input name="password" type="password" required minlength="8" autocomplete="${reg?"new":"current"}-password"></label>
   <button class="btn"${db?"":" disabled"}>${w(mode)}</button>
  </form>
  <p class="result" id="msg" role="status"></p>
  <a id="swap" href="#${reg?"login":"register"}">${w(reg?"have":"none")}</a>${reg?"":ranking()}`;
  if(!reg)board();
  document.getElementById("auth").onsubmit=async e=>{
    e.preventDefault();
    if(!db)return;
    const f=Object.fromEntries(new FormData(e.target)), msg=document.getElementById("msg"), btn=e.target.querySelector(".btn");
    btn.disabled=true;msg.textContent="";
    try{
      const {data,error}=reg
        ?await db.auth.signUp({email:f.email,password:f.password,options:{data:{username:f.username}}})
        :await db.auth.signInWithPassword({email:f.email,password:f.password});
      if(error)msg.textContent=/database error/i.test(error.message)?w("taken"):/invalid login/i.test(error.message)?w("bad"):error.message;
      else if(!data.session)msg.textContent=w("mail");
      else{location.hash=back||"problems";back=null}
    }catch{msg.textContent=w("down")}
    btn.disabled=false;
  };
}
async function board(){
  if(!db)return;
  const box=document.getElementById("board"), {data,error}=await db.rpc("leaderboard");
  if(!box.isConnected)return;
  const at=error||!user?-1:data.findIndex(r=>r.username===user.user_metadata?.username), place=document.getElementById("place");
  if(at>=0){place.hidden=false;place.querySelector("dd").textContent=at+1}
  box.innerHTML=error?`<p class="bad">${w("down")}</p>`:!data.length?`<p>${w("empty")}</p>`:
    `<table><thead><tr><th>#</th><th>${w("player")}</th><th>${w("solved")}</th><th>${w("pts")}</th></tr></thead><tbody>${data.map((r,i)=>`<tr${r.username===user?.user_metadata?.username?' class="me"':""}><td>${i+1}</td><td><span class="player">${face(r.username,r.picture)}${esc(r.username)}</span></td><td>${r.solved}</td><td>${r.points}</td></tr>`).join("")}</tbody></table>`;
}
return{
  bar,face,removePicture,
  on:!!db,
  get admin(){return !!me.admin},
  call:async(fn,args)=>{try{return await db.rpc(fn,args)}catch(error){return{error}}},
  // Remembers the problem from which somebody went to log in.
  from(url){if(["#login","#register"].includes(location.hash)){const id=url.split("#")[1];if(PROBLEMS.some(p=>p.id===id))back=id}else back=null},
  isPage:()=>["#login","#register"].includes(location.hash),
  get loggedIn(){return !!user},
  // Returns true when this address belongs to an account page.
  page(){if(location.hash==="#leaderboard")history.replaceState(null,"","#login"); // the old address of the leaderboard
    if(location.hash==="#login"||location.hash==="#register"){form();return true}return false},
  async check(id,answer){
    const {data,error}=await db.rpc("submit_answer",{p_id:id,p_answer:String(answer)});
    if(error)throw new Error(w("down"));
    return data;
  },
  init(){if(db)db.auth.onAuthStateChange((_,session)=>setTimeout(()=>setUser(session?.user||null)))}
};
})();
