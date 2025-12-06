<template>
  <div class="profile-container">
    <!-- 用户信息卡片 -->
    <n-card class="profile-header-card">
      <div class="profile-header">
        <!-- 背景图 -->
        <div class="profile-bg">
          <n-image
            src="PlaceholderImages.placeholder(1200, 300, 'Profile Background')"
            class="bg-image"
          />
          <div class="bg-overlay"></div>
        </div>
        
        <!-- 用户基本信息 -->
        <div class="user-basic-info">
          <div class="avatar-section">
            <n-avatar
              :src="userProfile?.avatar"
              size="large"
              class="user-avatar"
            />
            <n-button
              v-if="isOwnProfile"
              size="small"
              class="edit-avatar-btn"
              @click="handleEditAvatar"
            >
              <template #icon>
                <n-icon>
                  <CameraIcon />
                </n-icon>
              </template>
            </n-button>
          </div>
          
          <div class="user-info">
            <div class="user-name-section">
              <h1 class="user-name">{{ userProfile?.nickname }}</h1>
              <n-tag
                :type="getLevelTagType(userProfile?.level)"
                size="small"
                class="level-tag"
              >
                Lv.{{ userProfile?.level }}
              </n-tag>
            </div>
            
            <div class="user-meta">
              <span class="username">@{{ userProfile?.username }}</span>
              <n-divider vertical />
              <span class="join-date">{{ formatJoinDate(userProfile?.createdAt) }}</span>
            </div>
            
            <div class="user-bio" v-if="userProfile?.bio">
              {{ userProfile.bio }}
            </div>
            
            <!-- 用户统计 -->
            <div class="user-stats">
              <div class="stat-item" @click="showFollowersModal = true">
                <div class="stat-value">{{ userProfile?.followers || 0 }}</div>
                <div class="stat-label">粉丝</div>
              </div>
              <div class="stat-item" @click="showFollowingModal = true">
                <div class="stat-value">{{ userProfile?.following || 0 }}</div>
                <div class="stat-label">关注</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ userProfile?.posts || 0 }}</div>
                <div class="stat-label">帖子</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ userProfile?.exp || 0 }}</div>
                <div class="stat-label">经验值</div>
              </div>
            </div>
          </div>
          
          <!-- 操作按钮 -->
          <div class="action-buttons">
            <n-space v-if="!isOwnProfile">
              <n-button type="primary" class="follow-btn">
                <template #icon>
                  <n-icon>
                    <PersonAddIcon />
                  </n-icon>
                </template>
                关注
              </n-button>
              <n-button class="message-btn">
                <template #icon>
                  <n-icon>
                    <ChatbubbleIcon />
                  </n-icon>
                </template>
                私信
              </n-button>
            </n-space>
            <n-space v-else>
              <n-button @click="showEditProfile = true" class="edit-btn">
                <template #icon>
                  <n-icon>
                    <EditIcon />
                  </n-icon>
                </template>
                编辑资料
              </n-button>
              <n-button @click="handleSettings" class="settings-btn">
                <template #icon>
                  <n-icon>
                    <SettingsIcon />
                  </n-icon>
                </template>
                设置
              </n-button>
            </n-space>
          </div>
        </div>
      </div>
    </n-card>

    <!-- 内容标签页 -->
    <div class="content-tabs-section">
      <n-tabs
        v-model:value="activeTab"
        type="line"
        size="large"
        class="profile-tabs"
      >
        <n-tab-pane name="posts" tab="帖子">
          <template #tab>
            <n-icon size="18" style="margin-right: 6px;">
              <DocumentIcon />
            </n-icon>
            帖子 ({{ userPosts.length }})
          </template>
        </n-tab-pane>
        
        <n-tab-pane name="likes" tab="点赞">
          <template #tab>
            <n-icon size="18" style="margin-right: 6px;">
              <HeartIcon />
            </n-icon>
            点赞
          </template>
        </n-tab-pane>
        
        <n-tab-pane name="collections" tab="收藏">
          <template #tab>
            <n-icon size="18" style="margin-right: 6px;">
              <BookmarkIcon />
            </n-icon>
            收藏
          </template>
        </n-tab-pane>
        
        <n-tab-pane name="achievements" tab="成就" v-if="isOwnProfile">
          <template #tab>
            <n-icon size="18" style="margin-right: 6px;">
              <TrophyIcon />
            </n-icon>
            成就
          </template>
        </n-tab-pane>
      </n-tabs>
    </div>

    <!-- 内容区域 -->
    <div class="content-area">
      <!-- 帖子列表 -->
      <div v-if="activeTab === 'posts'" class="posts-grid">
        <div class="waterfall-container">
          <div class="waterfall-column" v-for="(column, index) in postColumns" :key="index">
            <InterknotPostCard
              v-for="post in column"
              :key="post.id"
              :post="post"
              @click="goToPostDetail(post.id)"
              class="post-card-item"
            />
          </div>
        </div>
      </div>

      <!-- 点赞列表 -->
      <div v-else-if="activeTab === 'likes'" class="likes-grid">
        <n-empty description="暂无点赞内容" v-if="likedPosts.length === 0">
          <template #icon>
            <n-icon size="60" color="#FF6B35">
              <HeartIcon />
            </n-icon>
          </template>
        </n-empty>
        <div v-else class="waterfall-container">
          <div class="waterfall-column" v-for="(column, index) in likedPostColumns" :key="index">
            <InterknotPostCard
              v-for="post in column"
              :key="post.id"
              :post="post"
              @click="goToPostDetail(post.id)"
              class="post-card-item"
            />
          </div>
        </div>
      </div>

      <!-- 收藏列表 -->
      <div v-else-if="activeTab === 'collections'" class="collections-grid">
        <n-empty description="暂无收藏内容" v-if="collectedPosts.length === 0">
          <template #icon>
            <n-icon size="60" color="#FF6B35">
              <BookmarkIcon />
            </n-icon>
          </template>
        </n-empty>
      </div>

      <!-- 成就系统 -->
      <div v-else-if="activeTab === 'achievements'" class="achievements-grid">
        <n-grid :cols="3" :x-gap="16" :y-gap="16">
          <n-grid-item v-for="achievement in achievements" :key="achievement.id">
            <n-card
              class="achievement-card"
              :class="{ 'unlocked': achievement.unlocked }"
            >
              <div class="achievement-icon">{{ achievement.icon }}</div>
              <div class="achievement-info">
                <div class="achievement-name">{{ achievement.name }}</div>
                <div class="achievement-desc">{{ achievement.description }}</div>
                <div class="achievement-progress" v-if="!achievement.unlocked">
                  <n-progress
                    :percentage="achievement.progress"
                    :show-indicator="false"
                    :height="4"
                  />
                  <span class="progress-text">{{ achievement.current }}/{{ achievement.target }}</span>
                </div>
              </div>
            </n-card>
          </n-grid-item>
        </n-grid>
      </div>
    </div>

    <!-- 编辑资料模态框 -->
    <n-modal
      v-model:show="showEditProfile"
      preset="card"
      title="编辑个人资料"
      size="medium"
      class="edit-profile-modal"
    >
      <EditProfileForm
        :user="userProfile"
        @save="handleSaveProfile"
        @cancel="showEditProfile = false"
      />
    </n-modal>

    <!-- 关注者列表模态框 -->
    <n-modal
      v-model:show="showFollowersModal"
      preset="card"
      title="粉丝列表"
      size="medium"
    >
      <UserListModal :users="followers" />
    </n-modal>

    <!-- 关注列表模态框 -->
    <n-modal
      v-model:show="showFollowingModal"
      preset="card"
      title="关注列表"
      size="medium"
    >
      <UserListModal :users="following" />
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useMessage } from 'naive-ui'
import { db } from '@/utils/database'
import { PlaceholderImages } from '@/utils/imageGenerator'
import InterknotPostCard from '@/components/InterknotPostCard.vue'
import EditProfileForm from '@/components/EditProfileForm.vue'
import UserListModal from '@/components/UserListModal.vue'
import {
  CameraOutline as CameraIcon,
  PersonAddOutline as PersonAddIcon,
  ChatbubbleEllipsesOutline as ChatbubbleIcon,
  CreateOutline as EditIcon,
  SettingsOutline as SettingsIcon,
  DocumentTextOutline as DocumentIcon,
  HeartOutline as HeartIcon,
  BookmarkOutline as BookmarkIcon,
  TrophyOutline as TrophyIcon
} from '@vicons/ionicons5'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const message = useMessage()

