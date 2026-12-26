// 讲解分析引擎：从题库真实字段派生「文章分析 / 选项辨析 / 考点拆解」，不臆造内容。
import { getPassageById } from './exam.js';
import { SENTENCE_ZH, KEYWORD_ZH, PASSAGE_ZH } from './translations.js';

const LEVELS = ['A', 'B', 'C', 'D'];

const TOPIC_INFO = {
  语法: { name: '语法结构', tip: '先找句子主干，判断空格或缺口所需的时态、语态、从句或固定句型。' },
  词性: { name: '词性辨析', tip: '先判断空格在句中的成分（修饰名词用形容词、修饰动词用副词等），再比对选项词性。' },
  词汇: { name: '词汇与搭配', tip: '辨析近义词与固定搭配，结合上下文语义选择最贴切的一项。' },
  细节题: { name: '细节定位', tip: '根据题干关键词回到原文定位对应句，逐项与原文核对，排除偷换概念与未提及项。' },
  主旨题: { name: '主旨大意', tip: '抓首尾句与反复出现的核心信息，概括整篇意图，避免被局部细节带偏。' },
  语篇理解: { name: '语篇与逻辑', tip: '通读上下文，判断句间衔接、指代关系与段落功能，再代入选项验证是否连贯。' },
  词义题: { name: '词义猜测', tip: '回到该词所在句，利用并列、转折或解释性线索推断含义，再对比四个释义。' },
  否定细节: { name: '否定细节定位', tip: '题干含 NOT / EXCEPT 时，把四个选项逐一回原文核对，找出唯一未被提及或相反的一项。' },
  推断题: { name: '推理判断', tip: '以原文事实为依据做一步合理推断，避免过度引申，排除与原文矛盾或无依据的选项。' },
};

const CLOSED_WORDS = new Set([
  'in', 'on', 'at', 'by', 'for', 'with', 'from', 'to', 'of', 'about', 'during', 'since',
  'until', 'although', 'despite', 'because', 'however', 'and', 'but', 'or', 'so', 'all',
  'both', 'each', 'every', 'must', 'will', 'would', 'has', 'have', 'had', 'are', 'is',
  'were', 'was', 'be', 'been', 'being', 'which', 'who', 'whom', 'whose', 'what', 'that',
  'whether', 'if', 'once', 'before', 'after', 'while', 'between', 'among', 'into', 'upon',
  'within', 'without', 'unless', 'as', 'than', 'then', 'there', 'their', 'they', 'them',
  'his', 'her', 'its', 'our', 'my', 'your', 'an', 'the', 'a', 'not', 'no', 'nor', 'neither',
  'more', 'most', 'much', 'many', 'few', 'some', 'any', 'through', 'over', 'under', 'off',
]);

const ADJ_EXCEPTIONS = new Set(['early', 'friendly', 'lonely', 'likely', 'daily', 'weekly', 'monthly', 'yearly', 'only']);

const PREPOSITIONS = new Set(['by', 'on', 'in', 'at', 'for', 'with', 'to', 'of', 'from', 'through', 'without', 'during', 'before', 'after', 'between', 'among', 'into', 'within', 'despite', 'because']);

