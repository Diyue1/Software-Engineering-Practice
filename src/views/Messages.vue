<template>
  <div class="messages-container">
    <!-- 消息头部 -->
    <div class="messages-header">
      <h1 class="messages-title">私信</h1>
      <div class="header-actions">
        <n-button @click="startNewChat" type="primary">
          <template #icon>
            <n-icon><CreateIcon /></n-icon>
          </template>
          发起对话
        </n-button>
      </div>
    </div>

    <div class="messages-content">
      <!-- 对话列表 -->
      <div class="conversations-sidebar">
        <div class="sidebar-header">
          <h3>对话列表</h3>
          <n-badge :value="unreadCount" v-if="unreadCount > 0" type="error">
          </n-badge>
        </div>
        
        <div class="conversations-list">
          <div
            v-for="conversation in conversations"
            :key="conversation.id"
            class="conversation-item"
            :class="{ active: selectedConversation?.id === conversation.id }"
            @click="selectConversation(conversation)"
          >
            <div class="conversation-avatar">
              <img
                :src="getOtherUser(conversation)?.avatar"
                :alt="getOtherUser(conversation)?.nickname"
                @error="handleAvatarError"
              />
            </div>
            <div class="conversation-info">
              <div class="conversation-name">
                {{ getOtherUser(conversation)?.nickname || '未知用户' }}
              </div>
              <div class="conversation-preview">
                {{ conversation.lastMessage?.content || '暂无消息' }}
              </div>
            </div>
            <div class="conversation-meta">
              <div class="conversation-time">
                {{ formatTime(conversation.lastMessage?.createdAt || conversation.updatedAt) }}
              </div>
              <n-badge
                v-if="conversation.unreadCount > 0"
                :value="conversation.unreadCount"
                type="error"
                size="small"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 聊天窗口 -->
      <div class="chat-window">
        <div v-if="!selectedConversation" class="no-conversation">
          <div class="no-conversation-icon">💬</div>
          <div class="no-conversation-text">选择一个对话开始聊天</div>
        </div>

        <div v-else class="chat-container">
          <!-- 聊天头部 -->
          <div class="chat-header">
            <div class="chat-user-info">
              <img
                :src="getOtherUser(selectedConversation)?.avatar"
                :alt="getOtherUser(selectedConversation)?.nickname"
                class="chat-user-avatar"
                @error="handleAvatarError"
              />
              <div class="chat-user-details">
                <div class="chat-user-name">
                  {{ getOtherUser(selectedConversation)?.nickname || '未知用户' }}
                </div>
                <div class="chat-user-status">
                  {{ getOtherUser(selectedConversation)?.isOnline ? '在线' : '离线' }}
                </div>
              </div>
            </div>
            <div class="chat-actions">
              <n-button size="small" @click="viewProfile">
                <template #icon>
                  <n-icon><PersonIcon /></n-icon>
                </template>
                查看资料
              </n-button>
            </div>
          </div>

          <!-- 消息列表 -->
          <div class="messages-list" ref="messagesListRef">
            <div
              v-for="message in messages"
              :key="message.id"
              class="message-item"
              :class="{ 'own-message': message.senderId === currentUser?.id }"
            >
              <div class="message-content">
                <div class="message-text">{{ message.content }}</div>
                <div class="message-time">{{ formatTime(message.createdAt) }}</div>
                <div v-if="message.isRead && message.senderId === currentUser?.id" class="message-status">
                  已读
                </div>
              </div>
            </div>
          </div>

          <!-- 消息输入 -->
          <div class="message-input">
            <n-input
              v-model:value="newMessage"
              placeholder="输入消息..."
              @keyup.enter="sendMessage"
              :disabled="!currentUser"
            />
            <n-button
              type="primary"
              @click="sendMessage"
              :disabled="!newMessage.trim() || !currentUser"
            >
              <template #icon>
                <n-icon><SendIcon /></n-icon>
              </template>
              发送
            </n-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 发起新对话模态框 -->
    <n-modal v-model:show="showNewChatModal" preset="card" title="发起新对话" size="medium">
      <div class="new-chat-form">
        <n-form-item label="选择用户">
          <n-select
            v-model:value="selectedUserId"
            :options="userOptions"
            placeholder="搜索用户..."
            filterable
            clearable
          />
        </n-form-item>
        <div class="form-actions">
          <n-button @click="showNewChatModal = false">取消</n-button>
          <n-button type="primary" @click="createNewChat" :disabled="!selectedUserId">
            开始对话
          </n-button>
        </div>
      </div>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, nextTick, watch } from 'vue'
