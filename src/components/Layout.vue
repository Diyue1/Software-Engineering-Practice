<template>
  <n-layout class="layout-container">
    <!-- 顶部导航栏 -->
    <n-layout-header class="header" bordered>
      <div class="header-content">
        <!-- Logo区域 -->
        <div class="logo-section">
          <div class="logo">
            <n-icon size="32" color="#FF6B35">
              <LogoIcon />
            </n-icon>
            <span class="logo-text">校园绳网</span>
          </div>
        </div>

        <!-- 搜索栏 -->
        <div class="search-section">
          <n-input
            v-model:value="searchValue"
            placeholder="搜索帖子、用户..."
            class="search-input"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <n-icon>
                <SearchIcon />
              </n-icon>
            </template>
          </n-input>
        </div>

        <!-- 用户操作区域 -->
        <div class="user-section">
          <n-space>
            <!-- 发帖按钮 - 仅登录用户可见 -->
            <n-button
              v-if="userStore.isLoggedIn"
              type="primary"
              size="medium"
              @click="$router.push('/create')"
              class="create-btn"
            >
              <template #icon>
                <n-icon>
                  <AddIcon />
                </n-icon>
              </template>
              发帖
            </n-button>

            <!-- 通知中心 - 仅登录用户可见 -->
            <NotificationCenter v-if="userStore.isLoggedIn" />

            <!-- 登录/注册按钮 - 未登录用户可见 -->
            <template v-if="!userStore.isLoggedIn">
              <n-button @click="showAuthModal('login')">登录</n-button>
              <n-button type="primary" @click="showAuthModal('register')">注册</n-button>
            </template>

            <!-- 用户头像菜单 - 仅登录用户可见 -->
            <n-dropdown 
              v-if="userStore.isLoggedIn"
              :options="userMenuOptions" 
              @select="handleUserMenuSelect"
            >
              <n-avatar
                :src="userStore.currentUser?.avatar"
                :fallback-src="PlaceholderImages.avatar(userStore.currentUser?.nickname?.[0] || 'U', 40)"
                size="medium"
                class="user-avatar"
              />
            </n-dropdown>
          </n-space>
        </div>
      </div>
    </n-layout-header>

    <!-- 主体内容区域 -->
    <n-layout has-sider class="main-layout">
      <!-- 左侧导航栏 -->
      <n-layout-sider
        bordered
        collapse-mode="width"
        :collapsed-width="64"
        :width="240"
        show-trigger
        class="sidebar"
      >
        <n-menu
          :collapsed="collapsed"
          :collapsed-width="64"
          :collapsed-icon-size="22"
          :options="menuOptions"
          :value="activeMenu"
          @update:value="handleMenuSelect"
          class="nav-menu"
        />
      </n-layout-sider>

      <!-- 内容区域 -->
      <n-layout-content class="content-area">
        <router-view />
      </n-layout-content>

      <!-- 右侧信息栏 -->
      <n-layout-sider
        :width="280"
        class="right-sidebar"
        v-if="showRightSidebar"
      >
        <div class="right-sidebar-content">
          <!-- 热门话题 -->
          <n-card title="🔥 热门话题" class="hot-topics-card">
            <n-space vertical>
              <div
                v-for="topic in hotTopics"
                :key="topic.id"
                class="topic-item"
                @click="searchTopic(topic.name)"
              >
                <div class="topic-icon">{{ topic.icon }}</div>
                <div class="topic-info">
                  <div class="topic-name">#{{ topic.name }}</div>
                  <div class="topic-count">{{ topic.count }}条讨论</div>
                </div>
              </div>
            </n-space>
          </n-card>

          <!-- 推荐用户 -->
          <n-card title="👥 推荐关注" class="recommend-users-card">
            <n-space vertical>
              <div
                v-for="user in recommendUsers"
                :key="user.id"
                class="user-item"
              >
                <div class="user-info">
                  <n-avatar :src="user.avatar" size="small" />
                  <div class="user-details">
                    <div class="user-name">{{ user.nickname }}</div>
                    <div class="user-desc">{{ user.bio }}</div>
                  </div>
                </div>
                <n-button size="small" type="primary" ghost>
                  关注
                </n-button>
              </div>
            </n-space>
          </n-card>
        </div>
      </n-layout-sider>
    </n-layout>
  </n-layout>

  <!-- 登录/注册弹窗 -->
  <AuthModal
    v-model:show="showAuth"
    :mode="authMode"
    @success="handleAuthSuccess"
  />
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import NotificationCenter from './NotificationCenter.vue'
import AuthModal from './AuthModal.vue'
import { PlaceholderImages } from '@/utils/imageGenerator'
// import { useMessage } from 'naive-ui' // 移除直接使用
import {
  HomeOutline as HomeIcon,
  CompassOutline as ExploreIcon,
  PersonOutline as ProfileIcon,
  ChatbubbleEllipsesOutline as MessagesIcon,
  SearchOutline as SearchIcon,
  AddOutline as AddIcon,
  LogOutOutline as LogoutIcon,
  SettingsOutline as SettingsIcon,
  FlashOutline as LogoIcon
} from '@vicons/ionicons5'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
// const message = useMessage() // 移除直接使用

const collapsed = ref(false)
const searchValue = ref('')
const showAuth = ref(false)
const authMode = ref<'login' | 'register'>('login')

const showRightSidebar = computed(() => {
  return ['Home', 'Explore'].includes(route.name as string)
})

