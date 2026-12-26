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
// books/list.js
// The books on the Books page. Only works that are free to use: the author died more than 70 years ago (the copyright term in Georgia), or the text is old.
// Death years were checked on Wikidata and Wikipedia. Texts whose Wikisource copy is not complete open at the National Library instead.
// A line is "title", "title > the page's name on Wikisource" or "title @ the document's code in the National Library".
// A "~" at the start means that a play is in verse.
const LIB="https://www.nplg.gov.ge/greenstone3/halftone-library/collection/";
const KINDS={poem:["პოემები","Long poems"],prose:["მოთხრობები და რომანები","Stories and novels"],play:["პიესები","Plays"],other:["წერილები, მოგონებები და სხვა","Essays, memoirs and other works"]};
const PARTS={exam:["გამოცდისთვის","For the exam"],old:["ძველი მწერლობა","Old literature"],c19:["XIX საუკუნე","19th century"],c20:["XX საუკუნე","20th century"]};
// id: [Georgian name, English name, years, part, works, the category of short poems on Wikisource]
const AUTHORS={
shushaniki:["იაკობ ცურტაველი","Iakob Tsurtaveli","V საუკუნე|5th century","old",{prose:`შუშანიკის წამება`}],
sabanisdze:["იოანე საბანისძე","Ioane Sabanisdze","VIII საუკუნე|8th century","old",{prose:`აბო თბილელის წამება @ HASHfd4a34ff8a640e8122367f`}],
merchule:["გიორგი მერჩულე","Giorgi Merchule","X საუკუნე|10th century","old",{prose:`გრიგოლ ხანძთელის ცხოვრება @ HASH1985d0536548151e9ef147`}],
zarzmeli:["ბასილი ზარზმელი","Basili Zarzmeli","X საუკუნე|10th century","old",{prose:`სერაპიონ ზარზმელის ცხოვრება @ HASH0184255c5c2efd5ecc396a03`}],
zosime:["იოანე-ზოსიმე","Ioane-Zosime","X საუკუნე|10th century","old",{other:`ქებაჲ და დიდებაჲ ქართულისა ენისაჲ @ HASH01f18218350ad0ffbab2824a`}],
unknown:["უცნობი ავტორები","Unknown authors","V–XVII საუკუნეები|5th–17th centuries","old",{prose:`ევსტათი მცხეთელის წამება @ HASH01a1eac49c1d1920c64381ac
აბიბოს ნეკრესელის წამება @ HASH015a11139ce38606237ebf87
ცხრა კოლაელი ყრმის წამება @ HASH2e72c8f0dab02f1b7bb65f
წმინდა ნინოს ცხოვრება @ HASHa267ca467de0ec0319aef8
სიბრძნე ბალაჰვარისი @ HASH01736da9abfe6ef18e97ba10
რუსუდანიანი @ HASH071ead0b52f4b3b943883b`}],
chronicles:["„ქართლის ცხოვრება“","The Georgian Chronicles","XI–XIII საუკუნეები|11th–13th centuries","old",{other:`ცხოვრება ვახტანგ გორგასლისა
ცხოვრება მეფეთ-მეფისა დავითისა
ცხოვრება მეფეთ-მეფისა თამარისი`}],
davit:["დავით აღმაშენებელი","David the Builder","1073–1125","old",{poem:`გალობანი სინანულისანი`}],
khoneli:["მოსე ხონელი","Mose Khoneli","XII საუკუნე|12th century","old",{prose:`ამირანდარეჯანიანი @ HASH36cec7faef6b7caca99a19`}],
tmogveli:["სარგის თმოგველი","Sargis Tmogveli","XII საუკუნე|12th century","old",{prose:`ვისრამიანი @ HASH0129eec385de2763c8ddc330`}],
shavteli:["იოანე შავთელი","Ioane Shavteli","XII–XIII საუკუნეები|12th–13th centuries","old",{poem:`აბდულმესიანი @ HASH05c6b552df1528b58b0e39
გალობანი ვარძიისა ღმრთისმშობლისანი @ HASH01b31dbafa7910fec47ea886`}],
chakhrukhadze:["ჩახრუხაძე","Chakhrukhadze","XII–XIII საუკუნეები|12th–13th centuries","old",{poem:`თამარიანი @ HASH4aa753a883e4328caa10c4`}],
rustaveli:["შოთა რუსთაველი","Shota Rustaveli","XII–XIII საუკუნეები|12th–13th centuries","old",{poem:`ვეფხისტყაოსანი @ HASH0133e8dd856f5dc71fbe51ca`}],
teimuraz:["თეიმურაზ I","Teimuraz I","1589–1663","old",{poem:`წამება ქეთევან დედოფლისა @ HASHb5f9f6cfc4576ef94a384d
ვარდბულბულიანი @ HASH413fb28c0ff230257e23db
ლეილმაჯნუნიანი @ HASH01dc780756167804c96cd951
მაჯამა @ HASH01f616f2b7ad4eb464683ff5
შედარება გაზაფხულისა და შემოდგომისა @ HASH8ca55cf68f962836954cc9
სოფლის სამდურავი @ HASH6d4ef3545106c245cf2972`}],
tsitsishvili:["ნოდარ ციციშვილი","Nodar Tsitsishvili","გარდ. 1658|died 1658","old",{poem:`ბარამგურიანი @ HASHa822c9676b9d2eb5b34f90`}],
tbileli:["იოსებ თბილელი","Ioseb Tbileli","1620–1688","old",{poem:`დიდმოურავიანი @ HASH3c1f0e07b5a74ef3109e56`}],
archil:["არჩილ II","Archil II","1647–1713","old",{poem:`გაბაასება თეიმურაზისა და რუსთველისა @ HASH01a6e4e595d33a46fa5a4386
გაბაასება კაცისა და სოფლისა @ HASH2ffbb4405bf0fbda988150
საქართველოს ზნეობანი @ HASH014fe85dc756dc25ee3d3a65`}],
saba:["სულხან-საბა ორბელიანი","Sulkhan-Saba Orbeliani","1658–1725","old",{prose:`სიბრძნე სიცრუისა @ HASHbb3e7eb0cdcbbb8d231355`,other:`მოგზაურობა ევროპაში`}],
vakhtang:["ვახტანგ VI","Vakhtang VI","1675–1737","old",{poem:`სალბუნად გულისა @ HASH51ee39a833f4b04b3558f2
კაეშანი @ HASH52ffec8e0975d99efd06a3`}],
teimuraz2:["თეიმურაზ II","Teimuraz II","1700–1762","old",{poem:`ხილთა ქება
სარკე თქმულთა ანუ დღისა და ღამის გაბაასება @ HASH8c8a3e0a894b08e9ef3898
ქება სრისა @ HASH0188e8e8f508fc5d7418b01a
გაბაასება რუსთველთან @ HASHbb638e9f41d2d02732435d`}],
besiki:["ბესიკი","Besiki","1750–1791","old",{poem:`რუხის ბრძოლა
ასპინძისათვის @ HASH4d5493ac3fa5d771739bd2
ტანო ტატანო @ HASHc3ebfd24e65d0a8aa1c9a6
სევდის ბაღს შეველ @ HASH7a07098ed519037a9bc44d
ცრემლთა ისხარნი @ HASH863629cafcc8c6b61187cd
შავნი შაშვნი @ HASH01d3f570c99361944a03d214`}],
guramishvili:["დავით გურამიშვილი","Davit Guramishvili","1705–1792","old",{poem:`დავითიანი @ HASH014ec2923e9c30b61f3a33cf
სწავლა მოსწავლეთა`}],
folk:["ხალხური","Folk poetry","ზეპირსიტყვიერება|oral tradition","old",{poem:`ლექსი ვეფხვისა და მოყმისა`}],

achavchavadze:["ალექსანდრე ჭავჭავაძე","Alexander Chavchavadze","1786–1846","c19",{},"ალექსანდრე ჭავჭავაძის ლექსები"],
razmadze:["სოლომონ რაზმაძე","Solomon Razmadze","1797–1860","c19",{},"სოლომონ რაზმაძის ლექსები"],
aorbeliani:["ალექსანდრე ორბელიანი","Alexander Orbeliani","1802–1869","c19",{prose:`უმანკო სისხლი`,other:`ვაი საქართველოვ
ჭეშმარიტი სიყვარული
ასპინძის ომი 1770-სა
დაღისტანიდგან ლეკების გამოსვლა და სხვა ამბები
სიტყვა მამულის ტრაპესზედ
მოგონება > მოგონება (ალექსანდრე ორბელიანი)`},"ალექსანდრე ორბელიანის ლექსები"],
grigol:["გრიგოლ ორბელიანი","Grigol Orbeliani","1804–1883","c19",{poem:`სადღეგრძელო ანუ ომის შემდგომ ღამე ლხინი @ HASH018a5135677be74b95dbbbbe`},"გრიგოლ ორბელიანის ლექსები"],
vorbeliani:["ვახტანგ ორბელიანი","Vakhtang Orbeliani","1812–1890","c19",{poem:`იმედი @ HASH0176ea4c8866ee8e0204b1c8
ორი შენობა @ HASH14a28cc8457f661690d18c
ორი სიზმარი @ HASH14b46bae991a95949d138c`}],
geristavi:["გიორგი ერისთავი","Giorgi Eristavi","1813–1864","c19",{play:`გაყრა @ HASHe27e5ea7f2814b6fa245b2
დავა @ HASHd39dca11074a7c878e9289
ძუნწი @ HASH1f2ac49645dd195e0f23f1`}],
machabeli:["დავით მაჩაბელი","Davit Machabeli","1814–1873","c19",{},"დავით მაჩაბლის ლექსები"],
ardaziani:["ლავრენტი არდაზიანი","Lavrenti Ardaziani","1815–1870","c19",{prose:`სოლომონ ისაკიჩ მეჯღანუაშვილი`}],
baratashvili:["ნიკოლოზ ბარათაშვილი","Nikoloz Baratashvili","1817–1845","c19",{poem:`ბედი ქართლისა`},"ნიკოლოზ ბარათაშვილის ლექსები"],
reristavi:["რაფიელ ერისთავი","Rapiel Eristavi","1824–1901","c19",{poem:`სამშობლო ხევსურისა @ HASH01738eb2e29a3c1e13daa8b3
სესიას ფიქრები @ HASH01facfbc98649e74cb65d354
ტეტიას მოთქმა @ HASH010a29a5a301f2e601a2e29c
ნეტა რას სტირი, დედილო @ HASH01e1b88eaec62b9c57fd2b60`}],
chonkadze:["დანიელ ჭონქაძე","Daniel Chonkadze","1830–1860","c19",{prose:`სურამის ციხე`}],
gurieli:["მამია გურიელი","Mamia Gurieli","1836–1891","c19",{},"მამია გურიელის ლექსები"],
ilia:["ილია ჭავჭავაძე","Ilia Chavchavadze","1837–1907","c19",{poem:`აჩრდილი
განდეგილი
მეფე დიმიტრი თავდადებული
ქართვლის დედა
რამდენიმე სურათი ანუ ეპიზოდი ყაჩაღის ცხოვრებიდამ`,prose:`კაცია-ადამიანი?!
ოთარაანთ ქვრივი
გლახის ნაამბობი
სარჩობელაზედ`,other:`მგზავრის წერილები
ქვათა ღაღადი @ HASH0125f6aac33f8c684317989e`},"ილია ჭავჭავაძის ლექსები"],
purtseladze:["ანტონ ფურცელაძე","Anton Purtseladze","1839–1913","c19",{prose:`მართა
ქიტესა`}],
akaki:["აკაკი წერეთელი","Akaki Tsereteli","1840–1915","c19",{poem:`გამზრდელი @ HASH01672861a9c52090e8b4df37
თორნიკე ერისთავი
ნათელა`,play:`~თამარ ცბიერი
~პატარა კახი`,prose:`ბაში-აჩუკი
ყვითელი სანთელი
კუდაბზიკეთი
დათუნა გოცირიძე
მესარკე
მამალი რას ყივის`,other:`ჩემი თავგადასავალი @ HASH0150f2e5e61149c9bb2a996c
პატრიოტის აღსარება`},"აკაკი წერეთლის ლექსები"],
gogebashvili:["იაკობ გოგებაშვილი","Iakob Gogebashvili","1840–1912","c19",{prose:`იავნანამ რა ჰქმნა? @ HASH2dc3d83999dda5149aa746
ერეკლე მეფე და ინგილო ქალი
ცოტნე დადიანი
ცხრა ძმანი ხერხეულიძენი`,other:`ასპინძის ომი
ბიბლიური ისტორია`}],
gtsereteli:["გიორგი წერეთელი","Giorgi Tsereteli","1842–1900","c19",{prose:`პირველი ნაბიჯი @ HASH5178c6324f820caeb8637b
მამიდა ასმათი @ HASH35112f81d0da38b91ac72d
რუხი მგელი @ HASH01d3c48de7ce481851b77394`}],
kazbegi:["ალექსანდრე ყაზბეგი","Alexander Kazbegi","1848–1893","c19",{prose:`ხევისბერი გოჩა > ხევის ბერი გოჩა
ელისო
ელგუჯა
მოძღვარი @ HASH43e8469a1c8ea190852d1e
მამის მკვლელი`,other:`ნამწყემსარის მოგონებანი`}],
davitashvili:["იოსებ დავითაშვილი","Ioseb Davitashvili","1850–1887","c19",{},"იოსებ დავითაშვილის ლექსები"],
gabashvili:["ეკატერინე გაბაშვილი","Ekaterine Gabashvili","1851–1938","c19",{prose:`მაგდანას ლურჯა
კონა
თინას ლეკური
რომანი დიდ-ხევაში
ორ-ენა და ქუჩე
ღვინია გადაიჩეხა
უსინათლო ლექსო
გამარჯვებული ნიკო
მშიერაძის ოჯახი
სურათი
ბაირახტარი > ბაიარახტარი
ხატაური ჩემია!
როგორ მიეგება სვიმონიკა ახალწელიწადს
„სამშობლო ხევსურისამ“ რა ჰქმნა > ''სამშობლო ხევსურისამ'' რა ჰქმნა`}],
mgaloblishvili:["სოფრომ მგალობლიშვილი","Soprom Mgaloblishvili","1851–1925","c19",{prose:`დემეტრეს სახლობა @ HASH11446ecd57ef5a31af9bd1
ღამის მეხრე ცეცო @ HASH0198762046ce20ce38861ed8
ყაყიტას ქურდი @ HASH705022692091cca9696736`}],
lomouri:["ნიკო ლომოური","Niko Lomouri","1852–1915","c19",{prose:`ქაჯანა @ HASHb5991f359371b6ae133d03
ალი
ბედი უბედურთა
გიგო ღრუბელაშვილი
პაწია მეგობრები
ყოველის მხრიდან`}],
tsagareli:["ავქსენტი ცაგარელი","Avksenti Tsagareli","1857–1902","c19",{play:`ხანუმა
რაც გინახავს, ვეღარ ნახავ`,other:`მოგონებანი`}],
ninoshvili:["ეგნატე ნინოშვილი","Egnate Ninoshvili","1859–1894","c19",{prose:`გოგია უიშვილი
ქრისტინე
პალიასტომის ტბა
ჩვენი ქვეყნის რაინდი
განკარგულება
პარტახი
მოსე მწერალი
სიმონა
ჯანყი გურიაში`}],
vazha:["ვაჟა-ფშაველა","Vazha-Pshavela","1861–1915","c19",{poem:`ალუდა ქეთელაური
ბახტრიონი
გოგოთურ და აფშინა
სტუმარ-მასპინძელი
გველის მჭამელი
ეთერი
კოპალა
მოხუცის ნათქვამი
ძაღლიკა ხიმიკაური
ხის ბეჭი
უიღბლო იღბლიანი
ქართული ქორწილი
ღილა და კვირისა
ჰაოს და ქართლოს
ცოლი ანუ ჩემი თავგადასავალი`,prose:`შვლის ნუკრის ნაამბობი
ამოდის, ნათდება!
ია
ხმელი წიფელი
ფესვები
მთის წყარო
მთანი მაღალნი
ქუჩი
ჩხიკვთა ქორწილი
არწივი > არწივი (1904)
სათაგური
ტრედები
სვავი > სვავი (ვაჟა-ფშაველა)
როგორ გაჩნდენ ბუები ქვეყანაზედ?
ცრუპენტელა აღმზრდელი
ქუდოვანი
გასამართლებული ჩიბუხი
ბათურის ხმალი
კლდემ მხოლოდ ერთხელ სთქვა
შობის წინა ღამე ტყეში
დათვი
შალვას ნანახი ხატი
ამირანის ხმალი
ჩვენი მამალი
წიფლისჩიტა
ორი ამბავი მეფე ერეკლეზე მთაში დარჩენილი
ხოლერამ მიშველა
ძაღლმა ციკანი მოიგო
ჟოლი
ყორანი
პაპას მსოფლიო ფიქრები
ოჰ, რა კარგი ხარ, ოცნებავ ტკბილო!
ოცნება
ორაგულის ცხოვრება
ნაპრალნი
ნადირთა პატრონი
მწყერი
მუცელა
მგელი > მგელი (ვაჟა-ფშაველა)
წისქვილი > წისქვილი (ვაჟა-ფშაველა)
სიზმარი ობლისა
პატარა მწყემსის ფიქრები`,play:`მოკვეთილი`,other:`კოსმოპოლიტიზმი და პატრიოტიზმი
ბუნების მგოსნები`},"ვაჟა-ფშაველას ლექსები"],
kldiashvili:["დავით კლდიაშვილი","Davit Kldiashvili","1862–1931","c19",{prose:`სამანიშვილის დედინაცვალი
სოლომან მორბელაძე
ქამუშაძის გაჭირვება
მსხვერპლი
მიქელა
ბაკულას ღორები
როსტომ მანველიძე
მრევლში
შერისხვა`,play:`დარისპანის გასაჭირი
ირინეს ბედნიერება
უბედურება`}],

barnovi:["ვასილ ბარნოვი","Vasil Barnovi","1856–1934","c20",{prose:`მიმქრალი შარავანდედი
ტრფობა წამებული
ისნის ცისკარი
თებერას დანიშნული
გველის ზეიმი
ტკბილი დუდუკი
ფარჩის ახალუხი
მსახური ეკლესიისა
ყვავილებში
უძღები
ალუჩა
დედა
ვაშლები
ლერწამი რხეული
მრუდე მსხალი
სოვდაგარი
სოკო, სოკო!
დაეწაფა სურვილით
აამოძრავა კაპიტალი
საფლავის ქვაზე
ქალაქში`}],
shio:["შიო მღვიმელი","Shio Mghvimeli","1866–1933","c20",{},"შიო მღვიმელის ლექსები"],
bachana:["ბაჩანა (ნიკო რაზიკაშვილი)","Bachana (Niko Razikashvili)","1866–1928","c20",{poem:`ვინა ჰთქვა საქართველოზე @ HASH2b5e81cdc43acd0ef4d1ee
დილა მთაში @ HASH01432d4e04075bc4a6de309e
დაბარებული @ HASH01984b9be3acc990caea0561`}],
aragvispireli:["შიო არაგვისპირელი","Shio Aragvispireli","1867–1926","c20",{prose:`გაბზარული გული
მიწაა
ჩემი ბრალი არ არის, ღმერთო
და-ძმა
ადე, ჩამოვიდა
ჩემო შვინდავ
ყველაი დავკარგე
ახალწლის ღამეს
ის > ის (მოთხრობა)`}],
megreli:["დუტუ მეგრელი","Dutu Megreli","1867–1938","c20",{prose:`ქინაქინა
პატარა ქველმოქმედი`},"დუტუ მეგრელის ლექსები"],
khoshtaria:["ანასტასია ერისთავ-ხოშტარია","Anastasia Eristavi-Khoshtaria","1868–1951","c20",{prose:`ბედის ტრიალი @ HASH01ef7b56797cffcee36e7af5`}],
trazikashvili:["თედო რაზიკაშვილი","Tedo Razikashvili","1869–1922","c20",{prose:`მარიამა კამეჩი
მონადირე
ფითრი
გუგული
გაზაფხული > გაზაფხული (თედო რაზიკაშვილი)
სვავი > სვავი (თედო რაზიკაშვილი)`}],
uiaragho:["უიარაღო (კონდრატე თათარიშვილი)","Uiaragho (Kondrate Tatarishvili)","1872–1929","c20",{prose:`მამელუკი @ HASH7bd92cf936e3f534cfdd04`}],
evdoshvili:["იროდიონ ევდოშვილი","Irodion Evdoshvili","1873–1916","c20",{},"იროდიონ ევდოშვილის ლექსები"],
lomtatidze:["ჭოლა ლომთათიძე","Chola Lomtatidze","1879–1915","c20",{prose:`აღსარება
თეთრი ღამე @ HASH014b732f7ee1dafb835370bb
სახრჩობელის წინაშე @ HASH01b35917864a6e3753b4d070
უბის წიგნიდან @ HASH01cb162f2ad33691f1d74cc7`}],
nlortkipanidze:["ნიკო ლორთქიფანიძე","Niko Lortkipanidze","1880–1944","c20",{prose:`შელოცვა რადიოთი @ saskolo/HASHc5a087e995be563d017009
მრისხანე ბატონი @ HASH016dc937079a6aca942c9d5c
დანგრეული ბუდეები @ HASH01b48c9a98918e9b4a5fc623
ქედუხრელნი @ HASHdb96cbc3cbc2c79e38fdea
თავსაფრიანი დედაკაცი @ HASH01a4e17098a32af3ab76e0d6
რაინდები @ HASHda527fc42291eb91608685
დადიანის ასული და მათხოვარი @ HASH01688c54efe347d8e19d5b97
ტრაგედია უგმიროთ @ HASH8e16b86ef80746b4b28726
ბუმბერაზი
ბოროტმოქმედნი
ბებრები
გლეხის მოსახლეობა იმერეთში`}],
chkhikvadze:["ნოე ჩხიკვაძე","Noe Chkhikvadze","1883–1920","c20",{},"ნოე ჩხიკვაძის ლექსები"],
kuchishvili:["გიორგი ქუჩიშვილი","Giorgi Kuchishvili","1886–1947","c20",{},"გიორგი ქუჩიშვილის ლექსები"],
gaprindashvili:["ვალერიან გაფრინდაშვილი","Valerian Gaprindashvili","1888–1941","c20",{},"ვალერიან გაფრინდაშვილის ლექსები"],
graneli:["ტერენტი გრანელი","Terenti Graneli","1897–1934","c20",{other:`სიკვდილის შემდეგ
გალაკტიონ ტაბიძის საღამოს გამო`},"ტერენტი გრანელის ლექსები"],
karmeli:["შალვა კარმელი","Shalva Karmeli","1899–1923","c20",{},"შალვა კარმელის ლექსები"],
sajaia:["ალექსანდრე საჯაია","Alexander Sajaia","1916–1944","c20",{},"ალექსანდრე საჯაიას ლექსები"],
dziguashvili:["გიორგი ძიგვაშვილი","Giorgi Dzigvashvili","1917–1942","c20",{},"გიორგი ძიგვაშვილის ლექსები"],
asatiani:["ლადო ასათიანი","Lado Asatiani","1917–1943","c20",{},"ლადო ასათიანის ლექსები"],
napetvaridze:["გიორგი ნაფეტვარიძე","Giorgi Napetvaridze","1919–1943","c20",{},"გიორგი ნაფეტვარიძის ლექსები"]
};
// Works on the 2027 exam programme (naec.ge). Short poems are named here because they have no line of their own above.
const EXAM={shushaniki:`შუშანიკის წამება`,sabanisdze:`აბო თბილელის წამება`,merchule:`გრიგოლ ხანძთელის ცხოვრება`,rustaveli:`ვეფხისტყაოსანი`,saba:`სიბრძნე სიცრუისა`,guramishvili:`დავითიანი`,
achavchavadze:`გოგჩა`,grigol:`თამარ მეფის სახე ბეთანიის ეკლესიაში
საღამო გამოსალმებისა
პასუხი შვილთა`,
baratashvili:`მერანი
ცისა ფერს > (ცისა ფერს, ლურჯსა ფერს...)
ფიქრნი მტკვრის პირას
შემოღამება მთაწმიდაზედ
ხმა იდუმალი
სულო ბოროტო > (სულო ბოროტო, ვინ მოგიხმო ჩემად წინამძღვრად...)
ვპოვე ტაძარი > (ვპოვე ტაძარი შესაფარი, უდაბნოდ მდგარი...)
არ უკიჟინო, სატრფოო > (არ უკიჟინო, სატრფოო, შენსა მგოსანსა გულის-თქმა...)
ბედი ქართლისა`,
ilia:`ბედნიერი ერი
ჩემო კალამო > ჩემო კალამო, ჩემო კარგო, რად გვინდა ტაში?
განდეგილი
აჩრდილი
კაცია-ადამიანი?!
მგზავრის წერილები
ოთარაანთ ქვრივი`,
akaki:`აღმართ-აღმართ
განთიადი
სულიკო
ქებათა-ქება
თორნიკე ერისთავი
გამზრდელი`,
kazbegi:`ხევისბერი გოჩა`,
vazha:`ჩემი ვედრება
რამ შემქმნა ადამიანად
კაი ყმა
იას უთხარით ტურფასა
ალუდა ქეთელაური
ბახტრიონი
სტუმარ-მასპინძელი
ამოდის, ნათდება!
კოსმოპოლიტიზმი და პატრიოტიზმი`,
kldiashvili:`სამანიშვილის დედინაცვალი`,nlortkipanidze:`შელოცვა რადიოთი`};
// On the programme, but not here.
const NOT_FREE=[["გალაკტიონ ტაბიძე","Galaktion Tabidze",2030],["გურამ რჩეულიშვილი","Guram Rcheulishvili",2031],["ლეო ქიაჩელი","Leo Kiacheli",2034],["გიორგი ლეონიძე","Giorgi Leonidze",2037],["პოლიკარპე კაკაბაძე","Polikarpe Kakabadze",2043],["კონსტანტინე გამსახურდია","Konstantine Gamsakhurdia",2046],["ჯემალ ქარჩხაძე","Jemal Karchkhadze",2069],["ანა კალანდაძე","Ana Kalandadze",2079],["გურამ დოჩანაშვილი","Guram Dochanashvili",2092]];
const UNSURE=[["მიხეილ ჯავახიშვილი","Mikheil Javakhishvili"],["ტიციან ტაბიძე","Titsian Tabidze"],["პაოლო იაშვილი","Paolo Iashvili"]];

// The lines above become works: {id, name, page or link, verse, by}. The id is used in the address and for the reading progress.
const WORKS={};
function readLine(line,by,kind){
  const [,tilde,name,sign,where]=line.match(/^(~?)(.+?)(?: ([>@]) (.+))?$/);
  const w={name,by,kind,verse:kind==="poem"||!!tilde};
  if(sign==="@")w.link=LIB+(where.includes("/")?where.replace("/","/document/"):"vertwo/document/"+where);else w.page=where||name;
  return w;
}
for(const [by,a] of Object.entries(AUTHORS)){
  AUTHORS[by]={id:by,ka:a[0],en:a[1],years:a[2].split("|"),part:a[3],verses:a[5],works:Object.entries(a[4]).flatMap(([kind,text])=>text.split("\n").map(l=>readLine(l,by,kind)))};
  for(const w of AUTHORS[by].works)if(w.page)WORKS[w.page]=w;
}
const PROGRAMME=Object.entries(EXAM).map(([by,text])=>[by,text.split("\n").map(l=>{
  const w=readLine(l,by,"poem");
  return AUTHORS[by].works.find(x=>x.name===w.name||x.page===w.page)||(WORKS[w.page]??=w);
})]);
// books/reader.js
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
// books.js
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
