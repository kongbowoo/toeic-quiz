// 托业阅读题库：Part5 句子填空 / Part6 段落填空 / Part7 阅读理解
// 题目为原创仿真题，每题含答案、解析、知识点标签

export const PASSAGES = [];
export const QUESTION_BANK = { 5: [], 6: [], 7: [] };
const seq = { 5: 0, 6: 0, 7: 0 };

// rows: [question, [A,B,C,D], answerIndex, explanation, topic]
function pushRows(part, rows, passageId = null) {
  for (const [question, options, answer, explanation, topic] of rows) {
    seq[part]++;
    QUESTION_BANK[part].push({
      id: `P${part}-${String(seq[part]).padStart(3, '0')}`,
      part, passageId, question, options, answer, explanation, topic,
    });
  }
}

// ---------- Part 5：句子填空（32 题）----------
pushRows(5, [
  ['The new manager is known for her ___ approach to problem-solving.', ['practical', 'practically', 'practice', "practice's"], 0, '空格修饰名词 approach，需要形容词 practical（务实的）。', '词性'],
  ['All employees ___ submit the report by Friday.', ['must', 'must to', 'have', 'are'], 0, '情态动词 must 后直接接动词原形 submit。', '语法'],
  ['The conference room was ___ than we expected.', ['more small', 'smaller', 'smallest', 'more smaller'], 1, 'small 的比较级是 smaller，than 提示比较。', '语法'],
  ['We look forward to ___ from you soon.', ['hear', 'hearing', 'heard', 'hears'], 1, 'look forward to 中的 to 是介词，后接动名词。', '语法'],
  ['The proposal was ___ by the board last week.', ['approved', 'approving', 'approve', 'approval'], 0, '被动语态 was + 过去分词 approved。', '语法'],
  ['Ms. Chen has worked here ___ 2015.', ['for', 'since', 'from', 'during'], 1, 'since + 时间点，用于现在完成时。', '语法'],
  ['The ___ of the new software has been delayed.', ['release', 'releasing', 'released', 'releases'], 0, '定冠词 the 后接名词 release（发布）。', '词汇'],
  ['Neither the manager nor the employees ___ aware of the change.', ['was', 'were', 'is', 'are'], 1, 'neither...nor 就近一致，靠近 employees（复数）用 were。', '语法'],
  ['If you ___ any questions, please contact me.', ['have', 'will have', 'had', 'would have'], 0, '条件状语从句主将从现，if 从句用一般现在时。', '语法'],
  ['The report needs to be ___ before the meeting.', ['finish', 'finished', 'finishing', 'finishes'], 1, 'need to be done 表示“需要被完成”，用过去分词。', '语法'],
  ['Our company ___ in over 30 countries.', ['operates', 'operating', 'operated', 'operation'], 0, '主语 company 后缺谓语动词，一般现在时第三人称单数。', '词汇'],
  ['He spoke ___ during the presentation.', ['confident', 'confidently', 'confidence', 'confiding'], 1, '修饰动词 spoke 用副词 confidently。', '词性'],
  ['The deadline ___ extended to next Monday.', ['has been', 'has', 'have been', 'was being'], 0, '现在完成时被动：has been extended。', '语法'],
  ['Please ___ the attached document.', ['review', 'reviewing', 'reviewed', 'reviews'], 0, '祈使句用动词原形 review。', '词汇'],
  ['The price is ___ than last year.', ['more low', 'lower', 'lowest', 'less low'], 1, 'low 的比较级是 lower。', '语法'],
  ['She is responsible ___ the marketing department.', ['for', 'to', 'with', 'of'], 0, '固定搭配 be responsible for（负责……）。', '词汇'],
  ['The training program ___ three sessions.', ['consists of', 'consist of', 'consisting', 'consisted'], 0, '主语单数，一般现在时 consists of。', '词汇'],
  ['By the time we arrived, the meeting ___.', ['already started', 'had already started', 'has already started', 'was already start'], 1, 'by the time + 过去时，主句用过去完成时。', '语法'],
  ['We ___ a new office in Shanghai next month.', ['open', 'will open', 'opened', 'have opened'], 1, 'next month 表将来，用 will open。', '语法'],
  ['The letter was written ___ the manager.', ['by', 'with', 'from', 'to'], 0, '被动语态中动作发出者用 by 引出。', '语法'],
  ['This policy applies ___ all staff members.', ['to', 'for', 'on', 'at'], 0, '固定搭配 apply to（适用于）。', '词汇'],
  ['The ___ of the project was impressive.', ['complete', 'completion', 'completing', 'completed'], 1, 'the + 名词 + of，用 completion（完成）。', '词汇'],
  ['I suggest that he ___ the meeting.', ['attend', 'attends', 'attended', 'will attend'], 0, 'suggest 后 that 从句用虚拟语气，动词原形 attend。', '语法'],
  ['The customer requested a ___ of the invoice.', ['copy', 'copying', 'copied', 'copies'], 0, 'a + 名词单数 copy（副本）。', '词汇'],
  ['___ the bad weather, the flight departed on time.', ['Although', 'Despite', 'Because', 'However'], 1, 'despite + 名词短语，表示“尽管”。', '语法'],
  ['The new system is ___ to use than the old one.', ['easy', 'easier', 'easiest', 'more easy'], 1, 'easy 的比较级是 easier。', '语法'],
  ['She ___ working here for ten years.', ['has been', 'is', 'was', 'had been'], 0, 'for + 时间段，用现在完成进行时 has been working。', '语法'],
  ['The manager asked us ___ the report.', ['finish', 'to finish', 'finishing', 'finished'], 1, 'ask sb. to do sth. 用不定式。', '语法'],
  ['This product is ___ designed for beginners.', ['special', 'specially', 'specialize', 'specialty'], 1, '修饰过去分词 designed 用副词 specially。', '词性'],
  ['The meeting will ___ at 3 p.m.', ['take place', 'takes place', 'took place', 'taking place'], 0, 'will 后接动词原形 take place。', '语法'],
  ['Hardly ___ the meeting started when the phone rang.', ['had', 'did', 'has', 'was'], 0, 'hardly had sb. done...when... 倒装结构，用过去完成时。', '语法'],
  ['The company provides employees ___ health insurance.', ['with', 'for', 'to', 'of'], 0, '固定搭配 provide sb. with sth.。', '词汇'],
]);