const activeMenu = computed(() => {
  const routeMap: Record<string, string> = {
    'Home': 'home',
    'Explore': 'explore',
    'Profile': 'profile',
    'Messages': 'messages'
  }
  return routeMap[route.name as string] || 'home'
})

// 导航菜单选项
const menuOptions = [
  {
    label: '首页',
    key: 'home',
    icon: () => h(HomeIcon)
  },
  {
    label: '发现',
    key: 'explore',
    icon: () => h(ExploreIcon)
  },
  {
    label: '个人中心',
    key: 'profile',
    icon: () => h(ProfileIcon)
  },
  {
    label: '消息',
    key: 'messages',
    icon: () => h(MessagesIcon)
  }
]

// 用户菜单选项
const userMenuOptions = [
  {
    label: '个人资料',
    key: 'profile',
    icon: () => h(ProfileIcon)
  },
  {
    label: '设置',
    key: 'settings',
    icon: () => h(SettingsIcon)
  },
  {
    type: 'divider',
    key: 'd1'
  },
  {
    label: '退出登录',
    key: 'logout',
    icon: () => h(LogoutIcon)
  }
]

// 热门话题数据
const hotTopics = ref([
  { id: 1, name: '校园生活', count: 1234 },
  { id: 2, name: '学习经验', count: 987 },
  { id: 3, name: '社团活动', count: 756 },
  { id: 4, name: '美食推荐', count: 543 },
  { id: 5, name: '考试攻略', count: 432 }
])

// 推荐用户数据
const recommendUsers = ref([
  {
    id: 2,
    nickname: '学霸小王',
    avatar: PlaceholderImages.avatar('王', 40),
    bio: '计算机系大三学生'
  },
  {
    id: 3,
    nickname: '摄影达人',
    avatar: PlaceholderImages.avatar('摄', 40),
    bio: '用镜头记录校园美好'
  },
  {
    id: 4,
    nickname: '运动健将',
    avatar: PlaceholderImages.avatar('运', 40),
    bio: '篮球队队长'
  }
])

// 显示登录/注册弹窗
const showAuthModal = (mode: 'login' | 'register') => {
  authMode.value = mode
  showAuth.value = true
}

// 处理搜索
const handleSearch = () => {
  if (searchValue.value.trim()) {
    router.push({
      path: '/explore',
      query: { q: searchValue.value }
    })
  }
}

// 处理登录/注册成功
const handleAuthSuccess = (user: any) => {
  console.log('用户登录成功:', user)
  // 可以在这里添加额外的逻辑，比如刷新数据等
}

const handleMenuSelect = (key: string) => {
  // 检查是否需要登录
  if (!userStore.isLoggedIn && ['profile', 'messages'].includes(key)) {
    showAuthModal('login')
    return
  }
  
  const routeMap: Record<string, string> = {
    'home': '/',
    'explore': '/explore',
    'profile': `/profile/${userStore.currentUser?.id}`,
    'messages': '/messages'
  }
  router.push(routeMap[key] || '/')
}

const handleUserMenuSelect = (key: string) => {
  switch (key) {
    case 'profile':
      router.push(`/profile/${userStore.currentUser?.id}`)
      break
    case 'settings':
      router.push('/settings')
      break
    case 'logout':
      userStore.logout()
      alert('已退出登录')
      break
  }
}

const searchTopic = (topicName: string) => {
  router.push({
    path: '/explore',
    query: { q: topicName }
  })
}
</script>

<style scoped>
.layout-container {
  min-height: 100vh;
  background: var(--zzz-gradient-bg);
}

.header {
  height: var(--zzz-header-height);
  background: var(--zzz-bg-overlay);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--zzz-border-primary);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.logo-section {
  flex-shrink: 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.logo-text {
  font-size: 20px;
  font-weight: bold;
  background: var(--zzz-gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.search-section {
  flex: 1;
  max-width: 400px;
  margin: 0 40px;
}

.search-input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 107, 53, 0.3);
}

.user-section {
  flex-shrink: 0;
}

.create-btn {
  background: linear-gradient(45deg, #FF6B35, #FF9800);
  border: none;
  font-weight: 600;
}

.user-avatar {
  cursor: pointer;
  border: 2px solid rgba(255, 107, 53, 0.3);
  transition: border-color 0.3s ease;
}

.user-avatar:hover {
  border-color: #FF6B35;
}

.main-layout {
  min-height: calc(100vh - 64px);
}

.sidebar {
  background: rgba(24, 24, 28, 0.8);
  border-right: 1px solid rgba(255, 107, 53, 0.2);
}

.nav-menu {
  padding: 16px 0;
}

.content-area {
  background: transparent;
  padding: 24px;
  overflow-y: auto;
}

.right-sidebar {
  background: rgba(24, 24, 28, 0.8);
  border-left: 1px solid rgba(255, 107, 53, 0.2);
}

.right-sidebar-content {
  padding: 24px 16px;
}

.hot-topics-card,
.recommend-users-card {
  margin-bottom: 24px;
  background: rgba(31, 31, 35, 0.8);
  border: 1px solid rgba(255, 107, 53, 0.2);
}

.topic-item {
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.topic-item:hover {
  background: rgba(255, 107, 53, 0.1);
}

.topic-name {
  font-weight: 600;
  color: #FF6B35;
  margin-bottom: 4px;
}

.topic-count {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.user-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 2px;
}

.user-desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}
</style>

