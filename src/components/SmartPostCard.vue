<template>
  <div
    class="smart-post-card"
    :class="{ 
      'hot-post': post.isHot,
      'top-post': post.isTop,
      'new-post': isNewPost,
      [`size-${cardSize}`]: true
    }"
    @click="handlePostClick"
  >
    <!-- 绳网风格图片区域 -->
    <div v-if="post.images && post.images.length > 0" class="smart-image-section">
      <img
        :src="post.images[0].url"
        :alt="post.title"
        class="smart-image"
        @error="handleImageError"
      />
      <div v-if="post.images.length > 1" class="image-count-badge">
        <span class="count-icon">📷</span>
        <span class="count-text">+{{ post.images.length - 1 }}</span>
      </div>
    </div>

    <!-- 绳网风格内容区域 -->
    <div class="smart-content">
      <!-- 标题 -->
      <h3 class="smart-title">{{ post.title }}</h3>
      
      <!-- 内容预览 -->
      <p class="smart-description" v-if="post.content">
        {{ truncateContent(post.content, maxContentLength) }}
      </p>

      <!-- 话题标签 -->
      <div class="smart-topic" v-if="post.topic">
        <span class="topic-tag">#{{ post.topic }}</span>
      </div>

      <!-- 标签组 -->
      <div class="smart-tags" v-if="post.tags && post.tags.length > 0">
        <span 
          v-for="tag in post.tags.slice(0, maxTags)" 
          :key="tag" 
          class="tag-item"
        >
          {{ tag }}
        </span>
      </div>
    </div>

    <!-- 绳网风格底部信息 -->
    <div class="smart-footer">
      <!-- 作者信息 -->
      <div class="author-section">
        <img
          :src="authorInfo?.avatar"
          :alt="authorInfo?.nickname"
          class="author-avatar"
          @error="handleAvatarError"
        />
        <div class="author-details">
          <span class="author-name">{{ authorInfo?.nickname || '匿名用户' }}</span>
          <span class="post-time">{{ formatTime(post.createdAt) }}</span>
        </div>
      </div>

      <!-- 互动按钮 -->
      <div class="interaction-section">
        <button
          class="interaction-btn like-btn"
          :class="{ 'liked': isLiked }"
          @click.stop="handleLike"
        >
          <span class="btn-icon">❤️</span>
          <span class="btn-count">{{ post.likes }}</span>
        </button>

        <button
          class="interaction-btn comment-btn"
          @click.stop="handleComment"
        >
          <span class="btn-icon">💬</span>
          <span class="btn-count">{{ post.comments }}</span>
        </button>

        <button
          class="interaction-btn share-btn"
          @click.stop="handleShare"
        >
          <span class="btn-icon">📤</span>
        </button>
      </div>
    </div>

    <!-- 绳网风格状态标识 -->
    <div v-if="post.isTop" class="smart-badge top">
      <span class="badge-icon">📌</span>
      <span class="badge-text">置顶</span>
    </div>

    <div v-if="post.isHot" class="smart-badge hot">
      <span class="badge-icon">🔥</span>
      <span class="badge-text">热门</span>
    </div>

    <div v-if="isNewPost" class="smart-badge new">
      <span class="badge-icon">🆕</span>
      <span class="badge-text">最新</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useMessage } from 'naive-ui'
import { useUserStore } from '@/stores/user'
import { db } from '@/utils/database'
import { PlaceholderImages } from '@/utils/imageGenerator'

interface Post {
  id: number
  title: string
  content: string
  authorId: number
  topic?: string
  images?: Array<{
    id: number
    url: string
    width: number
    height: number
  }>
  likes: number
  comments: number
  shares: number
  views: number
  createdAt: string
  updatedAt: string
  isHot?: boolean
  isTop?: boolean
  tags?: string[]
  likedBy?: number[]
  collectedBy?: number[]
}

const props = defineProps<{
  post: Post
}>()

const message = useMessage()
const userStore = useUserStore()
const isLiked = ref(false)

// 智能卡片尺寸计算
const cardSize = computed(() => {
  const contentLength = props.post.content?.length || 0
  const imageCount = props.post.images?.length || 0
  const tagCount = props.post.tags?.length || 0
  
  // 根据内容长度、图片数量、标签数量计算卡片尺寸
  let score = 0
  
  if (contentLength > 200) score += 2
  else if (contentLength > 100) score += 1
  
  if (imageCount > 2) score += 2
  else if (imageCount > 0) score += 1
  
  if (tagCount > 3) score += 1
  
  if (score >= 4) return 'large'
  if (score >= 2) return 'medium'
  return 'small'
})