// ---------- Part 6：段落填空（4 篇 × 4 题 = 16 题）----------
PASSAGES.push({ id: 'PS6-01', part: 6, text: 'To: All Staff | From: Human Resources | Subject: Office Closure. Please be advised that the main office will be closed on Friday, March 15, for annual maintenance. (1)___ employees are required to work remotely on that day. Access to the building (2)___ be unavailable until Monday morning. We apologize (3)___ any inconvenience this may cause. If you have urgent matters, please contact your department head (4)___ email.' });
pushRows(6, [
  ['(1) 选择最合适的词', ['All', 'Both', 'Each', 'Every'], 0, 'All + 复数名词 employees，表示“全体员工”。', '词汇'],
  ['(2) 选择最合适的词', ['will', 'would', 'has', 'had'], 0, 'will be unavailable 表示将来的状态。', '语法'],
  ['(3) 选择最合适的词', ['for', 'to', 'with', 'about'], 0, '固定搭配 apologize for sth.。', '词汇'],
  ['(4) 选择最合适的词', ['by', 'with', 'through', 'via'], 0, 'by email 表示“通过电子邮件”。', '词汇'],
], 'PS6-01');

PASSAGES.push({ id: 'PS6-02', part: 6, text: 'Dear Mr. Smith, Thank you for your inquiry about our products. We are pleased to (1)___ you our latest catalog. As a valued customer, you are (2)___ to a 10% discount on your first order. Please review the attached file and let us know (3)___ you have any questions. We look forward to (4)___ with you soon.' });
pushRows(6, [
  ['(1) 选择最合适的词', ['send', 'sending', 'sent', 'sends'], 0, 'be pleased to do，不定式用动词原形 send。', '语法'],
  ['(2) 选择最合适的词', ['entitled', 'entitle', 'entitling', 'entitles'], 0, 'be entitled to 表示“有权享有”。', '词汇'],
  ['(3) 选择最合适的词', ['if', 'that', 'which', 'what'], 0, 'let us know if... 表示“如果……请告知”。', '语法'],
  ['(4) 选择最合适的词', ['work', 'working', 'worked', 'works'], 1, 'look forward to + 动名词 working。', '语法'],
], 'PS6-02');

