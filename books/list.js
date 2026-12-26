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
