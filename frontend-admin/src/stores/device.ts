import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Device } from '@/types'
import { formatNow, generateId, getDevices, saveDevices } from '@/utils/mock-data'

export const useDeviceStore = defineStore('device', () => {
  const list = ref<Device[]>([])
  const loading = ref<boolean>(false)

  function fetchList(): Promise<Device[]> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        list.value = getDevices()
        loading.value = false
        resolve(list.value)
      }, 300)
    })
  }

  function add(form: Device): Promise<Device> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const nextId = generateId(list.value)
        const item: Device = {
          ...form,
          id: nextId,
          code: `DEV-${new Date().getFullYear()}-${String(nextId).padStart(4, '0')}`,
          createTime: formatNow()
        }
        list.value.push(item)
        saveDevices(list.value)
        loading.value = false
        resolve(item)
      }, 300)
    })
  }

  function update(form: Partial<Device> & { id?: number }): Promise<Device | undefined> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const idx = list.value.findIndex(item => item.id === form.id)
        if (idx !== -1) {
          list.value[idx] = { ...list.value[idx], ...form, updateTime: formatNow() }
          saveDevices(list.value)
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
        saveDevices(list.value)
        loading.value = false
        resolve()
      }, 300)
    })
  }

  return { list, loading, fetchList, add, update, remove }
})
