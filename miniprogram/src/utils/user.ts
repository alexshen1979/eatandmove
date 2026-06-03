import { defineStore } from 'pinia';
import { api } from './api';

function localOpenId() {
  let value = uni.getStorageSync('dev_open_id');
  if (!value) {
    value = `dev_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    uni.setStorageSync('dev_open_id', value);
  }
  return value;
}

export const useUserStore = defineStore('user', {
  state: () => ({
    token: uni.getStorageSync('token') || '',
    user: null as any,
    ready: false,
  }),
  getters: {
    isProfiled: (state) => Boolean(state.user?.profileCompleted),
  },
  actions: {
    async bootstrap() {
      try {
        if (!this.token) {
          await this.login();
        } else {
          const res: any = await api.auth.profile();
          this.user = res.data;
        }
      } catch {
        await this.login();
      } finally {
        this.ready = true;
      }
    },
    async login() {
      const res: any = await api.auth.login(localOpenId(), '吃完就躺用户');
      this.token = res.data.token;
      this.user = res.data.user;
      uni.setStorageSync('token', this.token);
    },
    async refreshProfile() {
      const res: any = await api.auth.profile();
      this.user = res.data;
    },
  },
});
