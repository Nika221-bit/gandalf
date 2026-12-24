// Turns the short rows in math.js, physics.js, chemistry.js and history.js into full problems.
// Row: [topic, level, English question, Georgian question, answer, solution, unit]
//   answer: a number, or {c:[options, correct one first], k:[Georgian options]}, or {t:[accepted words]},
//           or {e:[points a good text covers], k:[Georgian points]}
//   solution: one text for both languages, or "English|Georgian"
// IMPORTANT: add new rows only at the END of a file. Saved scores depend on the order.
const UNITS={"km/h":"კმ/სთ","m/s":"მ/წმ","m/s²":"მ/წმ²",m:"მ",cm:"სმ",s:"წმ",h:"სთ",min:"წთ",N:"ნ",J:"ჯ",kJ:"კჯ",W:"ვტ",kWh:"კვტ·სთ",V:"ვ",A:"ა","Ω":"ომი",C:"კ","µC":"მკკ",Pa:"პა",kPa:"კპა",
kg:"კგ",g:"გ",L:"ლ",K:"K","°C":"°C","°":"°","%":"%",Hz:"ჰც",atm:"ატმ","kg·m/s":"კგ·მ/წმ","N/m":"ნ/მ","g/cm³":"გ/სმ³","g/mol":"გ/მოლი",mol:"მოლი","mol/L":"მოლი/ლ",GEL:"ლარი",D:"დპტრ",BC:"ძვ. წ.",km:"კმ",days:"დღე",MJ:"მჯ",mL:"მლ","N·m":"ნ·მ","µF":"მკფ","N/C":"ნ/კ"};
const ALL_TOPICS={}; // the "-more" files use the topics of the first file of their subject
function addQuestions(subject,topics,rows){
  topics=ALL_TOPICS[subject]=Object.assign(ALL_TOPICS[subject]||{},topics);
  const first=PROBLEMS.filter(p=>p.subject===subject).length+1;
  rows.forEach(([topic,level,en,ka,a,sol,unit],i)=>{
    const [tEn,tKa,hEn,hKa]=topics[topic], [sEn,sKa=sEn]=sol.split("|");
    const p={id:subject.replace("physics","phys").replace("chemistry","chem").replace("history","hist").replace("english","eng")+"-"+(first+i),subject,level,en:[tEn,en,hEn,sEn],ka:[tKa,ka,hKa,sKa]};
    if(typeof a==="number"){p.type="num";p.ans=a;p.tol=subject==="history"?0:0.001}
    else if(a.t){p.type="text";p.ans=null;p.en.push(a.t);p.ka.push([])}
    else if(a.e){p.type="essay";p.ans=null;p.en.push(a.e);p.ka.push(a.k)}
    else{
      // Move the correct option to a fixed but varied place.
      const at=(i*7+(i>>2))%a.c.length, place=o=>{const x=[...o];[x[0],x[at]]=[x[at],x[0]];return x};
      p.type="mc";p.ans=at;p.en.push(place(a.c));p.ka.push(place(a.k||a.c));
    }
    if(unit)p.unit=[unit,UNITS[unit]];
    PROBLEMS.push(p);
  });
}