const activeTab = ref('posts')
const showEditProfile = ref(false)
const showFollowersModal = ref(false)
const showFollowingModal = ref(false)

const userProfile = ref<any>(null)
const userPosts = ref<any[]>([])
const likedPosts = ref<any[]>([])
const collectedPosts = ref<any[]>([])
const followers = ref<any[]>([])
const following = ref<any[]>([])

const isOwnProfile = computed(() => {
  const profileId = route.params.id
  return !profileId || profileId === userStore.currentUser?.id?.toString()
})

const postColumns = computed(() => {
  const columnCount = 3
  const cols: any[][] = Array.from({ length: columnCount }, () => [])
  const colHeights = Array(columnCount).fill(0)
  
  userPosts.value.forEach(post => {
    const minHeightIndex = colHeights.indexOf(Math.min(...colHeights))
    cols[minHeightIndex].push(post)
    colHeights[minHeightIndex] += post.estimatedHeight || 300
  })
  
  return cols
})

const likedPostColumns = computed(() => {
  const columnCount = 3
  const cols: any[][] = Array.from({ length: columnCount }, () => [])
  const colHeights = Array(columnCount).fill(0)
  
  likedPosts.value.forEach(post => {
    const minHeightIndex = colHeights.indexOf(Math.min(...colHeights))
    cols[minHeightIndex].push(post)
    colHeights[minHeightIndex] += post.estimatedHeight || 300
  })
  
  return cols
})

