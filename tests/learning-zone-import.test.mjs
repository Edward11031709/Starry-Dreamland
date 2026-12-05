import test from "node:test";
import assert from "node:assert/strict";
import {parseDeckText} from "../js/learning-deck.js";

test("JSON imports arrays and wrapped questions with explanations and categories",()=>{
 const q=parseDeckText(JSON.stringify({questions:[{question:"Q",answer:"A",explanation:"why",category:"專業"}]}),"deck.json");
 assert.equal(q.length,1);assert.equal(q[0].answer,"A");assert.equal(q[0].category,"專業");
});
test("CSV handles quoted commas and maps localized headers",()=>{
 const q=parseDeckText('題目,答案,說明,分類\n"哪個元素，符號為 Fe？",鐵,"常見金屬,元素",化學',"deck.csv");
 assert.equal(q[0].question,"哪個元素，符號為 Fe？");assert.equal(q[0].answer,"鐵");assert.equal(q[0].explanation,"常見金屬,元素");
});
test("Markdown Q/A blocks parse and ignore incomplete blocks",()=>{
 const q=parseDeckText("Q: 光合作用主要在哪個胞器？\nA: 葉綠體\nE: 含葉綠素\n分類: 生物\n\nQ: 缺答案","deck.md");
 assert.equal(q.length,1);assert.equal(q[0].explanation,"含葉綠素");
});
test("duplicate normalization and option answer consistency are enforced",()=>{
 assert.equal(parseDeckText('[{"question":"q","answer":"a","options":["a","b"]}]').length,1);
 assert.throws(()=>parseDeckText('[{"question":"q","answer":"a","options":["b","c"]}]'),/有效題目/);
 assert.throws(()=>parseDeckText("unstructured text"),/有效題目/);
});

test("term-definition facts in JSON and CSV become generated concept questions",()=>{
 const json=parseDeckText(JSON.stringify([{term:"半保留複製",definition:"每條子代 DNA 含一條親代鏈與一條新合成鏈"}]),"facts.json");
 assert.equal(json[0].question,"「半保留複製」的正確定義是？");
 assert.match(json[0].answer,/親代鏈/);
 const csv=parseDeckText("term,definition\\n光合作用,植物利用光能合成有機物並釋放氧氣","facts.csv");
 assert.equal(csv[0].question,"「光合作用」的正確定義是？");
});
test("plain Markdown concept-definition lines transform into question records",()=>{
 const q=parseDeckText("# 生物筆記\\n- 肺泡：肺部與微血管進行氣體交換的主要場所\\n- 滲透作用：水分子經半透膜由低溶質濃度移向高溶質濃度","notes.md");
 assert.equal(q.length,2);assert.match(q[0].question,/的正確定義是/);
});
