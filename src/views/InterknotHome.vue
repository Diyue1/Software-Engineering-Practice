<template>
  <div class="interknot-home-container">
    <!-- 绳网风格顶部导航 -->
    <div class="interknot-header">
      <div class="interknot-logo">
        <span class="logo-icon">🌐</span>
        <span class="logo-text">校园绳网</span>
        <span class="logo-subtitle">INTERKNOT</span>
      </div>
      
      <div class="interknot-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="interknot-tab"
          :class="{ active: activeTab === tab.key }"
          @click="handleTabChange(tab.key)"
        >
          <span class="tab-icon">{{ tab.icon }}</span>
          <span class="tab-text">{{ tab.label }}</span>
        </button>
      </div>

      <!-- 搜索框 -->
      <div class="interknot-search">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="搜索帖子、用户..."
          class="interknot-input search-input"
          @keyup.enter="handleSearch"
        />
        <button class="search-btn" @click="handleSearch">
          <span class="search-icon">🔍</span>
        </button>
      </div>
    </div>

    <!-- 绳网风格网格布局 -->
        <div class="interknot-grid" ref="gridRef">
          <BeautifulPostCard
            v-for="post in filteredPosts"
            :key="post.id"
            :post="post"
            class="interknot-grid-item interknot-animate-slide-in-up"
          />
        </div>

    <!-- 绳网风格加载更多 -->
    <div class="interknot-load-more" v-if="hasMore">
      <button
        class="interknot-button-primary"
        :disabled="loading"
        @click="loadMore"
      >
        <span v-if="loading" class="loading-spinner">⏳</span>
        <span v-else>加载更多</span>
      </button>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && filteredPosts.length === 0" class="interknot-empty">
      <div class="empty-icon">📭</div>
      <div class="empty-text">暂无帖子</div>
      <div class="empty-subtitle">快来发布第一个帖子吧！</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import BeautifulPostCard from '@/components/BeautifulPostCard.vue'
import { generateMockPosts } from '@/data/mockData'
import { db } from '@/utils/database'

const router = useRouter()

const activeTab = ref('recommend')
const gridRef = ref<HTMLElement>()
const posts = ref<any[]>([])
const loading = ref(false)
const hasMore = ref(true)
const searchQuery = ref('')

const tabs = [
  { key: 'recommend', label: '推荐', icon: '🔥' },
  { key: 'hot', label: '热门', icon: '⭐' },
  { key: 'latest', label: '最新', icon: '🆕' },
  { key: 'following', label: '关注', icon: '👥' }
]

// 过滤后的帖子
const filteredPosts = computed(() => {
  let filtered = posts.value

  // 根据标签过滤
  if (activeTab.value === 'hot') {
    filtered = filtered.filter(post => post.isHot)
  } else if (activeTab.value === 'latest') {
    filtered = filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  } else if (activeTab.value === 'following') {
    // 这里可以根据用户关注列表过滤
    filtered = filtered
  }

  // 根据搜索查询过滤
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(post => 
      post.title.toLowerCase().includes(query) ||
      post.content.toLowerCase().includes(query) ||
      post.topic?.toLowerCase().includes(query) ||
      post.tags?.some((tag: string) => tag.toLowerCase().includes(query))
    )
  }

  return filtered
})

// 加载帖子数据
const loadPosts = async () => {
  loading.value = true

  await new Promise(resolve => setTimeout(resolve, 500))

  try {
    let allPosts = db.getPosts()

    console.log('数据库中的帖子数量:', allPosts.length)

    if (allPosts.length < 20) {
      console.log('数据库帖子不足，生成模拟数据...')
      const mockPosts = generateMockPosts(30, allPosts.length + 1).map(post => ({
        ...post,
        authorId: post.authorId || 1
      }))

      // 将模拟数据保存到数据库
      mockPosts.forEach(post => {
        const newPost = db.createPost({
          title: post.title,
          content: post.content,
          authorId: post.authorId,
          topic: post.topic,
          images: post.images,
          tags: post.tags,
          isHot: post.isHot,
          isTop: post.isTop
        })
        console.log('创建新帖子:', { id: newPost.id, title: newPost.title })
      })

      // 重新获取所有帖子
      allPosts = db.getPosts()
      console.log('保存后数据库中的帖子数量:', allPosts.length)
    }

    const newPosts = allPosts.slice(posts.value.length, posts.value.length + 20).map(post => ({
      ...post,
      authorId: post.authorId || 1
    }))

    posts.value.push(...newPosts)

    if (posts.value.length >= allPosts.length) {
      hasMore.value = false
    }

  } catch (error) {
    console.error('加载帖子失败:', error)
  } finally {
    loading.value = false
  }
}

