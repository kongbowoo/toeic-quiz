// Real auth/data API and two independent browser profiles; synthetic accounts only.
import { chromium, devices } from 'playwright';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
const base=process.argv[2];
if(!base)throw new Error('Specify a website URL');
const suffix=randomUUID().replaceAll('-','').slice(0,12);
const email='toeic-e2e-'+suffix+'@example.com';
const email2='toeic-e2e-other-'+suffix+'@example.com';
const password=randomUUID()+'Aa1!';
const browser=await chromium.launch({headless:true});
const a=await browser.newContext({viewport:{width:1280,height:900}});
const b=await browser.newContext({...devices['Pixel 7']});
const c=await browser.newContext();
let stage='open';
async function auth(page,mail,register) {
  await page.goto(base);
  await page.locator('.login-bar').click({timeout:20000});
  if(register) await page.getByText('注册',{exact:true}).click();
  await page.locator('input').nth(0).fill(mail);
  await page.locator('input[type=password]').fill(password);
  await page.getByText(register?'注册并同步':'登录并同步',{exact:true}).click();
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
  stage='desktop signup'; await auth(pa,email,true); await dashboard(pa,0,0);
  console.log('PASS desktop registration and empty account');
  stage='desktop wrong answer';
  await pa.getByText('专项练习',{exact:true}).click();
  await pa.locator('.option').nth(1).click();
  await pa.getByText('提交答案',{exact:true}).click();
  await pa.getByText('回答错误',{exact:false}).first().waitFor();
  await pa.getByText('首页',{exact:true}).click();
  await pa.getByText('已同步',{exact:true}).waitFor({timeout:20000});
  await dashboard(pa,1,1);
  console.log('PASS desktop answer and cloud save');
  stage='mobile login and pull';await auth(pb,email,false);await dashboard(pb,1,1);
  console.log('PASS independent mobile context pulls record and wrong book');
  stage='mobile second answer';
  await pb.getByText('专项练习',{exact:true}).click();
  await pb.getByText('下一题 →',{exact:true}).click();
  await pb.locator('.option').nth(0).click();
  await pb.getByText('提交答案',{exact:true}).click();
  await pb.getByText('下一题 →',{exact:true}).waitFor();
  await pb.getByText('首页',{exact:true}).click();await pb.getByText('已同步',{exact:true}).waitFor({timeout:20000});
  await pa.reload();await pa.getByText('已同步',{exact:true}).waitFor({timeout:20000});
  assert.equal((await pa.locator('.stat-num').nth(0).innerText()).trim(),'2');
  console.log('PASS mobile upload and desktop pull');
  stage='different account isolation';
  await auth(pc,email2,true);await dashboard(pc,0,0);
  const sessionA=await pa.evaluate(()=>JSON.parse(sessionStorage.getItem('toeic.supabase.session.v1')));
  const sessionC=await pc.evaluate(()=>JSON.parse(sessionStorage.getItem('toeic.supabase.session.v1')));
  const { API_BASE,PUBLISHABLE_KEY }=await import('../src/common/cloud-config.js');
  const response=await fetch(API_BASE+'/rest/v1/toeic_learning_state?user_id=eq.'+sessionA.user.id,
    {headers:{apikey:PUBLISHABLE_KEY,Authorization:'Bearer '+sessionC.access_token}});
  assert.ok(response.ok);assert.deepEqual(await response.json(),[]);
  const patch=await fetch(API_BASE+'/rest/v1/toeic_learning_state?user_id=eq.'+sessionA.user.id,{method:'PATCH',headers:{apikey:PUBLISHABLE_KEY,Authorization:'Bearer '+sessionC.access_token,'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({revision:999})});
  assert.ok(patch.ok);assert.deepEqual(await patch.json(),[]);
  console.log('PASS RLS blocks other account reading and updating');
} catch(e) {
  // No auth tokens, email/password details or browser traces in public logs.
  console.error('FAIL stage: '+stage+' ('+e.name+')');process.exitCode=1;
} finally {await browser.close();}