PASSAGES.push({ id: 'PS6-03', part: 6, text: 'NOTICE: Parking Permits. The city council has announced new parking regulations effective April 1. All residents (1)___ obtain a permit to park on downtown streets. Permits can be purchased (2)___ the city website or in person at the municipal office. Please note that the annual fee has (3)___ from $50 to $75. Existing permit holders will receive a renewal notice (4)___ mail.' });
pushRows(6, [
  ['(1) 选择最合适的词', ['must', 'must to', 'have', 'are'], 0, '情态动词 must + 动词原形 obtain。', '语法'],
  ['(2) 选择最合适的词', ['through', 'on', 'at', 'by'], 0, 'through the website 表示“通过网站”。', '词汇'],
  ['(3) 选择最合适的词', ['increased', 'increasing', 'increase', 'increases'], 0, 'has increased 现在完成时，表示费用已上涨。', '语法'],
  ['(4) 选择最合适的词', ['in', 'by', 'with', 'through'], 1, 'by mail 表示“通过邮寄”。', '词汇'],
], 'PS6-03');

PASSAGES.push({ id: 'PS6-04', part: 6, text: 'Marketing Coordinator Wanted. We are seeking a highly motivated individual to join our marketing team. The ideal candidate (1)___ at least two years of experience in digital marketing. Excellent communication skills are (2)___. The position offers a competitive salary and (3)___ benefits. Interested applicants should submit a resume and cover letter (4)___ April 30.' });
pushRows(6, [
  ['(1) 选择最合适的词', ['has', 'have', 'had', 'having'], 0, '主语 candidate 单数，一般现在时用 has。', '语法'],
  ['(2) 选择最合适的词', ['require', 'required', 'requiring', 'requires'], 1, '被动语态 are required，表示“被要求”。', '语法'],
  ['(3) 选择最合适的词', ['attract', 'attractive', 'attraction', 'attractively'], 1, '修饰名词 benefits 用形容词 attractive。', '词性'],
  ['(4) 选择最合适的词', ['by', 'until', 'on', 'in'], 0, 'by April 30 表示“在4月30日之前”。', '词汇'],
], 'PS6-04');

// ---------- Part 7：阅读理解（18 篇 × 3 题 = 54 题）----------
function addPassage7(id, text, rows) {
  PASSAGES.push({ id, part: 7, text });
  pushRows(7, rows, id);
}

addPassage7('PS7-01', 'Sunrise Cafe is pleased to announce the opening of our third location in the Riverside district. To celebrate, all customers will receive a 20% discount on their first purchase during the opening week. We are located at 45 Riverside Drive and are open daily from 7 a.m. to 8 p.m.', [
  ['Where is the new cafe located?', ['Riverside district', 'Downtown', 'Airport area', 'University campus'], 0, '文中提到 third location in the Riverside district。', '细节题'],
  ['What is offered during the opening week?', ['Free coffee', 'A 20% discount', 'Gift cards', 'Free breakfast'], 1, 'all customers will receive a 20% discount。', '细节题'],
  ['What are the opening hours?', ['6 a.m. to 9 p.m.', '7 a.m. to 8 p.m.', '8 a.m. to 10 p.m.', '24 hours'], 1, 'open daily from 7 a.m. to 8 p.m.。', '细节题'],
]);

addPassage7('PS7-02', 'Dear Team, The quarterly review meeting originally scheduled for Tuesday has been moved to Thursday at 2 p.m. in Conference Room B. Please update your calendars accordingly. The agenda remains unchanged. Regards, Sarah', [
  ['Why was the email sent?', ['To cancel a meeting', 'To reschedule a meeting', 'To announce a policy', 'To request a report'], 1, '会议从 Tuesday 改到 Thursday，即改期。', '主旨题'],
  ['When will the meeting be held?', ['Tuesday at 2 p.m.', 'Thursday at 2 p.m.', 'Thursday at 10 a.m.', 'Friday at 2 p.m.'], 1, 'has been moved to Thursday at 2 p.m.。', '细节题'],
  ['What remains the same?', ['The time', 'The room', 'The agenda', 'The date'], 2, 'The agenda remains unchanged.。', '细节题'],
]);

