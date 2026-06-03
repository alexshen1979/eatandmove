<template>
  <div class="login-page">
    <section class="login-main">
      <div class="brand">
        <div class="mark">吃</div>
        <div>
          <h1>吃完就躺</h1>
          <p>饭后 10 分钟，先别躺，走两步。</p>
        </div>
      </div>
      <el-form class="login-form" :model="form" @submit.prevent>
        <el-form-item>
          <el-input v-model="form.username" size="large" placeholder="账号" autocomplete="username" />
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="form.password"
            size="large"
            placeholder="密码"
            type="password"
            autocomplete="current-password"
            show-password
            @keyup.enter="login"
          />
        </el-form-item>
        <el-button type="primary" size="large" :loading="loading" @click="login">登录</el-button>
      </el-form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { api } from '@/api';
import { useAdminStore } from '@/store/admin';

const router = useRouter();
const store = useAdminStore();
const loading = ref(false);
const form = reactive({ username: 'admin', password: 'eatandmove2026' });

async function login() {
  loading.value = true;
  try {
    const res: any = await api.admin.login(form.username, form.password);
    store.setSession(res.data.token, form.username);
    router.replace('/dashboard');
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || '登录失败');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background:
    linear-gradient(135deg, rgba(241, 199, 83, 0.18), transparent 32%),
    linear-gradient(225deg, rgba(66, 148, 92, 0.16), transparent 36%),
    #f5f7f3;
}

.login-main {
  width: 380px;
  padding: 30px;
  border: 1px solid #dce7db;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 20px 60px rgba(28, 55, 32, 0.08);
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 28px;

  h1 {
    margin: 0;
    font-size: 26px;
    color: #1f3324;
  }

  p {
    margin: 4px 0 0;
    color: #738075;
  }
}

.mark {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #245c37;
  color: #fff;
  font-size: 24px;
  font-weight: 800;
}

.login-form {
  .el-button {
    width: 100%;
  }
}
</style>
