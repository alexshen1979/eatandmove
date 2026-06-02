<template>
  <div>
    <div class="page-head">
      <div>
        <h2 class="page-title">商业与配置</h2>
        <div class="page-subtitle">先测 8 元 7 天监督，正式支付前需要核实微信虚拟服务规则。</div>
      </div>
      <el-button type="primary" :icon="Check" @click="save">保存配置</el-button>
    </div>
    <div class="panel" v-if="config">
      <el-form :model="config" label-width="140">
        <el-form-item label="默认提醒时间">
          <el-time-picker v-model="reminderTimeDate" format="HH:mm" value-format="HH:mm" />
        </el-form-item>
        <el-form-item label="搭子延迟分钟">
          <el-input-number v-model="config.buddyDelayMinutes" :min="0" :max="60" />
        </el-form-item>
        <el-form-item label="嘴任务换一换">
          <el-input-number v-model="config.maxMouthSwaps" :min="0" :max="10" />
        </el-form-item>
        <el-form-item label="支持卡">
          <el-tag v-for="card in config.supportCards" :key="card" class="card-tag">{{ card }}</el-tag>
        </el-form-item>
      </el-form>

      <el-table :data="config.membershipPlans" class="plan-table">
        <el-table-column prop="name" label="方案" width="180" />
        <el-table-column label="价格" width="120">
          <template #default="{ row }">￥{{ (row.priceCents / 100).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="description" label="说明" />
        <el-table-column label="启用" width="90">
          <template #default="{ row }"><el-switch v-model="row.enabled" /></template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Check } from '@element-plus/icons-vue';
import { api } from '@/api';

const config = ref<any>();
const reminderTimeDate = computed({
  get: () => config.value?.defaultReminderTime || '21:30',
  set: (value: string) => {
    config.value.defaultReminderTime = value;
  },
});

async function load() {
  const res: any = await api.config.get();
  config.value = res.data;
}

async function save() {
  await api.config.update(config.value);
  ElMessage.success('配置已保存');
}

onMounted(load);
</script>

<style scoped>
.card-tag {
  margin-right: 8px;
}

.plan-table {
  margin-top: 20px;
}
</style>
