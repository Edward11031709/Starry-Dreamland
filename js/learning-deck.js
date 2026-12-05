const clean = value => String(value ?? "").trim();

function normalizeQuestion(raw) {
  const term = clean(raw.term ?? raw.concept ?? raw.術語 ?? raw.概念);
  const definition = clean(raw.definition ?? raw.定義 ?? raw.description ?? raw.描述);
  const question = clean(raw.question ?? raw.q ?? raw.prompt ?? raw.題目 ?? raw.問題) || (term ? "「"+term+"」的正確定義是？" : "");
  const answerValue = raw.answer ?? raw.a ?? raw.correctAnswer ?? raw.correct ?? raw.答案 ?? definition;
  const rawOptions = Array.isArray(raw.options) ? raw.options : Array.isArray(raw.選項) ? raw.選項 : [];
  const options = rawOptions.map(v => clean(typeof v === "object" && v !== null ? v.text ?? v.label ?? v.value : v)).filter(Boolean);
  const correctIndexRaw = Number(raw.correctIndex ?? raw.correct_index ?? raw.answerIndex);
  const correctFromOptions = Number.isInteger(correctIndexRaw) && correctIndexRaw >= 0 && correctIndexRaw < options.length ? options[correctIndexRaw] : "";
  const answer = clean(typeof answerValue === "object" && answerValue !== null ? answerValue.text ?? answerValue.value : answerValue) || correctFromOptions;
  if (!question || !answer) return null;
  const finalOptions = [...new Set(options)];
  if (finalOptions.length && !finalOptions.includes(answer) && !correctFromOptions) return null;
  const finalAnswer = correctFromOptions || answer;
  if (!finalOptions.includes(finalAnswer)) finalOptions.unshift(finalAnswer);
  return {
    question,
    answer: finalAnswer,
    options: finalOptions,
    explanation: clean(raw.explanation ?? raw.說明 ?? raw.explanationText),
    category: clean(raw.category ?? raw.subject ?? raw.分類 ?? raw.領域) || "未分類",
    difficulty: clean(raw.difficulty ?? raw.level ?? raw.難度) || "普通"
  };
}

function parseCsv(text) {
  const rows=[]; let row=[],cell="",quoted=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(ch==='"' && quoted && text[i+1]==='"'){cell+='"';i++}
    else if(ch==='"') quoted=!quoted;
    else if(ch==="," && !quoted){row.push(cell);cell=""}
    else if((ch==="\n"||ch==="\r")&&!quoted){if(ch==="\r"&&text[i+1]==="\n")i++;row.push(cell);if(row.some(v=>clean(v)))rows.push(row);row=[];cell=""}
    else cell+=ch;
  }
  row.push(cell);if(row.some(v=>clean(v)))rows.push(row);
  if(!rows.length)return [];
  const headers=rows.shift().map(h=>clean(h).toLowerCase());
  const aliases={q:"question",題目:"question",問題:"question",a:"answer",答案:"answer",說明:"explanation",分類:"category",領域:"category",難度:"difficulty",選項:"options",術語:"term",概念:"concept",定義:"definition",描述:"description"};
  const keys=headers.map(h=>aliases[h]||h);
  return rows.map(values=>Object.fromEntries(keys.map((key,i)=>[key, key==="options"?clean(values[i]).split("|").map(clean).filter(Boolean):clean(values[i]) ])));
}

function parseMarkdown(text) {
  const records=[]; let current=null;
  const flush=()=>{if(current)records.push(current);current=null};
  for(const line of text.split(/\r?\n/)){
    const m=line.match(/^\s*(?:[-*]\s*)?(Q|題目|問題|A|答案|E|說明|分類|領域|難度)\s*[:：]\s*(.*)$/i);
    if(m){
      const key=m[1].toLowerCase();
      if(["q","題目","問題"].includes(key)){flush();current={question:m[2]};}
      else if(current){
        if(["a","答案"].includes(key))current.answer=m[2];
        else if(["e","說明"].includes(key))current.explanation=m[2];
        else if(["分類","領域"].includes(key))current.category=m[2];
        else if(key==="難度")current.difficulty=m[2];
      }
      continue;
    }
    if(current)continue;
    const fact=line.match(/^\s*(?:[-*]\s*)?([^:：]{2,80})[:：]\s*(.{4,})\s*$/);
    if(fact&&!/^(分類|領域|難度|說明|Q|A|E|題目|問題|答案)$/i.test(fact[1].trim()))records.push({term:fact[1].trim(),definition:fact[2].trim()});
  }
  flush();return records;
}

export function parseDeckText(text, filename="") {
  const source=String(text??"").replace(/^\uFEFF/,"").trim();
  if(!source)return [];
  let raw;
  const ext=filename.toLowerCase().split(".").pop();
  if(ext==="json"||source.startsWith("[")||source.startsWith("{")){
    const parsed=JSON.parse(source);raw=Array.isArray(parsed)?parsed:parsed.questions;
    if(!Array.isArray(raw))throw new Error("JSON 需為題目陣列，或包含 questions 陣列。");
  }else if(ext==="csv"||(/,/.test(source.split(/\r?\n/)[0])&&/question|題目/i.test(source.split(/\r?\n/)[0]))){
    raw=parseCsv(source);
  }else raw=parseMarkdown(source);
  const normalized=raw.map(normalizeQuestion).filter(Boolean);
  if(!normalized.length)throw new Error("沒有辨識到有效題目。請確認每題都有題目與答案欄位。");
  return normalized;
}
