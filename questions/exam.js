// დამატებითი კითხვები ტესტების გვერდისთვის (tests.html): 2026 წლის საგამოცდო პროგრამების თემები.
// სტრიქონი: [თემა, სირთულე 1–3, კითხვა, [სწორი, არასწორი, არასწორი, არასწორი] ან რიცხვი, განმარტება, ერთეული]
// ახალი სტრიქონი დაამატეთ მხოლოდ ბოლოში.
const addExam=(subject,prefix,rows)=>rows.forEach(([topic,level,text,a,why="",unit],i)=>{
  const p={id:prefix+(i+1),subject,level,ka:[topic,text,"",why]};
  if(typeof a==="number")Object.assign(p,{type:"num",ans:a,tol:0.001},unit&&{unit:["",unit]});
  else{const at=(i*7+(i>>2))%4,o=[...a];[o[0],o[at]]=[o[at],o[0]];p.type="mc";p.ans=at;p.ka.push(o)}
  PROBLEMS.push(p);
});
{
const G="საქართველოს ისტორია",A="ძველი სამყარო",M="შუა საუკუნეები",E="ახალი ისტორია",N="XIX საუკუნე",W="მსოფლიო ომები",X="XX საუკუნე";
addExam("history","xh-",[
[G,3,"რომელი სახელმწიფო ებრძოდა დიაოხს ძვ. წ. VIII საუკუნეში?",["ურარტუ","რომი","ბიზანტია","მაკედონია"],"დიაოხს ურარტუს მეფეების წარწერებიც მოიხსენიებს."],
[A,1,"რა ჰქვია შუამდინარულ საფეხურებიან ტაძარს?",["ზიქურათი","ობელისკი","აკროპოლისი","პანთეონი"]],
[A,2,"ვინ დააარსა აქადის სამეფო?",["სარგონმა","ხამურაბიმ","ნაბუქოდონოსორმა","აშურბანიფალმა"],"ძვ. წ. XXIV საუკუნეში."],
[A,2,"რა ერქვა აქემენიდების სახელმწიფოს ადმინისტრაციულ ერთეულს?",["სატრაპია","პოლისი","ნომი","პროვინცია"],"სატრაპიას სატრაპი განაგებდა."],
[A,2,"რომელმა ფარაონმა შემოიღო ატონის კულტი?",["ეხნატონმა","რამზეს II-მ","ხუფუმ","თუტმოს III-მ"],"ის ამენხოტეპ IV-ის სახელითაც არის ცნობილი."],
[A,2,"რომელ ქალაქში იყო აშურბანიფალის ბიბლიოთეკა?",["ნინევიაში","ბაბილონში","მემფისში","პერსეპოლისში"],"ნინევია ასურეთის დედაქალაქი იყო."],
[G,2,"რომელი ბერძნული კოლონია მდებარეობდა კოლხეთის სანაპიროზე?",["ფაზისი","სირაკუზა","მასალია","ბიზანტიონი"],"დღევანდელი ფოთის მიდამოებში."],
[A,2,"რა იყო ოსტრაკიზმი ათენში?",["მოქალაქის დროებით განდევნა ხმის მიცემით","მონის გათავისუფლება","ტირანის არჩევა","ვალების გაუქმება"],"ხმას თიხის ნატეხებზე წერდნენ."],
[G,2,"რომელმა რომაელმა სარდალმა ილაშქრა ქართლში ძვ. წ. 65 წელს?",["პომპეუსმა","კეისარმა","კრასუსმა","სულამ"],"ქართლის მეფე მაშინ არტაგი იყო."],
[A,2,"რომელი თანამდებობის პირი იცავდა პლებეების უფლებებს რომის რესპუბლიკაში?",["სახალხო ტრიბუნი","კონსული","ცენზორი","დიქტატორი"],"ტრიბუნს ვეტოს უფლება ჰქონდა."],
[A,2,"სად ჩატარდა პირველი მსოფლიო საეკლესიო კრება 325 წელს?",["ნიკეაში","ქალკედონში","რომში","იერუსალიმში"],"კრება კონსტანტინე დიდმა მოიწვია."],
[M,2,"ფრანკების რომელმა მეფემ მიიღო ქრისტიანობა დაახლოებით 500 წელს?",["ხლოდვიგმა","კარლოს დიდმა","პიპინ მოკლემ","კარლოს მარტელმა"],"ის მეროვინგების დინასტიიდან იყო."],
[M,2,"ვინ იყო კაროლინგების დინასტიის პირველი მეფე?",["პიპინ მოკლე","კარლოს მარტელი","ხლოდვიგი","ლუდოვიკო ღვთისმოსავი"],"ის 751 წელს გამეფდა."],
[M,3,"რომელ წელს აკურთხეს ოტო I იმპერატორად?",962,"მას საღვთო რომის იმპერიის დაარსებას უკავშირებენ."],
[M,2,"რომელ სახელმწიფოში მიმდინარეობდა ხატმებრძოლობა VIII–IX საუკუნეებში?",["ბიზანტიაში","ფრანკთა სამეფოში","ინგლისში","სპარსეთში"]],
[M,2,"რომელი ქალაქი იყო უმაიანთა სახალიფოს დედაქალაქი?",["დამასკო","ბაღდადი","კაირო","მედინა"],"აბასიანებმა დედაქალაქი ბაღდადში გადაიტანეს."],
[G,2,"რა ერქვა არაბთა მიერ აღმოსავლეთ საქართველოში შექმნილ სამფლობელოს?",["თბილისის საამირო","ტაო-კლარჯეთი","აფხაზთა სამეფო","ჰერეთი"]],
[G,2,"ვინ დაუდო საფუძველი ტაო-კლარჯეთის სამთავროს?",["აშოტ I კურაპალატმა","ბაგრატ III-მ","დავით III კურაპალატმა","გიორგი II-მ"],"IX საუკუნის დასაწყისში."],
[M,2,"რომელი იმპერატორი მივიდა კანოსაში 1077 წელს პაპ გრიგოლ VII-სთან მოსანანიებლად?",["ჰაინრიხ IV","ოტო I","ფრიდრიხ I","კარლოს V"],"ეს ინვესტიტურისთვის ბრძოლის ეპიზოდია."],
[M,2,"ვინ მეთაურობდა სელჩუკებს მანასკერტის ბრძოლაში 1071 წელს?",["ალფ არსლანი","თოღრულ-ბეგი","მალიქ შაჰი","ოსმან I"],"სელჩუკებმა ბიზანტიელები დაამარცხეს."],
[M,2,"რომელი ქალაქის აღებით დასრულდა რეკონკისტა 1492 წელს?",["გრანადის","ლისაბონის","ტოლედოს","ბარსელონის"]],
[G,2,"რას უწოდებენ „დიდ თურქობას“?",["სელჩუკთა მასობრივ შემოსვლასა და ჩამოსახლებას XI საუკუნეში","მონღოლთა პირველ ლაშქრობას","თემურლენგის შემოსევებს","ოსმალთა მიერ კონსტანტინოპოლის აღებას"]],
[G,2,"რომელმა მეფემ მოიწვია რუის-ურბნისის საეკლესიო კრება?",["დავით IV-მ","გიორგი III-მ","თამარმა","ბაგრატ III-მ"],"კრება XII საუკუნის დასაწყისში გაიმართა."],
[G,3,"ვინ მოითხოვა „კარვის“ შექმნა თამარის მეფობის დასაწყისში?",["ყუთლუ-არსლანმა","დავით სოსლანმა","ზაქარია მხარგრძელმა","იური ბოგოლიუბსკიმ"],"„კარავს“ სამეფო ხელისუფლება უნდა შეეზღუდა."],
[G,2,"რომელი სახელმწიფოს ლაშქარი დაამარცხა საქართველომ ბასიანის ბრძოლაში?",["რუმის სასულთნოს","ბიზანტიის","სპარსეთის","მონღოლთა იმპერიის"],"XIII საუკუნის დასაწყისში."],
[G,2,"რომელი მეფის დროს გამოჩნდნენ მონღოლები საქართველოში პირველად?",["გიორგი IV ლაშას","თამარის","გიორგი V-ის","დავით IV-ის"],"1220 წელს."],
[G,3,"ვინ აიღო და დაარბია თბილისი 1226 წელს?",["ჯალალ ედ-დინმა","ბათომ","თემურლენგმა","ჰულაგუმ"],"ის ხვარაზმის უკანასკნელი შაჰი იყო."],
[E,2,"რომელ წელს გამოიცა ნანტის ედიქტი?",1598,"მან ჰუგენოტებს რწმენის თავისუფლება მისცა."],
[E,1,"ვინ იყვნენ ჰუგენოტები?",["ფრანგი პროტესტანტები","ინგლისელი კათოლიკეები","ესპანელი დამპყრობლები","გერმანელი გლეხები"]],
[E,2,"საფრანგეთის რომელი მეფის პირველი მინისტრი იყო კარდინალი რიშელიე?",["ლუი XIII-ის","ლუი XIV-ის","ანრი IV-ის","ლუი XVI-ის"]],
[E,1,"ვინ ედგა სათავეში პარლამენტის არმიას ინგლისის სამოქალაქო ომში?",["ოლივერ კრომველი","ჩარლზ I","უილიამ ორანელი","თომას მორი"]],
[E,2,"რომელ ქალაქს შემოარტყა ალყა სულეიმან I-მა 1529 წელს, მაგრამ ვერ აიღო?",["ვენას","კონსტანტინოპოლს","ბელგრადს","რომს"]],
[G,2,"რომელმა ორმა სახელმწიფომ გაინაწილა საქართველო ამასიის ზავით 1555 წელს?",["ოსმალეთმა და ირანმა","რუსეთმა და ოსმალეთმა","რუსეთმა და ირანმა","ბიზანტიამ და ირანმა"]],
[E,3,"ვინ დააარსა სეფიანთა დინასტია ირანში?",["ისმაილ I-მა","აბას I-მა","ნადირ-შაჰმა","აღა-მაჰმად-ხანმა"],"1501 წელს."],
[G,2,"ვინ მეთაურობდა ქართველებს ასპინძის ბრძოლაში 1770 წელს?",["ერეკლე II","სოლომონ I","ვახტანგ VI","გიორგი სააკაძე"],"ბრძოლა ოსმალების წინააღმდეგ გაიმართა."],
[G,2,"რა აკრძალა იმერეთის მეფე სოლომონ I-მა?",["ტყვეთა სყიდვა","ვაჭრობა რუსეთთან","მიწათმოქმედება","სტამბების გახსნა"]],
[N,2,"ვინ მეთაურობდა „ათასეულის“ ლაშქრობას სიცილიაში 1860 წელს?",["ჯუზეპე გარიბალდი","ჯუზეპე მაძინი","კამილო კავური","ვიქტორ-ემანუელ II"]],
[N,2,"ვინ იყო გაერთიანებული იტალიის პირველი მეფე?",["ვიქტორ-ემანუელ II","უმბერტო I","ნაპოლეონ III","კარლო ალბერტო"],"1861 წლიდან."],
[N,2,"რომელ ომში დამარცხდა საფრანგეთი 1871 წელს?",["საფრანგეთ-პრუსიის ომში","ყირიმის ომში","ოცდაათწლიან ომში","შვიდწლიან ომში"]],
[G,2,"რომელ მხარეში იფეთქა 1812 წელს დიდმა აჯანყებამ რუსეთის ხელისუფლების წინააღმდეგ?",["კახეთში","აჭარაში","სვანეთში","აფხაზეთში"]],
[G,1,"რა იყო 1832 წლის შეთქმულების მიზანი?",["საქართველოს დამოუკიდებლობის აღდგენა","ბატონყმობის შენარჩუნება","ოსმალეთთან შეერთება","თბილისში უნივერსიტეტის გახსნა"]],
[G,2,"რომელ მხარეში მოხდა 1841 წლის აჯანყება?",["გურიაში","კახეთში","ქართლში","მესხეთში"]],
[G,1,"ვის უწოდებდნენ თერგდალეულებს?",["რუსეთში განათლებამიღებულ ქართველ მოღვაწეებს","თერგის ხეობის მკვიდრებს","ქართველ ემიგრანტებს საფრანგეთში","რუსეთის ჯარისკაცებს"]],
[W,1,"რომელი ორგანიზაცია შეიქმნა პირველი მსოფლიო ომის შემდეგ მშვიდობის დასაცავად?",["ერთა ლიგა","გაერო","ნატო","ევროპის საბჭო"]],
[W,1,"რომელმა ორმა სახელმწიფომ დადო მოლოტოვ-რიბენტროპის პაქტი?",["გერმანიამ და სსრკ-მა","გერმანიამ და იტალიამ","სსრკ-მა და იაპონიამ","გერმანიამ და პოლონეთმა"],"1939 წლის აგვისტოში."],
[W,2,"სად შეხვდნენ ერთმანეთს სტალინი, რუზველტი და ჩერჩილი პირველად 1943 წელს?",["თეირანში","იალტაში","პოტსდამში","მოსკოვში"]],
[W,1,"ვის ასამართლებდნენ ნიურნბერგის პროცესზე?",["ნაცისტური გერმანიის ხელმძღვანელებს","იაპონიის იმპერატორს","იტალიის მეფეს","საბჭოთა გენერლებს"]],
[X,2,"რომელ წელს შეიქმნა ვარშავის ხელშეკრულების ორგანიზაცია?",1955],
[X,2,"რომელ ქვეყანაში ჩაახშო საბჭოთა ჯარმა აჯანყება 1956 წელს?",["უნგრეთში","ჩეხოსლოვაკიაში","იუგოსლავიაში","რუმინეთში"]],
[X,2,"რომელ ქვეყანაში მოხდა „პრაღის გაზაფხული“ 1968 წელს?",["ჩეხოსლოვაკიაში","პოლონეთში","უნგრეთში","ბულგარეთში"]],
[G,2,"რომელი წლის 9 მარტს დაარბია საბჭოთა ჯარმა დემონსტრაცია თბილისში?",1956],
[G,2,"რომელმა პოლიტიკურმა ძალამ გაიმარჯვა საქართველოში 1990 წლის ოქტომბრის არჩევნებში?",["„მრგვალი მაგიდა – თავისუფალი საქართველო“","კომუნისტურმა პარტიამ","სახალხო ფრონტმა","„ნაციონალურმა მოძრაობამ“"]],
[G,1,"რომელი წლის აგვისტოში მოხდა რუსეთის სამხედრო ინტერვენცია საქართველოში?",2008],
[X,1,"რა იყო კოლექტივიზაცია სსრკ-ში?",["გლეხების იძულებით გაერთიანება კოლმეურნეობებში","ქარხნების გაყიდვა კერძო პირებზე","მიწის დარიგება გლეხებისთვის","რელიგიური თემების შექმნა"]]
]);
}
addExam("physics","xp-",[
["თანაბარი მოძრაობა",1,"მატარებელი 20 მ/წმ სიჩქარით მოძრაობს. მგზავრი ვაგონში მოძრაობის მიმართულებით 2 მ/წმ სიჩქარით მიდის. იპოვეთ მგზავრის სიჩქარე მიწის მიმართ.",22,"20 + 2 = 22","მ/წმ"],
["თანაბარი მოძრაობა",2,"ნავი წყლის მიმართ დინების მართობულად 4 მ/წმ სიჩქარით მოძრაობს. დინების სიჩქარეა 3 მ/წმ. იპოვეთ ნავის სიჩქარე ნაპირის მიმართ.",5,"√(16 + 9) = 5","მ/წმ"],
["თანაბარი მოძრაობა",1,"სხეულის კოორდინატი იცვლება კანონით x = 5 + 3t (მ). იპოვეთ სიჩქარე.",3,"","მ/წმ"],
["აჩქარება",2,"სხეულის კოორდინატი იცვლება კანონით x = 4t + 2t² (მ). იპოვეთ აჩქარება.",4,"at²/2 = 2t², a = 4","მ/წმ²"],
["თავისუფალი ვარდნა",2,"რას უდრის კუთხით გასროლილი სხეულის სიჩქარის ვერტიკალური მდგენელი ტრაექტორიის უმაღლეს წერტილში?",["ნულს","საწყის სიჩქარეს","g-ს","საწყისი სიჩქარის ნახევარს"]],
["თავისუფალი ვარდნა",3,"სხეული ჰორიზონტის მიმართ 30°-იანი კუთხით 20 მ/წმ სიჩქარით გაისროლეს. იპოვეთ ასვლის მაქსიმალური სიმაღლე. g = 10 მ/წმ².",5,"20 · 0.5 = 10, 100 / (2 · 10) = 5","მ"],
["თავისუფალი ვარდნა",3,"სხეული ჰორიზონტის მიმართ 30°-იანი კუთხით 20 მ/წმ სიჩქარით გაისროლეს. იპოვეთ ფრენის დრო. g = 10 მ/წმ².",2,"20 · 0.5 = 10, 2 · 10 / 10 = 2","წმ"],
["ბრუნვა და მიზიდულობა",1,"ბორბლის ბრუნვის სიხშირეა 5 ჰც. იპოვეთ პერიოდი.",0.2,"1 / 5 = 0.2","წმ"],
["ძალები",2,"50 კგ მასის ადამიანი დგას ლიფტში, რომელიც ქვევით 2 მ/წმ² აჩქარებით მოძრაობს. იპოვეთ ადამიანის წონა. g = 10 მ/წმ².",400,"50 · (10 − 2) = 400","ნ"],
["ძალები",2,"რომელ ათვლის სისტემას ეწოდება ინერციული?",["რომელშიც სხეული ინარჩუნებს სიჩქარეს, თუ მასზე ძალები არ მოქმედებს","რომელიც მუდმივი აჩქარებით მოძრაობს","რომელიც ბრუნავს","რომელშიც სხეულებს წონა არ აქვს"]],
["ბერკეტი",3,"400 ნ წონის ტვირთი დახრილი სიბრტყით 2 მ სიმაღლეზე აიტანეს. მოქმედი ძალაა 200 ნ, სიბრტყის სიგრძე 5 მ. იპოვეთ მარგი ქმედების კოეფიციენტი.",80,"400 · 2 / (200 · 5) · 100 = 80","%"],
["ბერკეტი",1,"რას გვაძლევს უძრავი ჭოჭონაქი?",["ცვლის ძალის მიმართულებას","ძალას ორჯერ ამცირებს","მანძილს ორჯერ ამცირებს","ზრდის სიმძლავრეს"]],
["ბერკეტი",2,"როდის არის სხეულის წონასწორობა მდგრადი?",["როცა მცირე გადახრის შემდეგ სხეული საწყის მდებარეობას უბრუნდება","როცა მცირე გადახრის შემდეგ სხეული კიდევ უფრო იხრება","როცა სხეული თანაბრად მოძრაობს","როცა სხეულს სიმძიმის ცენტრი არ აქვს"]],
["წნევა და სიმკვრივე",3,"ზიარ ჭურჭელში წყლის 20 სმ სვეტს ზეთის სვეტი აწონასწორებს. ზეთის სიმკვრივეა 800 კგ/მ³, წყლის 1000 კგ/მ³. იპოვეთ ზეთის სვეტის სიმაღლე.",25,"1000 · 20 / 800 = 25","სმ"],
["წნევა და სიმკვრივე",1,"რას უდრის ნორმალური ატმოსფერული წნევა?",["ვერცხლისწყლის სვეტის 760 მმ-ს","ვერცხლისწყლის სვეტის 100 მმ-ს","წყლის სვეტის 760 მმ-ს","ვერცხლისწყლის სვეტის 1000 მმ-ს"]],
["წნევა და სიმკვრივე",2,"სხეული წყალზე ტივტივებს ისე, რომ მოცულობის ნახევარი წყალშია. იპოვეთ სხეულის სიმკვრივე. წყლის სიმკვრივეა 1000 კგ/მ³.",500,"1000 / 2 = 500","კგ/მ³"],
["რხევები",1,"სხეული 1 წუთში 30 რხევას ასრულებს. იპოვეთ სიხშირე.",0.5,"30 / 60 = 0.5","ჰც"],
["რხევები",2,"მათემატიკური ქანქარის სიგრძე 4-ჯერ გაზარდეს. რამდენჯერ გაიზარდა პერიოდი?",2,"√4 = 2"],
["რხევები",2,"რაზე არ არის დამოკიდებული მათემატიკური ქანქარის პერიოდი?",["ტვირთის მასაზე","ძაფის სიგრძეზე","თავისუფალი ვარდნის აჩქარებაზე","პლანეტაზე, სადაც ის ირხევა"],"T = 2π√(l/g)"],
["რხევები",2,"სხეულის რხევის ამპლიტუდაა 5 სმ. რა მანძილს გაივლის ერთ პერიოდში?",20,"4 · 5 = 20","სმ"],
["რხევები",3,"100 ნ/მ სიხისტის ზამბარაზე 1 კგ მასის ტვირთი ირხევა. იპოვეთ რხევის ციკლური სიხშირე.",10,"√(100 / 1) = 10","რად/წმ"],
["რხევები",2,"სად არის ქანქარის კინეტიკური ენერგია მაქსიმალური?",["წონასწორობის მდებარეობაში","მაქსიმალური გადახრისას","ყველგან ერთნაირია","წონასწორობასა და კიდურა წერტილს შორის შუაში"]],
["ტალღები და ბგერა",2,"რომელ ტალღას ეწოდება განივი?",["რომელშიც ნაწილაკები გავრცელების მართობულად ირხევა","რომელშიც ნაწილაკები გავრცელების გასწვრივ ირხევა","რომელიც მხოლოდ ჰაერში ვრცელდება","რომელიც ენერგიას არ გადაიტანს"]],
["ტალღები და ბგერა",1,"რაზეა დამოკიდებული ბგერის ხმამაღლობა?",["რხევის ამპლიტუდაზე","რხევის სიხშირეზე","გავრცელების მიმართულებაზე","ტალღის პერიოდზე"]],
["სინათლე და ლინზები",2,"როგორ გამოსახულებას იძლევა გამბნევი ლინზა ნამდვილი საგნისგან?",["წარმოსახვითს, პირდაპირსა და შემცირებულს","ნამდვილს, შებრუნებულსა და გადიდებულს","წარმოსახვითს, შებრუნებულსა და გადიდებულს","ნამდვილს, პირდაპირსა და შემცირებულს"]],
["სინათლე და ლინზები",1,"რატომ წარმოიქმნება ჩრდილი?",["სინათლე ერთგვაროვან გარემოში წრფივად ვრცელდება","სინათლე გარდატყდება","სინათლე ძალიან სწრაფად ვრცელდება","სინათლე სხვადასხვა ფერისაა"]],
["სინათლე და ლინზები",2,"საგანი შემკრები ლინზიდან 20 სმ-ზეა, ლინზის ფოკუსური მანძილია 10 სმ. ლინზიდან რა მანძილზეა გამოსახულება?",20,"1 / (1/10 − 1/20) = 20","სმ"],
["სითბო",2,"რა იწვევს ბროუნის მოძრაობას?",["სითხის მოლეკულების უწესრიგო დარტყმები ნაწილაკზე","ნაწილაკებს შორის მიზიდულობა","სინათლის წნევა","ჭურჭლის რხევა"]],
["აირის კანონები",2,"100 კპა მუდმივი წნევის დროს აირის მოცულობა 0.02 მ³-ით გაიზარდა. იპოვეთ აირის მუშაობა.",2000,"100000 · 0.02 = 2000","ჯ"],
["აირის კანონები",3,"იზოთერმული გაფართოებისას იდეალურმა აირმა 500 ჯ სითბო მიიღო. იპოვეთ აირის მუშაობა.",500,"Q = A","ჯ"],
["აირის კანონები",3,"მუდმივი მოცულობის აირმა 300 ჯ სითბო მიიღო. რამდენით გაიზარდა მისი შინაგანი ენერგია?",300,"A = 0, ΔU = Q","ჯ"],
["სითბო",2,"რატომ დუღს წყალი მაღალ მთაში 100 °C-ზე დაბალ ტემპერატურაზე?",["ატმოსფერული წნევა ნაკლებია","ჰაერი უფრო ცივია","წყლის მასა ნაკლებია","სიმძიმის ძალა მეტია"]],
["ელექტრული დენი",3,"სპილენძის მავთულის სიგრძეა 100 მ, განივკვეთი 1 მმ², კუთრი წინაღობა 0.017 ომი·მმ²/მ. იპოვეთ წინაღობა.",1.7,"0.017 · 100 / 1 = 1.7","ომი"],
["ელექტრული მუხტი",3,"0.002 ფ ტევადობის კონდენსატორი 100 ვ ძაბვამდე დამუხტეს. იპოვეთ მისი ენერგია.",10,"0.002 · 10000 / 2 = 10","ჯ"],
["ელექტრული მუხტი",2,"ბრტყელი კონდენსატორის ფირფიტებს შორის მანძილი ორჯერ გაზარდეს. როგორ შეიცვალა ტევადობა?",["ორჯერ შემცირდა","ორჯერ გაიზარდა","ოთხჯერ შემცირდა","არ შეიცვალა"]],
["ელექტრული წრედები",3,"წყაროს ემძ-ია 12 ვ, შიგა წინაღობა 1 ომი, დენის ძალა 2 ა. იპოვეთ ძაბვა წყაროს მომჭერებზე.",10,"12 − 2 · 1 = 10","ვ"],
["ელექტრული მუხტი",2,"რას უდრის ველის დაძაბულობა ორი ტოლი ერთნიშნა მუხტის შემაერთებელი მონაკვეთის შუაში?",["ნულს","ერთი მუხტის ველის დაძაბულობას","ერთი მუხტის ველის გაორმაგებულ დაძაბულობას","უსასრულობას"]],
["ელექტრული მუხტი",2,"ერთნაირი ლითონის ბურთულების მუხტებია +6 ნკ და −2 ნკ. ისინი ერთმანეთს შეახეს. იპოვეთ თითოეულის მუხტი.",2,"(6 − 2) / 2 = 2","ნკ"],
["მაგნეტიზმი",2,"0.001 კ მუხტი 1000 მ/წმ სიჩქარით მოძრაობს 0.5 ტლ ინდუქციის ველის მართობულად. იპოვეთ ლორენცის ძალა.",0.5,"0.001 · 1000 · 0.5 = 0.5","ნ"],
["მაგნეტიზმი",3,"0.5 ჰნ ინდუქტივობის კოჭაში დენი 0.1 წამში 4 ა-ით შეიცვალა. იპოვეთ თვითინდუქციის ემძ.",20,"0.5 · 4 / 0.1 = 20","ვ"],
["მაგნეტიზმი",3,"2 ჰნ ინდუქტივობის კოჭაში 3 ა დენი გადის. იპოვეთ მაგნიტური ველის ენერგია.",9,"2 · 9 / 2 = 9","ჯ"],
["მაგნეტიზმი",3,"რხევით კონტურში კონდენსატორის ტევადობა 4-ჯერ გაზარდეს. რამდენჯერ გაიზარდა რხევის პერიოდი?",2,"√4 = 2"],
["მაგნეტიზმი",2,"რას ადგენს ლენცის წესი?",["ინდუქციური დენის მიმართულებას","მაგნიტის პოლუსების რაოდენობას","გამტარის წინაღობას","მუხტის სიდიდეს"]],
["მაგნეტიზმი",2,"0.4 ტლ ინდუქციის ველის მართობულად 0.5 მ² ფართობის ჩარჩოა მოთავსებული. იპოვეთ მაგნიტური ნაკადი.",0.2,"0.4 · 0.5 = 0.2","ვბ"],
["მაგნეტიზმი",2,"როგორ ურთიერთქმედებს ორი პარალელური გამტარი, რომლებშიც დენი ერთი მიმართულებით გადის?",["მიიზიდება","განიზიდება","არ ურთიერთქმედებს","ბრუნავს"]],
["მაგნეტიზმი",1,"რას უდრის მაგნიტურ ველში უძრავ მუხტზე მოქმედი ლორენცის ძალა?",["ნულს","მუხტის სიდიდეს","მაგნიტურ ინდუქციას","მუხტის წონას"]],
["იმპულსი",3,"6 მ/წმ სიჩქარით მოძრავი 2 კგ მასის სხეული უძრავ 1 კგ მასის სხეულს დაეჯახა და შეეწება. რა რაოდენობის მექანიკური ენერგია გადაიქცა სითბოდ?",12,"36 − 3 · 16 / 2 = 12","ჯ"],
["ელექტრული წრედები",3,"წყაროს ემძ-ია 12 ვ, შიგა წინაღობა 1 ომი. მასთან ორი პარალელურად შეერთებული 10-ომიანი გამტარია მიერთებული. იპოვეთ გარე წრედში გამოყოფილი სიმძლავრე.",20,"12 / (5 + 1) = 2, 4 · 5 = 20","ვტ"]
]);
{
const R="რეაქციის სიჩქარე და წონასწორობა",O="ოქსიდები, მჟავები და მარილები",D="ელექტროლიტური დისოციაცია",L="ელექტროქიმია",Wt="წყალი და ჰაერი",B="ქიმიური ბმა",Og="ორგანული ქიმია",C="გამოთვლა რეაქციის მიხედვით";
addExam("chemistry","xc-",[
[R,2,"რომელი ერთეულით იზომება რეაქციის სიჩქარე ხსნარში?",["მოლი/(ლ·წმ)","მოლი/ლ","გ/მოლი","ლ/მოლი"]],
[R,2,"ნივთიერების კონცენტრაცია 4 წამში 2 მოლი/ლ-დან 1.2 მოლი/ლ-მდე შემცირდა. იპოვეთ საშუალო სიჩქარე.",0.2,"(2 − 1.2) / 4 = 0.2","მოლი/(ლ·წმ)"],
[R,3,"რეაქციის ტემპერატურული კოეფიციენტია 2. რამდენჯერ გაიზრდება სიჩქარე, თუ ტემპერატურა 30 °C-ით გაიზრდება?",8,"2 · 2 · 2 = 8"],
[R,2,"N₂ + 3H₂ ⇌ 2NH₃. საით გადაიხრება წონასწორობა წნევის გაზრდისას?",["ამიაკის წარმოქმნისკენ","ამიაკის დაშლისკენ","არ გადაიხრება","რეაქცია შეწყდება"],"მარჯვნივ აირის მოლების რაოდენობა ნაკლებია."],
[R,2,"საით გადაიხრება ეგზოთერმული რეაქციის წონასწორობა ტემპერატურის გაზრდისას?",["საწყისი ნივთიერებებისკენ","პროდუქტებისკენ","არ გადაიხრება","ჯერ პროდუქტებისკენ, შემდეგ უკან"]],
[R,2,"როგორ მოქმედებს კატალიზატორი ქიმიურ წონასწორობაზე?",["არ გადახრის, მხოლოდ მის დამყარებას აჩქარებს","გადახრის პროდუქტებისკენ","გადახრის საწყისი ნივთიერებებისკენ","სრულად აჩერებს შებრუნებულ რეაქციას"]],
["ნივთიერებები და რეაქციები",1,"რა ტიპის რეაქციაა 2H₂O → 2H₂ + O₂?",["დაშლის","შეერთების","ჩანაცვლების","მიმოცვლის"]],
["ნივთიერებები და რეაქციები",1,"რა ტიპის რეაქციაა Zn + CuSO₄ → ZnSO₄ + Cu?",["ჩანაცვლების","შეერთების","დაშლის","მიმოცვლის"]],
["ნივთიერებები და რეაქციები",1,"რა ტიპის რეაქციაა NaOH + HCl → NaCl + H₂O?",["მიმოცვლის","ჩანაცვლების","შეერთების","დაშლის"]],
[O,1,"რომელია მჟავური ოქსიდი?",["SO₃","CaO","Na₂O","MgO"]],
[O,1,"რომელია ფუძე ოქსიდი?",["CaO","SO₂","CO₂","P₂O₅"]],
[O,2,"რომელია ამფოტერული ოქსიდი?",["Al₂O₃","K₂O","CO₂","SO₂"]],
[O,2,"რომელი ოქსიდი შეესაბამება გოგირდმჟავას?",["SO₃","SO₂","H₂S","SO"]],
[O,1,"რა წარმოიქმნება CaO-სა და წყლის რეაქციისას?",["Ca(OH)₂","CaH₂","CaCO₃","CaO₂"]],
[O,1,"რომელია ორფუძიანი მჟავა?",["H₂SO₄","HCl","HNO₃","CH₃COOH"]],
[O,1,"რომელია უჟანგბადო მჟავა?",["HCl","HNO₃","H₂SO₄","H₃PO₄"]],
[O,2,"რომელი ლითონი არ გამოყოფს წყალბადს მარილმჟავადან?",["სპილენძი","თუთია","მაგნიუმი","რკინა"]],
[O,2,"რომელია მჟავე მარილი?",["NaHCO₃","Na₂CO₃","NaCl","K₂SO₄"]],
[O,1,"რა ჰქვია Na₂SO₄-ს?",["ნატრიუმის სულფატი","ნატრიუმის სულფიდი","ნატრიუმის სულფიტი","ნატრიუმის ნიტრატი"]],
[O,1,"რა ჰქვია KNO₃-ს?",["კალიუმის ნიტრატი","კალიუმის ნიტრიტი","კალიუმის ნიტრიდი","კალციუმის ნიტრატი"]],
[D,2,"რომელი ნივთიერება გამოილექება AgNO₃-ისა და NaCl-ის ხსნარების შერევისას?",["AgCl","NaNO₃","Ag₂O","NaCl"]],
[D,2,"რომელი იონით ამოიცნობენ სულფატ-იონს ხსნარში?",["Ba²⁺","Na⁺","K⁺","NH₄⁺"],"წარმოიქმნება თეთრი ნალექი BaSO₄."],
[D,1,"რომელია ძლიერი ელექტროლიტი?",["NaCl","CH₃COOH","C₂H₅OH","C₆H₁₂O₆"]],
[D,1,"რომელი ნივთიერების ხსნარი არ ატარებს ელექტრულ დენს?",["შაქრის","სუფრის მარილის","მარილმჟავას","ნატრიუმის ჰიდროქსიდის"]],
[D,3,"რამდენი მოლი იონი წარმოიქმნება 1 მოლი Al₂(SO₄)₃-ის სრული დისოციაციისას?",5,"2 + 3 = 5","მოლი"],
[D,2,"როგორია Na₂CO₃-ის ხსნარის გარემო?",["ტუტე","მჟავა","ნეიტრალური","ჯერ მჟავა, შემდეგ ნეიტრალური"],"მარილი სუსტი მჟავათი და ძლიერი ფუძითაა წარმოქმნილი."],
[D,2,"როგორია NH₄Cl-ის ხსნარის გარემო?",["მჟავა","ტუტე","ნეიტრალური","ჯერ ტუტე, შემდეგ ნეიტრალური"],"მარილი სუსტი ფუძითა და ძლიერი მჟავათია წარმოქმნილი."],
[D,2,"რომელია ნეიტრალიზაციის შეკვეცილი იონური ტოლობა ძლიერი მჟავასა და ძლიერი ფუძისთვის?",["H⁺ + OH⁻ → H₂O","Na⁺ + Cl⁻ → NaCl","2H⁺ + 2e⁻ → H₂","H₂ + O → H₂O"]],
[L,2,"რა გამოიყოფა კათოდზე გამდნარი NaCl-ის ელექტროლიზისას?",["ნატრიუმი","ქლორი","წყალბადი","ჟანგბადი"]],
[L,3,"რა გამოიყოფა კათოდზე NaCl-ის წყალხსნარის ელექტროლიზისას?",["წყალბადი","ნატრიუმი","ქლორი","ჟანგბადი"]],
[L,2,"რომელი ლითონი გამოაძევებს სპილენძს CuSO₄-ის ხსნარიდან?",["რკინა","ვერცხლი","ოქრო","ვერცხლისწყალი"]],
[Wt,1,"რომელი იონები იწვევს წყლის სიხისტეს?",["Ca²⁺ და Mg²⁺","Na⁺ და K⁺","H⁺ და OH⁻","Cl⁻ და NO₃⁻"]],
[Wt,2,"როგორ მოვაცილოთ წყალს დროებითი სიხისტე?",["ადუღებით","გაყინვით","გაფილტვრით","შაქრის დამატებით"],"ადუღებისას ჰიდროკარბონატები იშლება და კარბონატი ილექება."],
[Wt,1,"რომელი მხუთავი აირი წარმოიქმნება საწვავის არასრული წვისას?",["CO","CO₂","O₂","N₂"]],
[Wt,2,"რომელია ემულსია?",["რძე","ზღვის წყალი","ჰაერი","ფოლადი"]],
[B,3,"რამდენი σ-ბმაა C₂H₄-ის მოლეკულაში?",5,"4 + 1 = 5"],
[B,2,"რამდენი π-ბმაა C₂H₂-ის მოლეკულაში?",2,"სამმაგი ბმა: 1σ და 2π."],
[B,2,"როგორია ნახშირბადის ჰიბრიდიზაცია CH₄-ში?",["sp³","sp²","sp","s²p"]],
["ატომის აღნაგობა",2,"რომელია ნატრიუმის (ატომური ნომერი 11) ელექტრონული კონფიგურაცია?",["1s²2s²2p⁶3s¹","1s²2s²2p⁶3s²","1s²2s²2p⁵3s²","1s²2s²2p⁶"]],
["ნივთიერებები და რეაქციები",1,"რა არის ჟანგბადი O₂ და ოზონი O₃ ერთმანეთის მიმართ?",["ალოტროპიული სახეცვლილებები","იზოტოპები","იზომერები","ჰომოლოგები"]],
["აირის მოცულობა",2,"იპოვეთ CO₂-ის ფარდობითი სიმკვრივე წყალბადის მიმართ. M(CO₂) = 44, M(H₂) = 2.",22,"44 / 2 = 22"],
["მასური წილი",3,"ნახშირწყალბადი შეიცავს 75% ნახშირბადს და 25% წყალბადს. რომელია მისი უმარტივესი ფორმულა? C = 12, H = 1.",["CH₄","CH₃","CH₂","C₂H₂"],"75/12 : 25/1 = 1 : 4"],
[Og,2,"რამდენი სტრუქტურული იზომერი აქვს C₅H₁₂-ს?",3,"პენტანი, 2-მეთილბუტანი, 2,2-დიმეთილპროპანი."],
[Og,3,"რამდენი სტრუქტურული იზომერი აქვს C₆H₁₄-ს?",5],
[Og,2,"რომელია ალკინების ზოგადი ფორმულა?",["CₙH₂ₙ₋₂","CₙH₂ₙ","CₙH₂ₙ₊₂","CₙH₂ₙ₋₆"]],
[Og,2,"რომელი ნივთიერება აუფერულებს ბრომიან წყალს?",["ეთილენი","ეთანი","მეთანი","პროპანი"]],
[Og,2,"რომელია ალდეჰიდების ფუნქციური ჯგუფი?",["–CHO","–OH","–COOH","–NH₂"]],
[Og,1,"რამდენი –OH ჯგუფია გლიცერინის მოლეკულაში?",3],
[Og,2,"რა წარმოიქმნება კარბონმჟავასა და სპირტის რეაქციისას?",["ესტერი და წყალი","ალდეჰიდი და წყალბადი","მარილი და წყალბადი","ალკანი და ჟანგბადი"]],
[Og,2,"რომელ ნივთიერებებს ახასიათებს „ვერცხლის სარკის“ რეაქცია?",["ალდეჰიდებს","ალკანებს","ეთერებს","არომატულ ნახშირწყალბადებს"]],
[Og,1,"რომელია პოლიეთილენის მონომერი?",["ეთილენი","ეთანი","პროპილენი","ბენზოლი"]],
[Og,2,"რომელი ნივთიერების ნაშთებისგან შედგება სახამებელი?",["გლუკოზის","ამინომჟავების","გლიცერინის","ეთილენის"]],
[Og,2,"რომელ ფუნქციურ ჯგუფებს შეიცავს ამინომჟავა?",["–NH₂ და –COOH","–OH და –CHO","–NO₂ და –OH","–NH₂ და –CHO"]],
[Og,2,"რომელი ბმით უკავშირდება ერთმანეთს ამინომჟავების ნაშთები ცილაში?",["პეპტიდური","წყალბადური","იონური","გლიკოზიდური"]],
[Og,2,"რა არის საპონი ქიმიური თვალსაზრისით?",["უმაღლესი კარბონმჟავების მარილი","პოლისაქარიდი","ცილა","არომატული სპირტი"]],
[Og,2,"რომელია ჭიანჭველმჟავას ფორმულა?",["HCOOH","CH₃COOH","HCHO","CH₃OH"]],
[Og,2,"რომელია კეტონი?",["CH₃COCH₃","CH₃CHO","CH₃OCH₃","CH₃COOH"]],
["მჟავები და ფუძეები",3,"0.4 გ NaOH-ისგან 1 ლ ხსნარი მოამზადეს. იპოვეთ pH 25 °C-ზე. M = 40 გ/მოლი.",12,"0.4 / 40 = 0.01, 14 − 2 = 12"],
[C,3,"CaCO₃ + 2HCl → CaCl₂ + CO₂ + H₂O. რა მოცულობის CO₂ გამოიყოფა 50 გ CaCO₃-ისგან ნორმალურ პირობებში? M = 100 გ/მოლი.",11.2,"50 / 100 · 22.4 = 11.2","ლ"],
[C,3,"AgNO₃ + NaCl → AgCl + NaNO₃. რა მასის ნალექი მიიღება 17 გ AgNO₃-ისგან? M(AgNO₃) = 170, M(AgCl) = 143.5 გ/მოლი.",14.35,"17 / 170 · 143.5 = 14.35","გ"],
[C,3,"C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O. რა მასის CO₂ წარმოიქმნება 46 გ ეთანოლის წვისას? M(C₂H₅OH) = 46, M(CO₂) = 44 გ/მოლი.",88,"46 / 46 · 2 · 44 = 88","გ"],
[C,3,"რა მასის NaOH არის საჭირო 196 გ 10%-იანი H₂SO₄-ის სრული ნეიტრალიზაციისთვის? M(H₂SO₄) = 98, M(NaOH) = 40 გ/მოლი.",16,"19.6 / 98 = 0.2, 0.2 · 2 · 40 = 16","გ"],
[C,3,"C₂H₄ + H₂ → C₂H₆. რა მოცულობის წყალბადი მიუერთდება 14 გ ეთილენს ნორმალურ პირობებში? M(C₂H₄) = 28 გ/მოლი.",11.2,"14 / 28 · 22.4 = 11.2","ლ"],
[C,3,"2Al + 6HCl → 2AlCl₃ + 3H₂. რა მოცულობის წყალბადი გამოიყოფა 5.4 გ ალუმინისგან ნორმალურ პირობებში? Al = 27.",6.72,"5.4 / 27 · 1.5 · 22.4 = 6.72","ლ"]
]);
}
addExam("math","xm-",[
["სიმრავლეები",1,"A = {1, 2, 3, 4, 5}, B = {4, 5, 6}. რამდენი ელემენტია A და B სიმრავლეების თანაკვეთაში?",2,"{4, 5}"],
["სიმრავლეები",1,"A = {1, 2, 3, 4, 5}, B = {4, 5, 6}. რამდენი ელემენტია A და B სიმრავლეების გაერთიანებაში?",6,"{1, 2, 3, 4, 5, 6}"],
["სიმრავლეები",2,"კლასში 30 მოსწავლეა. 18 თამაშობს ფეხბურთს, 15 ჭადრაკს, 5 არც ერთს. რამდენი მოსწავლე თამაშობს ორივეს?",8,"18 + 15 − (30 − 5) = 8"],
["ზომის ერთეულები",1,"რამდენი მეტრია 3 კმ 250 მ?",3250,"3000 + 250 = 3250"],
["ზომის ერთეულები",1,"რამდენი წუთია 2.5 საათი?",150,"2.5 · 60 = 150"],
["ზომის ერთეულები",2,"რამდენი კვადრატული სანტიმეტრია 0.4 მ²?",4000,"0.4 · 10000 = 4000"],
["ზომის ერთეულები",1,"რამდენი კუბური სანტიმეტრია 1.5 ლიტრი?",1500,"1.5 · 1000 = 1500"],
["სტატისტიკა",1,"იპოვეთ 3, 9, 14 და 5 რიცხვების გაბნევის დიაპაზონი.",11,"14 − 3 = 11"],
["უტოლობები",2,"რამდენი მთელი რიცხვი აკმაყოფილებს უტოლობას |x| < 4?",7,"−3-დან 3-მდე: 7 რიცხვი."],
["ლოგარითმები",3,"რამდენი მთელი რიცხვი აკმაყოფილებს უტოლობას log₂ x < 3?",7,"0 < x < 8"],
["ფუნქციები",2,"იპოვეთ უმცირესი x, რომლისთვისაც განსაზღვრულია y = √(x − 5).",5,"x − 5 ≥ 0"],
["ფუნქციები",2,"იპოვეთ y = (x − 2)² + 3 ფუნქციის უმცირესი მნიშვნელობა.",3,"x = 2, y = 3"],
["პლანიმეტრია",2,"წრეწირში ჩახაზული ოთხკუთხედის ერთი კუთხეა 110°. იპოვეთ მოპირდაპირე კუთხე.",70,"180 − 110 = 70","°"],
["პლანიმეტრია",3,"წერტილი 5-ის ტოლი რადიუსის წრეწირის ცენტრიდან 13-ით არის დაშორებული. იპოვეთ ამ წერტილიდან გავლებული მხების მონაკვეთის სიგრძე.",12,"√(169 − 25) = 12"],
["პლანიმეტრია",3,"სამკუთხედის გვერდებია 6, 9 და 10. ყველაზე დიდი კუთხის ბისექტრისა 10-ის ტოლ გვერდს ორ ნაწილად ყოფს. იპოვეთ დიდი ნაწილი.",6,"10 / (6 + 9) · 9 = 6"],
["სტერეომეტრია",2,"კუბის წიბო ორჯერ გაზარდეს. რამდენჯერ გაიზარდა მოცულობა?",8,"2 · 2 · 2 = 8"],
["სტერეომეტრია",3,"5-ის ტოლი რადიუსის სფეროს ზედაპირის ფართობია k·π. იპოვეთ k.",100,"4 · 25 = 100"],
["ალბათობა",3,"ყუთში 3 წითელი და 2 ლურჯი ბურთია. შემთხვევით ორ ბურთს იღებენ დაბრუნების გარეშე. რა არის ალბათობა, რომ ორივე წითელია?",0.3,"3/5 · 2/4 = 0.3"],
["კოორდინატები და ვექტორები",1,"იპოვეთ (6, 8) ვექტორის სიგრძე.",10,"√(36 + 64) = 10"]
]);

