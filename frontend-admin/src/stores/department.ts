import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Department, DepartmentTreeNode } from '@/types'
import { buildTree, formatNow, generateId, getDepartments, saveDepartments } from '@/utils/mock-data'

export const useDepartmentStore = defineStore('department', () => {
  const list = ref<Department[]>([])
  const tree = ref<DepartmentTreeNode[]>([])
  const loading = ref<boolean>(false)

  function fetchList(): Promise<Department[]> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        list.value = getDepartments()
        tree.value = buildTree(list.value)
        loading.value = false
        resolve(list.value)
      }, 300)
    })
  }

  function add(form: Department): Promise<Department> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const item: Department = { ...form, id: generateId(list.value), createTime: formatNow() }
        list.value.push(item)
        saveDepartments(list.value)
        tree.value = buildTree(list.value)
        loading.value = false
        resolve(item)
      }, 300)
    })
  }

  function update(form: Partial<Department> & { id?: number }): Promise<Department | undefined> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const idx = list.value.findIndex(item => item.id === form.id)
        if (idx !== -1) {
          list.value[idx] = { ...list.value[idx], ...form }
          saveDepartments(list.value)
          tree.value = buildTree(list.value)
        }
        loading.value = false
        resolve(list.value[idx])
      }, 300)
    })
  }

  function remove(id: number): Promise<void> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const removeIds = [id]
        const findChildren = (parentId: number): void => {
          list.value.filter(item => item.parentId === parentId).forEach(child => {
            if (child.id !== undefined) {
              removeIds.push(child.id)
              findChildren(child.id)
            }
          })
        }
        findChildren(id)
        list.value = list.value.filter(item => !removeIds.includes(item.id ?? -1))
        saveDepartments(list.value)
        tree.value = buildTree(list.value)
        loading.value = false
        resolve()
      }, 300)
    })
  }

  return { list, tree, loading, fetchList, add, update, remove }
})
