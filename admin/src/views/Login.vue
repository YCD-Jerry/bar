<template>
  <div class="stage">
    <div class="art" aria-hidden="true">
      <p class="h">今晚<br />坐满几桌？</p>
      <div class="crew"><img v-for="(n, i) in crew" :key="n" :src="mateOf(n).src" :style="{ animationDelay: `${i * 90}ms` }" alt="" /></div>
    </div>
    <div class="side">
      <div class="box">
        <h1 class="logo">局序后台</h1>
        <p class="hello">用管理员手机号登录</p>
        <el-form class="form" @submit.prevent="login">
          <el-input v-model="phone" size="large" placeholder="管理员手机号" maxlength="11" :prefix-icon="Iphone" />
          <div class="code">
            <el-input v-model="code" size="large" placeholder="验证码" maxlength="6" :prefix-icon="Lock" />
            <el-button size="large" :disabled="cd > 0 || phone.length !== 11" @click="send">{{ cd > 0 ? `${cd}s` : '获取验证码' }}</el-button>
          </div>
          <el-button type="primary" size="large" native-type="submit" class="go" :loading="loading">登录</el-button>
        </el-form>
        <p v-if="DEMO" class="tip">这是试用版，数据都是编的，随便点，刷新就复原。手机号 11 个 1，验证码 6 个 1，已经帮你填好了。</p>
        <p v-else class="tip">仅限已任命的管理员。首个超级管理员由 <code>npm run seed</code> 创建。</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Iphone, Lock } from '@element-plus/icons-vue';
import { DEMO, post, session } from '@/api/http';
import { mateOf } from '@/mates';

const crew = [1, 0, 2, 6, 5];

const router = useRouter();
const phone = ref(DEMO ? '1'.repeat(11) : '');
const code = ref(DEMO ? '1'.repeat(6) : '');
const cd = ref(0);
const loading = ref(false);

async function send() {
  const r = await post<{ devCode?: string }>('/auth/sms/send', { phone: phone.value });
  if (r.devCode) code.value = r.devCode; // 开发环境自动填入
  cd.value = 60;
  const t = setInterval(() => --cd.value <= 0 && clearInterval(t), 1000);
}
async function login() {
  loading.value = true;
  try {
    const { token } = await post<{ token: string }>('/auth/sms/login', { phone: phone.value, code: code.value });
    session.setToken(token);
    session.me = null;
    router.push('/');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.stage { height: 100%; display: grid; grid-template-columns: 1.25fr 1fr; background: var(--paper); }
.art { position: relative; overflow: hidden; margin: 20px 0 20px 20px; border-radius: 44px; background: var(--blue); color: #fff; }
.h { margin: 0; padding: 5vh 4vw; font-family: var(--font-display); font-weight: 700; font-size: clamp(64px, 8.4vw, 136px); line-height: 1.08; letter-spacing: -.02em; }
.crew { position: absolute; left: 2%; right: 2%; bottom: 0; display: flex; justify-content: space-between; }
.crew img { width: 19%; animation: up .55s cubic-bezier(.2, 1.6, .4, 1) backwards; }
@keyframes up { from { transform: translateY(110%); } }
.side { display: grid; place-items: center; padding: 24px; }
.box { width: min(380px, 100%); }
.logo { margin: 0; font-family: var(--font-display); font-size: 56px; font-weight: 700; line-height: 1.1; }
.hello { font-weight: 700; margin: 8px 0 28px; color: var(--ink-2); }
.form { display: flex; flex-direction: column; gap: 14px; }
.code { display: flex; gap: 10px; }
.go { width: 100%; height: 54px; font-size: 18px; margin: 6px 0 0; }
.tip { color: #6d6e79; font-size: 13px; margin-top: 22px; line-height: 1.6; }
code { background: var(--line); padding: 1px 6px; border-radius: 6px; color: var(--ink); }
@media (max-width: 900px) { .stage { grid-template-columns: 1fr; } .art { display: none; } }
</style>
