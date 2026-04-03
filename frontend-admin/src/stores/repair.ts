import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RepairRecord } from '@/types'
import { formatNow, generateId, getRepairRecords, saveRepairRecords } from '@/utils/mock-data'

export const useRepairStore = defineStore('repair', () => {
  const list = ref<RepairRecord[]>([])
  const loading = ref<boolean>(false)

  function fetchList(): Promise<RepairRecord[]> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        list.value = getRepairRecords()
        loading.value = false
        resolve(list.value)
      }, 300)
    })
  }

  function add(form: RepairRecord): Promise<RepairRecord> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const item: RepairRecord = { ...form, id: generateId(list.value), createTime: formatNow() }
        list.value.push(item)
        saveRepairRecords(list.value)
        loading.value = false
        resolve(item)
      }, 300)
    })
  }

  function update(form: Partial<RepairRecord> & { id?: number }): Promise<RepairRecord | undefined> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const idx = list.value.findIndex(item => item.id === form.id)
        if (idx !== -1) {
          list.value[idx] = { ...list.value[idx], ...form }
          saveRepairRecords(list.value)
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
        saveRepairRecords(list.value)
        loading.value = false
        resolve()
      }, 300)
    })
  }

  return { list, loading, fetchList, add, update, remove }
})
