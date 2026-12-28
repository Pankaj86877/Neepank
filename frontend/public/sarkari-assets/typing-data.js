// Original exam presets, passage bank, lessons and finger guide data.
// No copyrighted passages; all text written specifically for Sarkari Exam Practice.

export const PRESETS=[
 {
  id:'ssc-chsl-ldc',
  name:'SSC CHSL LDC / JSA',
  group:'SSC',
  badge:'QUALIFYING',
  hindiLabel:'Clerk / Junior Secretariat Assistant Typing Test',
  languages:['en','hi'],
  hindiLayouts:['mangal'],
  minutes:10,
  metric:'wpm',
  targetWpm:{en:35,hi:30},
  categories:[
   {id:'ur',label:'UR (7% limit)',errorLimit:7},
   {id:'other',label:'OBC / EWS / SC / ST (10% limit)',errorLimit:10}
  ],
  backspaceInExam:true,
  backspaceNote:'Practice mode: Backspace allowed. Exam mode: SSC CHSL typing software generally permits editing/Backspace within the time limit (confirm in your admit card instructions).',
  source:'SSC CHSL 2025/2026 Tier-II skill test pattern — Hindi uses Mangal (Unicode) only.',
  passagePool:'general',
  scoring:'standard'
 },
 {
  id:'ssc-chsl-deo',
  name:'SSC CHSL DEO',
  group:'SSC',
  badge:'DATA ENTRY',
  hindiLabel:'Data Entry Speed Test (KDPH)',
  languages:['en'],
  hindiLayouts:[],
  minutes:15,
  metric:'kdph',
  variants:[
   {id:'15000',label:'15,000 KDPH (Named ministries · ~3,750 KD)',targetKdph:15000,targetKd:3750,targetWpm:50},
   {id:'8000',label:'8,000 KDPH (Other depts · ~2,000 KD)',targetKdph:8000,targetKd:2000,targetWpm:27}
  ],
  categories:[
   {id:'ur',label:'UR (5% limit)',errorLimit:5},
   {id:'other',label:'Other categories (7% limit)',errorLimit:7}
  ],
  backspaceInExam:true,
  backspaceNote:'Practice & Exam mode: Backspace is allowed. Complete the target key depressions within 15 minutes.',
  source:'SSC CHSL 2025/2026 DEO Data Entry guidelines — 15,000 KDPH (named ministries) or 8,000 KDPH (other departments).',
  passagePool:'data',
  scoring:'standard'
 },
 {
  id:'ssc-cgl-dest',
  name:'SSC CGL DEST',
  group:'SSC',
  badge:'8,000 KDPH',
  hindiLabel:'Data Entry Skill Test (~2,000 key depressions)',
  languages:['en'],
  hindiLayouts:[],
  minutes:15,
  metric:'kdph',
  targetKdph:8000,
  targetKd:2000,
  targetWpm:{en:27},
  categories:[
   {id:'ur',label:'UR (20% limit)',errorLimit:20},
   {id:'obc-ews',label:'OBC / EWS (25% limit)',errorLimit:25},
   {id:'other',label:'SC / ST / PwBD / Others (30% limit)',errorLimit:30}
  ],
  backspaceInExam:true,
  backspaceNote:'Practice & Exam mode: Backspace is allowed. Target ~2,000 key depressions in 15 minutes (8,000 KDPH ≈ 27 WPM).',
  source:'SSC CGL 2025/2026 Tier-II Module-II DEST guidelines — max error 20% UR / 25% OBC-EWS / 30% others.',
  passagePool:'data',
  scoring:'standard'
 },
 {
  id:'rrb-ntpc-cbts',
  name:'RRB NTPC CBTST',
  group:'Railways',
  badge:'PENALTY RULE',
  hindiLabel:'Typing Skill Test (applicable posts)',
  languages:['en','hi'],
  hindiLayouts:['krutidev','mangal'],
  minutes:10,
  metric:'wpm',
  targetWpm:{en:30,hi:25},
  categories:[
   {id:'all',label:'All categories (5% free, then 10× penalty)',errorLimit:5}
  ],
  backspaceInExam:false,
  backspaceNote:'Practice mode: Backspace allowed. Exam mode: Backspace is DISABLED (recent RRB CBTST cycles restrict backspace/editing — confirm in your official notice).',
  source:'RRB NTPC CBTST guidelines (Junior/Senior Clerk cum Typist, etc.) — ~5% mistakes ignored, then 10 words deducted per extra mistake.',
  passagePool:'general',
  scoring:'rrb'
 },
 {
  id:'court-clerk',
  name:'Court Clerk / High Courts',
  group:'Courts',
  badge:'LEGAL',
  hindiLabel:'Court Clerk Typing (Kruti Dev / Mangal)',
  languages:['en','hi'],
  hindiLayouts:['krutidev','mangal'],
  minutes:10,
  metric:'wpm',
  targetWpm:{en:35,hi:30},
  categories:[
   {id:'all',label:'General pattern (5% limit)',errorLimit:5}
  ],
  layoutNotes:{
   krutidev:'Kruti Dev 010: Common in Hindi-belt court exams (e.g. UP/Allahabad, Rajasthan, MP, Bihar, Jharkhand High/District Courts).',
   mangal:'Mangal (Unicode): Used by courts that accept Unicode / Inscript / Remington Gail layouts.'
  },
  backspaceInExam:false,
  backspaceNote:'Practice mode: Backspace allowed. Exam mode: Backspace disabled (many court typing tests restrict editing — confirm in your court notice).',
  source:'General High Court / District Court Clerk pattern — exact rules vary by court and state.',
  passagePool:'legal',
  scoring:'standard'
 },
 {
  id:'rbi-assistant',
  name:'RBI Assistant',
  group:'Banking',
  badge:'QUALIFYING',
  hindiLabel:'Qualifying Typing Practice (30 WPM)',
  languages:['en','hi'],
  hindiLayouts:['mangal'],
  minutes:10,
  metric:'wpm',
  targetWpm:{en:30,hi:30},
  categories:[
   {id:'all',label:'Qualifying target (5% limit)',errorLimit:5}
  ],
  backspaceInExam:true,
  backspaceNote:'Practice & Exam mode: Backspace allowed. 30 WPM qualifying speed target.',
  source:'RBI Assistant general typing benchmark (30 WPM English or Hindi). Confirm with the latest cycle notice.',
  passagePool:'banking',
  scoring:'standard'
 },
 {
  id:'bank-clerk',
  name:'Bank Clerk (Job-Ready)',
  group:'Banking',
  badge:'NO EXAM TEST',
  hindiLabel:'Job-Readiness Only (Not in IBPS/SBI)',
  languages:['en','hi'],
  hindiLayouts:['mangal'],
  minutes:10,
  metric:'wpm',
  targetWpm:{en:30,hi:25},
  categories:[
   {id:'all',label:'95%+ accuracy target (5% limit)',errorLimit:5}
  ],
  honestNotice:'IBPS / SBI Clerk selection has NO typing test. This preset is only for job readiness and private bank checks.',
  backspaceInExam:true,
  backspaceNote:'Practice mode: Backspace allowed. Target: 95%+ accuracy.',
  source:'Job-readiness benchmark (not an official IBPS/SBI Clerk exam requirement).',
  passagePool:'banking',
  scoring:'standard'
 },
 {
  id:'custom',
  name:'Custom Practice',
  group:'Custom',
  badge:'OWN PASSAGE',
  hindiLabel:'Choose your own passage and duration',
  languages:['en','hi'],
  hindiLayouts:['mangal','krutidev'],
  minutes:5,
  durations:[1,2,5,10,15],
  metric:'wpm',
  targetWpm:{en:30,hi:25},
  categories:[
   {id:'all',label:'5% error target',errorLimit:5}
  ],
  backspaceInExam:true,
  backspaceNote:'Practice mode: Backspace allowed. Paste text or upload a .txt file — everything stays inside your browser.',
  source:'Self-practice mode. Files never leave your browser.',
  passagePool:'general',
  scoring:'standard'
 }
]

