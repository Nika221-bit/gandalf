// Shared by the two pages for the Georgian exams: tests.js (tests) and lessons.js (lessons).
// Subjects with "mc" follow the structure of the 2026 exam papers: "mc" multiple-choice questions
// worth 1 point, then harder problems with a typed answer worth "open" points each.
// The others have 25 questions. "about" says how our test differs from the real exam.
// "skip" holds topics and questions outside the 2026 exam programme; the problems page still has them.
// Language: the choice is shared with the problems page. Georgian is the default here, because the exams are in Georgian.
let lang=load("px-lang","ka");
const say=(ka,en)=>lang==="en"&&en!==undefined?en:ka;
const q=p=>lang==="en"&&p.en||p.ka; // [topic, question, hint, explanation, options]
const ids=(prefix,...n)=>n.map(x=>prefix+x);
const SUBJECTS={
georgian:{name:["ქართული ენა და ლიტერატურა","Georgian language and literature"],min:25,about:["ტესტი ამოწმებს ლიტერატურის, გრამატიკისა და ლექსიკის ცოდნას. ნამდვილ გამოცდაზე ტექსტის რედაქტირება, წაკითხული ტექსტის გააზრება და თემის წერაა, რასაც ეს ტესტი ვერ შეამოწმებს.",
  "The test checks literature, grammar and vocabulary, and its questions are in Georgian. The real exam has text correction, reading comprehension and an essay, which this test can't check."]},
math:{name:["მათემატიკა","Math"],min:180,mc:37,open:[3,3,4,4],skip:["წარმოებული","ინტეგრალი","ზღვარი","მატრიცები და კომპლექსური რიცხვები"],
  about:["სტრუქტურა 2026 წლის ვარიანტს მიჰყვება: 37 არჩევითი კითხვა და 4 ამოცანა, სულ 51 ქულა. გამოცდაზე ბოლო 4 ამოცანას სრული ამოხსნა სჭირდება, აქ კი მხოლოდ პასუხი მოწმდება.",
  "The structure follows the 2026 paper: 37 multiple-choice questions and 4 problems, 51 points in total. In the exam the last 4 problems need a full solution, but here only the answer is checked."]},
englishExam:{name:["ინგლისური ენა","English"],min:100,ready:ENGLISH_EXAMS.length,
  about:["ტესტში ხუთი ნაწილია: ორი ტექსტის გაგებაზე, სიტყვების ჩასმა, ტექსტის შევსება და დიალოგი. გამოცდაზე ამას ემატება მოსმენა და 120–170-სიტყვიანი ესე.",
  "The test has five parts: two on reading, a word bank, gap filling and a dialogue. The exam also has listening and an essay of 120–170 words."]},
english:{name:["ინგლისური: გრამატიკა და ლექსიკა","English: grammar and vocabulary"],min:25,skip:PROBLEMS.filter(p=>/^If (I had known|he had left)/.test(p.en?.[1])).map(p=>p.id),about:["მოკლე სავარჯიშო ტესტი ცალკეულ წინადადებებზე.",
  "A short practice test with separate sentences."]},
history:{name:["ისტორია","History"],min:90,mc:35,inOrder:["ძველი სამყარო","შუა საუკუნეები","ახალი ისტორია","XIX საუკუნე","მსოფლიო ომები","XX საუკუნე","საქართველოს ისტორია"],
  skip:["მეცნიერება და კულტურა",...ids("hist-",1,22,34,38,50,96,97,100,102,124,127,128,129,134,135,138,139,150,158,161,162,163,174,182,183,184,192,197,198,199)],
  about:["გამოცდის მსგავსად ტესტში 35 არჩევითი კითხვაა. გამოცდაზე ამას ემატება რუკა, ისტორიული ანალიზი და წყაროზე მუშაობა.",
  "Like the exam, the test has 35 multiple-choice questions. The exam also has a map, historical analysis and work with sources."]},
physics:{name:["ფიზიკა","Physics"],min:150,mc:35,open:[3,5,5,5],skip:["ატომი და ბირთვი",...ids("phys-",64,107,154,172)],
  about:["35 არჩევითი კითხვა და 4 ამოცანა, როგორც 2026 წლის ვარიანტში. გამოცდაზე არის შესაბამისობის ორი დავალებაც, ამოცანებს კი ამოხსნა სჭირდება. აქ მხოლოდ პასუხი მოწმდება.",
  "35 multiple-choice questions and 4 problems, as in the 2026 paper. The exam also has two matching tasks, and its problems need a solution. Here only the answer is checked."]},
chemistry:{name:["ქიმია","Chemistry"],min:120,mc:30,open:[3,3,4,4],
  about:["30 არჩევითი კითხვა, როგორც 2026 წლის ვარიანტში, და 4 ამოცანა. გამოცდაზე 10 ღია დავალებაა, მათ შორის რეაქციების ტოლობები და ნაერთების დასახელება.",
  "30 multiple-choice questions, as in the 2026 paper, and 4 problems. The exam has 10 open tasks, including chemical equations and naming compounds."]}
};
// The first questions of each subject have titles of their own. These are the topics they belong to.
const TOPICS={"math-1":"წრფივი განტოლებები","math-2":"არითმეტიკული პროგრესია","math-3":"კვადრატული განტოლებები","math-4":"ალბათობა","math-5":"წარმოებული","math-6":"გაყოფადობა","math-7":"პლანიმეტრია",
"phys-1":"თანაბარი მოძრაობა","phys-2":"ძალები","phys-3":"ელექტრული დენი","phys-4":"თავისუფალი ვარდნა","phys-5":"მუშაობა და ენერგია","phys-6":"ელექტრული წრედები","phys-7":"ფიზიკის ცნებები",
"chem-1":"ელემენტების სიმბოლოები","chem-2":"მოლური მასა","chem-3":"მჟავები და ფუძეები","chem-4":"რეაქციის გათანაბრება","chem-5":"მოლი","chem-6":"მჟავები და ფუძეები","chem-7":"ნივთიერებები და რეაქციები",
"hist-1":"XX საუკუნე","hist-2":"ძველი სამყარო","hist-3":"საქართველოს ისტორია","hist-4":"შუა საუკუნეები","hist-5":"შუა საუკუნეები","hist-6":"შუა საუკუნეები","hist-7":"საქართველოს ისტორია"};
const LETTERS=["ა","ბ","გ","დ"], LATIN=[..."ABCDEFGHIJKLMN"];
const byId=Object.fromEntries(PROBLEMS.map(p=>[p.id,p]));
const topic=p=>TOPICS[p.base||p.id]||p.ka[0]; // the Georgian name is also the key
const topicName=ka=>say(ka,TOPIC_EN[ka]);
// "40%" and "70°" have no space, "5 კგ" does.
const sign=p=>p.unit?say(p.unit[1],p.unit[0]):"";
const unit=p=>p.unit?(/^[%°]$/.test(p.unit[1])?"":" ")+sign(p):"";

