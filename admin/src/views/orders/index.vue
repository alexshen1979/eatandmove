<template>
  <div>
    <div class="page-head">
      <div>
        <h2 class="page-title">订单管理</h2>
        <div class="page-subtitle">MVP 先用模拟支付验证 8 元 7 天监督和 12 元月度监督意愿。</div>
      </div>
      <el-button :icon="Refresh" @click="load">刷新</el-button>
    </div>
    <div class="panel">
      <el-table :data="orders" height="640">
        <el-table-column prop="orderNo" label="订单号" width="190" />
        <el-table-column prop="user.nickname" label="用户" width="150" />
        <el-table-column prop="planName" label="方案" width="160" />
        <el-table-column label="金额" width="100">
          <template #default="{ row }">￥{{ (row.amountCents / 100).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'paid' ? 'success' : 'warning'">{{ row.status === 'paid' ? '已支付' : '待支付' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="paidAt" label="支付时间" width="190">
          <template #default="{ row }">{{ format(row.paidAt) }}</template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="190">
          <template #default="{ row }">{{ format(row.createdAt) }}</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import dayjs from 'dayjs';
import { Refresh } from '@element-plus/icons-vue';
import { api } from '@/api';

const orders = ref<any[]>([]);
const format = (value?: string) => (value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-');

async function load() {
  const res: any = await api.orders.list();
  orders.value = res.data;
}

onMounted(load);
</script>