// Search guard for exams without typing test
export const NO_TYPING_EXAMS={
 upsc:'UPSC CSE does not have a typing test.',
 cse:'UPSC CSE does not have a typing test.',
 ias:'UPSC CSE does not have a typing test.',
 ips:'UPSC CSE does not have a typing test.',
 ifs:'UPSC CSE does not have a typing test.'
}

// Original passages (no copyrighted material) grouped by pool, language, difficulty.
export const PASSAGES={
 general:{
  en:{
   beginner:[
    {id:'g-eb-1',title:'Morning Office Routine',text:'Every working day starts early in a clean and quiet office. Staff members arrive on time and sign the attendance register at the front desk. They open their files, check urgent letters, and plan the tasks for the day. Polite speech and steady work help every visitor feel welcome and supported. By lunch hour most simple requests are closed, and pending files are sent to the senior officer for review before closing time.'},
    {id:'g-eb-2',title:'Public Library Service',text:'A public library is a useful place for students and citizens alike. It gives quiet tables, good light, and free access to books and daily papers. Visitors keep their phones silent so others can study in peace. Returning books on time lets the next reader use them without delay. Small reading rooms in every town build strong habits of learning and clear thinking across all age groups.'},
    {id:'g-eb-3',title:'Clean Water and Health',text:'Clean drinking water is a basic need for every family in the country. Communities work together to keep local wells, tanks, and canals free from waste. Boiling or filtering water helps prevent many common illnesses during the rainy season. Simple daily habits such as washing hands with soap protect children at school and elders at home. Healthy citizens build a stronger and happier nation every single day.'}
   ],
   exam:[
    {id:'g-ee-1',title:'Digital Records in Administration',text:'Modern government offices are steadily replacing bulky paper ledgers with secure digital registers. Electronic filing allows citizens to track applications online without travelling long distances or waiting in crowded queues. Clerks verify uploaded documents, assign unique dispatch numbers, and forward completed notes to the approving authority within fixed timelines. Periodic backups and role-based access ensure that official records remain accurate, traceable, and safe from accidental loss or damage. When every employee maintains clear naming standards and updates status promptly, service delivery becomes transparent, predictable, and far more responsive to public needs across urban and rural blocks alike.'},
    {id:'g-ee-2',title:'Public Transport and Commuters',text:'Reliable public transport connects residential colonies with schools, hospitals, markets, and industrial estates. Buses and suburban trains carry thousands of daily workers while reducing traffic congestion and fuel consumption on city roads. Clear route boards, digital fare cards, and well-maintained waiting shelters make commuting comfortable for senior citizens and students. Punctual scheduling depends on coordinated dispatch rooms, regular vehicle inspection, and courteous drivers who observe every safety rule. Expanding last-mile feeder links from metro stations further encourages residents to choose shared transit over private vehicles, keeping air cleaner and daily travel stress lower for everyone.'},
    {id:'g-ee-3',title:'Skill Development for Youth',text:'Practical skill training plays a vital role in preparing young graduates for modern workplaces. Alongside academic degrees, employers look for clear communication, basic spreadsheet accuracy, time management, and steady keyboard speed. Short modular courses conducted at district centres let learners practise on real office formats such as memos, tables, and correspondence logs. Regular self-assessment helps candidates spot weak areas early and build confidence through disciplined daily effort rather than last-minute cramming. When training aligns with local industry demand, youth gain stable employment opportunities while contributing fresh energy and technical fluency to regional enterprises.'}
   ],
   hard:[
    {id:'g-eh-1',title:'Circular No. 14/2026: Record Audit',text:'Circular No. 14/2026-Estt., dated 18/03/2026: All Section Officers (SOs) are directed to complete the quarterly verification of Files #102-A through #289-C on or before 30/04/2026 (5:30 PM). Discrepancies exceeding 2.5% in stock registers—including stationery, toner cartridges, and LAN cables—must be logged in Form GFR-19 and countersigned by the Deputy Director (Admin). Please ensure that 100% of scanned vouchers use the format YYYY-MM-DD_DeptCode_VoucherNo.pdf; files missing metadata or containing spaces will be returned unreviewed. Queries may be sent to the Nodal Desk (Ext. 408 / 412).'},
    {id:'g-eh-2',title:'Annual Dispatch & Budget Summary',text:'During FY 2025-26, the Regional Dispatch Unit processed 14,820 outward letters, 3,495 RTI replies (98.4% within the 30-day statutory window), and 1,276 e-Tender notices. Total expenditure stood at Rs. 48,65,240/- against a sanctioned grant of Rs. 50,00,000/-, leaving a savings balance of Rs. 1,34,760/- (2.70%). Note: Revised rates of Rs. 18.50/km for hired utility vehicles apply w.e.f. 01/04/2026, subject to logbook verification by Grade-II Clerks. Forward consolidated statements (signed, stamped & paginated) by e-mail/hard copy before 12/05/2026.'}
   ]
  },
  hi:{
   beginner:[
    {id:'g-hb-1',title:'प्रातःकालीन कार्यालय व्यवस्था',text:'सरकारी कार्यालय में सभी कर्मचारी समय पर पहुँचते हैं। सबसे पहले उपस्थिति रजिस्टर में हस्ताक्षर किए जाते हैं। उसके बाद मेज पर रखी फाइलों की जाँच होती है और जरूरी पत्रों का उत्तर तैयार किया जाता है। साफ अक्षर और सही वर्तनी से काम जल्दी और ठीक तरह पूरा होता है। नागरिकों के साथ विनम्र व्यवहार करने से कार्यालय की अच्छी छवि बनती है।'},
    {id:'g-hb-2',title:'पुस्तकालय और पढ़ाई',text:'अध्ययन के लिए शांत वातावरण सबसे आवश्यक होता है। पुस्तकालय में सभी पाठक समय से बैठते हैं और ध्यान से अपनी किताब पढ़ते हैं। मोबाइल फोन बंद रखना सबकी जिम्मेदारी है। रोज थोड़ा समय टाइपिंग और पठन अभ्यास में लगाने से गति और सटीकता दोनों बढ़ती हैं। नियमित अभ्यास ही सफलता का सबसे सरल मार्ग है।'},
    {id:'g-hb-3',title:'स्वच्छ जल और स्वास्थ्य',text:'शुद्ध पेयजल हर परिवार की बुनियादी आवश्यकता है। हमें अपने घर और आसपास की सफाई पर पूरा ध्यान देना चाहिए। बारिश के मौसम में पानी उबालकर या छानकर पीना लाभदायक होता है। हाथ धोने की आदत बच्चों को कई बीमारियों से बचाती है। स्वस्थ नागरिक ही एक मजबूत और प्रगतिशील देश का निर्माण करते हैं।'}
   ],
   exam:[
    {id:'g-he-1',title:'डिजिटल अभिलेख प्रणाली',text:'वर्तमान समय में प्रशासनिक कार्यों को सरल और पारदर्शी बनाने के लिए डिजिटल अभिलेख प्रणाली अपनाई जा रही है। अब नागरिक अपने आवेदनों की स्थिति घर बैठे ऑनलाइन देख सकते हैं और अनावश्यक यात्रा से बच जाते हैं। लिपिक प्रत्येक प्राप्त दस्तावेज की सावधानीपूर्वक जाँच करते हैं और निर्धारित समय सीमा के भीतर उसे संबंधित अधिकारी को भेजते हैं। नियमित बैकअप लेने से महत्वपूर्ण सूचनाएँ सुरक्षित रहती हैं और किसी भी प्रकार की त्रुटि को तुरंत सुधारा जा सकता है। स्पष्ट कार्यप्रणाली से समय की बचत होती है और जनता का विश्वास बढ़ता है।'},
    {id:'g-he-2',title:'सफलता में निरंतर अभ्यास का महत्व',text:'किसी भी प्रतियोगी परीक्षा की तैयारी में धैर्य और निरंतर अभ्यास की भूमिका अत्यंत महत्वपूर्ण होती है। केवल अंतिम दिनों में अधिक घंटे पढ़ने से बेहतर है कि प्रतिदिन निर्धारित समय पर विषयवार अध्ययन किया जाए। विशेष रूप से टाइपिंग कौशल के लिए उँगलियों की सही स्थिति, शुद्ध वर्तनी और एक समान गति बनाए रखना आवश्यक है। जब अभ्यर्थी बिना जल्दबाजी के ध्यानपूर्वक वाक्य टाइप करता है तो गलतियाँ स्वतः कम हो जाती हैं। नियमित समीक्षा और आत्मविश्वास के साथ लक्ष्य आसानी से प्राप्त किया जा सकता है।'}
   ],
   hard:[
    {id:'g-hh-1',title:'परिपत्र संख्या 14/2026',text:'परिपत्र संख्या 14/2026, दिनांक 18 मार्च 2026: सभी अनुभाग अधिकारियों को निर्देशित किया जाता है कि वित्तीय वर्ष 2025-26 के अंतर्गत लंबित पत्रावलियों एवं अभिलेखों का सत्यापन 30 अप्रैल 2026 तक पूर्ण करें। किसी भी प्रकार की विसंगति पाए जाने पर निर्धारित प्रपत्र में टिप्पणी अंकित कर उप निदेशक को प्रस्तुत करें। स्कैन किए गए दस्तावेजों की स्पष्टता, दिनांक और संदर्भ संख्या का मिलान अनिवार्य है। विलंब की स्थिति में लिखित स्पष्टीकरण देना होगा।'}
   ]
  }
 },
 legal:{
  en:{
   beginner:[
    {id:'l-eb-1',title:'Simple Application to Registrar',text:'To the Registrar, District Court. Subject: Request for certified copy of order. Respected Sir, I am the applicant in the above noted matter listed before this court. I request that a certified copy of the final order passed last week may kindly be issued to me on payment of the prescribed fee. I shall be grateful for your kind and timely assistance in this matter. Yours faithfully, Applicant.'}
   ],
   exam:[
    {id:'l-ee-1',title:'District Court Registry Note',text:'In the Court of the District Judge, Civil Division. Upon hearing learned counsel for both the plaintiff and the defendant, and after careful perusal of the pleadings, affidavits, and documentary evidence placed on record, the court notes that the dispute relates primarily to the demarcation of adjoining agricultural plots. Neither party disputes the registered sale deeds executed prior to the year two thousand. Accordingly, the registry is directed to issue notice to the revenue inspector to submit a verified site sketch before the next date of hearing. Both sides shall maintain status quo in respect of the boundary wall until further orders.'},
    {id:'l-ee-2',title:'Judicial Order Extract',text:'The present petition has been filed seeking a direction to the competent authority to dispose of the pending representation in accordance with law. Learned standing counsel submits that the verification of service records requires four weeks owing to archival retrieval from the regional branch. Having regard to the age of the petitioner and the limited nature of the relief sought, this court deems it fit to grant a final period of six weeks to pass a reasoned speaking order and communicate the same to the petitioner by registered post. No order as to costs.'}
   ],
   hard:[
    {id:'l-eh-1',title:'Cause List & Misc. Petition No. 412/2026',text:'Misc. Civil Petition No. 412/2026 (CNR: UPAB01-002941-2026). Listed before Bench-II at 10:30 AM, dated 22/04/2026. Section 151 CPC read with Order VII, Rule 11: Respondent Nos. 1 to 3 have filed their counter-affidavit along with Annexures A-1 to A-6 (pp. 14–48). Petitioner seeks 14 days to file a rejoinder affidavit. Registry to verify court fee deficit of Rs. 1,250/- and list for final hearing on 14/05/2026. Copy forwarded to Govt. Pleader & Record Room.'}
   ]
  },
  hi:{
   beginner:[
    {id:'l-hb-1',title:'न्यायालय में प्रमाणित प्रति हेतु आवेदन',text:'सेवा में, माननीय न्यायाधीश महोदय, जिला न्यायालय। विषय: आदेश की प्रमाणित प्रतिलिपि प्रदान करने बाबत। महोदय, निवेदन है कि मैं उपरोक्त वाद में आवेदक हूँ। प्रकरण में पारित अंतिम आदेश की प्रमाणित प्रति की मुझे आवश्यकता है। निर्धारित शुल्क जमा करने को मैं तैयार हूँ। अतः कृपया आदेश की प्रमाणित प्रति दिलाने की कृपा करें। धन्यवाद।'}
   ],
   exam:[
    {id:'l-he-1',title:'न्यायालय आदेश का सार',text:'न्यायालय श्रीमान जिला न्यायाधीश, सिविल प्रभाग। दोनों पक्षों के विद्वान अधिवक्ताओं की बहस सुनी गई तथा पत्रावली पर उपलब्ध दस्तावेजों, शपथ पत्रों और साक्ष्यों का सावधानीपूर्वक अवलोकन किया गया। विवाद का मुख्य विषय संलग्न भूखंड की सीमा निर्धारण से संबंधित है। अतः कार्यालय को निर्देश दिया जाता है कि राजस्व निरीक्षक को आगामी तिथि से पूर्व स्थलीय निरीक्षण आख्या प्रस्तुत करने हेतु नोटिस जारी किया जाए। अग्रिम आदेश तक दोनों पक्ष यथास्थिति बनाए रखेंगे।'}
   ],
   hard:[
    {id:'l-hh-1',title:'विविध याचिका संख्या 412/2026',text:'विविध दीवानी याचिका संख्या 412/2026, दिनांक 22 अप्रैल 2026: उत्तरदाता संख्या 1 से 3 द्वारा प्रति शपथ पत्र एवं संलग्नक ए-1 से ए-6 पत्रावली पर दाखिल किए गए हैं। याची के अधिवक्ता ने प्रत्युत्तर दाखिल करने हेतु दो सप्ताह का समय माँगा है, जिसे स्वीकार किया जाता है। निबंधक कार्यालय न्यायालय शुल्क की कमी रुपये 1,250 की जाँच कर आगामी सुनवाई तिथि 14 मई 2026 नियत करे।'}
   ]
  }
 },
 banking:{
  en:{
   beginner:[
    {id:'b-eb-1',title:'Opening a Savings Account',text:'Any citizen can open a savings account at a local bank branch by filling a simple form. The customer submits identity proof, address proof, and a recent passport size photo to complete KYC. Once verified, the bank gives a passbook, account number, and IFSC code. Customers can deposit money, receive funds by NEFT or IMPS, and set up recurring deposits to save every month.'}
   ],
   exam:[
    {id:'b-ee-1',title:'Digital Payments and KYC Compliance',text:'Indian commercial banks rely on strict KYC verification to keep customer accounts safe from fraud and unauthorized transactions. At the branch counter, staff guide account holders through updating mobile numbers, nominating beneficiaries, and understanding the difference between CASA balances and fixed term products such as FD and RD. For electronic transfers, NEFT clears in continuous half-hourly batches, whereas RTGS settles high-value instructions immediately on a gross basis. Customers are reminded never to share one-time passwords, card PIN numbers, or internet banking credentials with anyone calling on the phone.'},
    {id:'b-ee-2',title:'Branch Cash and Clearing Operations',text:'Smooth branch operations depend on accurate voucher entry and timely reconciliation of daily cash drawers. Each cheque presented for clearing must be checked for date validity, matching words and figures, and a clear account holder signature. During monthly audits, officers review dormant accounts, locker rent renewals, and pending KYC re-verification notices. Clear communication about service charges, minimum average balance, and grievance redressal channels builds long-term trust with both retail depositors and small business borrowers.'}
   ],
   hard:[
    {id:'b-eh-1',title:'Branch Reconciliation Memo — NEFT/RTGS',text:'Memo Ref: BR/OPS/2026/089 (IFSC: SBIN0004821). On 19/05/2026, total CASA inflows comprised 412 NEFT credits (Rs. 64,18,520.00), 19 RTGS settlements (Rs. 1,42,75,000.00), and 38 FD/RD renewals (avg. ROI 6.85% p.a.). Re-KYC remains pending for 27 accounts flagged under Category-B. Teller #3 reported a mismatch of Rs. 200/- in the 14:30 batch; rectified against Voucher #8841-R. Forward signed BR-4 summary to Regional Office before 18:00 hrs.'}
   ]
  },
  hi:{
   beginner:[
    {id:'b-hb-1',title:'बचत खाता और केवाईसी',text:'बैंक में नया बचत खाता खोलने के लिए पहचान पत्र और पते का प्रमाण जमा करना आवश्यक है। इस प्रक्रिया को केवाईसी कहा जाता है। खाता सक्रिय होने के बाद ग्राहक को पासबुक और खाता संख्या मिलती है। पैसे भेजने के लिए एनईएफटी या आरटीजीएस जैसी डिजिटल सेवाओं का उपयोग किया जा सकता है।'}
   ],
   exam:[
    {id:'b-he-1',title:'बैंकिंग सेवाएँ और ग्राहक सुरक्षा',text:'आधुनिक बैंकिंग प्रणाली में डिजिटल लेनदेन ने ग्राहकों का समय और श्रम दोनों बचाए हैं। एनईएफटी और आरटीजीएस के माध्यम से देश के किसी भी कोने में सुरक्षित रूप से धनराशि स्थानांतरित की जा सकती है। सावधि जमा यानी एफडी और आवर्ती जमा यानी आरडी से नियमित बचत पर सुनिश्चित ब्याज प्राप्त होता है। बैंक शाखा के कर्मचारी ग्राहकों को केवाईसी अद्यतन कराने तथा किसी भी अनजान कॉल पर ओटीपी या पिन साझा न करने की सलाह देते हैं।'}
   ],
   hard:[
    {id:'b-hh-1',title:'शाखा मिलान ज्ञापन 2026',text:'संदर्भ संख्या: शाखा/परिचालन/2026/089, दिनांक 19 मई 2026: आज की कुल लेनदेन रिपोर्ट में 412 एनईएफटी प्रविष्टियाँ (रुपये 64,18,520) तथा 19 आरटीजीएस निपटान (रुपये 1,42,75,000) दर्ज किए गए। कुल 38 एफडी/आरडी खातों का नवीनीकरण 6.85 प्रतिशत वार्षिक ब्याज दर पर हुआ। 27 खातों में केवाईसी अद्यतन लंबित है जिसे अगले कार्यदिवस तक पूर्ण करना अनिवार्य है।'}
   ]
  }
 },
 // Full-length data entry passages for DEO (15k = ~3800 KD, 8k = ~2050 KD) & DEST (~2050 KD)
 data:{
  en:{
   beginner:[
    {id:'d-eb-1',title:'Employee Directory Entry (~2,050 KD)',text:buildDataPassage('8k-1')},
    {id:'d-eb-2',title:'District Dispatch Log (~2,050 KD)',text:buildDataPassage('8k-2')}
   ],
   exam:[
    {id:'d-ee-1',title:'Ministry Staff & Dispatch Ledger (~2,050 KD)',text:buildDataPassage('8k-1')},
    {id:'d-ee-2',title:'Regional Office Voucher Register (~2,100 KD)',text:buildDataPassage('8k-2')},
    {id:'d-ee-15k',title:'Central Secretariat Master Entry (~3,850 KD)',text:buildDataPassage('15k-1')}
   ],
   hard:[
    {id:'d-eh-1',title:'Audit Records & Asset Codes (~2,150 KD)',text:buildDataPassage('8k-2')},
    {id:'d-eh-15k',title:'Full DEO 15,000 KDPH Entry (~3,900 KD)',text:buildDataPassage('15k-1')}
   ]
  }
 }
}

