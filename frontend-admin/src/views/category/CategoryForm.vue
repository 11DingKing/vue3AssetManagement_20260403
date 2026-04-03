<template>
  <el-dialog
    :model-value="visible"
    :title="isEdit ? '编辑分类' : '新增分类'"
    width="500px"
    :close-on-click-modal="false"
    @update:model-value="$emit('update:visible', $event)"
    @closed="resetForm"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="90px"
      label-position="right"
    >
      <el-form-item label="分类名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入分类名称" clearable />
      </el-form-item>

      <el-form-item label="分类编码" prop="code">
        <el-input v-model="form.code" placeholder="请输入分类编码（英文大写）" clearable />
      </el-form-item>

      <el-form-item label="排序" prop="sort">
        <el-input-number
          v-model="form.sort"
          :min="0"
          :max="999"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio :value="1">启用</el-radio>
          <el-radio :value="0">禁用</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="描述说明">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="请输入描述说明"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="$emit('update:visible', false)">取 消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">
        {{ loading ? '提交中...' : '确 定' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { type FormInstance, type FormRules } from 'element-plus'
import type { Category } from '@/types'

interface CategoryFormProps {
  visible: boolean
  editData: Category | null
}

const props = defineProps<CategoryFormProps>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  submit: [form: Category, isEdit: boolean]
}>()

const formRef = ref<FormInstance>()
const loading = ref<boolean>(false)
const isEdit = computed<boolean>(() => !!props.editData)

const defaultForm = (): Category => ({
  name: '',
  code: '',
  sort: 0,
  status: 1,
  description: ''
})

const form = reactive<Category>(defaultForm())

const rules: FormRules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  code: [
    { required: true, message: '请输入分类编码', trigger: 'blur' },
    { pattern: /^[A-Z_]+$/, message: '编码仅支持大写英文和下划线', trigger: 'blur' }
  ],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

watch(() => props.editData, value => {
  if (value) {
    Object.assign(form, value)
  }
}, { immediate: true })

function resetForm(): void {
  Object.assign(form, defaultForm())
  formRef.value?.resetFields()
}

async function handleSubmit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    emit('submit', { ...form }, isEdit.value)
  } finally {
    loading.value = false
  }
}
</script>