const achievements = ref([
  {
    id: 1,
    name: '新手上路',
    description: '发布第一篇帖子',
    icon: '🎯',
    unlocked: true,
    progress: 100,
    current: 1,
    target: 1
  },
  {
    id: 2,
    name: '人气王',
    description: '获得100个点赞',
    icon: '❤️',
    unlocked: false,
    progress: 65,
    current: 65,
    target: 100
  },
  {
    id: 3,
    name: '社交达人',
    description: '关注50个用户',
    icon: '👥',
    unlocked: false,
    progress: 30,
    current: 15,
    target: 50
  }
])

const getLevelTagType = (level?: number) => {
  if (!level) return 'default'
  if (level < 10) return 'info'
  if (level < 20) return 'success'
  if (level < 30) return 'warning'
  return 'error'
}

const formatJoinDate = (dateString?: string) => {
  if (!dateString) return '未知'
  return new Date(dateString).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long'
  }) + '加入'
}

const loadUserProfile = async () => {
  const profileId = route.params.id
  
  // 如果是自己的资料页，使用当前用户信息
  if (isOwnProfile.value) {
    userProfile.value = {
      ...userStore.currentUser,
      createdAt: '2023-09-01T00:00:00.000Z'
    }
  } else {
    // 模拟加载其他用户信息
    userProfile.value = {
      id: parseInt(profileId as string),
      username: 'other_user',
      nickname: '其他用户',
      avatar: PlaceholderImages.avatar('U', 120),
      email: 'other@campus.edu',
      level: 12,
      exp: 1580,
      followers: 89,
      following: 156,
      posts: 23,
      bio: '这是其他用户的个人简介',
      createdAt: '2023-08-15T00:00:00.000Z'
    }
  }

  // 加载用户帖子
  loadUserPosts()
}

const loadUserPosts = () => {
  // 模拟用户帖子数据
  userPosts.value = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    title: `${userProfile.value?.nickname}的帖子 #${i + 1}`,
    content: `这是${userProfile.value?.nickname}发布的第${i + 1}篇帖子内容...`,
    author: userProfile.value,
    topic: ['校园生活', '学习经验', '美食推荐'][i % 3],
    images: Math.random() > 0.5 ? [{
      id: 1,
      url: PlaceholderImages.postCover(i + 1, '用户帖子', 300, 200 + Math.floor(Math.random() * 200)),
      width: 300,
      height: 200 + Math.floor(Math.random() * 200)
    }] : [],
    likes: Math.floor(Math.random() * 200),
    comments: Math.floor(Math.random() * 50),
    shares: Math.floor(Math.random() * 20),
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    estimatedHeight: 250 + Math.floor(Math.random() * 200)
  }))
}