addPassage7('PS7-03', 'Global Tech Inc. announced yesterday that it will open two new offices in Southeast Asia next year. The company cited strong demand for its services in the region. The new offices are expected to create approximately 200 jobs.', [
  ['What did Global Tech announce?', ['New products', 'Two new offices', 'Layoffs', 'A merger'], 1, 'will open two new offices in Southeast Asia。', '主旨题'],
  ['Why is the company expanding?', ['Strong demand', 'Low costs', 'Government support', 'Competition'], 0, 'cited strong demand for its services。', '细节题'],
  ['How many jobs will be created?', ['100', '200', '300', '400'], 1, 'expected to create approximately 200 jobs。', '细节题'],
]);

addPassage7('PS7-04', 'The city library will extend its hours starting next month. Branch libraries will now close at 9 p.m. instead of 7 p.m. on weekdays. The main library will remain open until 10 p.m. All branches will be closed on Sundays.', [
  ['What is changing?', ['Library hours', 'Book prices', 'Membership fees', 'Library locations'], 0, 'will extend its hours，延长开放时间。', '主旨题'],
  ['When will branches close on weekdays?', ['7 p.m.', '9 p.m.', '10 p.m.', '8 p.m.'], 1, 'close at 9 p.m. instead of 7 p.m.。', '细节题'],
  ['Which day are all branches closed?', ['Saturday', 'Sunday', 'Monday', 'Friday'], 1, 'All branches will be closed on Sundays.。', '细节题'],
]);

addPassage7('PS7-05', 'We are hiring a software engineer with 3+ years of experience in web development. Knowledge of Python and JavaScript is required. The successful candidate will work in our downtown office. Send your resume to careers@example.com.', [
  ['What position is available?', ['Designer', 'Software engineer', 'Manager', 'Analyst'], 1, 'We are hiring a software engineer。', '细节题'],
  ['Which skill is required?', ['Python', 'Photoshop', 'Accounting', 'Sales'], 0, 'Knowledge of Python and JavaScript is required.。', '细节题'],
  ['How should applicants apply?', ['Call the office', 'Send a resume', 'Visit in person', 'Fax a letter'], 1, 'Send your resume to careers@example.com.。', '细节题'],
]);

addPassage7('PS7-06', 'FitLife Gym offers a special membership rate for new customers this month. Members enjoy access to all equipment, group classes, and a personal trainer consultation. The gym is open 24 hours, seven days a week.', [
  ['Who is the special rate for?', ['Existing members', 'New customers', 'Students', 'Seniors'], 1, 'special membership rate for new customers。', '细节题'],
  ['What is included in the membership?', ['Only equipment', 'Equipment, classes, and a consultation', 'Only classes', 'Free meals'], 1, 'access to all equipment, group classes, and a personal trainer consultation。', '细节题'],
  ['When is the gym open?', ['Weekdays only', '24 hours, 7 days', 'Weekends only', '6 a.m. to 10 p.m.'], 1, 'open 24 hours, seven days a week.。', '细节题'],
]);

addPassage7('PS7-07', 'Dear Customer, Thank you for your order (#48291). Your items have been shipped and are expected to arrive within 3-5 business days. You can track your package using the link in your account. Thank you for shopping with us.', [
  ['What is the email about?', ['A complaint', 'An order confirmation', 'A survey', 'A job offer'], 1, 'Thank you for your order，商品已发货。', '主旨题'],
  ['When will the items arrive?', ['1-2 days', '3-5 business days', 'Next week', 'Today'], 1, 'expected to arrive within 3-5 business days。', '细节题'],
  ['How can the customer track the package?', ['By phone', 'Using the account link', 'By email', 'In store'], 1, 'track your package using the link in your account。', '细节题'],
]);

addPassage7('PS7-08', 'A severe weather warning has been issued for the coastal region. Heavy rain and strong winds are expected throughout the weekend. Residents are advised to stay indoors and avoid unnecessary travel.', [
  ['What has been issued?', ['A traffic alert', 'A weather warning', 'A health notice', 'A power outage notice'], 1, 'A severe weather warning has been issued。', '主旨题'],
  ['What is expected?', ['Snow', 'Heavy rain and strong winds', 'A heat wave', 'An earthquake'], 1, 'Heavy rain and strong winds are expected。', '细节题'],
  ['What are residents advised to do?', ['Travel more', 'Stay indoors', 'Buy supplies', 'Leave the area'], 1, 'advised to stay indoors and avoid unnecessary travel。', '细节题'],
]);

