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
          <div class="support-card-editor">
            <el-tag v-for="card in config.supportCards" :key="card" closable class="card-tag" @close="removeCard(card)">
              {{ card }}
            </el-tag>
            <div class="card-input-row">
              <el-input v-model="newCard" placeholder="新增固定支持卡" maxlength="20" />
              <el-button @click="addCard">添加</el-button>
            </div>
          </div>
        </el-form-item>
      </el-form>

      <el-table :data="config.membershipPlans" class="plan-table">
        <el-table-column label="方案" width="190">
          <template #default="{ row }">
            <el-input v-model="row.name" />
          </template>
        </el-table-column>
        <el-table-column label="价格" width="160">
          <template #default="{ row }">
            <el-input-number v-model="row.priceCents" :min="0" :step="100" />
          </template>
        </el-table-column>
        <el-table-column label="天数" width="130">
          <template #default="{ row }">
            <el-input-number v-model="row.durationDays" :min="1" :max="365" />
          </template>
        </el-table-column>
        <el-table-column label="说明">
          <template #default="{ row }">
            <el-input v-model="row.description" />
          </template>
        </el-table-column>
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
const newCard = ref('');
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

function addCard() {
  const value = newCard.value.trim();
  if (!value) return;
  config.value.supportCards = Array.from(new Set([...(config.value.supportCards || []), value]));
  newCard.value = '';
}

function removeCard(card: string) {
  config.value.supportCards = (config.value.supportCards || []).filter((item: string) => item !== card);
}

onMounted(load);
</script>

<style scoped>
.card-tag {
  margin-right: 8px;
  margin-bottom: 8px;
}

.plan-table {
  margin-top: 20px;
}

.support-card-editor {
  width: 100%;
}

.card-input-row {
  width: 420px;
  display: grid;
  grid-template-columns: 1fr 80px;
  gap: 8px;
  margin-top: 8px;
}
</style>
