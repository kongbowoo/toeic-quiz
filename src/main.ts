import { createSSRApp } from 'vue';
import App from './App.vue';
import { signupCallbackTarget } from './common/cloud.js';

const callback = signupCallbackTarget(window.location.href);
if (callback) window.history.replaceState(null, '', callback);

export function createApp() {
  const app = createSSRApp(App);
  return { app };
}
