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

const P5_SIM_END = QUESTION_BANK[5].length; // 仿真卷取题到此为止，以下为真题卷新题

// ---------- Part 5：真题卷新题（60 题）----------
pushRows(5, [
  ['The quarterly earnings report ___ by the finance department every March.', ['is prepared', 'prepares', 'preparing', 'prepare'], 0, '一般现在时被动语态：is + 过去分词 prepared。', '语法'],
  ['Applicants must submit their forms no ___ than March 31.', ['later', 'latest', 'latter', 'late'], 0, '固定表达 no later than（不迟于）。', '词汇'],
  ['The director ___ suggested that we revise the budget.', ['strong', 'strongly', 'strength', 'strengthen'], 1, '修饰动词 suggested 用副词 strongly。', '词性'],
  ['Mr. Okafor has been ___ of the design team since January.', ['in charge', 'charge', 'charging', 'charged'], 0, '固定搭配 be in charge of（负责……）。', '词汇'],
  ['The hotel ___ guests with complimentary breakfast.', ['provides', 'presents', 'supplies to', 'offers to'], 0, '固定搭配 provide sb. with sth.（向某人提供某物）。', '词汇'],
  ['___ increasing production costs, the company kept its prices unchanged.', ['Although', 'Despite', 'Because', 'Since'], 1, 'despite + 名词短语，表示“尽管”。', '语法'],
  ['The shipment is scheduled to arrive ___ the morning of June 5.', ['in', 'on', 'at', 'by'], 1, '具体某天的上午用 on the morning of。', '词汇'],
  ['Employees are encouraged ___ workshops regularly.', ['attend', 'to attend', 'attending', 'attendance'], 1, 'encourage sb. to do sth. 用不定式。', '语法'],
  ["The consultant's fee is ___ on the number of hours worked.", ['based', 'basing', 'base', 'basis'], 0, 'be based on（以……为依据），被动分词作表语。', '语法'],
  ['Neither of the two proposals ___ approved by the committee.', ['was', 'were', 'are', 'have'], 0, 'neither of + 复数名词作主语时谓语用单数，且为被动。', '语法'],
  ['Sales figures for the fourth quarter are ___ higher than expected.', ['significant', 'significantly', 'significance', 'signify'], 1, '修饰形容词比较级 higher 用副词 significantly。', '词性'],
  ['The warranty does not ___ damage caused by misuse.', ['cover', 'covers', 'covering', 'coverage'], 0, 'does not 后接动词原形 cover（涵盖）。', '词汇'],
  ['We will ship the order as soon as the payment ___ received.', ['is', 'will be', 'has', 'would be'], 0, '主将从现：as soon as 从句用一般现在时被动 is received。', '语法'],
  ['The training session has been postponed ___ next Friday.', ['until', 'since', 'during', 'while'], 0, 'postpone until 表示“推迟到……”。', '词汇'],
  ['Ms. Ramirez, ___ founded the charity in 2001, will retire this spring.', ['which', 'who', 'whom', 'whose'], 1, '指人且作从句主语，用关系代词 who。', '语法'],
  ['All machines must ___ inspected before the audit.', ['be', 'being', 'been', 'are'], 0, 'must be + 过去分词，被动语态。', '语法'],
  ['The hotel is within walking ___ of the convention center.', ['distance', 'distant', 'distantly', 'distances'], 0, '固定表达 within walking distance（步行可达）。', '词汇'],
  ['Had we known about the delay, we ___ alternative shipping.', ['would arrange', 'would have arranged', 'had arranged', 'arranged'], 1, '对过去情况的虚拟：would have done。', '语法'],
  ["The CEO will ___ the annual report at the shareholders' meeting.", ['present', 'presents', 'presenting', 'presentation'], 0, 'will 后接动词原形 present（发布）。', '语法'],
  ['Please refer ___ the user manual for troubleshooting steps.', ['to', 'at', 'for', 'with'], 0, '固定搭配 refer to（查阅）。', '词汇'],
  ['Because ___ high demand, the webinar registration closed early.', ['of', 'for', 'with', 'from'], 0, 'because of + 名词短语，表示“由于”。', '语法'],
  ['The new policy takes ___ on January 1.', ['effect', 'affect', 'effective', 'effectively'], 0, '固定搭配 take effect（生效）。', '词汇'],
  ['The auditor recommended that every receipt ___ filed digitally.', ['be', 'is', 'was', 'will be'], 0, 'recommend 后 that 从句用虚拟语气，动词原形 be filed。', '语法'],
  ['Working overtime is optional, but most staff ___ to do it.', ['choose', 'chose', 'choice', 'choosing'], 0, '主语 staff 后缺谓语，一般现在时用 choose。', '词汇'],
  ['The printer is compatible ___ both Windows and macOS.', ['with', 'to', 'for', 'of'], 0, '固定搭配 be compatible with（与……兼容）。', '词汇'],
  ['Not until the invoice arrived ___ the error.', ['we noticed', 'did we notice', 'we did notice', 'noticed we'], 1, 'not until 置于句首引起部分倒装：did we notice。', '语法'],
  ['The exhibition features works ___ contemporary artists.', ['by', 'from', 'of', 'with'], 0, 'works by artists 表示“艺术家创作的作品”。', '词汇'],
  ['Feedback forms should be ___ to the front desk.', ['returned', 'returning', 'return', 'returns'], 0, 'should be + 过去分词，被动语态。', '语法'],
  ['The firm specializes ___ renewable energy consulting.', ['in', 'on', 'at', 'for'], 0, '固定搭配 specialize in（专长于）。', '词汇'],
  ['The schedule is subject ___ change without notice.', ['to', 'for', 'with', 'on'], 0, '固定搭配 be subject to（可能受……影响）。', '词汇'],
  ['The exhibition hall can ___ up to 500 guests.', ['accommodate', 'accommodation', 'accommodating', 'accommodates'], 0, '情态动词 can 后接动词原形 accommodate（容纳）。', '词汇'],
  ['___ Mr. Tanaka nor his assistant was able to attend the ceremony.', ['Neither', 'Either', 'Both', 'Not only'], 0, 'neither...nor 结构，谓语就近一致用 was。', '语法'],
  ['The discount is valid ___ for online purchases.', ['only', 'merely', 'just', 'single'], 0, 'only 修饰介词短语 for online purchases，位置正确。', '词汇'],
  ['Quality inspectors examine each unit ___ it leaves the factory.', ['before', 'after', 'while', 'until'], 0, '出厂前检验，用 before 引导时间状语从句。', '语法'],
  ['The marketing team has ___ completed the campaign analysis.', ['already', 'yet', 'still', 'ever'], 0, '肯定句中用 already，表示“已经”。', '词汇'],
  ['Ms. Dupont was promoted ___ senior analyst last month.', ['to', 'in', 'at', 'for'], 0, '固定搭配 be promoted to（晋升为）。', '词汇'],
  ['The technician ___ the server issue within an hour.', ['resolved', 'revised', 'reversed', 'reserved'], 0, 'resolve the issue（解决问题）；revise 修订、reverse 撤销、reserve 预订。', '词汇'],
  ['___ of the delay, please accept our sincere apologies.', ['Despite', 'In the event of', 'On account of', 'In spite'], 2, 'on account of + 名词，表示“由于”；despite 后需直接接名词且缺 of。', '词汇'],
  ['Reservations must be made ___ advance.', ['in', 'on', 'at', 'by'], 0, '固定搭配 in advance（提前）。', '词汇'],
  ['The board meeting minutes ___ distributed to all members yesterday.', ['were', 'was', 'are', 'have'], 0, 'minutes（会议记录）为复数，yesterday 用过去时 were。', '语法'],
  ['Our supplier cannot guarantee ___ of raw materials next quarter.', ['availability', 'available', 'availably', 'avail'], 0, 'guarantee 后接名词 availability（供应）。', '词汇'],
  ['The client asked whether the design could ___ by next week.', ['be finalized', 'finalize', 'finalizing', 'finalized'], 0, 'could be + 过去分词，被动语态。', '语法'],
  ['___ the power failure, all unsaved data was lost.', ['Due to', 'Owing', 'Because', 'Since'], 0, 'due to + 名词短语，表示“由于”。', '语法'],
  ['Employee satisfaction surveys are conducted ___ once a year.', ['annual', 'annually', 'year', 'annuity'], 1, '修饰动词 conducted 用副词 annually。', '词性'],
  ['The parking garage ___ vehicles taller than two meters.', ['prohibits', 'forbids from', 'bans to', 'avoids'], 0, 'prohibit + 宾语（禁止……），搭配直接。', '词汇'],
  ['Attendees who register before May 1 will ___ a reduced fee.', ['pay', 'charge', 'be charged', 'charging'], 1, '主语 attendees 是被收费方，用被动 be charged。', '语法'],
  ["The manager's response was brief ___ informative.", ['but', 'and so', 'or', 'yet so'], 0, 'but 连接两个对立的形容词，表示“简短但信息丰富”。', '语法'],
  ['Please confirm ___ you will attend the orientation.', ['whether', 'weather', 'though', 'unless'], 0, 'whether 引导宾语从句，表示“是否”。', '词汇'],
  ['The factory reduced waste ___ 30 percent last year.', ['by', 'to', 'at', 'for'], 0, 'reduce by + 幅度，表示“减少了……”。', '词汇'],
  ['Any changes to the itinerary must ___ the travel coordinator.', ['be approved by', 'approve by', 'be approved from', 'approved by'], 0, '被动语态 be approved by，动作发出者用 by。', '语法'],
  ['The software update is expected to ___ system performance.', ['enhance', 'enhance to', 'enhancement', 'enhancing'], 0, 'be expected to + 动词原形 enhance（提升）。', '词汇'],
  ['___ employees must complete the security training by June 30.', ['All', 'Whole', 'Every of', 'Much'], 0, 'all + 复数名词，表示“全体员工”。', '词汇'],
  ['The receptionist will notify visitors ___ their escort arrives.', ['once', 'unless', 'despite', 'in case'], 0, 'once 引导时间状语从句，表示“一旦”。', '语法'],
  ['Mr. Becker was unable to attend ___ a prior commitment.', ['because', 'due to', 'due', 'owing'], 1, 'due to + 名词短语，表示“由于”。', '词汇'],
  ['The results of the inspection ___ posted on the intranet tomorrow.', ['will be', 'will', 'are being be', 'would been'], 0, 'tomorrow 表将来，被动语态 will be posted。', '语法'],
  ['A wide ___ of courses is offered during the summer term.', ['range', 'arrange', 'ranging', 'ranged'], 0, '固定搭配 a wide range of（种类繁多的）。', '词汇'],
  ['The committee has not reached ___ yet.', ['a decision', 'decide', 'decided', 'deciding'], 0, 'reach a decision（做出决定），接名词。', '词汇'],
  ['Items returned ___ original packaging will not be accepted.', ['without', 'unless', 'except', 'despite'], 0, 'without + 名词，表示“没有原包装”。', '词汇'],
  ['The seminar will cover recent changes ___ tax regulations.', ['in', 'on', 'at', 'over'], 0, '固定搭配 changes in（……方面的变化）。', '词汇'],
  ['___ finished the inventory count, the staff left for the day.', ['Having', 'Have', 'To have', 'Had'], 0, 'Having + 过去分词，表示“完成盘点之后”。', '语法'],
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

const P6_SIM_END = QUESTION_BANK[6].length; // 仿真卷取题到此为止

// ---------- Part 6：真题卷新短文（8 篇 × 4 题 = 32 题）----------
PASSAGES.push({ id: 'PS6R-01', part: 6, text: 'Memo: To All Department Heads. The annual budget review (1)___ on Monday, April 8, at 10 a.m. in the main boardroom. Each department must (2)___ its spending forecast by Friday. Late submissions (3)___ not be accepted. If your forecast requires revisions, contact the finance office (4)___ assistance.' });
pushRows(6, [
  ['(1) 选择最合适的词', ['takes place', 'will take place', 'has taken place', 'took place'], 1, '会议尚未举行，表将来的固定搭配 will take place。', '语法'],
  ['(2) 选择最合适的词', ['submit', 'submitting', 'submission', 'submits'], 0, 'must 后接动词原形 submit。', '语法'],
  ['(3) 选择最合适的词', ['will', 'would', 'are', 'have'], 0, 'will not be accepted，表将来被动的助动词 will。', '语法'],
  ['(4) 选择最合适的词', ['for', 'to', 'with', 'about'], 0, '固定搭配 contact sb. for assistance（联系某人寻求帮助）。', '词汇'],
], 'PS6R-01');

PASSAGES.push({ id: 'PS6R-02', part: 6, text: 'Dear Ms. Novak, Thank you for choosing Meridian Airlines. We value your (1)___ and hope your journey was pleasant. As a token of our appreciation, you have earned 500 bonus miles, (2)___ will be added to your account within seven days. To redeem rewards, simply log in to your member profile (3)___ the Meridian website. We look forward to (4)___ you again soon.' });
pushRows(6, [
  ['(1) 选择最合适的词', ['loyal', 'loyalty', 'loyally', 'loyalize'], 1, 'your 后接名词 loyalty（忠诚）。', '词汇'],
  ['(2) 选择最合适的词', ['which', 'who', 'what', 'whose'], 0, '指物且作定语从句主语，用 which。', '语法'],
  ['(3) 选择最合适的词', ['on', 'at', 'in', 'by'], 0, 'on the website 表示“在网站上”。', '词汇'],
  ['(4) 选择最合适的词', ['serving', 'serve', 'service', 'served'], 0, 'look forward to 中 to 是介词，后接动名词 serving。', '语法'],
], 'PS6R-02');

PASSAGES.push({ id: 'PS6R-03', part: 6, text: 'NOTICE: Office Relocation. Beginning July 1, our headquarters will move to Harbor Tower, 88 Commerce Street. All mail should (1)___ to the new address from that date onward. Visitor parking is (2)___ in the underground garage. Staff members who need updated access cards should visit the security office (3)___ June 25 and June 28. We appreciate your (4)___ during the transition.' });
pushRows(6, [
  ['(1) 选择最合适的词', ['be directed', 'direct', 'directing', 'directed'], 0, 'should be + 过去分词，被动语态 be directed。', '语法'],
  ['(2) 选择最合适的词', ['available', 'availability', 'avail', 'availably'], 0, 'be 动词后接形容词 available（可用的）。', '词汇'],
  ['(3) 选择最合适的词', ['between', 'among', 'from', 'since'], 0, 'between June 25 and June 28，表示两个日期之间。', '词汇'],
  ['(4) 选择最合适的词', ['patient', 'patience', 'patiently', 'patients'], 1, 'your 后接名词 patience（耐心）。', '词汇'],
], 'PS6R-03');

PASSAGES.push({ id: 'PS6R-04', part: 6, text: 'Warehouse Supervisor Wanted. Nova Logistics is expanding and seeks an experienced supervisor to (1)___ daily operations at our Newark facility. Candidates must have a valid forklift license and at least three years of (2)___ experience. We offer health insurance, paid vacation, and (3)___ training programs. To apply, please (4)___ the careers page of our website.' });
pushRows(6, [
  ['(1) 选择最合适的词', ['oversee', 'overseeing', 'oversight', 'oversees'], 0, '不定式 to 后接动词原形 oversee（负责）。', '语法'],
  ['(2) 选择最合适的词', ['supervisory', 'supervise', 'supervision', 'supervisor'], 0, '修饰名词 experience 用形容词 supervisory。', '词性'],
  ['(3) 选择最合适的词', ['ongoing', 'ongoingly', 'undergo', 'undergone'], 0, '修饰名词 programs 用形容词 ongoing（持续的）。', '词汇'],
  ['(4) 选择最合适的词', ['visit', 'visiting', 'visitor', 'visited'], 0, 'please 后接动词原形 visit。', '语法'],
], 'PS6R-04');

PASSAGES.push({ id: 'PS6R-05', part: 6, text: 'Dear Customer, In cooperation with safety regulators, Brightline Electronics is recalling model BX-200 kettles sold between January and March. The heating element may (1)___ over time. Please stop using the product (2)___ and contact our support line for a free replacement. Customers who register (3)___ will receive a $15 gift card as compensation. We sincerely apologize for the (4)___.' });
pushRows(6, [
  ['(1) 选择最合适的词', ['malfunction', 'malfunctions', 'malfunctioning', 'malfunctioned'], 0, 'may 后接动词原形 malfunction（发生故障）。', '语法'],
  ['(2) 选择最合适的词', ['immediately', 'immediate', 'immediacy', 'more immediate'], 0, '修饰动词短语 stop using 用副词 immediately。', '词性'],
  ['(3) 选择最合适的词', ['online', 'on line', 'by line', 'offline'], 0, 'register online 表示“在线注册”。', '词汇'],
  ['(4) 选择最合适的词', ['inconvenience', 'inconvenient', 'inconveniently', 'convenience'], 0, 'the 后接名词 inconvenience（不便）。', '词汇'],
], 'PS6R-05');

PASSAGES.push({ id: 'PS6R-06', part: 6, text: 'Training Announcement: All customer service representatives are invited to a workshop on conflict resolution. The session (1)___ by Dr. Amelia Ford, a leading industry consultant. Participants will practice handling difficult conversations through role-play (2)___. Attendance will be recorded, and certificates (3)___ to those who complete the full program. Seats are limited, so early registration is strongly (4)___.', });
pushRows(6, [
  ['(1) 选择最合适的词', ['will be led', 'will lead', 'leads', 'leading'], 0, 'session 是被主持的一方，用被动 will be led。', '语法'],
  ['(2) 选择最合适的词', ['exercises', "exercise's", 'exercising', 'exercised'], 0, 'role-play exercises（角色扮演练习），接复数名词。', '词汇'],
  ['(3) 选择最合适的词', ['will be issued', 'issue', 'issuing', 'issued'], 0, 'certificates 是被发放的一方，用被动 will be issued。', '语法'],
  ['(4) 选择最合适的词', ['encouraged', 'encouraging', 'encouragement', 'encourages'], 0, 'is strongly encouraged，被动语态用过去分词。', '语法'],
], 'PS6R-06');

PASSAGES.push({ id: 'PS6R-07', part: 6, text: "Reservation Confirmation. Thank you for reserving a compact sedan from March 3 to March 6. Please present your driver's license and a credit card (1)___ pickup. The vehicle must be returned with a full tank; (2)___, a refueling fee will apply. If your plans change, cancellations made at least 24 hours in advance are free of (3)___. For assistance, our hotline is (4)___ around the clock." });
pushRows(6, [
  ['(1) 选择最合适的词', ['at', 'on', 'in', 'for'], 0, 'at pickup 表示“取车时”。', '词汇'],
  ['(2) 选择最合适的词', ['otherwise', 'moreover', 'therefore', 'although'], 0, 'otherwise（否则），连接假设相反的情况。', '语法'],
  ['(3) 选择最合适的词', ['charge', 'charging', 'charged', 'charges'], 0, '固定搭配 free of charge（免费）。', '词汇'],
  ['(4) 选择最合适的词', ['available', 'accessibility', 'avail', 'availed'], 0, 'is available，表示“可使用的”。', '词汇'],
], 'PS6R-07');

PASSAGES.push({ id: 'PS6R-08', part: 6, text: 'Dear Mr. Fitch, We regret to inform you that the shipment of office chairs (SPU 4412) has been delayed (1)___ a shortage of raw materials. The revised delivery date is October 12. We are committed to (2)___ that all remaining orders arrive on schedule. As an apology, we would like to (3)___ you a 10% discount on this purchase. Please let us know if the new date works for you; we value your continued (4)___.', });
pushRows(6, [
  ['(1) 选择最合适的词', ['due to', 'due', 'owing', 'because'], 0, 'due to + 名词短语，表示“由于”。', '词汇'],
  ['(2) 选择最合适的词', ['ensuring', 'ensure', 'ensured', 'ensures'], 0, 'be committed to 中 to 是介词，后接动名词 ensuring。', '语法'],
  ['(3) 选择最合适的词', ['offer', 'offering', 'offered', 'offers'], 0, 'would like to 后接动词原形 offer。', '语法'],
  ['(4) 选择最合适的词', ['partnership', 'partner', 'partnering', 'partnered'], 0, 'your continued 后接名词 partnership（合作关系）。', '词汇'],
], 'PS6R-08');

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

const P7_SIM_END = QUESTION_BANK[7].length; // 仿真卷取题到此为止

// ---------- Part 7：真题卷新短文（36 篇 × 3 题 = 108 题）----------
addPassage7('PS7R-01', 'Meridian Industries will hold its annual staff meeting on Friday, October 4, at 3 p.m. in the Grand Hall. Chief Executive Laura Kim will present the year-end results and outline next year\'s goals. Attendance is mandatory for all full-time employees; remote staff may join via the internal video link. Light refreshments will be served afterward.', [
  ['What is the purpose of the meeting?', ['To present results and future goals', 'To launch a new product', 'To interview candidates', 'To elect new managers'], 0, 'Chief Executive will present the year-end results and outline next year\'s goals。', '主旨题'],
  ['Who may watch the meeting online?', ['Part-time staff', 'Remote employees', 'Vendors', 'Visitors'], 1, 'remote staff may join via the internal video link。', '细节题'],
  ['What will be provided after the meeting?', ['Transportation', 'Refreshments', 'Gift bags', 'Certificates'], 1, 'Light refreshments will be served afterward。', '细节题'],
]);

addPassage7('PS7R-02', 'Dear Mr. Alvarez, We are writing to correct invoice INV-2213, issued on August 12. Due to a billing error, the quantity of chair units was listed as 250 instead of 205. The corrected total is $6,150. Please disregard the original document. The revised invoice is attached. We apologize for any confusion.', [
  ['Why was the email sent?', ['To request payment', 'To correct a billing error', 'To confirm delivery', 'To offer a discount'], 1, 'to correct invoice INV-2213，更正账单错误。', '主旨题'],
  ['What was the incorrect quantity?', ['205', '250', '221', '215'], 1, 'was listed as 250 instead of 205，错误数量为 250。', '细节题'],
  ['What should the recipient do with the original invoice?', ['Pay it immediately', 'File it for records', 'Disregard it', 'Return it by mail'], 2, 'Please disregard the original document。', '细节题'],
]);

addPassage7('PS7R-03', 'The Harbor Museum of Modern Art presents "Light and Space," a special exhibition of large-scale installations by international artists. The exhibition runs from June 10 through September 1. Admission is $15 for adults and free for members and children under 12. Guided tours are offered every Saturday at 11 a.m.', [
  ['What is being promoted?', ['A museum exhibition', 'A film festival', 'An art class', 'A gallery sale'], 0, 'presents "Light and Space," a special exhibition。', '主旨题'],
  ['Who can enter for free?', ['Students', 'Members and children under 12', 'Artists', 'Seniors'], 1, 'free for members and children under 12。', '细节题'],
  ['When are guided tours held?', ['Daily at 11 a.m.', 'Saturdays at 11 a.m.', 'Sundays at 2 p.m.', 'Every evening'], 1, 'Guided tours are offered every Saturday at 11 a.m.。', '细节题'],
]);

addPassage7('PS7R-04', 'Airport Advisory: Passengers on Flight QF208 to Melbourne are advised of a two-hour delay due to runway maintenance. Departure is now expected at 6:40 p.m. Complimentary meal vouchers are available at the service desk near Gate 9. We apologize for the inconvenience.', [
  ['What is the reason for the delay?', ['Bad weather', 'Runway maintenance', 'Crew shortage', 'Technical problems'], 1, 'due to runway maintenance（跑道维护）。', '细节题'],
  ['How long is the delay?', ['One hour', 'Two hours', 'Three hours', 'All evening'], 1, 'a two-hour delay。', '细节题'],
  ['What are affected passengers offered?', ['Hotel rooms', 'Meal vouchers', 'A ticket refund', 'Seat upgrades'], 1, 'Complimentary meal vouchers are available。', '细节题'],
]);

addPassage7('PS7R-05', 'Dear Policyholder, Your automobile insurance policy, number AU-55821, will expire on November 30. To maintain continuous coverage, please renew before the expiration date. You may renew online, by phone at 800-555-0177, or at any branch office. Customers who renew before November 15 will receive a 5% loyalty discount.', [
  ['When does the policy expire?', ['November 15', 'November 30', 'December 1', 'January 1'], 1, 'will expire on November 30。', '细节题'],
  ['How can customers renew the policy?', ['By mail only', 'Online, by phone, or at a branch', 'Through an employer', 'At a bank'], 1, 'renew online, by phone, or at any branch office。', '细节题'],
  ['What incentive is offered for early renewal?', ['A free inspection', 'A 5% discount', 'Double coverage', 'An extended policy'], 1, 'renew before November 15 will receive a 5% loyalty discount。', '细节题'],
]);

addPassage7('PS7R-06', 'Facilities Notice: Renovation of the third-floor offices will begin on Monday, September 9, and last approximately three weeks. During this period, staff on the third floor will temporarily work on the fifth floor. Elevator B will remain in service. Questions may be directed to the facilities team at extension 4120.', [
  ['What work is planned?', ['Elevator repairs', 'Floor renovation', 'Lobby painting', 'Parking lot paving'], 1, 'Renovation of the third-floor offices。', '主旨题'],
  ['Where will third-floor staff work temporarily?', ['Second floor', 'Fourth floor', 'Fifth floor', 'At home'], 2, 'temporarily work on the fifth floor。', '细节题'],
  ['How can staff ask questions?', ['By visiting the office', 'By calling extension 4120', 'By emailing the manager', 'Through a survey'], 1, 'directed to the facilities team at extension 4120。', '细节题'],
]);

addPassage7('PS7R-07', 'Delivery Notice: Your package (tracking 7741-XY) could not be delivered today because no one was available to sign for it. A second attempt will be made tomorrow between 9 a.m. and 5 p.m. If you prefer, you may collect the package at the Hillside Depot after 3 p.m. Please bring photo identification.', [
  ['Why was the package not delivered?', ['Wrong address', 'No one was available to sign for it', 'Bad weather', 'Damaged label'], 1, 'no one was available to sign for it。', '细节题'],
  ['When is the second delivery attempt?', ['Today after 3 p.m.', 'Tomorrow 9 a.m. to 5 p.m.', 'This weekend', 'Next Monday'], 1, 'A second attempt will be made tomorrow between 9 a.m. and 5 p.m.。', '细节题'],
  ['What is required to collect the package in person?', ['A signature form', 'Photo identification', 'A delivery fee', 'A printed receipt'], 1, 'Please bring photo identification。', '细节题'],
]);

addPassage7('PS7R-08', 'Community Health Seminar. Riverside Community Center will host a free seminar on managing workplace stress on Thursday, May 16, at 6:30 p.m. Dr. Helen Sousa, a licensed psychologist, will share practical techniques and answer questions. Seats are limited to 60 participants; registration opens April 25 at the front desk or on our website.', [
  ['What is the seminar about?', ['Healthy eating', 'Managing workplace stress', 'Exercise plans', 'Sleep habits'], 1, 'a free seminar on managing workplace stress。', '主旨题'],
  ['Who is the speaker?', ['A nurse', 'A licensed psychologist', 'A professor of law', 'A fitness coach'], 1, 'Dr. Helen Sousa, a licensed psychologist。', '细节题'],
  ['How many people can attend?', ['40', '50', '60', '70'], 2, 'Seats are limited to 60 participants。', '细节题'],
]);

addPassage7('PS7R-09', 'Dear Colleagues, The IT department will upgrade the file server this Saturday, beginning at 10 p.m. The system will be unavailable for approximately four hours. Please save all documents locally before leaving work on Friday. Normal service is expected to resume by 3 a.m. Sunday. Thank you for your patience.', [
  ['When will the upgrade start?', ['Friday evening', 'Saturday at 10 p.m.', 'Sunday at 3 a.m.', 'Saturday morning'], 1, 'beginning at 10 p.m. this Saturday。', '细节题'],
  ['How long will the system be down?', ['One hour', 'Two hours', 'Approximately four hours', 'All weekend'], 2, 'unavailable for approximately four hours。', '细节题'],
  ['What are employees asked to do?', ['Log out on Friday', 'Save documents locally', 'Change passwords', 'Delete old files'], 1, 'save all documents locally before leaving work on Friday。', '细节题'],
]);

addPassage7('PS7R-10', 'Reservation Confirmation. Thank you for booking the Lakeview Hotel. Your reservation details: check-in Friday, July 12; check-out Sunday, July 14; one deluxe room, two adults. The room is held until 6 p.m. on your arrival date. Complimentary breakfast is included. For changes, call 555-0199 and quote booking LK-90211.', [
  ['How many nights is the reservation for?', ['One', 'Two', 'Three', 'Four'], 1, 'check-in July 12、check-out July 14，共两晚。', '细节题'],
  ['Until what time is the room held on the arrival date?', ['Noon', '3 p.m.', '6 p.m.', '9 p.m.'], 2, 'The room is held until 6 p.m.。', '细节题'],
  ['What is included in the booking?', ['Airport transfer', 'Breakfast', 'Parking', 'Dinner'], 1, 'Complimentary breakfast is included。', '细节题'],
]);

addPassage7('PS7R-11', 'Press Release: Aurora Audio has launched the AX-1 wireless headphones, featuring 40-hour battery life and active noise cancellation. The headphones are available in three colors at selected retailers and on the company\'s website at $199. Buyers who register the product within 30 days receive an extra one-year warranty.', [
  ['What product was launched?', ['A speaker', 'Wireless headphones', 'A microphone', 'A media player'], 1, 'launched the AX-1 wireless headphones。', '主旨题'],
  ['What is the price of the AX-1?', ['$99', '$149', '$199', '$299'], 2, 'on the company\'s website at $199。', '细节题'],
  ['What benefit do buyers get for registering?', ['A carrying case', 'An extra one-year warranty', 'Free shipping', 'A discount coupon'], 1, 'register within 30 days receive an extra one-year warranty。', '细节题'],
]);

addPassage7('PS7R-12', 'Volunteers Needed: The Greenway Association is seeking volunteers for the annual riverside cleanup on Saturday, April 20, from 8 a.m. to noon. Gloves, trash bags, and drinking water will be provided. Participants should wear closed-toe shoes and meet at the Main Street bridge. Groups of five or more are asked to register in advance.', [
  ['What is the event?', ['A tree planting', 'A riverside cleanup', 'A charity run', 'A recycling fair'], 1, 'the annual riverside cleanup。', '主旨题'],
  ['What will organizers provide?', ['Shoes', 'Gloves, trash bags, and water', 'Lunch', 'Raincoats'], 1, 'Gloves, trash bags, and drinking water will be provided。', '细节题'],
  ['Who should register in advance?', ['All participants', 'Individuals', 'Groups of five or more', 'Students'], 2, 'Groups of five or more are asked to register in advance。', '细节题'],
]);

addPassage7('PS7R-13', 'Adult Education Catalog: Registration for autumn courses begins August 1. This term, we are adding evening classes in conversational Spanish, basic accounting, and digital photography. Most courses meet once a week for eight weeks. Tuition is $120 per course, with a 20% discount for seniors. Register online or at the community center office.', [
  ['When does registration begin?', ['July 1', 'August 1', 'September 1', 'October 1'], 1, 'Registration for autumn courses begins August 1。', '细节题'],
  ['How often do most courses meet?', ['Twice a week', 'Once a week', 'Daily', 'Weekends only'], 1, 'Most courses meet once a week for eight weeks。', '细节题'],
  ['Who receives a tuition discount?', ['Students', 'Seniors', 'Teachers', 'First-time learners'], 1, 'a 20% discount for seniors。', '细节题'],
]);

addPassage7('PS7R-14', 'Notice to Our Guests: Maison Belle will close from February 3 to February 24 for kitchen renovations. During the closure, our catering service will continue to accept orders for March and beyond. We look forward to welcoming you to our renewed dining room on February 25. Reservations for reopening week are now open.', [
  ['Why will the restaurant close?', ['For a holiday', 'For kitchen renovations', 'For staff training', 'For an inspection'], 1, 'close ... for kitchen renovations。', '细节题'],
  ['How long is the closure?', ['About two weeks', 'About three weeks', 'About one month', 'Two days'], 1, 'February 3 到 February 24，约三周。', '细节题'],
  ['What service remains available during the closure?', ['Dine-in service', 'Catering orders for March', 'Home delivery', 'Bar service'], 1, 'catering service will continue to accept orders for March and beyond。', '细节题'],
]);

addPassage7('PS7R-15', 'Dear Ms. Whitfield, Thank you for your purchase order PO-3381 for 40 laptop stands. We confirm that all items are in stock and will ship within two business days. An electronic receipt has been sent to your accounts department. Should you need to modify the order, please contact us within 24 hours.', [
  ['What did Ms. Whitfield order?', ['Laptop stands', 'Desktop computers', 'Office chairs', 'Printers'], 0, 'purchase order PO-3381 for 40 laptop stands。', '细节题'],
  ['When will the items ship?', ['The same day', 'Within two business days', 'Next week', 'Within 24 hours'], 1, 'will ship within two business days。', '细节题'],
  ['How long does the customer have to modify the order?', ['12 hours', '24 hours', '48 hours', 'One week'], 1, 'contact us within 24 hours。', '细节题'],
]);

addPassage7('PS7R-16', 'Transportation Bulletin: Effective October 1, parking in the Riverside business district will be limited to two hours on weekdays. Monthly permits, available at the city office for $40, allow unlimited parking in designated zones. Street cleaning takes place every Tuesday morning, when parking is prohibited from 8 a.m. to 10 a.m.', [
  ['What is the weekday parking limit in the district?', ['One hour', 'Two hours', 'Three hours', 'No limit'], 1, 'limited to two hours on weekdays。', '细节题'],
  ['How much is a monthly permit?', ['$20', '$30', '$40', '$50'], 2, 'available at the city office for $40。', '细节题'],
  ['When is parking prohibited for street cleaning?', ['Monday mornings', 'Tuesdays 8 a.m. to 10 a.m.', 'Friday afternoons', 'Weekends'], 1, 'every Tuesday morning ... prohibited from 8 a.m. to 10 a.m.。', '细节题'],
]);

addPassage7('PS7R-17', 'To Whom It May Concern, I am pleased to recommend Daniel Reyes, who worked as a marketing associate in my team for three years. Daniel consistently delivered high-quality campaigns and was promoted to senior associate last year. He is reliable, creative, and an excellent team player. I am confident he will be an asset to any organization.', [
  ['What kind of letter is this?', ['A job application', 'A reference letter', 'A complaint', 'A resignation notice'], 1, 'I am pleased to recommend Daniel Reyes，是一封推荐信。', '主旨题'],
  ['How long did Mr. Reyes work on the team?', ['Two years', 'Three years', 'Four years', 'Five years'], 1, 'worked as a marketing associate ... for three years。', '细节题'],
  ['What happened to Mr. Reyes last year?', ['He joined the company', 'He was promoted', 'He left the team', 'He won an award'], 1, 'was promoted to senior associate last year。', '细节题'],
]);

addPassage7('PS7R-18', 'Important Update: Due to a family emergency, Professor Grant is unable to deliver tonight\'s lecture on urban architecture. The event will be rescheduled to Thursday, November 21, at the same time and location. Tickets remain valid. Refunds are available at the box office until Friday for those who cannot attend.', [
  ['Why was the lecture postponed?', ['A venue problem', 'The speaker\'s family emergency', 'Low ticket sales', 'Bad weather'], 1, 'Due to a family emergency。', '细节题'],
  ['When is the rescheduled lecture?', ['Tonight', 'Thursday, November 21', 'Friday', 'Next month'], 1, 'rescheduled to Thursday, November 21。', '细节题'],
  ['What can ticket holders who cannot attend do?', ['Exchange tickets for another event', 'Get refunds until Friday', 'Use tickets next season', 'Transfer tickets online'], 1, 'Refunds are available at the box office until Friday。', '细节题'],
]);

addPassage7('PS7R-19', 'Warranty Information: The CookPro BL-8 blender is covered for 24 months from the date of purchase. The warranty covers motor and manufacturing defects but excludes damage from misuse, unauthorized repairs, or normal wear. To make a claim, present your receipt and contact our service center. Replacement parts are shipped free of charge within the warranty period.', [
  ['How long does the warranty last?', ['12 months', '18 months', '24 months', '36 months'], 2, 'covered for 24 months from the date of purchase。', '细节题'],
  ['What is NOT covered by the warranty?', ['Motor defects', 'Manufacturing defects', 'Damage from misuse', 'Shipping of parts'], 2, 'excludes damage from misuse。', '细节题'],
  ['What is needed to make a claim?', ['A receipt', 'A photo of the product', 'A serial number', 'An online account'], 0, 'present your receipt and contact our service center。', '细节题'],
]);

addPassage7('PS7R-20', 'Invitation: The Hartwell Children\'s Fund invites you to its annual charity dinner on Saturday, December 7, at 7 p.m. at the Grand Olympia Hotel. The evening includes a three-course dinner, a silent auction, and a short address by our founder. Tickets are $75 per person, and all proceeds support after-school programs. Tables of eight may be booked at a reduced rate.', [
  ['What is the purpose of the event?', ['A business conference', 'A charity fundraiser', 'A product launch', 'A graduation ceremony'], 1, 'annual charity dinner，为慈善筹款。', '主旨题'],
  ['Where will the dinner take place?', ['At a school', 'At the Grand Olympia Hotel', 'At the fund\'s office', 'Online'], 1, 'at the Grand Olympia Hotel。', '细节题'],
  ['What do the proceeds support?', ['Hospital equipment', 'Scholarships', 'After-school programs', 'Sports teams'], 2, 'all proceeds support after-school programs。', '细节题'],
]);

addPassage7('PS7R-21', 'Webinar Announcement: Join our free one-hour webinar, "Effective Remote Teams," on Wednesday, January 15, at 2 p.m. EST. Management consultant Priya Shah will discuss communication tools, meeting routines, and performance tracking. All registered participants will receive a recording and a summary handout within 48 hours after the session.', [
  ['How long is the webinar?', ['30 minutes', '45 minutes', 'One hour', 'Two hours'], 2, 'a free one-hour webinar。', '细节题'],
  ['Who is the presenter?', ['A software engineer', 'A management consultant', 'An author', 'A professor'], 1, 'Management consultant Priya Shah。', '细节题'],
  ['What will participants receive afterward?', ['A certificate', 'A recording and a handout', 'Free software', 'A follow-up meeting'], 1, 'receive a recording and a summary handout。', '细节题'],
]);

addPassage7('PS7R-22', 'Library Update: Cardholders can now borrow e-books and audiobooks through the Metro Library app at no extra cost. Up to five titles may be borrowed at a time for 14 days each. New users should sign in with their library card number. In-person help sessions are held every Wednesday evening at the Central Branch.', [
  ['What new service is offered?', ['Home delivery', 'E-book and audiobook loans', 'Printing discounts', 'Reading rooms'], 1, 'borrow e-books and audiobooks through the Metro Library app。', '主旨题'],
  ['How many titles can be borrowed at a time?', ['Three', 'Five', 'Ten', 'Unlimited'], 1, 'Up to five titles may be borrowed at a time。', '细节题'],
  ['When are help sessions held?', ['Monday mornings', 'Wednesday evenings', 'Friday afternoons', 'Saturday mornings'], 1, 'every Wednesday evening at the Central Branch。', '细节题'],
]);

addPassage7('PS7R-23', 'Move-In Guide: Welcome to Lakeside Apartments. Your unit will be ready for move-in from 2 p.m. on the first day of your lease. Elevator reservations for moving furniture must be made 48 hours in advance at the management office. Parking is available in visitor lots B and C for the first three days only.', [
  ['When can tenants move in?', ['8 a.m.', 'Noon', '2 p.m.', '6 p.m.'], 2, 'ready for move-in from 2 p.m.。', '细节题'],
  ['How far in advance must the elevator be reserved?', ['24 hours', '48 hours', 'Three days', 'One week'], 1, 'must be made 48 hours in advance。', '细节题'],
  ['Where can tenants park while moving in?', ['Lots A and D', 'Lots B and C', 'The underground garage', 'On the street only'], 1, 'Parking is available in visitor lots B and C。', '细节题'],
]);

addPassage7('PS7R-24', 'Customer Appreciation Week: From March 10 to March 16, all Northgate Hardware stores will offer storewide discounts of up to 30%. Members receive an additional 5% off and a free toolkit with purchases over $100. Free tool-safety workshops will run each Saturday morning at 10 a.m. No registration is required.', [
  ['How long does the event last?', ['Three days', 'One week', 'Two weeks', 'A weekend'], 1, 'From March 10 to March 16，共一周。', '细节题'],
  ['What do members get with purchases over $100?', ['A gift card', 'Extra 5% off and a free toolkit', 'Free delivery', 'A raffle entry'], 1, 'additional 5% off and a free toolkit with purchases over $100。', '细节题'],
  ['What is required to attend the workshops?', ['Membership', 'Registration', 'Nothing', 'An invitation'], 2, 'No registration is required。', '细节题'],
]);

addPassage7('PS7R-25', 'Service Schedule: Elevator maintenance for Tower A is scheduled for Wednesday, June 12, between 7 a.m. and 9 a.m. During maintenance, elevators 1 and 2 will be out of service; elevator 3 will operate normally. The maintenance team apologizes for the early-morning inconvenience and thanks residents for their cooperation.', [
  ['When is the maintenance scheduled?', ['Tuesday evening', 'Wednesday 7 a.m. to 9 a.m.', 'Thursday all day', 'Friday morning'], 1, 'Wednesday, June 12, between 7 a.m. and 9 a.m.。', '细节题'],
  ['Which elevator stays in service?', ['Elevator 1', 'Elevator 2', 'Elevator 3', 'None'], 2, 'elevator 3 will operate normally。', '细节题'],
  ['Who issued the notice?', ['The building manager', 'The maintenance team', 'The city office', 'The residents\' committee'], 1, 'The maintenance team apologizes ...，由维修团队发布。', '细节题'],
]);

addPassage7('PS7R-26', 'Subscriber Offer: Upgrade to the Premium plan before March 31 and pay $9.99 per month instead of $14.99 for your first year. Premium adds offline reading, three device connections, and an ad-free experience. Current subscribers can upgrade directly in the account settings; the new rate starts with the next billing cycle.', [
  ['How much does the Premium plan normally cost?', ['$9.99', '$14.99', '$19.99', '$4.99'], 1, 'instead of $14.99，原价为 14.99。', '细节题'],
  ['What is one feature of Premium?', ['More storage', 'Offline reading', 'Free hardware', 'Live TV'], 1, 'Premium adds offline reading。', '细节题'],
  ['When does the discounted rate start?', ['Immediately', 'With the next billing cycle', 'After one year', 'On April 1'], 1, 'the new rate starts with the next billing cycle。', '细节题'],
]);

addPassage7('PS7R-27', 'Trade Show Invitation: The International Food Expo will take place April 8-10 at the Convention Center. Over 300 exhibitors will present products, and 12 cooking demonstrations are scheduled daily. Industry professionals receive free admission with pre-registration; general admission is $25 at the door. Exhibit space applications close on February 28.', [
  ['How long is the expo?', ['Two days', 'Three days', 'Four days', 'Five days'], 1, 'April 8-10，共三天。', '细节题'],
  ['Who gets free admission?', ['Students', 'Pre-registered industry professionals', 'Exhibitors\' guests', 'Children'], 1, 'Industry professionals receive free admission with pre-registration。', '细节题'],
  ['What is the deadline for exhibit space applications?', ['January 31', 'February 28', 'April 8', 'April 10'], 1, 'Exhibit space applications close on February 28。', '细节题'],
]);

addPassage7('PS7R-28', 'Internship Announcement: Westbrook Media is accepting applications for its summer internship program in journalism and graphic design. Interns work 25 hours per week for ten weeks and receive a monthly stipend of $800. Applicants must submit a resume, two work samples, and one faculty recommendation by March 15.', [
  ['How many hours per week do interns work?', ['20', '25', '35', '40'], 1, 'Interns work 25 hours per week。', '细节题'],
  ['What is the monthly stipend?', ['$600', '$800', '$1,000', '$1,200'], 1, 'a monthly stipend of $800。', '细节题'],
  ['What must applicants submit?', ['A transcript only', 'A resume, work samples, and a recommendation', 'A portfolio in person', 'An application fee'], 1, 'a resume, two work samples, and one faculty recommendation。', '细节题'],
]);

addPassage7('PS7R-29', 'Important Account Notice: Beginning May 1, a monthly maintenance fee of $5 will apply to Classic Checking accounts with balances under $500. You can avoid the fee by keeping a minimum balance of $500, setting up a direct deposit, or upgrading to a Premium Checking account. Visit any branch or call 800-555-0143 with questions.', [
  ['What is the new fee?', ['$3 per month', '$5 per month', '$5 per year', '$10 per month'], 1, 'a monthly maintenance fee of $5。', '细节题'],
  ['What balance avoids the fee?', ['$300', '$500', '$1,000', '$2,000'], 1, 'balances under $500 才收费，即 $500 及以上可避免。', '细节题'],
  ['How can customers get more information?', ['By email only', 'By visiting a branch or calling', 'Through the mobile app only', 'By mailing a form'], 1, 'Visit any branch or call 800-555-0143。', '细节题'],
]);

addPassage7('PS7R-30', 'Clinic Announcement: Starting next month, the Riverside Family Clinic will open on Saturdays from 9 a.m. to 1 p.m. to better serve working patients. Weekday hours remain unchanged, 8 a.m. to 6 p.m. Walk-in visits are accepted until one hour before closing. Online appointment booking is available through our patient portal.', [
  ['What is changing at the clinic?', ['Weekday hours', 'Saturday hours', 'The doctors\' staff', 'Consultation fees'], 1, 'will open on Saturdays，新增周六开诊。', '主旨题'],
  ['What are the weekday hours?', ['9 a.m. to 1 p.m.', '8 a.m. to 6 p.m.', '8 a.m. to 5 p.m.', '7 a.m. to 6 p.m.'], 1, 'Weekday hours remain unchanged, 8 a.m. to 6 p.m.。', '细节题'],
  ['Until when are walk-in visits accepted?', ['At closing time', 'One hour before closing', 'Noon', '3 p.m.'], 1, 'accepted until one hour before closing。', '细节题'],
]);

addPassage7('PS7R-31', 'Awards Ceremony: The Chamber of Commerce will honor five local businesses at its annual awards evening on Friday, October 18, at 6:30 p.m. at the Plaza Ballroom. This year\'s categories include Best New Business, Green Initiative, and Customer Service Excellence. Tickets are $45 and include dinner; seating is limited to 200 guests.', [
  ['Who is hosting the ceremony?', ['The city council', 'The Chamber of Commerce', 'A newspaper', 'A charity'], 1, 'The Chamber of Commerce will honor five local businesses。', '细节题'],
  ['Which is NOT a category mentioned?', ['Best New Business', 'Green Initiative', 'Customer Service Excellence', 'Best Restaurant'], 3, 'Best Restaurant 未被提及。', '细节题'],
  ['What is the seating capacity?', ['100', '150', '200', '300'], 2, 'seating is limited to 200 guests。', '细节题'],
]);

addPassage7('PS7R-32', 'Dear Mr. Cho, We are writing about your order CN-8823 of custom calendars. A printing error has delayed production by one week; the new ship date is November 8. Because of the delay, we have upgraded your shipping to express delivery at no additional cost and applied a 10% credit toward your next order.', [
  ['What was the problem?', ['A shipping delay', 'A printing error', 'A payment issue', 'A stock shortage'], 1, 'A printing error has delayed production。', '细节题'],
  ['What compensation is offered?', ['A full refund', 'Free express shipping and a 10% credit', 'A discount coupon', 'An extra product'], 1, 'express delivery at no additional cost and a 10% credit。', '细节题'],
  ['What is the new ship date?', ['November 1', 'November 8', 'November 15', 'December 1'], 1, 'the new ship date is November 8。', '细节题'],
]);

addPassage7('PS7R-33', 'Membership Renewal: Your one-year membership at the Crestview Fitness Center expires on January 31. Renew before the expiration date to lock in the current rate of $39 per month; after February 1, the rate increases to $45. Members who renew for 12 months receive two free personal training sessions.', [
  ['When does the membership expire?', ['December 31', 'January 31', 'February 1', 'March 1'], 1, 'expires on January 31。', '细节题'],
  ['What is the increased monthly rate?', ['$39', '$42', '$45', '$49'], 2, 'the rate increases to $45。', '细节题'],
  ['What bonus comes with a 12-month renewal?', ['A free month', 'Two free training sessions', 'A gym bag', 'A guest pass'], 1, 'renew for 12 months receive two free personal training sessions。', '细节题'],
]);

addPassage7('PS7R-34', 'Safety Notice: All warehouse employees must complete the annual forklift safety refresher by December 15. The 90-minute session is available online or in the training room every Tuesday and Thursday at 1 p.m. Employees who miss the deadline will be temporarily reassigned. Supervisors will confirm completion records by December 20.', [
  ['What is the deadline for the refresher?', ['November 30', 'December 15', 'December 20', 'January 1'], 1, 'must complete ... by December 15。', '细节题'],
  ['How long is the session?', ['60 minutes', '90 minutes', 'Two hours', 'Half a day'], 1, 'The 90-minute session。', '细节题'],
  ['What happens if an employee misses the deadline?', ['A fine', 'Temporary reassignment', 'Loss of pay', 'Extra shifts'], 1, 'will be temporarily reassigned。', '细节题'],
]);

addPassage7('PS7R-35', 'Team Leads: Please note that tomorrow\'s 9 a.m. planning meeting has been moved from Conference Room 4 to the executive briefing room on the second floor. The agenda is unchanged; presentations by the sales and logistics teams will proceed as scheduled. Dial-in details for remote attendees were updated in the calendar invitation.', [
  ['What changed about the meeting?', ['The time', 'The location', 'The agenda', 'The attendees'], 1, 'moved from Conference Room 4 to the executive briefing room，地点变更。', '细节题'],
  ['Which teams will present?', ['Sales and logistics', 'Marketing and finance', 'Design and IT', 'HR and legal'], 0, 'presentations by the sales and logistics teams。', '细节题'],
  ['Where can remote attendees find the dial-in details?', ['In an email', 'The calendar invitation', 'The intranet', 'A printed memo'], 1, 'updated in the calendar invitation。', '细节题'],
]);

addPassage7('PS7R-36', 'Explore the Loire Valley with Riviera Travel. Our five-day guided tour includes castle visits, wine tastings, and a river cruise. Departures are available May through September, with prices from $1,290 per person including hotels and most meals. Book by March 31 to receive a $100 early-booking discount. Group discounts are available for parties of six or more.', [
  ['How long is the tour?', ['Three days', 'Four days', 'Five days', 'Seven days'], 2, 'Our five-day guided tour。', '细节题'],
  ['What discount applies for bookings made by March 31?', ['$50', '$100', '$150', '10%'], 1, 'receive a $100 early-booking discount。', '细节题'],
  ['What is included in the price?', ['Flights', 'Hotels and most meals', 'Bicycle rental', 'Travel insurance'], 1, 'including hotels and most meals。', '细节题'],
]);

// ---------- 组卷：仿真卷（旧题库轮换）+ 真题卷（全新命制）----------
function pick(arr, n, offset = 0) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(arr[(i + offset) % arr.length]);
  return out;
}
const p5ids = QUESTION_BANK[5].slice(0, P5_SIM_END).map(q => q.id);
const p6ids = QUESTION_BANK[6].slice(0, P6_SIM_END).map(q => q.id);
const p7ids = QUESTION_BANK[7].slice(0, P7_SIM_END).map(q => q.id);

// 真题卷取题范围：每个 Part 的新增题段，A 卷取前半、B 卷取后半，互不重复
const p5Real = QUESTION_BANK[5].slice(P5_SIM_END).map(q => q.id);
const p6Real = QUESTION_BANK[6].slice(P6_SIM_END).map(q => q.id);
const p7Real = QUESTION_BANK[7].slice(P7_SIM_END).map(q => q.id);

export const MOCK_PAPERS = [
  { id: 'EX-2022', label: '2022 仿真卷', year: 2022, sections: { 5: pick(p5ids, 30, 0), 6: pick(p6ids, 16, 0), 7: pick(p7ids, 54, 0) } },
  { id: 'EX-2023', label: '2023 仿真卷', year: 2023, sections: { 5: pick(p5ids, 30, 2), 6: pick(p6ids, 16, 4), 7: pick(p7ids, 54, 9) } },
  { id: 'EX-2024', label: '2024 仿真卷', year: 2024, sections: { 5: pick(p5ids, 30, 5), 6: pick(p6ids, 16, 8), 7: pick(p7ids, 54, 27) } },
  { id: 'RE-2025A', label: '2025 真题卷 · 第一套', year: 2025, sections: { 5: p5Real.slice(0, 30), 6: p6Real.slice(0, 16), 7: p7Real.slice(0, 54) } },
  { id: 'RE-2025B', label: '2025 真题卷 · 第二套', year: 2025, sections: { 5: p5Real.slice(30, 60), 6: p6Real.slice(16, 32), 7: p7Real.slice(54, 108) } },
];