import { useMessage } from 'naive-ui'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { db, type Conversation, type Message } from '@/utils/database'
import { PlaceholderImages } from '@/utils/imageGenerator'
import {
  CreateOutline as CreateIcon,
  PersonOutline as PersonIcon,
  SendOutline as SendIcon
} from '@vicons/ionicons5'

const message = useMessage()
const userStore = useUserStore()
const router = useRouter()

const currentUser = computed(() => userStore.currentUser)
const conversations = ref<Conversation[]>([])
const selectedConversation = ref<Conversation | null>(null)
const messages = ref<Message[]>([])
const newMessage = ref('')
const unreadCount = ref(0)
const showNewChatModal = ref(false)
const selectedUserId = ref<number | null>(null)
const messagesListRef = ref<HTMLElement>()

// 用户选项
const userOptions = computed(() => {
  const users = db.getUsers()
  return users
    .filter(user => user.id !== currentUser.value?.id)
    .map(user => ({
      label: user.nickname,
      value: user.id
    }))
})

// 加载对话列表
const loadConversations = () => {
  if (!currentUser.value) return
  
  conversations.value = db.getConversations(currentUser.value.id)
  unreadCount.value = db.getUnreadCount(currentUser.value.id)
}

// 选择对话
const selectConversation = (conversation: Conversation) => {
  selectedConversation.value = conversation
  
  if (!currentUser.value) return
  
  // 加载消息
  const otherUserId = conversation.participants.find(id => id !== currentUser.value!.id)
  if (otherUserId) {
    messages.value = db.getMessagesBetweenUsers(currentUser.value.id, otherUserId)
    
    // 标记消息为已读
    db.markUserMessagesAsRead(currentUser.value.id, otherUserId)
    db.clearConversationUnread(conversation.id)
    
    // 更新未读数量
    unreadCount.value = db.getUnreadCount(currentUser.value.id)
  }
  
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
}

// 发送消息
const sendMessage = () => {
  if (!newMessage.value.trim() || !currentUser.value || !selectedConversation.value) return
  
  const otherUserId = selectedConversation.value.participants.find(id => id !== currentUser.value!.id)
  if (!otherUserId) return
  
  const sentMessage = db.sendMessage(
    currentUser.value.id,
    otherUserId,
    newMessage.value.trim()
  )
  
  messages.value.push(sentMessage)
  newMessage.value = ''
  
  // 更新对话列表
  loadConversations()
  
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
  
  message.success('消息发送成功')
}

// 滚动到底部
const scrollToBottom = () => {
  if (messagesListRef.value) {
    messagesListRef.value.scrollTop = messagesListRef.value.scrollHeight
  }
}

// 获取对话中的另一个用户
const getOtherUser = (conversation: Conversation) => {
  if (!currentUser.value) return null
  
  const otherUserId = conversation.participants.find(id => id !== currentUser.value!.id)
  return otherUserId ? db.getUserById(otherUserId) : null
}

// 格式化时间
const formatTime = (dateString: string) => {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now.getTime() - date.getTime()
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffHours / 24)
  
  if (diffHours < 1) return '刚刚'
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 7) return `${diffDays}天前`
  return date.toLocaleDateString()
}

// 发起新对话
const startNewChat = () => {
  showNewChatModal.value = true
}

// 创建新对话
const createNewChat = () => {
  if (!selectedUserId.value || !currentUser.value) return
  
  // 检查是否已存在对话
  const existingConversation = conversations.value.find(conv => 
    conv.participants.includes(selectedUserId.value!)
  )
  
  if (existingConversation) {
    selectConversation(existingConversation)
  } else {
    // 创建新对话
    const newMessage = db.sendMessage(
      currentUser.value.id,
      selectedUserId.value,
      '你好！'
    )
    
    // 重新加载对话列表
    loadConversations()
    
    // 选择新对话
    const newConversation = conversations.value.find(conv => 
      conv.participants.includes(selectedUserId.value!)
    )
    if (newConversation) {
      selectConversation(newConversation)
    }
  }
  
  showNewChatModal.value = false
  selectedUserId.value = null
}

