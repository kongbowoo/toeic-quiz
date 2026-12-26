// Real signup and data API using isolated, randomly generated test accounts.
import { randomBytes } from 'node:crypto';
import { buildPractice } from '../src/common/exam.js';
import { chromium, devices } from 'playwright';
import assert from 'node:assert/strict';
const base=process.argv[2];
if(!base)throw new Error('Specify a website URL');
const email='toeic_e2e_'+randomBytes(8).toString('hex');
const email2='toeic_e2e_'+randomBytes(8).toString('hex');
const password='Tq9!'+randomBytes(18).toString('hex');
const password2='Tq9!'+randomBytes(18).toString('hex');
const browser=await chromium.launch({headless:true});
const a=await browser.newContext({viewport:{width:1280,height:900}});
const b=await browser.newContext({...devices['Pixel 7']});
const c=await browser.newContext();
let stage='open';
async function auth(page,mail,pass,signup=false) {
  await page.goto(base);
  await page.locator('.login-bar').click({timeout:20000});
  if(signup) await page.getByText('注册',{exact:true}).click();
  await page.locator('input').nth(0).fill(mail);
  await page.locator('input[type=password]').fill(pass);
  await page.getByText(signup?'注册并同步':'登录并同步',{exact:true}).click();
  await page.locator('.user-name').waitFor({timeout:30000});
  assert.equal((await page.locator('.user-name').innerText()).trim(),mail);
  await page.getByText('已同步',{exact:true}).waitFor({timeout:20000});
}
async function dashboard(page,count,wrong) {
  await page.locator('.stats-grid').waitFor();
  assert.equal((await page.locator('.stat-num').nth(0).innerText()).trim(),String(count));
  assert.equal((await page.locator('.stat-num').nth(3).innerText()).trim(),String(wrong));
}
try {
  const pa=await a.newPage(),pb=await b.newPage(),pc=await c.newPage();
  stage='desktop registration'; await auth(pa,email,password,true);
  const baseline=Number((await pa.locator('.stat-num').nth(0).innerText()).trim());
  console.log('PASS desktop registration, immediate login');
  stage='desktop wrong answer';
  await pa.getByText('专项练习',{exact:true}).click();
  await pa.locator('.part-tab').first().click();
  await pa.locator('.option').nth((buildPractice(5)[0].answer+1)%4).click();
  await pa.getByText('提交答案',{exact:true}).click();
  await pa.getByText('回答错误',{exact:false}).first().waitFor();
  await pa.getByText('首页',{exact:true}).click();
  await pa.getByText('已同步',{exact:true}).waitFor({timeout:20000});
  const wrong=Number((await pa.locator('.stat-num').nth(3).innerText()).trim());
  assert.ok(wrong>=1);await dashboard(pa,baseline+1,wrong);
  console.log('PASS desktop answer and cloud save');
  stage='mobile login and pull';await auth(pb,email,password);await dashboard(pb,baseline+1,wrong);
  console.log('PASS independent mobile context pulls record and wrong book');
  stage='mobile second answer';
  await pb.getByText('专项练习',{exact:true}).click();
  await pb.getByText('下一题 →',{exact:true}).click();
  await pb.locator('.option').nth(0).click();
  await pb.getByText('提交答案',{exact:true}).click();
  await pb.getByText('下一题 →',{exact:true}).waitFor();
  await pb.getByText('首页',{exact:true}).click();await pb.getByText('已同步',{exact:true}).waitFor({timeout:20000});
  await pa.reload();await pa.getByText('已同步',{exact:true}).waitFor({timeout:20000});
  assert.equal((await pa.locator('.stat-num').nth(0).innerText()).trim(),String(baseline+2));
  console.log('PASS mobile upload and desktop pull');
  stage='different account isolation';
  await auth(pc,email2,password2,true);await dashboard(pc,0,0);
  const sessionA=await pa.evaluate(()=>JSON.parse(sessionStorage.getItem('toeic.supabase.session.v1')));
  const sessionC=await pc.evaluate(()=>JSON.parse(sessionStorage.getItem('toeic.supabase.session.v1')));
  const { API_BASE,PUBLISHABLE_KEY }=await import('../src/common/cloud-config.js');
  const response=await fetch(API_BASE+'/rest/v1/toeic_learning_state?user_id=eq.'+sessionA.user.id,
    {headers:{apikey:PUBLISHABLE_KEY,Authorization:'Bearer '+sessionC.access_token}});
  assert.ok(response.ok);assert.deepEqual(await response.json(),[]);
  const patch=await fetch(API_BASE+'/rest/v1/toeic_learning_state?user_id=eq.'+sessionA.user.id,{method:'PATCH',headers:{apikey:PUBLISHABLE_KEY,Authorization:'Bearer '+sessionC.access_token,'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({revision:999})});
  assert.ok(patch.ok);assert.deepEqual(await patch.json(),[]);
  const insert=await fetch(API_BASE+'/rest/v1/toeic_learning_state',{method:'POST',headers:{apikey:PUBLISHABLE_KEY,Authorization:'Bearer '+sessionC.access_token,'Content-Type':'application/json'},body:JSON.stringify({user_id:sessionA.user.id,state_key:'records',payload:{value:[]},revision:1})});
  assert.equal(insert.status,403);
  const anon=await fetch(API_BASE+'/rest/v1/toeic_learning_state',{headers:{apikey:PUBLISHABLE_KEY}});
  assert.ok([401,403].includes(anon.status));
  console.log('PASS RLS blocks other account reading, updating, insertion and anonymous access');
} catch(e) {
  // No auth tokens, email/password details or browser traces in public logs.
  console.error('FAIL stage: '+stage+' ('+e.name+')');process.exitCode=1;
} finally {await browser.close();}