// 根据卡片尺寸调整内容长度
const maxContentLength = computed(() => {
  switch (cardSize.value) {
    case 'large': return 120
    case 'medium': return 80
    default: return 60
  }
})

// 根据卡片尺寸调整标签数量
const maxTags = computed(() => {
  switch (cardSize.value) {
    case 'large': return 4
    case 'medium': return 3
    default: return 2
  }
})

onMounted(() => {
  if (userStore.currentUser) {
    const post = db.getPostById(props.post.id)
    if (post) {
      isLiked.value = post.likedBy?.includes(userStore.currentUser.id) || false
    }
  }
})

const authorInfo = computed(() => {
  if (props.post.authorId) {
    return db.getUserById(props.post.authorId)
  }
  return null
})

const isNewPost = computed(() => {
  const now = new Date()
  const postTime = new Date(props.post.createdAt)
  const diffHours = (now.getTime() - postTime.getTime()) / (1000 * 60 * 60)
  return diffHours < 24 // 24小时内为新帖子
})

const handlePostClick = () => {
  window.location.href = `/post/${props.post.id}`
}

const handleLike = () => {
  if (!userStore.currentUser) {
    message.warning('请先登录')
    return
  }
  const newLikedState = db.toggleLike(props.post.id, userStore.currentUser.id)
  isLiked.value = newLikedState
  const action = newLikedState ? '点赞' : '取消点赞'
  message.success(`${action}成功`)
}

const handleComment = () => {
  window.location.href = `/post/${props.post.id}#comments`
}

const handleShare = () => {
  if (navigator.share) {
    navigator.share({
      title: props.post.title,
      text: props.post.content,
      url: `${window.location.origin}/post/${props.post.id}`
    })
  } else {
    navigator.clipboard?.writeText(`${window.location.origin}/post/${props.post.id}`)
      .then(() => {
        message.success('链接已复制到剪贴板')
      })
      .catch(() => {
        message.success('分享功能已触发')
      })
  }
}

const truncateContent = (content: string, maxLength: number) => {
  if (content.length <= maxLength) return content
  return content.substring(0, maxLength) + '...'
}

const formatTime = (dateString: string) => {
  const now = new Date()
  const postTime = new Date(dateString)
  const diffMs = now.getTime() - postTime.getTime()
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffHours / 24)
  
  if (diffHours < 1) return '刚刚'
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 7) return `${diffDays}天前`
  return postTime.toLocaleDateString()
}

// 图片加载错误处理
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = PlaceholderImages.placeholder(300, 200, '图片加载失败')
}

const handleAvatarError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = PlaceholderImages.avatar('U', 24)
}
</script>

<style scoped>
.smart-post-card {
  background: var(--interknot-bg-card);
  border: 1px solid var(--interknot-border-primary);
  border-radius: var(--interknot-radius-lg);
  backdrop-filter: blur(20px);
  transition: all var(--interknot-transition-normal);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  cursor: pointer;
}

/* 小尺寸卡片 */
.smart-post-card.size-small {
  width: 280px;
  height: 320px;
}

/* 中等尺寸卡片 */
.smart-post-card.size-medium {
  width: 320px;
  height: 400px;
}

/* 大尺寸卡片 */
.smart-post-card.size-large {
  width: 360px;
  height: 480px;
}

.smart-post-card:hover {
  border-color: var(--interknot-border-hover);
  box-shadow: var(--interknot-shadow-lg);
  transform: translateY(-4px);
}

.smart-post-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--interknot-gradient-primary);
  opacity: 0;
  transition: opacity var(--interknot-transition-normal);
}

.smart-post-card:hover::before {
  opacity: 1;
}

.smart-image-section {
  position: relative;
  width: 100%;
  overflow: hidden;
}

/* 根据卡片尺寸调整图片高度 */
.smart-post-card.size-small .smart-image-section {
  height: 160px;
}

.smart-post-card.size-medium .smart-image-section {
  height: 200px;
}

.smart-post-card.size-large .smart-image-section {
  height: 240px;
}

.smart-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--interknot-transition-fast);
}

