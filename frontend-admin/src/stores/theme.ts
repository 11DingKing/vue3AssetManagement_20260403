import { defineStore } from 'pinia'
import { ref } from 'vue'

const THEME_STORAGE_KEY = 'theme-mode'

export const useThemeStore = defineStore('theme', () => {
  const isDark = ref<boolean>(false)

  function applyTheme(): void {
    document.documentElement.classList.toggle('dark', isDark.value)
    localStorage.setItem(THEME_STORAGE_KEY, isDark.value ? 'dark' : 'light')
  }

  function initTheme(): void {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
    if (savedTheme) {
      isDark.value = savedTheme === 'dark'
    } else {
      isDark.value = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
    }
    applyTheme()
  }

  function toggleTheme(nextTheme?: boolean): void {
    if (typeof nextTheme === 'boolean') {
      isDark.value = nextTheme
    } else {
      isDark.value = !isDark.value
    }
    applyTheme()
  }

  return { isDark, initTheme, toggleTheme }
})
