// The lessons, one file per subject. A row is [title, options, text].
//   options: topics: practise with questions of these topics (only / not: filter by the question's text), or ids: exact questions
//            write: a writing exercise {task, points: checklist, sample: corrected text, min, max: words}
//   First sign of a line in the text:  # heading   - list item   = rule or formula   ? example   ! its solution   | table | row (first row: column names)
// Add new lessons only at the END of a file: the address of a lesson uses its number.
const LESSONS={};
const addLessons=(subject,rows)=>{LESSONS[subject]=rows.map(([title,o,text],i)=>({id:subject+"-"+(i+1),subject,n:i+1,title,text,...o}))};
// The English version, in the same order: [title, text, writing exercise]. Without a text the Georgian one is shown.
const translateLessons=(subject,rows)=>rows.forEach(([title,text,write],i)=>Object.assign(LESSONS[subject][i],{titleEn:title,textEn:text,writeEn:write}));
