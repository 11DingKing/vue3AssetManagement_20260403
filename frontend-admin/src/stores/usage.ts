import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UsageRecord } from '@/types'
import { formatNow, generateId, getUsageRecords, saveUsageRecords } from '@/utils/mock-data'

export const useUsageStore = defineStore('usage', () => {
  const list = ref<UsageRecord[]>([])
  const loading = ref<boolean>(false)

  function fetchList(): Promise<UsageRecord[]> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        list.value = getUsageRecords()
        loading.value = false
        resolve(list.value)
      }, 300)
    })
  }

  function add(form: UsageRecord): Promise<UsageRecord> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const item: UsageRecord = { ...form, id: generateId(list.value), createTime: formatNow() }
        list.value.push(item)
        saveUsageRecords(list.value)
        loading.value = false
        resolve(item)
      }, 300)
    })
  }

  function update(form: Partial<UsageRecord> & { id?: number }): Promise<UsageRecord | undefined> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const idx = list.value.findIndex(item => item.id === form.id)
        if (idx !== -1) {
          list.value[idx] = { ...list.value[idx], ...form }
          saveUsageRecords(list.value)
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
        saveUsageRecords(list.value)
        loading.value = false
        resolve()
      }, 300)
    })
  }

  return { list, loading, fetchList, add, update, remove }
})
