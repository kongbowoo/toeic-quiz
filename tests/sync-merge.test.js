import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeState, equal, STATE_KEYS } from '../src/common/sync-merge.js';
test('concurrent records retain both devices and deduplicate retries',()=>{
 const a={questionId:'a',ts:1,correct:true}, b={questionId:'b',ts:2,correct:false},c={questionId:'c',ts:3};
 assert.deepEqual(mergeState('toeic.records',[a],[a,b],[a,c]),[a,b,c]);
 assert.deepEqual(mergeState('toeic.records',[a],[a,b],[a,b]),[a,b]);
 assert.ok(equal({a:1,b:2},{b:2,a:1}));
});
test('wrong-book removals and unrelated additions converge',()=>{
 assert.deepEqual(mergeState('toeic.wrong',['a'],[],['a','b']),['b']);
 assert.deepEqual(mergeState('toeic.wrong',['a'],['a','b'],[]),['b']);
});
test('word progress merges independent words and latest timestamps',()=>{
 const base={a:{status:'new',ts:1}};
 assert.deepEqual(mergeState('toeic.words',base,{a:{status:'known',ts:3}},{a:{status:'new',ts:2},b:{status:'known',ts:2}}),{a:{status:'known',ts:3},b:{status:'known',ts:2}});
});
test('session deletion remains a tombstone and untouched state pulls remote',()=>{
 assert.equal(mergeState('toeic.progress.exam',{i:1},null,{i:2}),null);
 assert.deepEqual(mergeState('toeic.progress.exam',null,null,{i:2}),{i:2});
 assert.ok(STATE_KEYS.includes('toeic.progress.words'));
});
