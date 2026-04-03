<template>
  <div class="user-page">
    <div class="page-header">
      <h2 class="page-title">用户管理</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增用户</el-button>
    </div>

    <div class="search-bar">
      <el-input v-model="searchKeyword" placeholder="搜索用户名 / 昵称" :prefix-icon="Search" clearable style="width: 260px" />
      <el-select v-model="searchStatus" placeholder="状态" clearable style="width: 140px">
        <el-option label="启用" :value="1" />
        <el-option label="禁用" :value="0" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
      <el-button :icon="Refresh" @click="handleReset">重置</el-button>
    </div>

    <div class="table-wrapper">
      <el-table :data="pagedData" v-loading="tableLoading"   border max-height="400" style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column prop="username" label="用户名" width="120" align="center" />
        <el-table-column prop="nickname" label="昵称" width="120" align="center" />
        <el-table-column prop="email" label="邮箱" min-width="200" align="center" />
        <el-table-column prop="phone" label="手机号" width="130" align="center" />
        <el-table-column prop="roleName" label="角色" width="120" align="center" />
        <el-table-column prop="departmentName" label="部门" width="120" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" align="center" />
        <el-table-column label="操作" width="240" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" :disabled="isSuperAdminUser(row)" @click="handleEdit(row)"><el-icon><Edit /></el-icon>编辑</el-button>
            <el-button type="warning" link size="small" @click="handleChangePassword(row)"><el-icon><Key /></el-icon>修改密码</el-button>
            <el-button type="danger" link size="small" :disabled="isSuperAdminUser(row)" @click="handleDelete(row)"><el-icon><Delete /></el-icon>删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrapper">
        <el-pagination v-model:current-page="pagination.page" v-model:page-size="pagination.size" :page-sizes="[10, 20, 50]" :total="filteredData.length" layout="total, sizes, prev, pager, next, jumper" background />
      </div>
    </div>

    <el-dialog v-model="formVisible" :title="isEdit ? '编辑用户' : '新增用户'" width="520px" :close-on-click-modal="false" @closed="resetForm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username"><el-input v-model="form.username" placeholder="请输入用户名" clearable /></el-form-item>
        <el-form-item label="昵称" prop="nickname"><el-input v-model="form.nickname" placeholder="请输入昵称" clearable /></el-form-item>
        <el-form-item label="邮箱" prop="email"><el-input v-model="form.email" placeholder="请输入邮箱" clearable /></el-form-item>
        <el-form-item label="手机号" prop="phone"><el-input v-model="form.phone" placeholder="请输入手机号" clearable /></el-form-item>
        <el-form-item label="角色" prop="roleId">
          <el-select v-model="form.roleId" placeholder="请选择角色" style="width: 100%" @change="onRoleChange">
            <el-option v-for="r in roleStore.list" :key="r.id" :label="r.name" :value="r.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="部门"><el-input v-model="form.departmentName" placeholder="请输入部门" clearable /></el-form-item>
        <el-form-item label="状态"><el-radio-group v-model="form.status"><el-radio :value="1">启用</el-radio><el-radio :value="0">禁用</el-radio></el-radio-group></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="passwordVisible" title="修改密码" width="420px" :close-on-click-modal="false" @closed="resetPasswordForm">
      <el-form ref="passwordRef" :model="passwordForm" :rules="passwordRules" label-width="90px">
        <el-form-item label="用户名">
          <el-input :model-value="passwordForm.username" disabled />
        </el-form-item>
        <el-form-item label="新密码" prop="password">
          <el-input v-model="passwordForm.password" type="password" show-password placeholder="请输入新密码" clearable />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordVisible = false">取消</el-button>
        <el-button type="primary" :loading="passwordSubmitting" @click="handlePasswordSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useRoleStore } from '@/stores/role'
import { useAuthStore } from '@/stores/auth'
import type { RoleRecord, UserRecord } from '@/types'

interface PaginationState {
  page: number
  size: number
}

interface PasswordFormState {
  id: number | null
  username: string
  password: string
  confirmPassword: string
}

const userStore = useUserStore()
const roleStore = useRoleStore()
const authStore = useAuthStore()
const router = useRouter()

const searchKeyword = ref<string>('')
const searchStatus = ref<number | null>(null)
const pagination = reactive<PaginationState>({ page: 1, size: 10 })
const filteredData = ref<UserRecord[]>([])
const tableLoading = ref<boolean>(false)
const formVisible = ref<boolean>(false)
const isEdit = ref<boolean>(false)
const submitting = ref<boolean>(false)
const formRef = ref<FormInstance>()
const editOriginRoleCode = ref<string>('')

const passwordVisible = ref<boolean>(false)
const passwordSubmitting = ref<boolean>(false)
const passwordRef = ref<FormInstance>()
const passwordForm = reactive<PasswordFormState>({ id: null, username: '', password: '', confirmPassword: '' })

const defaultForm = (): UserRecord => ({ username: '', nickname: '', email: '', phone: '', roleId: null, roleName: '', departmentName: '', status: 1 })
const form = reactive<UserRecord>(defaultForm())
const rules: FormRules<UserRecord> = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  roleId: [{ required: true, message: '请选择角色', trigger: 'change' }],
  email: [
    {
      validator: (_: unknown, value: string, callback: (error?: Error) => void) => {
        if (!value) return callback()
        const emailReg = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
        if (!emailReg.test(value)) return callback(new Error('邮箱格式不正确'))
        callback()
      },
      trigger: 'blur'
    }
  ],
  phone: [
    {
      validator: (_: unknown, value: string, callback: (error?: Error) => void) => {
        if (!value) return callback()
        const phoneReg = /^1[3-9]\d{9}$/
        if (!phoneReg.test(value)) return callback(new Error('手机号格式不正确'))
        callback()
      },
      trigger: 'blur'
    }
  ]
}

