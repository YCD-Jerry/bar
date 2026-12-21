<template>
  <div class="wrap">
    <el-card class="box">
      <h2>🍸 组局 · 管理后台</h2>
      <el-form @submit.prevent="login">
        <el-form-item><el-input v-model="phone" placeholder="管理员手机号" maxlength="11" /></el-form-item>
        <el-form-item>
          <div class="code">
            <el-input v-model="code" placeholder="验证码" maxlength="6" />
            <el-button :disabled="cd > 0" @click="send">{{ cd > 0 ? `${cd}s` : '获取验证码' }}</el-button>
          </div>
        </el-form-item>
        <el-button type="primary" native-type="submit" style="width: 100%" :loading="loading">登录</el-button>
      </el-form>
      <p class="tip">只有被任命为管理员的账号才能进入。首个超级管理员由 <code>npm run seed</code> 创建。</p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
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
.wrap { height: 100%; display: flex; align-items: center; justify-content: center; background: #0e0e14; }
.box { width: 380px; }
h2 { text-align: center; margin: 0 0 24px; }
.code { display: flex; gap: 8px; width: 100%; }
.tip { color: #999; font-size: 12px; margin-top: 16px; }
</style>
