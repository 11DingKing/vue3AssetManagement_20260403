<template>
  <el-dialog
    :model-value="visible"
    :title="isEdit ? '编辑设备' : '新增设备'"
    width="640px"
    :close-on-click-modal="false"
    @update:model-value="$emit('update:visible', $event)"
    @closed="resetForm"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
      label-position="right"
    >
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入设备名称" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备分类" prop="categoryId">
            <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%" @change="onCategoryChange">
              <el-option
                v-for="cat in categories"
                :key="cat.id"
                :label="cat.name"
                :value="cat.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="品牌" prop="brand">
            <el-input v-model="form.brand" placeholder="请输入品牌" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="型号" prop="model">
            <el-input v-model="form.model" placeholder="请输入型号" clearable />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="序列号" prop="sn">
            <el-input v-model="form.sn" placeholder="请输入序列号" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所在部门" prop="departmentId">
            <el-select v-model="form.departmentId" placeholder="请选择所在部门" style="width: 100%" @change="onDepartmentChange">
              <el-option
                v-for="dept in departments"
                :key="dept.id"
                :label="dept.name"
                :value="dept.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备状态" prop="status">
            <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
              <el-option label="在用" :value="1" />
              <el-option label="维修中" :value="2" />
              <el-option label="已报废" :value="3" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购价格" prop="price">
            <el-input-number
              v-model="form.price"
              :min="0"
              :precision="2"
              :step="100"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="采购日期" prop="purchaseDate">
            <el-date-picker
              v-model="form.purchaseDate"
              type="date"
              placeholder="请选择日期"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="备注说明">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="请输入备注说明"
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
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { type FormInstance, type FormRules } from 'element-plus'
import { useCategoryStore } from '@/stores/category'
import { useDepartmentStore } from '@/stores/department'
import type { Category, Department, Device } from '@/types'

interface DeviceFormProps {
  visible: boolean
  editData: Device | null
}

const props = defineProps<DeviceFormProps>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  submit: [form: Device, isEdit: boolean]
}>()

const categoryStore = useCategoryStore()
const departmentStore = useDepartmentStore()
const categories = computed<Category[]>(() => categoryStore.list)
const departments = computed<Department[]>(() => departmentStore.list.filter(department => department.status === 1))

const formRef = ref<FormInstance>()
const loading = ref<boolean>(false)
const isEdit = computed<boolean>(() => !!props.editData)

const defaultForm = (): Device => ({
  name: '',
  code: '',
  categoryId: null,
  categoryName: '',
  brand: '',
  model: '',
  sn: '',
  departmentId: null,
  departmentName: '',
  status: 1,
  purchaseDate: '',
  price: 0,
  description: ''
})

const form = reactive<Device>(defaultForm())

const rules: FormRules = {
  name: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择设备分类', trigger: 'change' }],
  brand: [{ required: true, message: '请输入品牌', trigger: 'blur' }],
  model: [{ required: true, message: '请输入型号', trigger: 'blur' }],
  sn: [{ required: true, message: '请输入序列号', trigger: 'blur' }],
  departmentId: [{ required: true, message: '请选择所在部门', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

watch(() => props.editData, value => {
  if (value) {
    Object.assign(form, value)
  }
}, { immediate: true })

function onCategoryChange(categoryId: number): void {
  const category = categories.value.find(item => item.id === categoryId)
  form.categoryName = category ? category.name : ''
}

function onDepartmentChange(departmentId: number): void {
  const department = departments.value.find(item => item.id === departmentId)
  form.departmentName = department ? department.name : ''
}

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

onMounted(async () => {
  if (!departmentStore.list.length) {
    await departmentStore.fetchList()
  }
})
</script>