// ინგლისური ენის სრული ტესტები. ნაწილი: {title, task, text, bank ან items}
// bank: ყველა კითხვას ერთი და იგივე ვარიანტები აქვს, items: [კითხვა, სწორი ვარიანტი]; სხვაგან items: [კითხვა, [სწორი, …]]
const ENGLISH_EXAMS=[[
{title:"ტექსტის გაგება: შესაბამისობა",task:"რომელ აბზაცს (A–F) შეესაბამება დებულება? ერთ აბზაცს შეიძლება ერთზე მეტი დებულება შეესაბამებოდეს.",
text:`Six ways of getting to school

A. Sandro cycles, even in winter. The ride takes twenty minutes and wakes him up better than coffee. His parents worried about traffic at first, but the city has now built a separate lane for bikes along most of his route.

B. Mariam lives in a mountain village. A small bus collects children from four villages, and it leaves at ten to seven. If she misses it, there is no other, so she keeps two alarm clocks.

C. Tom's mother is a teacher at his school, so they drive there together. It is comfortable, but he has to stay until she finishes work. He usually does his homework in the library while he waits.

D. Lika used to take the metro. Last year she started walking instead because the trains were too crowded. She now listens to podcasts on the way and says her English has improved.

E. Omar studies online. His family moves often because of his father's job, and this way he can keep the same teachers. What he misses most is playing football at break time.

F. Eva goes by boat. Her island has only a primary school, so older pupils cross to the mainland every day. In stormy weather the boat stays in the harbour and lessons are cancelled for the islanders.`,
bank:["A","B","C","D","E","F"],items:[["This student cannot go to school when the weather is bad.","F"],["This student has learned something useful on the way to school.","D"],["This student has to get up very early.","B"],["This student stays at school after lessons are over.","C"],["This student's journey has become safer.","A"],["This student would like to spend more time with classmates.","E"],["This student changed the way of travelling because of too many people.","D"],["This student has no second chance if he or she is late.","B"]]},
{title:"ტექსტის გაგება",task:"წაიკითხეთ ტექსტი და აირჩიეთ სწორი პასუხი.",
text:`My first job

The summer I turned sixteen, I decided I needed a guitar. My parents agreed that it was a wonderful idea and added that I was free to pay for it myself. So I went to every café on our street and asked for work. Four of them laughed politely. The fifth, a tiny place called Pepper, was run by an old woman named Mrs Dolidze, who looked at my hands and asked if I had ever washed a dish in my life. I said yes, which was almost true.

For the first week I broke something every day. I waited for her to send me home, but she only wrote the price of each plate in a small green notebook. On Saturday she showed me the page. I had earned eighty lari and broken plates worth thirty. "You are getting cheaper," she said. "On Monday it was two plates. Today it was one cup."

In August the cook fell ill, and Mrs Dolidze asked me to make the soup. I followed her recipe carefully, but I forgot the salt. Nobody complained. They just stopped talking and looked at their spoons. An old man at the window finally stood up, walked to the kitchen, and put a salt cellar in my hand without a word. The whole café laughed, and so did I.

At the end of the summer I had enough money for the guitar. I bought it, learned three songs, and slowly forgot them. But I still cook. When people ask where I studied, I tell them about a green notebook, and I always taste the soup twice.`,
items:[["Why did the writer look for a job?",["To buy a musical instrument","To help his or her parents","To learn how to cook","To meet new people"]],["What was the parents' reaction to the idea?",["They liked it but would not pay","They were against it","They offered to pay half","They did not take part in the talk"]],["What do we learn about the writer's experience of washing dishes?",["The writer had very little","The writer had worked in a café before","The writer washed dishes every day at home","The writer refused to do it"]],["What did Mrs Dolidze do when the writer broke things?",["She wrote down how much they cost","She got angry","She sent the writer home","She asked the parents to pay"]],["What did she mean by \"You are getting cheaper\"?",["The writer was breaking less","The writer would be paid less","The café was losing customers","The new plates cost less"]],["What was wrong with the soup?",["It had no salt","It was cold","It was too salty","It was burnt"]],["How did the customers show that something was wrong?",["They became silent","They shouted","They left at once","They asked for their money back"]],["What was the most important result of that summer?",["The writer started a lifelong interest in cooking","The writer became a good guitarist","The writer opened a café","The writer bought new plates"]]]},
{title:"სიტყვების ჩასმა",task:"აირჩიეთ სიტყვა გამოტოვებული ადგილისთვის. თითოეული სიტყვა მხოლოდ ერთხელ გამოიყენება, ორი სიტყვა ზედმეტია.",
text:`The story of tea

Tea is the most popular drink in the world after (1). According to an old Chinese legend, it was discovered by (2) when leaves from a wild tree fell into an emperor's pot of hot water. He liked the (3) and asked for more.

For hundreds of years tea was drunk only in Asia. In the seventeenth century ships began to (4) it to Europe, where it was so (5) that only rich families could buy it. They even kept it in (6) boxes so that servants would not steal it.

In Georgia tea has been (7) since the nineteenth century. The warm, wet (8) of the west of the country is perfect for it. In Soviet times Georgian tea was sold in many republics, but after 1991 most factories (9). Many fields were left (10) for years.

Today the situation is changing. Small family farms are producing tea by hand again, and visitors can (11) in the harvest. Some of these teas have already won international (12).`,
bank:["water","accident","taste","bring","expensive","locked","grown","climate","closed","empty","take part","prizes","cheap","forget"],items:[["(1)","water"],["(2)","accident"],["(3)","taste"],["(4)","bring"],["(5)","expensive"],["(6)","locked"],["(7)","grown"],["(8)","climate"],["(9)","closed"],["(10)","empty"],["(11)","take part"],["(12)","prizes"]]},
{title:"ტექსტის შევსება",task:"აირჩიეთ სწორი ფორმა გამოტოვებული ადგილისთვის.",
text:`A letter from Edinburgh

Dear Nino,

I (1) in Edinburgh for three weeks now, and I still get lost every day. The family I am staying (2) is very kind. They have two children, (3) speak so fast that I understand only half of what they say.

Yesterday we (4) to the castle. While we (5) in the queue, it started to rain, and nobody except me had (6) umbrella. People here say that if you don't like the weather, you (7) just wait five minutes.

My classes are (8) than I expected, but the teacher is great. She told us (9) afraid of making mistakes. If I (10) more free time, I would visit Glasgow too.

I'm looking forward to (11) you in July. Please write soon and tell me (12) your exams went.

Love, Salome`,
items:[["(1)",["have been","am","was","had been"]],["(2)",["with","by","to","of"]],["(3)",["who","which","whose","what"]],["(4)",["went","have gone","go","were gone"]],["(5)",["were waiting","waited","are waiting","have waited"]],["(6)",["an","a","the","any of"]],["(7)",["should","ought","are","have"]],["(8)",["more difficult","difficulter","most difficult","as difficult"]],["(9)",["not to be","to not being","don't be","not being"]],["(10)",["had","have","will have","would have"]],["(11)",["seeing","see","have seen","be seen"]],["(12)",["how","what","that","which"]]]},
{title:"დიალოგი",task:"აირჩიეთ წინადადება, რომელიც დიალოგს ავსებს. ორი წინადადება ზედმეტია.",
text:`At the train station

Clerk: Good morning. How can I help you?
Luka: Good morning. (1)
Clerk: Certainly. When would you like to travel?
Luka: (2)
Clerk: There is a train at 8:00 and another one at 17:20.
Luka: (3)
Clerk: It arrives at 13:05, so the journey takes about five hours.
Luka: That's fine. (4)
Clerk: Thirty-five lari in second class. Would you like a seat by the window?
Luka: (5)
Clerk: Here you are. Seat 14, by the window.
Luka: Thank you. (6)
Clerk: From platform two. Have a good journey!`,
bank:["I'd like a ticket to Batumi, please.","On Friday morning, if possible.","What time does the first one get there?","How much is it?","Yes, please. I love looking at the sea.","Which platform does it leave from?","I've already been to Batumi.","Can I pay you back next week?"],items:[["(1)","I'd like a ticket to Batumi, please."],["(2)","On Friday morning, if possible."],["(3)","What time does the first one get there?"],["(4)","How much is it?"],["(5)","Yes, please. I love looking at the sea."],["(6)","Which platform does it leave from?"]]}
],[
{title:"ტექსტის გაგება: შესაბამისობა",task:"რომელ აბზაცს (A–F) შეესაბამება დებულება? ერთ აბზაცს შეიძლება ერთზე მეტი დებულება შეესაბამებოდეს.",
text:`Summer courses for teenagers

A. Green Hands. Spend two weeks on a farm in Kakheti. You will pick fruit, feed animals and cook what you have grown. Phones are kept in the office and given back for one hour in the evening. Price includes meals and a bed in a shared house.

B. Code Camp. Build your first mobile game in ten days. No experience is needed, but you must bring your own laptop. Classes are in the city centre from ten to four, and students go home in the evening.

C. Stage Lights. Actors from the city theatre teach movement, voice and stage make-up. On the last evening students perform a short play for parents and friends. Places are limited to fifteen.

D. Peak Club. Learn to climb safely with professional guides near Stepantsminda. You need a letter from your doctor and good walking boots. Helmets and ropes are provided.

E. Word Factory. Write stories, interviews and reviews, and see them printed in a real magazine at the end of the month. Lessons are online, twice a week, so you can join from anywhere.

F. Helping Paws. Work as a volunteer in an animal shelter. You won't pay anything, and you will receive a certificate. You have to be at least sixteen and promise to come every morning for three weeks.`,
bank:["A","B","C","D","E","F"],items:[["This course costs nothing.","F"],["You can take this course without leaving home.","E"],["You need a medical document for this course.","D"],["You will show your work to an audience at the end.","C"],["You have to have your own equipment, a computer.","B"],["You cannot use your phone for most of the day.","A"],["There is an age limit.","F"],["You will stay overnight in a house with other people.","A"]]},
{title:"ტექსტის გაგება",task:"წაიკითხეთ ტექსტი და აირჩიეთ სწორი პასუხი.",
text:`The wrong suitcase

My brother always says that all black suitcases look the same, and that people who buy one deserve what they get. I had a black suitcase. When I opened it in my hotel room in Vienna, I found three men's shirts, a pair of enormous shoes and a violin bow, carefully wrapped in a towel.

I called the airport. A tired voice told me to come back in the morning. My concert was not until the following evening, but my dress and my music were in my own bag, wherever it was. I play the piano, so at least nobody expected me to carry my instrument.

Then I noticed a paper label inside the lid with a name, Emil Hartmann, and a phone number. The man who answered was almost shouting. He had opened my suitcase an hour earlier. "You have my bow!" he said. "I have been calling every hotel in the city!" He was playing that same night and had been trying to borrow a bow from a friend.

We met halfway, on a bridge, both of us running. We exchanged suitcases without even shaking hands, and he jumped into a taxi. A minute later my phone rang. "I forgot to say thank you," said Emil. "There is a ticket for you at the door."

So I spent my first evening in Vienna in the front row, in the jeans I had travelled in, among people in evening dress. He played beautifully. The next night he sat in the front row for me. The following week I bought a yellow suitcase, and I have never been so happy with something so ugly.`,
items:[["What is the brother's opinion about black suitcases?",["Their owners should not be surprised by such problems","They are the best choice for travelling","They are too expensive","They are only for musicians"]],["When did the writer discover the mistake?",["In the hotel room","At the airport","On the plane","At the concert hall"]],["Why was the airport not helpful at first?",["They asked the writer to wait until the next day","Nobody answered the phone","They did not speak English","They had lost the suitcase for ever"]],["What did the writer need from the lost suitcase?",["Clothes and music for the concert","A musical instrument","A passport","A plane ticket"]],["How did the writer find the other owner?",["There was a label in the suitcase","The airport gave the number","He came to the hotel","They had met on the plane"]],["Why was Emil in such a hurry?",["He had a concert that evening","He was late for a flight","He was meeting a friend","His taxi was too expensive"]],["How did the writer feel different from others at Emil's concert?",["Because of the clothes","Because of the seat","Because of the language","Because of arriving late"]],["Why did the writer buy a yellow suitcase?",["It would be easy to recognize","It was the most beautiful one","It was a present for Emil","The black one was broken"]]]},
{title:"სიტყვების ჩასმა",task:"აირჩიეთ სიტყვა გამოტოვებული ადგილისთვის. თითოეული სიტყვა მხოლოდ ერთხელ გამოიყენება, ორი სიტყვა ზედმეტია.",
text:`Why we sleep

We spend about a third of our (1) asleep, yet scientists still do not (2) everything about it. What they do know is that sleep is not a waste of (3). While the body rests, the brain is (4).

During the night the brain goes over the events of the day and decides what to (5) and what to throw away. That is why students who sleep well before an exam often get better (6) than those who study until morning.

Most teenagers need eight to ten hours a night, but very (7) of them get it. One (8) is the telephone. The light from the screen tells the brain that it is still day, so it becomes (9) to fall asleep.

Doctors give simple (10). Go to bed at the same time every day, keep your room cool and dark, and leave your phone in (11) room. If you are tired in the afternoon, a (12) sleep of twenty minutes can help, but a longer one may keep you awake at night.`,
bank:["lives","understand","time","busy","keep","results","few","reason","harder","advice","another","short","many","noisy"],items:[["(1)","lives"],["(2)","understand"],["(3)","time"],["(4)","busy"],["(5)","keep"],["(6)","results"],["(7)","few"],["(8)","reason"],["(9)","harder"],["(10)","advice"],["(11)","another"],["(12)","short"]]},
{title:"ტექსტის შევსება",task:"აირჩიეთ სწორი ფორმა გამოტოვებული ადგილისთვის.",
text:`The lighthouse keeper

Until 1998 the lighthouse on Bell Rock Point (1) by one man, Arthur Penn. He (2) there for thirty-one years and left the island only (3) a month to buy food.

People often asked him (4) he was lonely. He always answered that he had (5) books and too much work to feel alone. Every evening he climbed 142 steps (6) the lamp. If the lamp (7) out, ships would not see the rocks.

One winter night, while he (8) dinner, he heard a strange sound. A small fishing boat (9) a rock, and two men were in the water. Arthur (10) swim well, but he had a rope and a strong voice. Both men were saved.

Now the light works by computer, and the house (11) into a museum. Arthur visits it every spring. "The computer is (12) than I was," he says, "but it makes terrible tea."`,
items:[["(1)",["was looked after","looked after","is looked after","was looking after"]],["(2)",["had lived","has lived","lives","is living"]],["(3)",["once","one","first","ones"]],["(4)",["if","that","what","do"]],["(5)",["too many","too much","very much","a little"]],["(6)",["to light","for light","lighting","light"]],["(7)",["went","goes","will go","would go"]],["(8)",["was making","made","makes","has made"]],["(9)",["had hit","hits","has hit","was hit"]],["(10)",["couldn't","mustn't","can't","shouldn't"]],["(11)",["has been turned","has turned","is turning","turned"]],["(12)",["more reliable","reliabler","most reliable","as reliable"]]]},
{title:"დიალოგი",task:"აირჩიეთ წინადადება, რომელიც დიალოგს ავსებს. ორი წინადადება ზედმეტია.",
text:`At the doctor's

Doctor: Come in and sit down. What seems to be the problem?
Anna: (1)
Doctor: I'm sorry to hear that. How long have you had it?
Anna: (2)
Doctor: And have you taken anything for it?
Anna: (3)
Doctor: I see. Let me look. Open your mouth, please. Yes, it's quite red.
Anna: (4)
Doctor: No, it isn't. You need rest and plenty of warm drinks.
Anna: (5)
Doctor: I'd stay at home until Monday, to be safe.
Anna: All right. (6)
Doctor: Only if you don't feel better in a week.`,
bank:["I have a terrible sore throat.","Since Tuesday evening.","Only some tea with honey.","Is it anything serious?","Can I go to school tomorrow?","Should I come and see you again?","I'd like to book a table for two.","My doctor is on holiday."],items:[["(1)","I have a terrible sore throat."],["(2)","Since Tuesday evening."],["(3)","Only some tea with honey."],["(4)","Is it anything serious?"],["(5)","Can I go to school tomorrow?"],["(6)","Should I come and see you again?"]]}
]];
ENGLISH_EXAMS.forEach((parts,v)=>{let n=0;parts.forEach(part=>{part.bank?.sort();part.items.forEach(([q,a],i)=>{
  const gap=/^\(\d+\)$/.test(q), id=`xe${v+1}-${++n}`;
  let opts=part.bank, ans=opts?opts.indexOf(a):0;
  if(!opts){opts=[...a];ans=(n*7+(n>>2))%4;[opts[0],opts[ans]]=[opts[ans],opts[0]]}
  PROBLEMS.push({id,subject:"englishExam",variant:v,type:"mc",level:2,ans,text:part.text,gap:gap?q:"",task:part.task,ka:[part.title,gap?`გამოტოვებული ადგილი ${q}`:q,"","",opts]});
})})});
