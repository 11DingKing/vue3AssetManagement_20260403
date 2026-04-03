<template>
  <div class="department-page">
    <div class="page-header">
      <h2 class="page-title">部门管理</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd(0)">新增部门</el-button>
    </div>

    <div class="table-wrapper">
      <el-table
        :data="deptStore.tree"
        v-loading="deptStore.loading"
        row-key="id"
        border
        default-expand-all
        max-height="400"
        style="width: 100%"
      >
        <el-table-column prop="name" label="部门名称" align="left" min-width="150" />
        <el-table-column prop="leader" label="负责人" min-width="120" align="center" />
        <el-table-column prop="phone" label="联系电话" min-width="140" align="center" />
        <el-table-column prop="sort" label="排序" min-width="80" align="center" />
        <el-table-column prop="status" label="状态" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" align="center" />
        <el-table-column label="操作" min-width="220" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleAdd(row.id)">
              <el-icon><Plus /></el-icon>新增
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row.id)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog
      v-model="formVisible"
      :title="isEdit ? '编辑部门' : '新增部门'"
      width="500px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="上级部门">
          <el-tree-select
            v-model="form.parentId"
            :data="parentOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            check-strictly
            placeholder="请选择上级部门"
            style="width: 100%"
            clearable
          />
        </el-form-item>
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入部门名称" clearable />
        </el-form-item>
        <el-form-item label="负责人" prop="leader">
          <el-input v-model="form.leader" placeholder="请输入负责人" clearable />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入联系电话" clearable />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="999" controls-position="right" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useDepartmentStore } from '@/stores/department'
import { buildTree } from '@/utils/mock-data'
import type { Department, DepartmentTreeNode } from '@/types'

const deptStore = useDepartmentStore()
const formRef = ref<FormInstance>()
const formVisible = ref<boolean>(false)
const isEdit = ref<boolean>(false)
const submitting = ref<boolean>(false)

const defaultForm = (): Department => ({ name: '', parentId: 0, leader: '', phone: '', sort: 0, status: 1 })
const form = reactive<Department>(defaultForm())

const rules: FormRules = {
  name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
  leader: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
  phone: [
    {
      validator: (_: unknown, value: string, callback: (error?: Error) => void) => {
        if (!value) return callback()
        const phoneReg = /^1[3-9]\d{9}$/
        if (!phoneReg.test(value)) return callback(new Error('联系电话格式不正确'))
        callback()
      },
      trigger: 'blur'
    }
  ]
}

const parentOptions = computed<Array<{ id: number; name: string; children: DepartmentTreeNode[] }>>(() => {
  const root = [{ id: 0, name: '顶级部门', children: buildTree(deptStore.list) }]
  return root
})

function handleAdd(parentId: number): void {
  isEdit.value = false
  Object.assign(form, defaultForm(), { parentId })
  formVisible.value = true
}

function handleEdit(row: Department): void {
  isEdit.value = true
  Object.assign(form, { id: row.id, name: row.name, parentId: row.parentId, leader: row.leader, phone: row.phone, sort: row.sort, status: row.status })
  formVisible.value = true
}

async function handleDelete(id: number): Promise<void> {
  try {
    await ElMessageBox.confirm('删除该部门将同时删除其子部门，是否继续？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    await deptStore.remove(id)
    ElMessage.success('删除成功')
  } catch {
    // cancel
  }
}

function resetForm(): void {
  Object.assign(form, defaultForm())
  formRef.value?.resetFields()
}

async function handleSubmit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (isEdit.value) {
      await deptStore.update({ ...form })
      ElMessage.success('编辑成功')
    } else {
      await deptStore.add({ ...form })
      ElMessage.success('新增成功')
    }
    formVisible.value = false
  } finally {
    submitting.value = false
  }
}

onMounted(() => { void deptStore.fetchList() })
</script>