const handleEditAvatar = () => {
  message.info('头像编辑功能开发中...')
}

const handleSettings = () => {
  router.push('/settings')
}

const handleSaveProfile = (updatedProfile: any) => {
  userProfile.value = { ...userProfile.value, ...updatedProfile }
  showEditProfile.value = false
  message.success('个人资料更新成功')
}

const goToPostDetail = (postId: number) => {
  router.push(`/post/${postId}`)
}

onMounted(() => {
  loadUserProfile()
})
</script>

<style scoped>
.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

.profile-header-card {
  background: rgba(31, 31, 35, 0.9);
  border: 1px solid rgba(255, 107, 53, 0.2);
  margin-bottom: 24px;
  overflow: hidden;
}

.profile-header {
  position: relative;
}

.profile-bg {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bg-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, transparent, rgba(31, 31, 35, 0.8));
}

.user-basic-info {
  position: relative;
  padding: 0 32px 32px;
  margin-top: -60px;
  display: flex;
  gap: 24px;
  align-items: flex-end;
}

.avatar-section {
  position: relative;
  flex-shrink: 0;
}

.user-avatar {
  width: 120px;
  height: 120px;
  border: 4px solid rgba(31, 31, 35, 0.9);
  background: rgba(31, 31, 35, 0.9);
}

.edit-avatar-btn {
  position: absolute;
  bottom: 8px;
  right: 8px;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  padding: 0;
  background: rgba(255, 107, 53, 0.9);
  border: none;
  color: white;
}

.user-info {
  flex: 1;
  margin-bottom: 8px;
}

.user-name-section {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.user-name {
  font-size: 28px;
  font-weight: 700;
  margin: 0;
  background: linear-gradient(45deg, #FF6B35, #FF9800);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.level-tag {
  font-weight: 600;
}

.user-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.username {
  color: #FF6B35;
  font-weight: 600;
}

.user-bio {
  font-size: 16px;
  line-height: 1.5;
  margin-bottom: 16px;
  color: rgba(255, 255, 255, 0.8);
}

.user-stats {
  display: flex;
  gap: 32px;
}

.stat-item {
  text-align: center;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-2px);
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #FF6B35;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.action-buttons {
  flex-shrink: 0;
  margin-bottom: 8px;
}

.follow-btn {
  background: linear-gradient(45deg, #FF6B35, #FF9800);
  border: none;
  font-weight: 600;
}

.message-btn,
.edit-btn,
.settings-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 107, 53, 0.2);
  color: #FFFFFF;
}

.content-tabs-section {
  margin-bottom: 24px;
  background: rgba(31, 31, 35, 0.8);
  border-radius: 12px;
  padding: 16px 24px;
  border: 1px solid rgba(255, 107, 53, 0.2);
}

.profile-tabs {
  --n-tab-text-color-active: #FF6B35;
  --n-bar-color: #FF6B35;
}

.content-area {
  min-height: 400px;
}

.waterfall-container {
  display: flex;
  gap: 16px;
}

.waterfall-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.post-card-item {
  cursor: pointer;
  transition: transform 0.3s ease;
}

.post-card-item:hover {
  transform: translateY(-4px);
}

.achievements-grid {
  padding: 16px 0;
}

.achievement-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  text-align: center;
  padding: 24px 16px;
}

.achievement-card.unlocked {
  background: rgba(255, 107, 53, 0.1);
  border-color: rgba(255, 107, 53, 0.3);
}

.achievement-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 32px rgba(255, 107, 53, 0.2);
}

.achievement-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.achievement-name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #FFFFFF;
}

.achievement-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 12px;
}

.achievement-progress {
  margin-top: 12px;
}

.progress-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 4px;
  display: block;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-basic-info {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 0 16px 24px;
  }
  
  .user-stats {
    justify-content: center;
  }
  
  .waterfall-container {
    flex-direction: column;
  }
}
</style>