function buildDataPassage(kind){
 const rows=[
  'Entry 01 | Emp ID: EMP-2026-0142 | Name: Rajesh Kumar Verma | Dept: Finance & Accounts | Joining Date: 12/01/2021 | Basic Pay: Rs. 35,400 | Location: New Delhi 110001 | Ref: FIN/01/2026 | Status: Active.',
  'Entry 02 | Emp ID: EMP-2026-0143 | Name: Sunita Devi Sharma | Dept: General Administration | Joining Date: 03/06/2022 | Basic Pay: Rs. 29,200 | Location: Jaipur 302005 | Ref: GAD/02/2026 | Status: Active.',
  'Entry 03 | Emp ID: EMP-2026-0144 | Name: Amitabh Singh Chauhan | Dept: Public Works Registry | Joining Date: 19/09/2019 | Basic Pay: Rs. 44,900 | Location: Lucknow 226001 | Ref: PWR/03/2026 | Status: Verified.',
  'Entry 04 | Emp ID: EMP-2026-0145 | Name: Neha Rani Mishra | Dept: Digital Records Cell | Joining Date: 27/02/2023 | Basic Pay: Rs. 25,500 | Location: Patna 800001 | Ref: DRC/04/2026 | Status: Pending.',
  'Entry 05 | Emp ID: EMP-2026-0146 | Name: Manoj Kumar Gupta | Dept: Regional Audit Desk | Joining Date: 14/11/2020 | Basic Pay: Rs. 38,600 | Location: Bhopal 462001 | Ref: RAD/05/2026 | Status: Verified.',
  'Entry 06 | Emp ID: EMP-2026-0147 | Name: Kavita Kumari Joshi | Dept: Vigilance & RTI Unit | Joining Date: 08/04/2024 | Basic Pay: Rs. 21,700 | Location: Dehradun 248001 | Ref: VRT/06/2026 | Status: Active.',
  'Entry 07 | Emp ID: EMP-2026-0148 | Name: Vikramaditya Nair | Dept: Procurement Branch | Joining Date: 21/07/2018 | Basic Pay: Rs. 47,600 | Location: Kochi 682011 | Ref: PRB/07/2026 | Status: Closed.',
  'Entry 08 | Emp ID: EMP-2026-0149 | Name: Pooja Agarwal | Dept: Training & Welfare | Joining Date: 16/08/2022 | Basic Pay: Rs. 31,100 | Location: Indore 452001 | Ref: TWD/08/2026 | Status: Active.',
  'Entry 09 | Emp ID: EMP-2026-0150 | Name: Deepak Kumar Tiwari | Dept: Treasury Operations | Joining Date: 05/03/2021 | Basic Pay: Rs. 35,400 | Location: Varanasi 221002 | Ref: TRP/09/2026 | Status: Verified.',
  'Entry 10 | Emp ID: EMP-2026-0151 | Name: Anjali Mehta | Dept: Pension Settlement | Joining Date: 29/10/2019 | Basic Pay: Rs. 41,100 | Location: Chandigarh 160017 | Ref: PNS/10/2026 | Status: Active.',
  'Entry 11 | Emp ID: EMP-2026-0152 | Name: Suresh Chandra Yadav | Dept: Logistics & Fleet | Joining Date: 11/05/2020 | Basic Pay: Rs. 33,300 | Location: Prayagraj 211001 | Ref: LGF/11/2026 | Status: Active.',
  'Entry 12 | Emp ID: EMP-2026-0153 | Name: Rekha Kumari Patel | Dept: Estates & Quarters | Joining Date: 15/12/2021 | Basic Pay: Rs. 30,200 | Location: Ahmedabad 380009 | Ref: EST/12/2026 | Status: Pending.'
 ]
 const extra=[
  'Dispatch Log A: File #402/2026 sent from Block-B Room 204 to Deputy Secretary (Coord) on 02/04/2026 via Speed Post ED849201442IN. Weight: 240g, Postage: Rs. 47.00, Pages: 38, Ack Received: Yes.',
  'Dispatch Log B: File #403/2026 sent from Regional Annex to Accounts Officer (Bill) on 03/04/2026 via Speed Post ED849201456IN. Weight: 185g, Postage: Rs. 41.00, Pages: 22, Ack Received: Pending.',
  'Dispatch Log C: File #404/2026 sent from Audit Cell to Principal Director Office on 04/04/2026 via Courier CR-77219. Weight: 310g, Charges: Rs. 65.00, Pages: 54, Ack Received: Yes.',
  'Dispatch Log D: File #405/2026 sent from RTI Desk to First Appellate Authority on 05/04/2026 via Regd. Post RL551029481IN. Weight: 120g, Postage: Rs. 35.00, Pages: 15, Ack Received: Yes.',
  'Dispatch Log E: File #406/2026 sent from HR Section to Medical Board Hospital on 06/04/2026 via Hand Delivery HD-908. Weight: 90g, Charges: Rs. 0.00, Pages: 11, Ack Received: Signed.',
  'Dispatch Log F: File #407/2026 sent from IT Wing to National Data Centre on 07/04/2026 via E-Office Note EN-2026-8841. Attachments: 4 PDFs, Size: 12.4 MB, Hash Check: OK, Status: Approved.',
  'Dispatch Log G: File #408/2026 sent from Procurement Desk to GeM Portal Cell on 08/04/2026 via Tender Ref GEM/2026/B/4492018. Value: Rs. 8,45,600, EMD: Rs. 16,912, Opening: 28/04/2026.',
  'Dispatch Log H: File #409/2026 sent from Library Unit to Central Archives on 09/04/2026 via Box #19-B. Volumes: 14 bound registers, Years: 2012-2018, Condition: Good, Verified by: Clerk-IV.',
  'Dispatch Log I: File #410/2026 sent from Legal Cell to Standing Counsel Chamber on 10/04/2026 via Brief #LC-334. Case: WP(C) 1904/2026, Next Hearing: 18/05/2026, Copies: 3 sets.',
  'Dispatch Log J: File #411/2026 sent from Estate Office to CPWD Maintenance on 11/04/2026 via Work Order WO-782. Block: C-Wing, Floor: 3rd, Estimate: Rs. 1,92,400, Target: 30 days.'
 ]
 if(kind==='8k-1')return rows.slice(0,11).join(' ')
 if(kind==='8k-2')return extra.slice(0,10).join(' ')+' Summary Total: 10 outward files logged between 02/04/2026 and 11/04/2026. All entries cross-checked with outward dispatch register page 48 and countersigned by Section Officer (Admin).'
 // 15k-1: ~3,850 key depressions (for 15,000 KDPH in 15 min)
 return [...rows.slice(0,10),...extra.slice(0,9),'Verification Certificate: All 10 employee records and 9 outward dispatch entries listed above have been verified against original office ledgers during the April 2026 quarterly audit.'].join(' ')
}

