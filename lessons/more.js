// Second part of the lessons: files ending in "-more". Each lesson brings its own practice questions,
// so they are not on the problems page or in the tests.
// A lesson: {ka:[title, text], en:[title, text], tasks:[...]} or, for writing, {ka, en, write, writeEn} (see add.js for the signs in a text).
// A task: [level 1-3, Georgian question, English question, answer, Georgian explanation, English explanation, unit]
//   answer: a number, or [options, correct one first], or {k:[Georgian options], e:[English options]}, or {t:[accepted words]}
//   An empty English question or explanation means that the Georgian one is shown.
// Add new lessons only at the END of a file: the address of a lesson uses its number.
const moreLessons=(subject,rows)=>rows.forEach(({ka,en=[],tasks,...o})=>{
  const list=LESSONS[subject], n=list.length+1, id=subject+"-"+n;
  list.push({id,subject,n,title:ka[0],text:ka[1],titleEn:en[0],textEn:en[1],...o,...tasks&&{tasks:tasks.map(([level,qKa,qEn,a,whyKa="",whyEn,unit],i)=>{
    const p={id:`les-${id}-${i+1}`,subject,level,ka:["",qKa,"",whyKa],en:["",qEn||qKa,"",whyEn||whyKa]};
    if(typeof a==="number")Object.assign(p,{type:"num",ans:a,tol:0.001});
    else if(a.t){p.type="text";p.ans=null;p.ka.push([]);p.en.push(a.t)}
    else{
      // Move the correct option to a fixed but varied place.
      const k=a.k||a, at=(n*3+i*7+(i>>1))%k.length, place=l=>{const x=[...l];[x[0],x[at]]=[x[at],x[0]];return x};
      p.type="mc";p.ans=at;p.ka.push(place(k));p.en.push(place(a.e||k));
    }
    if(unit)p.unit=[unit,UNITS[unit]];
    return p;
  })}});
});
// Third part: files ending in "-extra" make the lessons above longer. A row is lesson number: [Georgian text, English text]; it goes to the end of the lesson.
const longerLessons=(subject,rows)=>{for(const [n,[ka,en]] of Object.entries(rows)){const x=LESSONS[subject][n-1];x.text+="\n"+ka.trim();if(en&&x.textEn)x.textEn+="\n"+en.trim()}};
