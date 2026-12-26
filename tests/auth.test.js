import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register, signIn, normalizeUsername, usernameIdentifier, displayUsername, authErrorMessage, currentUser } from '../src/common/cloud.js';
test('username identifiers normalize and use a reserved isolated domain',()=>{
  assert.equal(usernameIdentifier(' Alice_01 '),'alice_01@toeic-quiz.example.com');
  assert.equal(displayUsername('alice_01@toeic-quiz.example.com'),'alice_01');
  for(const name of ['ab','other@example.com','a b','中文用户名','abc+'.repeat(10)]) assert.throws(()=>normalizeUsername(name));
});
test('signup authenticates immediately and login uses the identical identifier',async t=>{
  const calls=[];const storage=new Map();
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    calls.push({url,body:JSON.parse(opts.body)});
    return new Response(JSON.stringify({access_token:'test-token',refresh_token:'test-refresh',expires_in:3600,user:{id:'test-id',email:'alice_01@toeic-quiz.example.com'}}),{status:200});
  });
  const oldStorage=globalThis.sessionStorage;
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
  try {
    await register(' Alice_01 ','test-only-password');
    assert.deepEqual(currentUser(),{id:'test-id',username:'alice_01'});
    await signIn('alice_01','test-only-password');
    assert.equal(new URL(calls[0].url).pathname,'/auth/v1/signup');
    assert.equal(calls[0].body.email,calls[1].body.email);
    assert.equal(calls[1].body.email,'alice_01@toeic-quiz.example.com');
  } finally {Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:oldStorage});}
});
test('invalid credentials and missing auto-confirm session fail explicitly',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response(JSON.stringify({id:'pending'}),{status:200}));
  await assert.rejects(register('abc','test-only-password'),/免邮箱确认/);
  await assert.rejects(register('abc','short'),/8 位/);
  assert.match(authErrorMessage('invalid_credentials'),/用户名或密码/);
  assert.match(authErrorMessage('user_already_exists'),/已注册/);
});