export function pickPassage(pool,lang,diff,lastId,variant){
 // Special handling for DEO 15,000 KDPH
 if(pool==='data'&&variant==='15000'){
  const p=PASSAGES.data.en.exam.find(x=>x.id==='d-ee-15k')
  return p
 }
 let bucket=PASSAGES[pool]?.[lang]?.[diff]||PASSAGES.general[lang]?.[diff]||PASSAGES.general.en.exam
 if(pool==='data'){
  bucket=bucket.filter(x=>!x.id.endsWith('15k'))
  if(!bucket.length)bucket=PASSAGES.data.en.exam.filter(x=>!x.id.endsWith('15k'))
 }
 if(bucket.length<=1)return bucket[0]
 const choices=bucket.filter(p=>p.id!==lastId)
 return choices[Math.floor(Math.random()*choices.length)]||bucket[0]
}

// 2-minute practice lessons with finger guidance
export const LESSONS=[
 {id:'home-row',title:'Home Row',hi:'Home Row Keys (A S D F · J K L ;)',lang:'en',minutes:2,text:'asdf jkl; asdf jkl; fads lads flasks asks falls dads jags halfs alas dash flash glass shall halls ask dad lad sad fall glad has had; asdfg hjkl; asdfg hjkl; flag half glad flask dash glass shall'},
 {id:'top-row',title:'Top Row',hi:'Top Row Keys (Q W E R · T Y U I O P)',lang:'en',minutes:2,text:'qwer tyui op qwer tyui op write quite power tower route youth port type true your wire tire trip quit ripe peer poor row top pot try toy our out put you yet eye ear air oil owe'},
 {id:'bottom-row',title:'Bottom Row',hi:'Bottom Row Keys (Z X C V · B N M , .)',lang:'en',minutes:2,text:'zxcv bnm,. zxcv bnm,. zero zone next exam cave move name main bank comb calm zinc beam van can man ban pan bin win box mix fix six cab tab nab, men, ten, pen, van.'},
 {id:'numbers',title:'Numbers & Symbols',hi:'Numbers and Symbols (0-9 . , - /)',lang:'en',minutes:2,text:'12345 67890 10/04/2026 25-08-2026 14,820 35,400 8,000 15,000 98.45% Rs. 1,250.50 File #102-A/2026 Ref: 48/2026 Ext. 408-412 01-09 2025-26 3.14 7.00% 10.00% 20.00% 25.00% 30.00%'},
 {id:'common',title:'Common SSC Words',hi:'High-frequency SSC & office words',lang:'en',minutes:2,text:'the and for with that from this will have been were they their which about order date file note office clerk department citizen record report letter notice public service verify submit review status active pending approved complete annual monthly daily'},
 {id:'hindi-matra',title:'Hindi Matra Practice',hi:'Hindi vowel marks practice (Mangal Unicode)',lang:'hi',minutes:2,text:'क का कि की कु कू के कै को कौ कं ख खा खि खी खु खू खे खै खो खौ ग गा गि गी गु गू गे गै गो गौ च चा चि ची चु चू चे चै चो चौ त ता ति ती तु तू ते तै तो तौ प पा पि पी पु पू पे पै पो पौ काम किताब कुर्सी केला कोयल गंगा पानी फूल शिक्षा कार्यालय नियम समय भारत'}
]

