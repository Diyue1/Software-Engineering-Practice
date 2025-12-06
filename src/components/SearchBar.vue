<template>
  <div class="search-bar-container">
    <n-input
      v-model:value="searchQuery"
      placeholder="搜索帖子、用户、话题..."
      size="large"
      clearable
      @keyup.enter="handleSearch"
      @input="handleInput"
      class="search-input"
    >
      <template #prefix>
        <n-icon>
          <SearchIcon />
        </n-icon>
      </template>
      <template #suffix>
        <n-button
          type="primary"
          ghost
          @click="handleSearch"
          :disabled="!searchQuery.trim()"
        >
          搜索
        </n-button>
      </template>
    </n-input>

    <!-- 搜索建议 -->
    <div v-if="showSuggestions && suggestions.length > 0" class="search-suggestions">
      <div
        v-for="suggestion in suggestions"
        :key="suggestion.id"
        class="suggestion-item"
        @click="selectSuggestion(suggestion)"
      >
        <n-icon class="suggestion-icon" :color="getSuggestionColor(suggestion.type)">
          <component :is="getSuggestionIcon(suggestion.type)" />
        </n-icon>
        <div class="suggestion-content">
          <div class="suggestion-text">{{ suggestion.text }}</div>
          <div class="suggestion-type">{{ getSuggestionTypeText(suggestion.type) }}</div>
        </div>
      </div>
    </div>

    <!-- 热门搜索 -->
    <div v-if="showHotSearch" class="hot-search">
      <div class="hot-search-title">🔥 热门搜索</div>
      <div class="hot-search-tags">
        <n-tag
          v-for="(tag, index) in hotSearchTags"
          :key="tag"
          :type="getHotTagType(index)"
          size="small"
          class="hot-tag"
          @click="selectHotSearch(tag)"
        >
          {{ tag }}
        </n-tag>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { campusTopics, mockUsers } from '@/data/mockData'
import {
  SearchOutline as SearchIcon,
  PersonOutline as PersonIcon,
  PricetagOutline as TagIcon,
  DocumentTextOutline as PostIcon
} from '@vicons/ionicons5'

const router = useRouter()

const searchQuery = ref('')
const showSuggestions = ref(false)
const showHotSearch = ref(false)

// 热门搜索标签
const hotSearchTags = [
  '期末复习', '校园美食', '社团招新', '考研经验',
  '实习分享', '宿舍生活', '恋爱攻略', '旅行推荐'
]

// 搜索建议数据
const suggestions = computed(() => {
  if (!searchQuery.value.trim()) return []
  
  const query = searchQuery.value.toLowerCase()
  const results: any[] = []
  
  // 搜索话题
  campusTopics.forEach(topic => {
    if (topic.name.toLowerCase().includes(query)) {
      results.push({
        id: `topic-${topic.id}`,
        type: 'topic',
        text: topic.name,
        data: topic
      })
    }
  })
  
  // 搜索用户
  mockUsers.forEach(user => {
    if (user.nickname.toLowerCase().includes(query) || user.username.toLowerCase().includes(query)) {
      results.push({
        id: `user-${user.id}`,
        type: 'user',
        text: user.nickname,
        data: user
      })
    }
  })
  
  // 搜索热门标签
  hotSearchTags.forEach((tag, index) => {
    if (tag.toLowerCase().includes(query)) {
      results.push({
        id: `tag-${index}`,
        type: 'tag',
        text: tag,
        data: tag
      })
    }
  })
  
  return results.slice(0, 8)
})

const getSuggestionIcon = (type: string) => {
  const iconMap: Record<string, any> = {
    topic: TagIcon,
    user: PersonIcon,
    tag: TagIcon,
    post: PostIcon
  }
  return iconMap[type] || SearchIcon
}

const getSuggestionColor = (type: string) => {
  const colorMap: Record<string, string> = {
    topic: '#FF6B35',
    user: '#4CAF50',
    tag: '#2196F3',
    post: '#9C27B0'
  }
  return colorMap[type] || '#666'
}

const getSuggestionTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    topic: '话题',
    user: '用户',
    tag: '标签',
    post: '帖子'
  }
  return typeMap[type] || ''
}

const getHotTagType = (index: number) => {
  if (index < 3) return 'error'
  if (index < 6) return 'warning'
  return 'info'
}

const handleInput = () => {
  showSuggestions.value = searchQuery.value.trim().length > 0
  showHotSearch.value = false
}

const handleSearch = () => {
  if (!searchQuery.value.trim()) return
  
  showSuggestions.value = false
  showHotSearch.value = false
  
  // 跳转到搜索结果页面
  router.push({
    path: '/explore',
    query: { q: searchQuery.value }
  })
}

const selectSuggestion = (suggestion: any) => {
  searchQuery.value = suggestion.text
  handleSearch()
}

const selectHotSearch = (tag: string) => {
  searchQuery.value = tag
  handleSearch()
}

// 监听搜索框焦点
const handleFocus = () => {
  if (!searchQuery.value.trim()) {
    showHotSearch.value = true
  } else {
    showSuggestions.value = true
  }
}

const handleBlur = () => {
  // 延迟隐藏，允许点击建议项
  setTimeout(() => {
    showSuggestions.value = false
    showHotSearch.value = false
  }, 200)
}

// 暴露方法给父组件
defineExpose({
  focus: () => {
    handleFocus()
  },
  blur: () => {
    handleBlur()
  }
})
</script>

<style scoped>
.search-bar-container {
  position: relative;
  width: 100%;
}

.search-input {
  --n-border: 1px solid rgba(255, 107, 53, 0.3);
  --n-border-hover: 1px solid rgba(255, 107, 53, 0.5);
  --n-border-focus: 1px solid #FF6B35;
  --n-background-color: rgba(255, 255, 255, 0.05);
}

.search-suggestions,
.hot-search {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: rgba(31, 31, 35, 0.95);
  border: 1px solid rgba(255, 107, 53, 0.2);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  z-index: 1000;
  max-height: 300px;
  overflow-y: auto;
  margin-top: 4px;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.suggestion-item:hover {
  background: rgba(255, 107, 53, 0.1);
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-icon {
  flex-shrink: 0;
}

.suggestion-content {
  flex: 1;
}

.suggestion-text {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 2px;
}

.suggestion-type {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.hot-search {
  padding: 16px;
}

.hot-search-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #FF6B35;
}

.hot-search-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hot-tag {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.hot-tag:hover {
  transform: translateY(-1px);
}

/* 滚动条样式 */
.search-suggestions::-webkit-scrollbar,
.hot-search::-webkit-scrollbar {
  width: 4px;
}

.search-suggestions::-webkit-scrollbar-track,
.hot-search::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

.search-suggestions::-webkit-scrollbar-thumb,
.hot-search::-webkit-scrollbar-thumb {
  background: rgba(255, 107, 53, 0.5);
  border-radius: 2px;
}
</style>

