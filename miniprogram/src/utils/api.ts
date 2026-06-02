export const BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:4010/api/v1';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function request<T = any>(url: string, method: Method = 'GET', data?: any): Promise<T> {
  const token = uni.getStorageSync('token');
  const res = await uni.request({
    url: `${BASE_URL}${url}`,
    method,
    data,
    timeout: 15000,
    header: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (res.statusCode >= 400) {
    throw new Error((res.data as any)?.message || '请求失败');
  }
  return res.data as T;
}

export const api = {
  auth: {
    login: (openId: string, nickname?: string) =>
      request('/auth/miniprogram-login', 'POST', { openId, userInfo: { nickname } }),
    profile: () => request('/auth/profile'),
    saveProfile: (data: any) => request('/profile', 'POST', data),
    updateReminders: (data: any) => request('/profile/reminders', 'PUT', data),
    deleteData: () => request('/profile/data', 'DELETE'),
  },
  tasks: {
    today: () => request('/tasks/today'),
    swapMouth: () => request('/tasks/today/swap-mouth', 'POST'),
    downgradeLeg: () => request('/tasks/today/downgrade-leg', 'POST'),
    checkin: (data: any) => request('/checkins', 'POST', data),
  },
  rescue: {
    templates: () => request('/rescue/templates'),
    create: (data: any) => request('/rescue/plans', 'POST', data),
    complete: (id: string) => request(`/rescue/plans/${id}/complete`, 'POST'),
  },
  buddies: {
    me: () => request('/buddies/me'),
    invite: () => request('/buddies/invite', 'POST'),
    accept: (inviteCode: string) => request('/buddies/accept', 'POST', { inviteCode }),
    unbind: () => request('/buddies/me', 'DELETE'),
    report: (reason: string) => request('/buddies/report', 'POST', { reason }),
    card: (toUserId: string, cardType: string) => request('/buddies/cards', 'POST', { toUserId, cardType }),
  },
  review: {
    sevenDays: () => request('/review/7-days'),
  },
  membership: {
    plans: () => request('/membership/plans'),
    createOrder: (planId: string) => request('/orders', 'POST', { planId }),
    mockPay: (orderNo: string) => request(`/orders/${orderNo}/mock-pay`, 'POST'),
    orders: () => request('/orders'),
  },
  config: {
    public: () => request('/public-config'),
  },
};