// Finger map for standard QWERTY visual diagram
export const KEY_ROWS=[
 ['1','2','3','4','5','6','7','8','9','0','-'],
 ['q','w','e','r','t','y','u','i','o','p'],
 ['a','s','d','f','g','h','j','k','l',';','\''],
 ['z','x','c','v','b','n','m',',','.','/'],
 [' ']
]
export const FINGER_MAP={
 '1':'L Pinky','q':'L Pinky','a':'L Pinky','z':'L Pinky',
 '2':'L Ring','w':'L Ring','s':'L Ring','x':'L Ring',
 '3':'L Middle','e':'L Middle','d':'L Middle','c':'L Middle',
 '4':'L Index','5':'L Index','r':'L Index','t':'L Index','f':'L Index','g':'L Index','v':'L Index','b':'L Index',
 '6':'R Index','7':'R Index','y':'R Index','u':'R Index','h':'R Index','j':'R Index','n':'R Index','m':'R Index',
 '8':'R Middle','i':'R Middle','k':'R Middle',',':'R Middle',
 '9':'R Ring','o':'R Ring','l':'R Ring','.':'R Ring',
 '0':'R Pinky','-':'R Pinky','p':'R Pinky',';':'R Pinky','\'':'R Pinky','/':'R Pinky',
 ' ':'Thumb'
}
export const FINGER_COLORS={
 'L Pinky':'#ef4444','R Pinky':'#ef4444',
 'L Ring':'#f59e0b','R Ring':'#f59e0b',
 'L Middle':'#10b981','R Middle':'#10b981',
 'L Index':'#3b82f6','R Index':'#3b82f6',
 'Thumb':'#8b5cf6'
}