const passwordRules: FormRules<PasswordFormState> = {
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (_: unknown, value: string, callback: (error?: Error) => void) => {
        if (value !== passwordForm.password) return callback(new Error('两次输入的密码不一致'))
        callback()
      },
      trigger: 'blur'
    }
  ]
}

function getRoleCodeByRoleId(roleId: number | null): string {
  const role = roleStore.list.find(item => item.id === roleId)
  return role ? role.code : 'USER'
}

function isSuperAdminUser(row: UserRecord): boolean {
  return getRoleCodeByRoleId(row.roleId) === 'SUPER_ADMIN'
}

function onRoleChange(id: number): void {
  const role = roleStore.list.find(item => item.id === id)
  form.roleName = role ? role.name : ''
}

function applyFilter(): void {
  tableLoading.value = true
  let data = [...userStore.list]
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    data = data.filter(user => user.username.toLowerCase().includes(kw) || user.nickname.toLowerCase().includes(kw))
  }
  if (searchStatus.value !== null) data = data.filter(user => user.status === searchStatus.value)
  filteredData.value = data.sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
  setTimeout(() => { tableLoading.value = false }, 300)
}

const pagedData = computed<UserRecord[]>(() => {
  const start = (pagination.page - 1) * pagination.size
  return filteredData.value.slice(start, start + pagination.size)
})

function handleSearch(): void { pagination.page = 1; applyFilter() }
function handleReset(): void { searchKeyword.value = ''; searchStatus.value = null; pagination.page = 1; applyFilter() }

function handleAdd(): void {
  isEdit.value = false
  editOriginRoleCode.value = ''
  Object.assign(form, defaultForm())
  formVisible.value = true
}

function handleEdit(row: UserRecord): void {
  if (isSuperAdminUser(row)) {
    ElMessage.warning('超级管理员（SUPER_ADMIN）信息不可编辑')
    return
  }
  isEdit.value = true
  editOriginRoleCode.value = getRoleCodeByRoleId(row.roleId)
  Object.assign(form, { ...row })
  formVisible.value = true
}

function resetForm(): void {
  Object.assign(form, defaultForm())
  editOriginRoleCode.value = ''
  formRef.value?.resetFields()
}

function handleChangePassword(row: UserRecord): void {
  if (isSuperAdminUser(row) && !authStore.hasSystemAccess) {
    ElMessage.warning('仅超级管理员可修改 SUPER_ADMIN 用户的密码')
    return
  }
  Object.assign(passwordForm, {
    id: row.id ?? null,
    username: row.username,
    password: '',
    confirmPassword: ''
  })
  passwordVisible.value = true
}

function resetPasswordForm(): void {
  Object.assign(passwordForm, { id: null, username: '', password: '', confirmPassword: '' })
  passwordRef.value?.resetFields()
}

async function handleDelete(row: UserRecord): Promise<void> {
  if (isSuperAdminUser(row)) {
    ElMessage.warning('超级管理员（SUPER_ADMIN）不可删除')
    return
  }
  try {
    await ElMessageBox.confirm('确定删除此用户吗？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    await userStore.remove(row.id as number)
    ElMessage.success('删除成功')
    applyFilter()
  } catch {
    // cancel
  }
}

async function handleSubmit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (isEdit.value) {
      if (editOriginRoleCode.value === 'SUPER_ADMIN') {
        ElMessage.warning('超级管理员（SUPER_ADMIN）信息不可编辑')
        return
      }
      await userStore.update({ ...form })
      ElMessage.success('编辑成功')
      if (authStore.userInfo?.id === form.id && Number(form.status) !== 1) {
        authStore.logout()
        ElMessage.warning('当前账号已被禁用，请重新登录')
        await router.push('/login')
      }
    } else {
      await userStore.add({ ...form })
      ElMessage.success('新增成功（默认密码：123456）')
    }
    formVisible.value = false
    applyFilter()
  } finally {
    submitting.value = false
  }
}

async function handlePasswordSubmit(): Promise<void> {
  const valid = await passwordRef.value?.validate().catch(() => false)
  if (!valid) return
  passwordSubmitting.value = true
  try {
    const targetUser = userStore.list.find(item => item.id === passwordForm.id)
    if (targetUser && isSuperAdminUser(targetUser) && !authStore.hasSystemAccess) {
      ElMessage.warning('仅超级管理员可修改 SUPER_ADMIN 用户的密码')
      return
    }

    await userStore.update({ id: passwordForm.id as number, password: passwordForm.password })
    passwordVisible.value = false
    applyFilter()

    if (authStore.userInfo?.id === passwordForm.id) {
      authStore.logout()
      ElMessage.success('当前账号密码已修改，请重新登录')
      await router.push('/login')
      return
    }

    ElMessage.success('密码修改成功')
  } finally {
    passwordSubmitting.value = false
  }
}

onMounted(async () => {
  await Promise.all([userStore.fetchList(), roleStore.fetchList()])
  applyFilter()
})
</script>