// 确定性词形识别：仅在有明确特征时给出标签，其余返回空，避免误导
export function wordForm(text, questionText = '') {
  const s = String(text || '').trim();
  if (!s) return '';
  if (/\s/.test(s)) {
    const first = s.split(/\s+/)[0].toLowerCase();
    return PREPOSITIONS.has(first) ? '介词短语' : '短语搭配';
  }
  if (/'s$/i.test(s)) return '名词所有格';
  const w = s.toLowerCase().replace(/[^a-z\-]/g, '');
  if (!w) return '';
  const hasThan = /\bthan\b/i.test(questionText);
  if (w === 'more' || /^more\s/.test(s.toLowerCase())) return '比较级';
  if (w === 'most' || /^most\s/.test(s.toLowerCase())) return '最高级';
  if (CLOSED_WORDS.has(w)) return '功能词';
  if (/(ful|ous|able|ible|al|ive|ic|less|ary|ent|ant|ish)$/.test(w) && w.length > 4) return '形容词';
  if (/ly$/.test(w) && !ADJ_EXCEPTIONS.has(w) && w.length > 4) return '副词';
  if (/(tion|sion|ment|ness|ity|ance|ence|ship|dom|age|ist|or)$/.test(w) && w.length > 5) return '名词';
  if (/ed$/.test(w) && w.length > 3) return '过去分词 / 过去式';
  if (/ing$/.test(w) && w.length > 4) return '动名词 / 现在分词';
  if (/er$/.test(w) && hasThan) return '比较级';
  if (/est$/.test(w) && hasThan) return '最高级';
  if (/s$/.test(w) && w.length > 3) return '复数 / 三单';
  return '';
}

// 从解析文本中提取可用于原文定位的英文片段
function extractEnglishClues(text) {
  if (!text) return [];
  const matches = String(text).match(/[A-Za-z][A-Za-z'\- ]{5,}/g) || [];
  return matches
    .map(m => m.trim().replace(/[。.，,；;：:()]+$/, '').replace(/\s+/g, ' '))
    .filter(s => s.length >= 6 && /[A-Za-z]{3}/.test(s));
}

// 识别短文体裁
function detectGenre(text) {
  const t = String(text || '').trim();
  if (/^Dear\b/.test(t)) return { name: '商务信函 / 邮件', tip: '关注称呼、致谢、请求或更正等交际目的，以及信中的时间、数字与要求。' };
  if (/^(NOTICE|Advisory|Road Closure|Weather Advisory|System Maintenance)/.test(t)) return { name: '公告 / 通知', tip: '重点抓原因、时间范围、影响对象与建议采取的行动。' };
  if (/^(To:|Memo|MEMO)/.test(t)) return { name: '内部备忘录', tip: '关注收件对象、事项变更与需要员工配合的具体动作。' };
  if (/Wanted\b/.test(t)) return { name: '招聘启事', tip: '注意岗位职责、任职要求、待遇与申请方式。' };
  if (/invited|Invitation|launch of|presents\b/.test(t)) return { name: '邀请 / 活动宣传', tip: '留意活动时间地点、参与对象、报名方式与优惠条件。' };
  if (/Thank you for|We appreciate/.test(t) && !/^Dear/.test(t)) return { name: '致谢 / 确认函', tip: '关注确认的信息、补偿措施与后续指引。' };
  if (/\$|discount|price|free|sale|off\b|Subscribe/.test(t)) return { name: '广告 / 促销', tip: '抓住价格、折扣、有效期与包含/不包含的项目。' };
  if (/is pleased to announce|has announced|will hold|will open|will be held/.test(t)) return { name: '通告 / 发布', tip: '定位谁、何时、何地、做什么，以及面向谁。' };
  return { name: '商务短文', tip: '先读首句把握主题，再按题干关键词回原文定位细节。' };
}

// 将英文线索映射到短文句子，得到「关键句」标记；Part6 用空格所在句定位
function annotateSentences(passage, clues, blanks = []) {
  const sentences = String(passage?.text || '').split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
  const lower = clues.map(c => c.toLowerCase());
  return sentences.map((text, i) => {
    const low = text.toLowerCase();
    const hit = lower.some(c => low.includes(c));
    const blankHit = blanks.some(n => new RegExp(`\\(${n}\\)___`).test(text));
    return { index: i, text, key: hit || blankHit };
  });
}

// 文章分析：体裁 + 篇章要点 + 关键句定位
export function analyzePassage(question, allQuestions = []) {
  const passage = question?.passageId ? getPassageById(question.passageId) : null;
  if (!passage) return null;
  const genre = detectGenre(passage.text);
  const siblings = allQuestions.filter(q => q.passageId === passage.id);
  // 默认只高亮「本题」解析对应的原文句，避免整篇全高亮失去定位意义
  let clues = extractEnglishClues(question.explanation);
  // Part6 题面形如「(1) 选择最合适的词」，据此定位本题空格所在句
  const ownBlank = (question.question.match(/\((\d)\)/) || [])[1];
  const blanks = passage.part === 6 && ownBlank ? [ownBlank] : [];
  let sentences = annotateSentences(passage, clues, blanks);
  let keyCount = sentences.filter(s => s.key).length;
  // 本题线索无法定位时，退回本篇全部线索
  if (keyCount === 0) {
    clues = [...new Set(siblings.flatMap(q => extractEnglishClues(q.explanation)))];
    const allBlanks = passage.part === 6
      ? [...new Set(siblings.map(q => (q.question.match(/\((\d)\)/) || [])[1]).filter(Boolean))]
      : [];
    sentences = annotateSentences(passage, clues, allBlanks);
    keyCount = sentences.filter(s => s.key).length;
  }
  // 兜底：解析全为中文或 OCR 线索缺失时，至少高亮首句，保证讲解有可定位入口
  if (keyCount === 0 && sentences.length > 0) {
    sentences = sentences.map((s, i) => (i === 0 ? { ...s, key: true } : s));
    keyCount = 1;
  }
  const sentenceCount = sentences.length;
  const wordCount = (String(passage.text).match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  return {
    id: passage.id,
    part: passage.part,
    text: passage.text,
    genre: genre.name,
    genreTip: genre.tip,
    sentences,
    keyCount,
    questionCount: siblings.length,
    sentenceCount,
    wordCount,
    // 整篇文章中文译文（按短文稳定 key 索引）
    zh: PASSAGE_ZH[passage.key] || '',
  };
}

// 从中文解析中提取原句译文：只认引号内含足量中文、且带中文标点的片段，避免把单词释义或英文引文误当译文
export function extractZhTranslation(explanation) {
  const s = String(explanation || '');
  const cands = [...s.matchAll(/[“"「]([^”"」]{6,240})[”"」]/g)].map(m => m[1].trim());
  return cands.find(c => {
    const zh = (c.match(/[\u4e00-\u9fff]/g) || []).length;
    const en = (c.match(/[A-Za-z]/g) || []).length;
    return zh >= 6 && zh >= en && /[，。；！？、]/.test(c) && /[。！？]$/.test(c);
  }) || '';
}

// 空格占位符：下划线（Part5 填空题干 / Part6 短文中的 (n)___）与 OCR 残留的 $_$ / $\_$
const BLANK_RE = /_{2,}|\$\\?_\$/;

// 把句子按答案位置切成片段，便于页面高亮正确答案
function splitAround(sentence, re, answerText) {
  const m = String(sentence).match(re);
  if (!m) return null;
  const i = m.index;
  return [
    { text: sentence.slice(0, i), ans: false },
    { text: answerText, ans: true },
    { text: sentence.slice(i + m[0].length), ans: false },
  ].filter(p => p.text !== '');
}

// 句子解析：还原与本题相关的完整句（填入正确答案），并给出上下文与定位信息
export function analyzeSentence(question, passage = null) {
  const info = TOPIC_INFO[question.topic] || { name: question.topic || '综合考点', tip: '结合题干与上下文逐项排除。' };
  const answerText = question.options[question.answer] || '';
  // 译文与关键词释义按题库稳定 key 索引；缺失时回退到解析中自带的中文译文
  const zh = SENTENCE_ZH[question.key] || (question.part === 7 ? extractZhTranslation(question.explanation) : '');
  const keywords = (KEYWORD_ZH[question.key] || []).map(([word, mean]) => ({ word, mean }));
  let before = '';
  let after = '';
  let segments = null;
  let raw = '';
  let filled = false;
  let label = '';

  if (question.part === 5) {
    label = '题干句子';
    raw = String(question.question || '').trim();
    segments = splitAround(raw, BLANK_RE, answerText);
    filled = !!segments;
  } else {
    const sents = passage?.sentences || [];
    let idx = -1;
    let blank = null;
    if (question.part === 6) {
      label = '空格所在句';
      const m = String(question.question || '').match(/\((\d)\)/);
      blank = m ? m[1] : null;
      if (blank) idx = sents.findIndex(s => new RegExp(`\\(${blank}\\)___`).test(s.text));
      if (idx >= 0) {
        raw = sents[idx].text;
        segments = splitAround(raw, new RegExp(`\\(${blank}\\)___`), answerText);
        filled = !!segments;
      }
    } else {
      label = '原文定位句';
    }
    if (idx < 0) idx = sents.findIndex(s => s.key);
    if (idx < 0) idx = 0;
    if (!raw && sents[idx]) {
      raw = sents[idx].text;
      if (question.part === 7) segments = [{ text: raw, ans: false }];
      filled = question.part === 7;
    }
    before = idx > 0 ? sents[idx - 1]?.text || '' : '';
    after = idx + 1 < sents.length ? sents[idx + 1]?.text || '' : '';
  }

  return {
    part: question.part,
    label,
    answerText,
    before,
    after,
    segments: segments || [{ text: raw || String(question.question || ''), ans: false }],
    filled,
    zh,
    keywords,
    tip: info.tip,
  };
}

// 选项辨析：标出正确项、词形标签、与其他选项的形式差异
export function analyzeOptions(question) {
  const correct = Number(question.answer);
  const forms = (question.options || []).map(o => {
    // Part6 的整句插入选项不做词形标注，避免把句子误判成短语搭配
    if (question.part === 6 && String(o).trim().split(/\s+/).length >= 4) return '';
    return wordForm(o, question.question);
  });
  const correctForm = forms[correct];
  return (question.options || []).map((text, i) => {
    const form = question.part === 7 ? '' : forms[i];
    const isCorrect = i === correct;
    let note;
    if (isCorrect) {
      note = '正确答案';
    } else if (question.part === 7) {
      note = '原文未支持此表述';
    } else if (correctForm && form && form !== correctForm) {
      note = `词形/词性不同（此项：${form}；正确项：${correctForm}）`;
    } else if (correctForm && form === correctForm) {
      note = '同词形干扰项，需结合语义或搭配辨析';
    } else {
      note = '与空格所需用法不符';
    }
    return { key: LEVELS[i], text, isCorrect, form, note };
  });
}

// 考点拆解：考点分类 + 解题方法 + 本题解析
export function analyzePoint(question) {
  const info = TOPIC_INFO[question.topic] || { name: question.topic || '综合考点', tip: '结合题干与上下文逐项排除。' };
  return {
    topic: question.topic,
    name: info.name,
    tip: info.tip,
    explanation: question.explanation,
    clues: extractEnglishClues(question.explanation),
  };
}

// 整题讲解
export function explainQuestion(question, allQuestions = []) {
  const passage = analyzePassage(question, allQuestions);
  return {
    id: question.id,
    part: question.part,
    question: question.question,
    passage,
    sentence: analyzeSentence(question, passage),
    options: analyzeOptions(question),
    point: analyzePoint(question),
  };
}
