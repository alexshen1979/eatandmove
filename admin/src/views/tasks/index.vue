<template>
  <div>
    <div class="page-head">
      <div>
        <h2 class="page-title">每日任务</h2>
        <div class="page-subtitle">每天只给一个嘴任务和一个腿任务，任务必须具体、低门槛。</div>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新增模板</el-button>
    </div>
    <div class="panel">
      <div class="toolbar">
        <el-segmented v-model="type" :options="[{ label: '嘴任务', value: 'mouth' }, { label: '腿任务', value: 'leg' }]" />
        <el-button :icon="Refresh" @click="load">刷新</el-button>
      </div>
      <el-table :data="filtered" height="560">
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="title" label="标题" width="160" />
        <el-table-column prop="content" label="内容" />
        <el-table-column prop="scene" label="场景" width="120" />
        <el-table-column prop="intensity" label="强度" width="90" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'">{{ row.enabled ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="edit(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="remove(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialog" title="任务模板" width="560">
      <el-form :model="form" label-width="82">
        <el-form-item label="类型">
          <el-select v-model="form.type">
            <el-option label="嘴任务" value="mouth" />
            <el-option label="腿任务" value="leg" />
          </el-select>
        </el-form-item>
        <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="内容"><el-input v-model="form.content" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="场景"><el-input v-model="form.scene" /></el-form-item>
        <el-form-item label="强度">
          <el-select v-model="form.intensity">
            <el-option label="easy" value="easy" />
            <el-option label="normal" value="normal" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort" :min="1" /></el-form-item>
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
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessageBox } from 'element-plus';
import { Plus, Refresh } from '@element-plus/icons-vue';
import { api } from '@/api';

const rows = ref<any[]>([]);
const type = ref<'mouth' | 'leg'>('mouth');
const dialog = ref(false);
const form = reactive<any>({});
const filtered = computed(() => rows.value.filter((item) => item.type === type.value));

function resetForm(data?: any) {
  Object.assign(form, {
    id: data?.id,
    type: data?.type || type.value,
    title: data?.title || '',
    content: data?.content || '',
    scene: data?.scene || '',
    intensity: data?.intensity || 'easy',
    sort: data?.sort || 100,
    enabled: data?.enabled ?? true,
  });
}

function openCreate() {
  resetForm();
  dialog.value = true;
}

function edit(row: any) {
  resetForm(row);
  dialog.value = true;
}

async function save() {
  if (form.id) await api.tasks.updateTemplate(form.id, form);
  else await api.tasks.createTemplate(form);
  dialog.value = false;
  await load();
}

async function remove(id: string) {
  await ElMessageBox.confirm('确认删除这个任务模板？', '删除确认');
  await api.tasks.deleteTemplate(id);
  await load();
}

async function load() {
  const res: any = await api.tasks.templates();
  rows.value = res.data;
}

onMounted(load);
</script>