addPassage7('PS7-09', 'All passengers on Flight 327 to London are advised that boarding will begin at Gate 14 at 3:30 p.m. Please have your boarding pass and identification ready. The flight is scheduled to depart at 4:00 p.m.', [
  ['At which gate will boarding begin?', ['Gate 14', 'Gate 27', 'Gate 32', 'Gate 4'], 0, 'boarding will begin at Gate 14。', '细节题'],
  ['When does boarding begin?', ['3:00 p.m.', '3:30 p.m.', '4:00 p.m.', '4:30 p.m.'], 1, 'boarding will begin at Gate 14 at 3:30 p.m.。', '细节题'],
  ['What should passengers have ready?', ['Luggage', 'Boarding pass and identification', 'Tickets only', 'Meals'], 1, 'have your boarding pass and identification ready。', '细节题'],
]);

addPassage7('PS7-10', 'Spacious two-bedroom apartment available for rent in the city center. Features include a modern kitchen, balcony, and parking space. Conveniently located near public transportation. $1,800 per month, utilities included.', [
  ['What is being advertised?', ['A house for sale', 'An apartment for rent', 'A hotel', 'An office'], 1, 'apartment available for rent。', '主旨题'],
  ['Which feature is mentioned?', ['A swimming pool', 'A balcony', 'A garden', 'An elevator'], 1, 'Features include a modern kitchen, balcony, and parking space.。', '细节题'],
  ['What is the monthly rent?', ['$800', '$1,800', '$2,800', '$1,200'], 1, '$1,800 per month, utilities included.。', '细节题'],
]);

addPassage7('PS7-11', 'Dear Ms. Lee, Thank you for taking the time to meet with me yesterday. I greatly enjoyed our discussion about the project. I have attached the documents we discussed and look forward to your feedback. Sincerely, John', [
  ['Why was the email written?', ['To complain', 'To thank and follow up', 'To apply for a job', 'To resign'], 1, '感谢会面并附上文件，属于致谢与跟进。', '主旨题'],
  ['What is attached?', ['A resume', 'Documents', 'A photo', 'An invoice'], 1, 'I have attached the documents we discussed.。', '细节题'],
  ['What does the sender expect?', ['A payment', 'Feedback', 'A meeting', 'A gift'], 1, 'look forward to your feedback。', '细节题'],
]);

addPassage7('PS7-12', 'The national unemployment rate fell to 4.2% last month, according to government data. This marks the third consecutive month of decline. Economists attribute the improvement to growth in the technology and service sectors.', [
  ['What fell last month?', ['Inflation', 'Unemployment', 'Prices', 'Exports'], 1, 'The national unemployment rate fell to 4.2%。', '主旨题'],
  ['How many months of decline were there?', ['Two', 'Three', 'Four', 'Five'], 1, 'the third consecutive month of decline。', '细节题'],
  ['What caused the improvement?', ['Tech and service growth', 'Tax cuts', 'Trade deals', 'Tourism'], 0, 'attribute the improvement to growth in the technology and service sectors。', '细节题'],
]);

addPassage7('PS7-13', 'The university will begin its spring semester on March 1. Registration for courses opens online on January 15. Students are encouraged to register early as popular classes fill quickly.', [
  ['When does the semester begin?', ['January 15', 'March 1', 'February 1', 'April 1'], 1, 'begin its spring semester on March 1。', '细节题'],
  ['When does registration open?', ['January 15', 'March 1', 'February 1', 'December 1'], 0, 'Registration for courses opens online on January 15.。', '细节题'],
  ['Why should students register early?', ['To get discounts', 'Popular classes fill quickly', 'To avoid fees', 'To meet advisors'], 1, 'as popular classes fill quickly。', '细节题'],
]);

addPassage7('PS7-14', 'Ocean View Restaurant is now accepting reservations for the holiday season. Our special set menu features fresh seafood and is available for groups of four or more. Call 555-0142 to book your table.', [
  ['What is the restaurant accepting?', ['Applications', 'Reservations', 'Donations', 'Reviews'], 1, 'accepting reservations for the holiday season。', '主旨题'],
  ['What does the menu feature?', ['Steak', 'Fresh seafood', 'Pasta', 'Desserts'], 1, 'special set menu features fresh seafood。', '细节题'],
  ['How should customers book?', ['Online', 'By phone', 'By email', 'In person'], 1, 'Call 555-0142 to book your table.。', '细节题'],
]);

