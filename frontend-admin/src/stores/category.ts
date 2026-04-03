import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Category } from '@/types'
import { formatNow, getCategories, saveCategories } from '@/utils/mock-data'

export const useCategoryStore = defineStore('category', () => {
  const list = ref<Category[]>([])
  const loading = ref<boolean>(false)

  function fetchList(): Promise<Category[]> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        list.value = getCategories()
        loading.value = false
        resolve(list.value)
      }, 300)
    })
  }

  function add(form: Category): Promise<Category> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const maxId = list.value.length ? Math.max(...list.value.map(item => item.id ?? 0)) : 0
        const item: Category = {
          ...form,
          id: maxId + 1,
          createTime: formatNow()
        }
        list.value.push(item)
        saveCategories(list.value)
        loading.value = false
        resolve(item)
      }, 300)
    })
  }

  function update(form: Partial<Category> & { id?: number }): Promise<Category | undefined> {
    loading.value = true
    return new Promise(resolve => {
      setTimeout(() => {
        const idx = list.value.findIndex(item => item.id === form.id)
        if (idx !== -1) {
          list.value[idx] = { ...list.value[idx], ...form }
          saveCategories(list.value)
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
        saveCategories(list.value)
        loading.value = false
        resolve()
      }, 300)
    })
  }

  return { list, loading, fetchList, add, update, remove }
})
