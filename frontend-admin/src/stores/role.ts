import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RoleRecord } from '@/types'
import { formatNow, generateId, getRoles, saveRoles } from '@/utils/mock-data'

export const useRoleStore = defineStore('role', () => {
  const list = ref<RoleRecord[]>([])
  const loading = ref<boolean>(false)

  function fetchList(): Promise<RoleRecord[]> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        list.value = getRoles()
        loading.value = false
        resolve(list.value)
      }, 300)
    })
  }

  function add(form: RoleRecord): Promise<RoleRecord> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const item: RoleRecord = { ...form, id: generateId(list.value), createTime: formatNow() }
        list.value.push(item)
        saveRoles(list.value)
        loading.value = false
        resolve(item)
      }, 300)
    })
  }

  function update(form: Partial<RoleRecord> & { id?: number }): Promise<RoleRecord | undefined> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const idx = list.value.findIndex(item => item.id === form.id)
        if (idx !== -1) {
          list.value[idx] = { ...list.value[idx], ...form }
          saveRoles(list.value)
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
        list.value = list.value.filter(item => item.id !== id)
        saveRoles(list.value)
        loading.value = false
        resolve()
      }, 300)
    })
  }

  return { list, loading, fetchList, add, update, remove }
})