// 查看用户资料
const viewProfile = () => {
  if (!selectedConversation.value || !currentUser.value) return
  
  const otherUserId = selectedConversation.value.participants.find(id => id !== currentUser.value!.id)
  if (otherUserId) {
    router.push(`/profile/${otherUserId}`)
  }
}

// 头像错误处理
const handleAvatarError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = PlaceholderImages.avatar('U', 40)
}

// 监听消息变化，自动滚动
watch(messages, () => {
  nextTick(() => {
    scrollToBottom()
  })
}, { deep: true })

onMounted(() => {
  if (currentUser.value) {
    loadConversations()
  }
})
</script>

<style scoped>
.messages-container {
  height: 100vh;
  background: var(--interknot-gradient-bg);
  display: flex;
  flex-direction: column;
}

.messages-header {
  background: var(--interknot-bg-overlay);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--interknot-border-primary);
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.messages-title {
  font-size: 24px;
  font-weight: 700;
  background: var(--interknot-gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.messages-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.conversations-sidebar {
  width: 300px;
  background: var(--interknot-bg-card);
  border-right: 1px solid var(--interknot-border-primary);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 16px;
  border-bottom: 1px solid var(--interknot-border-secondary);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sidebar-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--interknot-text-primary);
  margin: 0;
}

.conversations-list {
  flex: 1;
  overflow-y: auto;
}

.conversation-item {
  padding: 12px 16px;
  border-bottom: 1px solid var(--interknot-border-secondary);
  cursor: pointer;
  transition: all var(--interknot-transition-fast);
  display: flex;
  align-items: center;
  gap: 12px;
}

.conversation-item:hover {
  background: var(--interknot-primary-lighter);
}

.conversation-item.active {
  background: var(--interknot-primary-light);
  border-left: 3px solid var(--interknot-primary);
}

.conversation-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--interknot-border-primary);
}

.conversation-info {
  flex: 1;
  min-width: 0;
}

.conversation-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--interknot-text-primary);
  margin-bottom: 2px;
}

.conversation-preview {
  font-size: 12px;
  color: var(--interknot-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conversation-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.conversation-time {
  font-size: 10px;
  color: var(--interknot-text-tertiary);
}

.chat-window {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: var(--interknot-bg-card);
}

.no-conversation {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--interknot-text-tertiary);
}

.no-conversation-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.no-conversation-text {
  font-size: 16px;
}

.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chat-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--interknot-border-secondary);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--interknot-border-primary);
}

.chat-user-details {
  display: flex;
  flex-direction: column;
}

.chat-user-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--interknot-text-primary);
}

.chat-user-status {
  font-size: 12px;
  color: var(--interknot-text-tertiary);
}

.chat-actions {
  display: flex;
  gap: 8px;
}

.messages-list {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  display: flex;
  justify-content: flex-start;
}

.message-item.own-message {
  justify-content: flex-end;
}

.message-content {
  max-width: 70%;
  background: var(--interknot-bg-glass);
  border: 1px solid var(--interknot-border-secondary);
  border-radius: var(--interknot-radius-md);
  padding: 8px 12px;
  position: relative;
}

.message-item.own-message .message-content {
  background: var(--interknot-primary-light);
  border-color: var(--interknot-border-hover);
}

.message-text {
  font-size: 14px;
  color: var(--interknot-text-primary);
  line-height: 1.4;
  margin-bottom: 4px;
}

.message-time {
  font-size: 10px;
  color: var(--interknot-text-tertiary);
}

.message-status {
  font-size: 10px;
  color: var(--interknot-primary);
  margin-top: 2px;
}

.message-input {
  padding: 16px 20px;
  border-top: 1px solid var(--interknot-border-secondary);
  display: flex;
  gap: 12px;
  align-items: center;
}

.message-input .n-input {
  flex: 1;
}

.new-chat-form {
  padding: 20px 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .conversations-sidebar {
    width: 100%;
    height: 200px;
    border-right: none;
    border-bottom: 1px solid var(--interknot-border-primary);
  }
  
  .messages-content {
    flex-direction: column;
  }
  
  .conversation-item {
    padding: 8px 12px;
  }
  
  .conversation-avatar img {
    width: 32px;
    height: 32px;
  }
  
  .conversation-name {
    font-size: 13px;
  }
  
  .conversation-preview {
    font-size: 11px;
  }
}
</style>