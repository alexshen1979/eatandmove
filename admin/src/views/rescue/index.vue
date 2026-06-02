<template>
  <div>
    <div class="page-head">
      <div>
        <h2 class="page-title">救回来模板</h2>
        <div class="page-subtitle">文案禁止羞辱、极端节食和补偿式猛练。</div>
      </div>
      <el-button :icon="Refresh" @click="load">刷新</el-button>
    </div>
    <div class="panel">
      <el-table :data="rows" height="650">
        <el-table-column prop="label" label="触发" width="150" />
        <el-table-column prop="nextMealAdvice" label="下一餐建议" min-width="240" />
        <el-table-column prop="movementAdvice" label="最低运动补救" min-width="240" />
        <el-table-column prop="reassuranceText" label="安抚解释" min-width="220" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'">{{ row.enabled ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="110" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="edit(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialog" title="救回来模板" width="720">
      <el-form :model="form" label-width="110">
        <el-form-item label="标题"><el-input v-model="form.label" /></el-form-item>
        <el-form-item label="下一餐建议"><el-input v-model="form.nextMealAdvice" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="运动补救"><el-input v-model="form.movementAdvice" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="安抚解释"><el-input v-model="form.reassuranceText" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="启用"><el-switch v-model="form.enabled" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { Refresh } from '@element-plus/icons-vue';
import { api } from '@/api';

const rows = ref<any[]>([]);
const dialog = ref(false);
const form = reactive<any>({});

function edit(row: any) {
  Object.assign(form, row);
  dialog.value = true;
}

async function save() {
  await api.rescue.updateTemplate(form.id, form);
  dialog.value = false;
  await load();
}

async function load() {
  const res: any = await api.rescue.templates();
  rows.value = res.data;
}

onMounted(load);
</script>
