// Accounts and leaderboard (Supabase). app.js defines the shared helpers used here.
const Account=(()=>{
const S={
en:{list:"Problems",lessons:"Lessons",tests:"Tests",login:"Log in",register:"Register",logout:"Log out",board:"Leaderboard",email:"Email",password:"Password (at least 8 characters)",name:"Username (3–20 Latin letters, digits or _)",
have:"I have an account",none:"Create a new account",off:"Accounts are not connected yet. Add your Supabase values to config.js.",down:"Could not reach the server. Check your internet connection and try again.",
taken:"That username may already be taken. Try another.",bad:"Wrong email or password.",mail:"Check your email to confirm the account, then log in.",hi:"You are logged in as",player:"Player",pts:"Points",solved:"Solved",empty:"No scores yet. Solve a question to take first place.",note:"Explanation questions are self-checked, so they give no points."},
ka:{list:"ამოცანები",lessons:"გაკვეთილები",tests:"ტესტები",login:"შესვლა",register:"რეგისტრაცია",logout:"გასვლა",board:"რეიტინგი",email:"ელფოსტა",password:"პაროლი (მინიმუმ 8 სიმბოლო)",name:"მომხმარებლის სახელი (3–20 ლათინური ასო, ციფრი ან _)",
have:"უკვე მაქვს ანგარიში",none:"ახალი ანგარიშის შექმნა",off:"ანგარიშები ჯერ არ არის დაკავშირებული. ჩაწერეთ Supabase-ის მონაცემები config.js ფაილში.",down:"სერვერთან დაკავშირება ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.",
taken:"ეს სახელი შესაძლოა დაკავებულია. სცადეთ სხვა.",bad:"ელფოსტა ან პაროლი არასწორია.",mail:"დაადასტურეთ ანგარიში ელფოსტიდან და შემდეგ შედით.",hi:"შესული ხართ როგორც",player:"მოთამაშე",pts:"ქულა",solved:"ამოხსნილი",empty:"ქულები ჯერ არ არის. ამოხსენით ამოცანა და დაიკავეთ პირველი ადგილი.",note:"ახსნის ტიპის ამოცანებს თავად ამოწმებთ, ამიტომ ქულას არ იძლევა."}};
const w=k=>S[lang][k];
const db=(CONFIG.url&&CONFIG.key&&window.supabase)?window.supabase.createClient(CONFIG.url,CONFIG.key):null;
let user=null;
const name=()=>user?.user_metadata?.username||user?.email;

function bar(){
  const link=(to,label,cls="")=>`<a href="#${to}"${cls?` class="${cls}"`:""}${location.hash==="#"+to||(to==="problems"&&current())?' aria-current="page"':""}>${label}</a>`;
  document.getElementById("score").textContent=`${points()} ${t("pts")}`;
  document.getElementById("account").innerHTML=link("problems",w("list"))+`<a href="lessons.html">${w("lessons")}</a><a href="tests.html">${w("tests")}</a>`+link("leaderboard",w("board"))+`<span>${points()} ${t("pts")}</span>`+
    (user?link("login",esc(name())):link("login",w("login"))+link("register",w("register"),"join"));
}
async function setUser(next){
  if((next?.id)===(user?.id))return;
  user=next;
  progressKey=user?"px-progress-"+user.id:"px-progress";
  progress=load(progressKey,{});
  if(user){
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
function form(){
  if(user){
    app.innerHTML=`<h1>${esc(name())}</h1><p class="soft">${w("hi")} ${esc(user.email)}</p><p class="statement">${points()} ${t("pts")}</p><button type="button" class="btn" id="out">${w("logout")}</button>`;
    document.getElementById("out").onclick=async()=>{await db.auth.signOut();location.hash="problems"};
    return;
  }
  const reg=location.hash==="#register", mode=reg?"register":"login";
  app.innerHTML=`<h1>${w(mode)}</h1>${db?"":`<p class="bad">${w("off")}</p>`}
  <form id="auth">
   ${reg?`<label>${w("name")}<input name="username" required pattern="[A-Za-z0-9_]{3,20}" autocomplete="username"></label>`:""}
   <label>${w("email")}<input name="email" type="email" required autocomplete="email"></label>
   <label>${w("password")}<input name="password" type="password" required minlength="8" autocomplete="${reg?"new":"current"}-password"></label>
   <button class="btn"${db?"":" disabled"}>${w(mode)}</button>
  </form>
  <p class="result" id="msg" role="status"></p>
  <a id="swap" href="#${reg?"login":"register"}">${w(reg?"have":"none")}</a>`;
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
      else location.hash="problems";
    }catch{msg.textContent=w("down")}
    btn.disabled=false;
  };
}
async function board(){
  app.innerHTML=`<h1>${w("board")}</h1><p class="soft">${w("note")}</p><div id="board">${db?"…":`<p>${w("off")}</p>`}</div>`;
  if(!db)return;
  const {data,error}=await db.rpc("leaderboard");
  const box=document.getElementById("board");
  if(!box)return;
  box.innerHTML=error?`<p class="bad">${w("down")}</p>`:!data.length?`<p>${w("empty")}</p>`:
    `<table><thead><tr><th>#</th><th>${w("player")}</th><th>${w("solved")}</th><th>${w("pts")}</th></tr></thead><tbody>${data.map((r,i)=>`<tr${r.username===user?.user_metadata?.username?' class="me"':""}><td>${i+1}</td><td>${esc(r.username)}</td><td>${r.solved}</td><td>${r.points}</td></tr>`).join("")}</tbody></table>`;
}
return{
  bar,
  isPage:()=>["#login","#register","#leaderboard"].includes(location.hash),
  get loggedIn(){return !!user},
  // Returns true when this address belongs to an account page.
  page(){if(location.hash==="#login"||location.hash==="#register"){form();return true}if(location.hash==="#leaderboard"){board();return true}return false},
  async check(id,answer){
    const {data,error}=await db.rpc("submit_answer",{p_id:id,p_answer:String(answer)});
    if(error)throw new Error(w("down"));
    return data;
  },
  init(){if(db)db.auth.onAuthStateChange((_,session)=>setTimeout(()=>setUser(session?.user||null)))}
};
})();