addPassage7('PS7-15', 'Dear Director, I would like to request one day of vacation on Friday, May 10, for a family matter. I have completed all urgent tasks and will ensure a smooth handover before my leave. Thank you for your consideration.', [
  ['What is the purpose of the email?', ['To resign', 'To request vacation', 'To report sick', 'To ask for a raise'], 1, 'request one day of vacation。', '主旨题'],
  ['When is the vacation requested?', ['May 10', 'May 15', 'Next Friday', 'Next month'], 0, 'vacation on Friday, May 10。', '细节题'],
  ['What has the sender done?', ['Cancelled tasks', 'Completed urgent tasks', 'Hired a replacement', 'Left early'], 1, 'I have completed all urgent tasks.。', '细节题'],
]);

addPassage7('PS7-16', 'A leading smartphone manufacturer has released its latest model with an improved camera and longer battery life. The device will go on sale in stores next month. Pre-orders are available now through the company website.', [
  ['What was released?', ['A new computer', 'A new smartphone', 'An app', 'A tablet'], 1, 'released its latest model（smartphone）。', '主旨题'],
  ['What was improved?', ['Screen size', 'Camera and battery', 'Price', 'Weight'], 1, 'with an improved camera and longer battery life。', '细节题'],
  ['Where can pre-orders be placed?', ['In stores', 'Through the company website', 'By phone', 'At airports'], 1, 'Pre-orders are available now through the company website.。', '细节题'],
]);

addPassage7('PS7-17', 'The power company has scheduled maintenance that will affect the northern district on Saturday. Electricity will be interrupted between 9 a.m. and 1 p.m. Residents are advised to unplug sensitive electronic devices.', [
  ['Who is affected by the maintenance?', ['Southern district', 'Northern district', 'All residents', 'Businesses only'], 1, 'will affect the northern district。', '细节题'],
  ['How long will the outage last?', ['2 hours', '4 hours', '6 hours', 'All day'], 1, 'between 9 a.m. and 1 p.m.，共 4 小时。', '细节题'],
  ['What are residents advised to do?', ['Use more electricity', 'Unplug sensitive devices', 'Leave home', 'Buy generators'], 1, 'advised to unplug sensitive electronic devices。', '细节题'],
]);

addPassage7('PS7-18', 'Discover the beauty of the mountains with our guided hiking tours. Expert guides lead small groups through scenic trails. All equipment is provided, and transportation from the city is included. Book online for a 15% early-bird discount.', [
  ['What is advertised?', ['A hotel', 'Guided hiking tours', 'A restaurant', 'A museum'], 1, 'guided hiking tours。', '主旨题'],
  ['What is provided?', ['Only guides', 'All equipment', 'Meals', 'Tents'], 1, 'All equipment is provided。', '细节题'],
  ['What discount is available?', ['10%', '15%', '20%', '25%'], 1, 'Book online for a 15% early-bird discount.。', '细节题'],
]);

// ---------- 仿真卷：3 套（2022/2023/2024）----------
function pick(arr, n, offset = 0) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(arr[(i + offset) % arr.length]);
  return out;
}
const p5ids = QUESTION_BANK[5].map(q => q.id);
const p6ids = QUESTION_BANK[6].map(q => q.id);
const p7ids = QUESTION_BANK[7].map(q => q.id);

export const MOCK_PAPERS = [
  { id: 'EX-2022', label: '2022 仿真卷', year: 2022, sections: { 5: pick(p5ids, 30, 0), 6: pick(p6ids, 16, 0), 7: pick(p7ids, 54, 0) } },
  { id: 'EX-2023', label: '2023 仿真卷', year: 2023, sections: { 5: pick(p5ids, 30, 2), 6: pick(p6ids, 16, 4), 7: pick(p7ids, 54, 9) } },
  { id: 'EX-2024', label: '2024 仿真卷', year: 2024, sections: { 5: pick(p5ids, 30, 5), 6: pick(p6ids, 16, 8), 7: pick(p7ids, 54, 27) } },
];
