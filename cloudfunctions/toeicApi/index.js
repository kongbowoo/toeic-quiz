// 自建账号 + 进度同步云函数：网关把 JSON 请求体直接作为 event 传入，
// 前端统一 POST /api 并通过 action 字段分发。
const cloudbase = require('@cloudbase/js-sdk');
const crypto = require('crypto');

// publishable key 为公开密钥（设计上可前端可见），云函数用它访问 PG 表
const app = cloudbase.init({
  env: 'smooth-lamprey-d2gzjz5dpaacb15f4',
  region: 'ap-shanghai',
  accessKey: 'eyJhbGciOiJSUzI1NiIsImtpZCI6Ijk2N2NkNTczLTMwOGEtNDA2MC04ZmY4LWZjZmVmMDViMGMyZiJ9.eyJpc3MiOiJodHRwczovL3Ntb290aC1sYW1wcmV5LWQyZ3pqejVkcGFhY2IxNWY0LmFwLXNoYW5naGFpLnRjYi1hcGkudGVuY2VudGNsb3VkYXBpLmNvbSIsInN1YiI6ImFub24iLCJhdWQiOiJzbW9vdGgtbGFtcHJleS1kMmd6ano1ZHBhYWNiMTVmNCIsImV4cCI6NDEwMTM4MDQxOCwiaWF0IjoxNzk3Njk3MjE4LCJub25jZSI6Ik5tQ25XVnVmUzhDejI0UTIzOFpFU0EiLCJhdF9oYXNoIjoiTm1DbldWdWZTOEN6MjRRMjM4WkVTQSIsIm5hbWUiOiJBbm9ueW1vdXMiLCJzY29wZSI6ImFub255bW91cyIsInByb2plY3RfaWQiOiJzbW9vdGgtbGFtcHJleS1kMmd6ano1ZHBhYWNiMTVmNCIsIm1ldGEiOnsicGxhdGZvcm0iOiJQdWJsaXNoYWJsZUtleSJ9LCJyb2xlIjoiYW5vbiIsImlzX2Fub255bW91cyI6dHJ1ZSwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiYW5vbnltb3VzIiwicHJvdmlkZXJzIjpbImFub255bW91cyJdfSwidXNlcl9tZXRhZGF0YSI6eyJuYW1lIjoiQW5vbnltb3VzIn0sInVzZXJfdHlwZSI6IiIsImNsaWVudF90eXBlIjoiY2xpZW50X3VzZXIiLCJpc19zeXN0ZW1fYWRtaW4iOmZhbHNlfQ.IlgDAOx4b_mcw96MsXjpMjN9GMISJn7I9MUtmwBb2UaCPdaZg3D2NkDWC3iMh2UTUTeC2tu7F90UDSzLwuJrTqB69EgRUzNRaZEzvNWToSkOG3nXEJ7FYvGZIzJaLowWjq3xFZLwKWMTxf4OR3Hbt-yGniFuOzoqH0Q1iVUtDzmsNoc-fB2uyglk-1eJ4nTkppZYu7ExOhozSwiNUfIqH4Hub-y4nIkY-kmuoXwxJy5EpyY4i8QivV-SZEjs_DKRoxomojBHabHlrce7L-HnHuSyW0wYlBNQ_NNjH-kd0E4FXrxRsDQeQTNdXoD3p1_-RJhzcYThzEQq8WVSYsWVkQ',
});
const db = app.rdb();
const TOKEN_DAYS = 180;
// 云函数私有密钥：由部署环境变量 TOKEN_SECRET 注入，不写入代码仓库
const TOKEN_SECRET = process.env.TOKEN_SECRET || '';

// 网关会自行注入 CORS 头；云函数不能再返回 Allow-Origin，否则出现重复值
const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
};

function reply(body) {
  return { statusCode: 200, headers: HEADERS, body: JSON.stringify(body) };
}
function fail(error) {
  return reply({ ok: false, error });
}
function normalizeUsername(value) {
  return String(value || '').trim().toLowerCase();
}
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}
function safeEqual(a, b) {
  const ba = Buffer.from(String(a), 'hex');
  const bb = Buffer.from(String(b), 'hex');
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

async function findUser(username) {
  const { data, error } = await db.from('toeic_users').select('*').eq('username', username).limit(1);
  if (error) throw error;
  return data && data[0] ? data[0] : null;
}
function sign(payload) {
  return crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
}
function issueToken(userId) {
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + TOKEN_DAYS * 86400000 })).toString('base64url');
  return payload + '.' + sign(payload);
}
function userIdFromToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig || sig !== sign(payload)) return null;
  try {
    const obj = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return obj.exp > Date.now() && typeof obj.uid === 'string' ? obj.uid : null;
  } catch {
    return null;
  }
}

async function register(event) {
  const username = normalizeUsername(event.username);
  const password = String(event.password || '');
  if (!/^[a-z0-9_]{3,32}$/.test(username)) return fail('用户名需 3-32 位字母、数字或下划线');
  if (password.length < 8 || password.length > 128) return fail('密码需 8-128 位');
  if (await findUser(username)) return fail('用户名已存在');
  const userId = crypto.randomUUID();
  const salt = crypto.randomBytes(16).toString('hex');
  const { error } = await db.from('toeic_users').insert({
    user_id: userId, username, salt, password_hash: hashPassword(password, salt),
  });
  if (error) throw error;
  return reply({ ok: true, token: await issueToken(userId), username });
}

async function login(event) {
  const username = normalizeUsername(event.username);
  const password = String(event.password || '');
  const user = await findUser(username);
  if (!user || !safeEqual(user.password_hash, hashPassword(password, user.salt))) {
    return fail('用户名或密码不正确');
  }
  return reply({ ok: true, token: await issueToken(user.user_id), username });
}

async function getProgress(event) {
  const userId = await userIdFromToken(event.token);
  if (!userId) return fail('登录已过期，请重新登录');
  const { data, error } = await db.from('toeic_progress').select('data').eq('user_id', userId).limit(1);
  if (error) throw error;
  return reply({ ok: true, data: data && data[0] ? data[0].data : null });
}

async function setProgress(event) {
  const userId = await userIdFromToken(event.token);
  if (!userId) return fail('登录已过期，请重新登录');
  const data = event.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return fail('进度数据格式不正确');
  if (JSON.stringify(data).length > 2 * 1024 * 1024) return fail('进度数据过大');
  const { error } = await db.from('toeic_progress').upsert({
    user_id: userId, data, updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  return reply({ ok: true });
}

exports.main = async (event) => {
  if (!event || event.action === 'options') return reply({ ok: true });
  if (!TOKEN_SECRET) return fail('服务未配置签名密钥');
  try {
    switch (event.action) {
      case 'register': return await register(event);
      case 'login': return await login(event);
      case 'getProgress': return await getProgress(event);
      case 'setProgress': return await setProgress(event);
      default: return fail('未知操作');
    }
  } catch (e) {
    console.error('[toeicApi]', e);
    return fail('服务异常，请稍后重试');
  }
};
