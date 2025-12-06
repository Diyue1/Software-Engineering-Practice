<template>
  <div
    class="beautiful-post-card"
    :class="{ 
      'hot-post': post.isHot,
      'top-post': post.isTop,
      'new-post': isNewPost,
      'has-image': post.images && post.images.length > 0
    }"
    @click="handlePostClick"
  >
    <!-- 帖子状态标识 -->
    <div class="post-status-badges">
      <n-tag v-if="post.isTop" type="error" size="small" class="status-badge">
        <template #icon>
          <n-icon><StarIcon /></n-icon>
        </template>
        置顶
      </n-tag>
      <n-tag v-if="post.isHot" type="warning" size="small" class="status-badge">
        <template #icon>
          <n-icon><FireIcon /></n-icon>
        </template>
        热门
      </n-tag>
      <n-tag v-if="isNewPost" type="success" size="small" class="status-badge">
        <template #icon>
          <n-icon><TimeIcon /></n-icon>
        </template>
        最新
      </n-tag>
    </div>

    <!-- 图片区域 -->
    <div v-if="post.images && post.images.length > 0" class="post-image-container">
      <div class="image-wrapper">
        <img
          :src="post.images[0].url"
          :alt="post.title"
          class="post-image"
          @error="handleImageError"
        />
        <div class="image-overlay">
          <div v-if="post.images.length > 1" class="image-count">
            <n-icon size="16"><ImageIcon /></n-icon>
            <span>{{ post.images.length }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="post-content">
      <!-- 用户信息 -->
      <div class="post-author">
        <n-avatar
          :src="authorInfo?.avatar"
          size="small"
          class="author-avatar"
        />
        <div class="author-info">
          <span class="author-name">{{ authorInfo?.nickname || '匿名用户' }}</span>
          <span class="post-time">{{ formatTime(post.createdAt) }}</span>
        </div>
        <div class="post-level">
          <n-tag size="tiny" type="info">Lv.{{ authorInfo?.level || 1 }}</n-tag>
        </div>
      </div>

      <!-- 标题 -->
      <h3 class="post-title">{{ post.title }}</h3>
      
      <!-- 内容预览 -->
      <p class="post-description" v-if="post.content">
        {{ truncateContent(post.content, 120) }}
      </p>

      <!-- 话题和标签 -->
      <div class="post-meta">
        <div class="topic-section" v-if="post.topic">
          <n-tag type="primary" size="small" class="topic-tag">
            #{{ post.topic }}
          </n-tag>
        </div>
        
        <div class="tags-section" v-if="post.tags && post.tags.length > 0">
          <n-tag
            v-for="tag in post.tags.slice(0, 3)"
            :key="tag"
            size="tiny"
            class="content-tag"
          >
            {{ tag }}
          </n-tag>
        </div>
      </div>

      <!-- 互动区域 -->
      <div class="post-interactions">
        <div class="interaction-stats">
          <div class="stat-item">
            <n-icon size="14"><EyeIcon /></n-icon>
            <span>{{ formatNumber(post.views) }}</span>
          </div>
          <div class="stat-item">
            <n-icon size="14"><ChatIcon /></n-icon>
            <span>{{ formatNumber(post.comments) }}</span>
          </div>
          <div class="stat-item">
            <n-icon size="14"><HeartIcon /></n-icon>
            <span>{{ formatNumber(post.likes) }}</span>
          </div>
          <div class="stat-item">
            <n-icon size="14"><ShareIcon /></n-icon>
            <span>{{ formatNumber(post.shares) }}</span>
          </div>
        </div>
        
        <div class="interaction-actions">
          <n-button size="tiny" quaternary @click.stop="handleLike">
            <template #icon>
              <n-icon :class="{ 'liked': isLiked }"><HeartIcon /></n-icon>
            </template>
          </n-button>
          <n-button size="tiny" quaternary @click.stop="handleComment">
            <template #icon>
              <n-icon><ChatIcon /></n-icon>
            </template>
          </n-button>
          <n-button size="tiny" quaternary @click.stop="handleShare">
            <template #icon>
              <n-icon><ShareIcon /></n-icon>
            </template>
          </n-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { db } from '@/utils/database'
import { PlaceholderImages } from '@/utils/imageGenerator'
import {
  StarOutline as StarIcon,
  FlameOutline as FireIcon,
  TimeOutline as TimeIcon,
  ImageOutline as ImageIcon,
  EyeOutline as EyeIcon,
  ChatbubbleOutline as ChatIcon,
  HeartOutline as HeartIcon,
  ShareOutline as ShareIcon
} from '@vicons/ionicons5'

interface Post {
  id: number
  title: string
  content: string
  images?: Array<{ url: string }>
  topic?: string
  tags?: string[]
  authorId: number
  createdAt: string
  updatedAt: string
  views: number
  comments: number
  likes: number
  shares: number
  isHot?: boolean
  isTop?: boolean
  isAnonymous?: boolean
}

const props = defineProps<{
  post: Post
}>()

const router = useRouter()

const authorInfo = computed(() => {
  if (props.post.authorId === 0) {
    // 匿名用户
    return {
      nickname: '匿名用户',
      avatar: PlaceholderImages.avatar('匿', 40),
      level: 1
    }
  }
  if (props.post.authorId) {
    return db.getUserById(props.post.authorId)
  }
  return null
})

const isNewPost = computed(() => {
  const now = new Date()
  const postTime = new Date(props.post.createdAt)
  const diffHours = (now.getTime() - postTime.getTime()) / (1000 * 60 * 60)
  return diffHours < 24
})

const isLiked = computed(() => {
  // 这里可以添加点赞状态逻辑
  return false
})

const handlePostClick = () => {
  router.push(`/post/${props.post.id}`)
}

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = PlaceholderImages.placeholder(400, 300, 'Post Image')
}