const loadMore = () => {
  loadPosts()
}

const handleTabChange = (tabKey: string) => {
  activeTab.value = tabKey
  // 不需要重新加载，使用computed过滤
}

const handleSearch = () => {
  // 搜索逻辑在computed中处理
  console.log('搜索:', searchQuery.value)
}

onMounted(() => {
  loadPosts()
})
</script>

<style scoped>
.interknot-home-container {
  min-height: 100vh;
  background: var(--interknot-gradient-bg);
  padding: 0;
}

.interknot-header {
  background: var(--interknot-bg-overlay);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--interknot-border-primary);
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 100;
  gap: 20px;
}

.interknot-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  flex-shrink: 0;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  font-size: 18px;
  font-weight: 700;
  background: var(--interknot-gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo-subtitle {
  font-size: 10px;
  color: var(--interknot-text-tertiary);
  font-weight: 500;
  letter-spacing: 1px;
}

.interknot-tabs {
  display: flex;
  gap: 8px;
  flex: 1;
  justify-content: center;
}

.interknot-tab {
  background: none;
  border: 1px solid var(--interknot-border-secondary);
  color: var(--interknot-text-tertiary);
  padding: 8px 16px;
  border-radius: var(--interknot-radius-md);
  font-size: 14px;
  font-weight: 500;
  transition: all var(--interknot-transition-fast);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
}

.interknot-tab:hover {
  border-color: var(--interknot-border-hover);
  background: var(--interknot-primary-lighter);
  color: var(--interknot-text-primary);
}

.interknot-tab.active {
  background: var(--interknot-primary);
  border-color: var(--interknot-primary);
  color: white;
}

.tab-icon {
  font-size: 16px;
}

.tab-text {
  font-size: 13px;
}

.interknot-search {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.search-input {
  width: 200px;
  padding: 8px 12px;
  font-size: 13px;
}

.search-btn {
  background: var(--interknot-primary);
  border: none;
  color: white;
  padding: 8px 12px;
  border-radius: var(--interknot-radius-md);
  cursor: pointer;
  transition: all var(--interknot-transition-fast);
}

.search-btn:hover {
  background: var(--interknot-primary-hover);
  transform: translateY(-1px);
}

.search-icon {
  font-size: 14px;
}

.interknot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, var(--interknot-card-width));
  gap: 20px;
  justify-content: center;
  padding: 20px;
  max-width: var(--interknot-container-max-width);
  margin: 0 auto;
}

.interknot-grid-item {
  animation: interknot-slide-in-up 0.5s ease-out;
}

.interknot-load-more {
  display: flex;
  justify-content: center;
  padding: 32px;
}

.interknot-button-primary {
  background: var(--interknot-gradient-primary);
  border: none;
  color: white;
  font-weight: 600;
  border-radius: var(--interknot-radius-md);
  transition: all var(--interknot-transition-fast);
  font-size: 16px;
  padding: 12px 32px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}

.interknot-button-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: var(--interknot-shadow-md);
}

.interknot-button-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  animation: interknot-pulse 1s infinite;
}

.interknot-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-text {
  font-size: 20px;
  font-weight: 600;
  color: var(--interknot-text-primary);
  margin-bottom: 8px;
}

.empty-subtitle {
  font-size: 14px;
  color: var(--interknot-text-tertiary);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .interknot-header {
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .interknot-tabs {
    order: 3;
    width: 100%;
    justify-content: center;
  }
  
  .search-input {
    width: 150px;
  }
}

@media (max-width: 768px) {
  .interknot-header {
    padding: 12px 16px;
    flex-direction: column;
    gap: 12px;
  }
  
  .interknot-logo {
    order: 1;
  }
  
  .interknot-search {
    order: 2;
    width: 100%;
    justify-content: center;
  }
  
  .search-input {
    width: 100%;
    max-width: 300px;
  }
  
  .interknot-tabs {
    order: 3;
    width: 100%;
    justify-content: center;
  }
  
  .interknot-tab {
    padding: 6px 12px;
    font-size: 12px;
  }
  
  .tab-text {
    display: none;
  }
  
  .interknot-grid {
    grid-template-columns: repeat(auto-fill, var(--interknot-card-width));
    gap: 12px;
    padding: 12px;
  }
  
  .interknot-load-more {
    padding: 24px;
  }
  
  .interknot-button-primary {
    font-size: 14px;
    padding: 10px 24px;
  }
}

@media (max-width: 480px) {
  .interknot-grid {
    grid-template-columns: repeat(auto-fill, var(--interknot-card-width));
    gap: 8px;
    padding: 8px;
  }
  
  .interknot-tab {
    padding: 4px 8px;
  }
}
</style>
