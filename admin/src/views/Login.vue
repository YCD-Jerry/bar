<template>
  <div class="stage">
    <div class="art" aria-hidden="true">
      <div class="blk b1" /><div class="blk b2" /><div class="blk b3" /><div class="blk b4" />
      <div class="big num">138</div>
      <div class="tag-line">透明价 · 有保障 · 一起玩</div>
    </div>
    <div class="side">
      <div class="box">
        <div class="logo">组局 <span>ADMIN</span></div>
        <p class="hello">欢迎回来，登录管理后台</p>
        <el-form class="form" @submit.prevent="login">
          <el-input v-model="phone" size="large" placeholder="管理员手机号" maxlength="11" :prefix-icon="Iphone" />
          <div class="code">
            <el-input v-model="code" size="large" placeholder="验证码" maxlength="6" :prefix-icon="Lock" />
            <el-button size="large" :disabled="cd > 0 || phone.length !== 11" @click="send">{{ cd > 0 ? `${cd}s` : '获取验证码' }}</el-button>
          </div>
          <el-button type="primary" size="large" native-type="submit" class="go" :loading="loading">进入后台 →</el-button>
        </el-form>
        <p class="tip">仅限已任命的管理员。首个超级管理员由 <code>npm run seed</code> 创建。</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Iphone, Lock } from '@element-plus/icons-vue';
import { post, session } from '@/api/http';

const router = useRouter();
const phone = ref('');
const code = ref('');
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
.stage { height: 100%; display: grid; grid-template-columns: 1.2fr 1fr; background: var(--paper); }
.art { position: relative; overflow: hidden; background: var(--blue); }
.blk { position: absolute; border-radius: 48px; }
.b1 { width: 46%; height: 42%; background: var(--yellow); left: -6%; top: -8%; transform: rotate(-8deg); }
.b2 { width: 36%; height: 36%; background: var(--pink); right: 8%; top: 10%; border-radius: 50%; }
.b3 { width: 52%; height: 30%; background: var(--green); left: 12%; bottom: -10%; transform: rotate(6deg); }
.b4 { width: 22%; height: 22%; background: var(--red); right: -4%; bottom: 18%; transform: rotate(18deg); }
.big { position: absolute; left: 7%; bottom: 14%; font-size: clamp(140px, 20vw, 300px); line-height: .85; color: #fff; letter-spacing: -.02em; }
.tag-line { position: absolute; left: 8%; bottom: 7%; color: var(--ink); background: #fff; font-family: var(--font-display); font-weight: 900; font-size: 20px; padding: 8px 18px; border-radius: 999px; }

.side { display: grid; place-items: center; padding: 24px; }
.box { width: 380px; }
.logo { font-family: var(--font-display); font-size: 56px; font-weight: 900; letter-spacing: -.02em; line-height: 1; }
.logo span { font-family: var(--font-label); font-size: 14px; background: var(--yellow); padding: 4px 10px; border-radius: 999px; vertical-align: middle; margin-left: 4px; }
.hello { color: var(--mute); font-weight: 700; margin: 14px 0 28px; }
.form { display: flex; flex-direction: column; gap: 14px; }
.code { display: flex; gap: 10px; }
.go { width: 100%; height: 52px; font-size: 17px; margin-top: 6px; }
.tip { color: var(--mute); font-size: 12px; margin-top: 22px; }
code { background: #ebe9e1; padding: 1px 6px; border-radius: 6px; color: var(--ink); }
@media (max-width: 900px) { .stage { grid-template-columns: 1fr; } .art { display: none; } }
</style>