const letters=p=>p.subject==="englishExam"?LATIN:say(LETTERS,LATIN);
const passage=p=>esc(p.text).replace(p.gap||"\0",`<mark>${p.gap}</mark>`);
function fraction(n){for(let d=2;d<100;d++)if(Math.abs(n*d-Math.round(n*d))<1e-9)return [Math.round(n*d),d]}
function right(p,a){
  if(a===undefined||a==="")return false;
  const given=p.type==="mc"?a:p.type==="text"?norm(a):parse(a);
  return p.type==="text"?[...(p.en?.[4]||[]),...p.ka[4]].some(x=>norm(x)===given):isRight(p,given);
}
function shown(p,a){
  if(a===undefined||a==="")return say("უპასუხოდ","no answer");
  return p.type==="mc"?`${letters(p)[a]}${q(p)[4][a]===letters(p)[a]?"":") "+q(p)[4][a]}`:a+unit(p);
}
function answer(p){
  if(p.type==="mc")return shown(p,p.ans);
  if(p.type==="text")return (lang==="ka"&&p.subject!=="english"&&[...p.ka[4],...(p.en?.[4]||[])].find(x=>/[ა-ჰ]/.test(x)))||[...(p.en?.[4]||[]),...p.ka[4]][0];
  if(p.subject==="math"&&Math.abs(p.ans*1000-Math.round(p.ans*1000))>1e-6&&fraction(p.ans))return fraction(p.ans).join("/").replace("-","−")+unit(p); // 5/6, not 0.833
  const n=Math.round(p.ans*1000)/1000;
  return String(n).replace("-","−")+unit(p);
}
// The EN / ქა buttons and the words that stand in the HTML itself (data-ka, data-en).
function translatePage(){
  document.documentElement.lang=lang;themeLabel();
  document.querySelectorAll("[data-en]").forEach(e=>e.textContent=say(e.dataset.ka,e.dataset.en));
  document.querySelectorAll("[data-label]").forEach(e=>{e.dataset.labelKa??=e.getAttribute("aria-label");e.setAttribute("aria-label",say(e.dataset.labelKa,e.dataset.label))});
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang));
}
document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{lang=b.dataset.lang;save("px-lang",lang);render()});
