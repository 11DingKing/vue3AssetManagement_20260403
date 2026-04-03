import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserRecord } from '@/types'
import { formatNow, generateId, getUsers, saveUsers } from '@/utils/mock-data'

export const useUserStore = defineStore('user', () => {
  const list = ref<UserRecord[]>([])
  const loading = ref<boolean>(false)

  function fetchList(): Promise<UserRecord[]> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        list.value = getUsers()
        loading.value = false
        resolve(list.value)
      }, 300)
    })
  }

  function add(form: UserRecord): Promise<UserRecord> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const item: UserRecord = {
          ...form,
          id: generateId(list.value),
          password: form.password || '123456',
          createTime: formatNow()
        }
        list.value.push(item)
        saveUsers(list.value)
        loading.value = false
        resolve(item)
      }, 300)
    })
  }

  function update(form: Partial<UserRecord> & { id?: number }): Promise<UserRecord | undefined> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const idx = list.value.findIndex(item => item.id === form.id)
        if (idx !== -1) {
          list.value[idx] = { ...list.value[idx], ...form }
          saveUsers(list.value)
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
        saveUsers(list.value)
        loading.value = false
        resolve()
      }, 300)
    })
  }

  return { list, loading, fetchList, add, update, remove }
})
