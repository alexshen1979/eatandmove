<template>
  <div class="admin-layout">
    <aside class="side">
      <div class="logo">
        <span>吃</span>
        <strong>吃完就躺</strong>
      </div>
      <nav>
        <router-link v-for="item in menu" :key="item.path" :to="item.path">
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.title }}</span>
        </router-link>
      </nav>
    </aside>
    <main class="main">
      <header class="top">
        <div>
          <strong>{{ currentTitle }}</strong>
          <span>饭后健康社交极简工具 MVP</span>
        </div>
        <el-button :icon="SwitchButton" @click="logout">退出</el-button>
      </header>
      <section class="content">
        <router-view />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Bell,
  DataBoard,
  Files,
  HelpFilled,
  Money,
  Setting,
  SwitchButton,
  Tickets,
  User,
} from '@element-plus/icons-vue';
import { useAdminStore } from '@/store/admin';

const route = useRoute();
const router = useRouter();
const store = useAdminStore();

const menu = [
  { path: '/dashboard', title: '数据大盘', icon: DataBoard },
  { path: '/users', title: '用户管理', icon: User },
  { path: '/orders', title: '订单管理', icon: Money },
  { path: '/tasks', title: '每日任务', icon: Tickets },
  { path: '/rescue', title: '救回来模板', icon: HelpFilled },
  { path: '/buddies', title: '搭子监督', icon: Files },
  { path: '/checkins', title: '打卡与提醒', icon: Bell },
  { path: '/settings', title: '商业与配置', icon: Setting },
];

const currentTitle = computed(() => String(route.meta.title || '管理后台'));

function logout() {
  store.logout();
  router.replace('/login');
}
</script>

<style scoped lang="scss">
.admin-layout {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 228px 1fr;
}

.side {
  background: #1f3324;
  color: #fff;
  padding: 18px 14px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 46px;
  margin-bottom: 18px;

  span {
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    border-radius: 8px;
    background: #f1c753;
    color: #203222;
    font-weight: 800;
  }
}

nav {
  display: flex;
  flex-direction: column;
  gap: 5px;

  a {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 42px;
    padding: 0 12px;
    border-radius: 8px;
    color: rgba(255, 255, 255, 0.78);
    text-decoration: none;

    &.router-link-active {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
    }
  }
}

.main {
  min-width: 0;
}

.top {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-bottom: 1px solid #dfe8dd;
  background: #fff;

  div {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }

  span {
    color: #778078;
    font-size: 13px;
  }
}

.content {
  padding: 22px;
}
</style>
