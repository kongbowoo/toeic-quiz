import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register, signupCallbackTarget, authErrorMessage } from '../src/common/cloud.js';
import { AUTH_REDIRECT } from '../src/common/cloud-config.js';

test('signup specifies TOEIC callback and retains pending confirmation state',async t=>{
  let captured;
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    captured={url,opts};
    return new Response(JSON.stringify({id:'pending'}),{status:200});
  });
  assert.deepEqual(await register(' owner@example.org ','test-only-password'),{needsConfirmation:true});
  assert.equal(new URL(captured.url).searchParams.get('redirect_to'),AUTH_REDIRECT);
  assert.equal(JSON.parse(captured.opts.body).email,'owner@example.org');
});
test('signup errors use stable codes and preserve status',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response(JSON.stringify({error_code:'email_address_invalid',msg:'invalid'}),{status:400}));
  await assert.rejects(register('x@example.org','test-only-password'),e=>e.code==='email_address_invalid' && e.status===400 && e.message.includes('真实邮箱'));
  assert.match(authErrorMessage('email_not_confirmed'),/尚未验证/);
  assert.match(authErrorMessage('over_email_send_rate_limit'),/频繁/);
});
test('email callback strips credentials and returns to manual login',()=>{
  assert.equal(signupCallbackTarget(AUTH_REDIRECT+'#access_token=secret&refresh_token=secret&type=signup'),'/toeic-quiz/#/pages/login/login?confirmation=returned');
  assert.equal(signupCallbackTarget(AUTH_REDIRECT+'#error=access_denied&error_code=otp_expired'),'/toeic-quiz/#/pages/login/login?confirmation=error');
  assert.equal(signupCallbackTarget('https://kongbowoo.github.io/toeic-quiz/#/pages/index/index'),null);
});
