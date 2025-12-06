import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { db, type User } from '@/utils/database'

export const useUserStore = defineStore('user', () => {
  const currentUser = ref<User | null>(null)

  // 初始化时检查是否有已登录用户
  const initUser = () => {
    const user = db.getCurrentUser()
    if (user) {
      currentUser.value = user
    }
  }

  const isLoggedIn = computed(() => currentUser.value !== null)

  const setUser = (user: User | null) => {
    currentUser.value = user
    if (user) {
      db.setCurrentUser(user)
    } else {
      db.setCurrentUser(null)
    }
  }

  const login = (username: string, password: string): User | null => {
    const user = db.login(username, password)
    if (user) {
      currentUser.value = user
    }
    return user
  }

  const register = (userData: {
    username: string
    nickname: string
    email: string
    password: string
  }): User | null => {
    const user = db.register(userData)
    if (user) {
      currentUser.value = user
    }
    return user
  }

  const logout = () => {
    db.logout()
    currentUser.value = null
  }

  const updateUser = (updates: Partial<User>) => {
    if (currentUser.value) {
      const updatedUser = db.updateUser(currentUser.value.id, updates)
      if (updatedUser) {
        currentUser.value = updatedUser
      }
    }
  }

  const refreshUser = () => {
    if (currentUser.value) {
      const freshUser = db.getUserById(currentUser.value.id)
      if (freshUser) {
        currentUser.value = freshUser
      }
    }
  }

  // 初始化
  initUser()

  return {
    currentUser,
    isLoggedIn,
    setUser,
    login,
    register,
    logout,
    updateUser,
    refreshUser,
    initUser
  }
})


