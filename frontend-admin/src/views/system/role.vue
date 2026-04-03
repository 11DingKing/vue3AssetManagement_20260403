<template>
  <div class="role-page">
    <div class="page-header">
      <h2 class="page-title">角色管理</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增角色</el-button>
    </div>

    <div class="table-wrapper">
      <el-table :data="roleStore.list" v-loading="tableLoading"   border max-height="400" style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column prop="name" label="角色名称" width="160" align="center" />
        <el-table-column prop="code" label="角色编码" width="160" align="center" />
        <el-table-column prop="description" label="描述" min-width="260" align="center" show-overflow-tooltip />
        <el-table-column label="权限等级" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.code === 'SUPER_ADMIN' ? 'danger' : ''" size="small">{{ row.code === 'SUPER_ADMIN' ? '系统管理' : '普通用户' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" align="center" />
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" :disabled="isSuperAdmin(row)" @click="handleEdit(row)"><el-icon><Edit /></el-icon>编辑</el-button>
            <el-button type="danger" link size="small" :disabled="isSuperAdmin(row)" @click="handleDelete(row)"><el-icon><Delete /></el-icon>删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="formVisible" :title="isEdit ? '编辑角色' : '新增角色'" width="500px" :close-on-click-modal="false" @closed="resetForm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="角色名称" prop="name"><el-input v-model="form.name" placeholder="请输入角色名称" clearable /></el-form-item>
        <el-form-item label="角色编码" prop="code"><el-input v-model="form.code" placeholder="请输入角色编码（英文大写）" clearable /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入描述" /></el-form-item>
        <el-form-item label="状态"><el-radio-group v-model="form.status"><el-radio :value="1">启用</el-radio><el-radio :value="0">禁用</el-radio></el-radio-group></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { useRoleStore } from '@/stores/role'
import type { RoleRecord } from '@/types'

const roleStore = useRoleStore()
const tableLoading = ref<boolean>(false)
const formVisible = ref<boolean>(false)
const isEdit = ref<boolean>(false)
const submitting = ref<boolean>(false)
const formRef = ref<FormInstance>()

const defaultForm = (): RoleRecord => ({ name: '', code: '', description: '', status: 1 })
const form = reactive<RoleRecord>(defaultForm())
const rules: FormRules<RoleRecord> = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }]
}

function isSuperAdmin(row: RoleRecord): boolean { return row.code === 'SUPER_ADMIN' }

function handleAdd(): void { isEdit.value = false; Object.assign(form, defaultForm()); formVisible.value = true }

function handleEdit(row: RoleRecord): void {
  if (isSuperAdmin(row)) {
    ElMessage.warning('超级管理员角色不可编辑')
    return
  }
  isEdit.value = true
  Object.assign(form, { ...row })
  formVisible.value = true
}

function resetForm(): void { Object.assign(form, defaultForm()); formRef.value?.resetFields() }

async function handleDelete(row: RoleRecord): Promise<void> {
  if (isSuperAdmin(row)) {
    ElMessage.warning('超级管理员角色不可删除')
    return
  }
  try {
    await ElMessageBox.confirm('确定删除此角色吗？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    await roleStore.remove(row.id as number)
    ElMessage.success('删除成功')
  } catch {
    // cancel
  }
}

async function handleSubmit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  if (isEdit.value && form.code === 'SUPER_ADMIN') {
    ElMessage.warning('超级管理员角色不可编辑')
    return
  }

  if (!isEdit.value && form.code === 'SUPER_ADMIN') {
    ElMessage.warning('不允许新增 SUPER_ADMIN 编码的角色')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) { await roleStore.update({ ...form }); ElMessage.success('编辑成功') }
    else { await roleStore.add({ ...form }); ElMessage.success('新增成功') }
    formVisible.value = false
  } finally { submitting.value = false }
}

onMounted(async () => {
  tableLoading.value = true
  await roleStore.fetchList()
  tableLoading.value = false
})
</script>