.smart-post-card:hover .smart-image {
  transform: scale(1.05);
}

.image-count-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  border-radius: var(--interknot-radius-sm);
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.count-icon {
  font-size: 12px;
}

.count-text {
  font-size: 11px;
}

.smart-content {
  flex: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 根据卡片尺寸调整标题大小 */
.smart-title {
  font-weight: 600;
  color: var(--interknot-text-primary);
  margin: 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  background: var(--interknot-gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.smart-post-card.size-small .smart-title {
  font-size: 14px;
  -webkit-line-clamp: 2;
}

.smart-post-card.size-medium .smart-title {
  font-size: 16px;
  -webkit-line-clamp: 2;
}

.smart-post-card.size-large .smart-title {
  font-size: 18px;
  -webkit-line-clamp: 3;
}

.smart-description {
  color: var(--interknot-text-secondary);
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 根据卡片尺寸调整描述大小 */
.smart-post-card.size-small .smart-description {
  font-size: 12px;
  -webkit-line-clamp: 2;
}

.smart-post-card.size-medium .smart-description {
  font-size: 13px;
  -webkit-line-clamp: 3;
}

.smart-post-card.size-large .smart-description {
  font-size: 14px;
  -webkit-line-clamp: 4;
}

.smart-topic {
  margin-top: auto;
}

.topic-tag {
  font-size: 12px;
  color: var(--interknot-primary);
  background: var(--interknot-primary-lighter);
  padding: 4px 8px;
  border-radius: var(--interknot-radius-sm);
  font-weight: 500;
}

.smart-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}

.tag-item {
  font-size: 10px;
  color: var(--interknot-text-tertiary);
  background: var(--interknot-bg-glass);
  padding: 2px 6px;
  border-radius: var(--interknot-radius-xs);
  border: 1px solid var(--interknot-border-secondary);
}

.smart-footer {
  padding: 12px 16px;
  border-top: 1px solid var(--interknot-border-secondary);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.author-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid var(--interknot-border-primary);
}

.author-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.author-name {
  font-size: 12px;
  color: var(--interknot-text-primary);
  font-weight: 500;
}

.post-time {
  font-size: 10px;
  color: var(--interknot-text-tertiary);
}

.interaction-section {
  display: flex;
  gap: 8px;
  align-items: center;
}

.interaction-btn {
  background: none;
  border: none;
  color: var(--interknot-text-tertiary);
  font-size: 12px;
  padding: 6px 8px;
  border-radius: var(--interknot-radius-sm);
  transition: all var(--interknot-transition-fast);
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.interaction-btn:hover {
  background: var(--interknot-primary-lighter);
  color: var(--interknot-primary);
}

.interaction-btn.liked {
  color: var(--interknot-primary);
}

.btn-icon {
  font-size: 14px;
}

.btn-count {
  font-size: 11px;
  font-weight: 500;
}

.smart-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  border-radius: var(--interknot-radius-sm);
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
  z-index: 10;
}

.smart-badge.top {
  background: var(--interknot-primary);
}

.smart-badge.hot {
  background: #FF6B35;
}

.smart-badge.new {
  background: #4CAF50;
}

.badge-icon {
  font-size: 12px;
}

.badge-text {
  font-size: 11px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .smart-post-card.size-small {
    width: 160px;
    height: 200px;
  }
  
  .smart-post-card.size-medium {
    width: 180px;
    height: 240px;
  }
  
  .smart-post-card.size-large {
    width: 200px;
    height: 280px;
  }
  
  .smart-post-card.size-small .smart-image-section {
    height: 100px;
  }
  
  .smart-post-card.size-medium .smart-image-section {
    height: 120px;
  }
  
  .smart-post-card.size-large .smart-image-section {
    height: 140px;
  }
  
  .smart-content {
    padding: 8px;
  }
  
  .smart-post-card.size-small .smart-title {
    font-size: 12px;
  }
  
  .smart-post-card.size-medium .smart-title {
    font-size: 13px;
  }
  
  .smart-post-card.size-large .smart-title {
    font-size: 14px;
  }
  
  .smart-footer {
    padding: 6px 8px;
  }
  
  .author-name {
    font-size: 10px;
  }
  
  .post-time {
    font-size: 8px;
  }
  
  .interaction-btn {
    font-size: 10px;
    padding: 4px 6px;
  }
}
</style>