const truncateContent = (content: string, maxLength: number) => {
  if (content.length <= maxLength) return content
  return content.substring(0, maxLength) + '...'
}

const formatTime = (dateString: string) => {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now.getTime() - date.getTime()
  const diffMinutes = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffMinutes < 1) return '刚刚'
  if (diffMinutes < 60) return `${diffMinutes}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 7) return `${diffDays}天前`
  return date.toLocaleDateString()
}

const formatNumber = (num: number) => {
  if (num >= 10000) return `${(num / 10000).toFixed(1)}w`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`
  return num.toString()
}

const handleLike = () => {
  // 点赞逻辑
  console.log('Like post:', props.post.id)
}

const handleComment = () => {
  // 评论逻辑
  router.push(`/post/${props.post.id}#comments`)
}

const handleShare = () => {
  // 分享逻辑
  console.log('Share post:', props.post.id)
}
</script>

<style scoped>
.beautiful-post-card {
  background: var(--interknot-bg-card);
  border: 1px solid var(--interknot-border-primary);
  border-radius: var(--interknot-radius-lg);
  overflow: hidden;
  transition: all var(--interknot-transition-normal);
  cursor: pointer;
  position: relative;
  box-shadow: var(--interknot-shadow-sm);
}

.beautiful-post-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--interknot-shadow-lg);
  border-color: var(--interknot-primary);
}

.beautiful-post-card.hot-post {
  border-left: 4px solid var(--interknot-warning);
}

.beautiful-post-card.top-post {
  border-left: 4px solid var(--interknot-error);
}

.beautiful-post-card.new-post {
  border-left: 4px solid var(--interknot-success);
}

/* 状态标识 */
.post-status-badges {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  gap: 6px;
  z-index: 2;
}

.status-badge {
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.1);
}

/* 图片区域 */
.post-image-container {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.image-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

.post-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--interknot-transition-normal);
}

.beautiful-post-card:hover .post-image {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.1) 0%,
    rgba(0, 0, 0, 0.3) 100%
  );
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 12px;
}

.image-count {
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 4px 8px;
  border-radius: var(--interknot-radius-sm);
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 内容区域 */
.post-content {
  padding: 16px;
}

/* 用户信息 */
.post-author {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.author-avatar {
  border: 2px solid var(--interknot-border-primary);
}

.author-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.author-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--interknot-text-primary);
}

.post-time {
  font-size: 12px;
  color: var(--interknot-text-tertiary);
}

.post-level {
  margin-left: auto;
}

/* 标题 */
.post-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--interknot-text-primary);
  margin: 0 0 8px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 内容描述 */
.post-description {
  font-size: 14px;
  color: var(--interknot-text-secondary);
  line-height: 1.5;
  margin: 0 0 12px 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 话题和标签 */
.post-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.topic-tag {
  font-weight: 500;
}

.content-tag {
  background: var(--interknot-bg-glass);
  border: 1px solid var(--interknot-border-secondary);
}

/* 互动区域 */
.post-interactions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--interknot-border-secondary);
}

.interaction-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--interknot-text-tertiary);
}

.interaction-actions {
  display: flex;
  gap: 8px;
}

.interaction-actions .n-button {
  color: var(--interknot-text-tertiary);
}

.interaction-actions .n-button:hover {
  color: var(--interknot-primary);
  background: var(--interknot-primary-lighter);
}

.liked {
  color: var(--interknot-error) !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .post-image-container {
    height: 160px;
  }
  
  .post-content {
    padding: 12px;
  }
  
  .post-title {
    font-size: 16px;
  }
  
  .post-description {
    font-size: 13px;
  }
  
  .interaction-stats {
    gap: 12px;
  }
  
  .stat-item {
    font-size: 11px;
  }
}

/* 无图片时的样式 */
.beautiful-post-card:not(.has-image) .post-content {
  padding-top: 20px;
}

.beautiful-post-card:not(.has-image) .post-author {
  margin-bottom: 16px;
}
</style>
