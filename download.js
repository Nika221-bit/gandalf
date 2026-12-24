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
