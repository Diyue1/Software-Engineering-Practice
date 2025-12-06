import { PlaceholderImages } from './imageGenerator'

// 本地存储管理系统 - 模拟数据库功能

export interface User {
  id: number
  username: string
  nickname: string
  email: string
  password: string
  avatar: string
  level: number
  exp: number
  followers: number
  following: number
  posts: number
  bio?: string
  badges?: string[]
  joinDate: string
  isVerified?: boolean
  followingList?: number[]
  followersList?: number[]
}

export interface Post {
  id: number
  title: string
  content: string
  authorId: number
  topic: string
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

export interface Comment {
  id: number
  postId: number
  authorId: number
  content: string
  likes: number
  createdAt: string
  parentId?: number
  replies?: Comment[]
}

export interface Message {
  id: number
  senderId: number
  receiverId: number
  content: string
  type: 'text' | 'image' | 'file'
  isRead: boolean
  createdAt: string
  updatedAt: string
  replyTo?: number // 回复的消息ID
  attachments?: Array<{
    id: number
    url: string
    name: string
    size: number
    type: string
  }>
}

export interface Conversation {
  id: number
  participants: number[] // 参与者ID列表
  lastMessage?: Message
  unreadCount: number
  createdAt: string
  updatedAt: string
}

export interface Notification {
  id: number
  userId: number
  type: 'like' | 'comment' | 'follow' | 'system'
  fromUserId?: number
  postId?: number
  content: string
  read: boolean
  createdAt: string
}

class LocalDatabase {
  private readonly STORAGE_KEYS = {
    USERS: 'campus_forum_users',
    POSTS: 'campus_forum_posts',
    COMMENTS: 'campus_forum_comments',
    NOTIFICATIONS: 'campus_forum_notifications',
    MESSAGES: 'campus_forum_messages',
    CONVERSATIONS: 'campus_forum_conversations',
    CURRENT_USER: 'campus_forum_current_user',
    POST_ID_COUNTER: 'campus_forum_post_counter',
    USER_ID_COUNTER: 'campus_forum_user_counter',
    MESSAGE_COUNTER: 'campus_forum_message_counter',
    CONVERSATION_COUNTER: 'campus_forum_conversation_counter'
  }

  // 用户管理
  getUsers(): User[] {
    const users = localStorage.getItem(this.STORAGE_KEYS.USERS)
    return users ? JSON.parse(users) : []
  }

  saveUsers(users: User[]): void {
    localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(users))
  }

  getUserById(id: number): User | null {
    const users = this.getUsers()
    return users.find(user => user.id === id) || null
  }

  getUserByUsername(username: string): User | null {
    const users = this.getUsers()
    return users.find(user => user.username === username) || null
  }

  createUser(userData: Omit<User, 'id' | 'joinDate' | 'level' | 'exp' | 'followers' | 'following' | 'posts'>): User {
    const users = this.getUsers()
    const counter = this.getCounter('USER_ID_COUNTER')
    
    const newUser: User = {
      ...userData,
      id: counter,
      level: 1,
      exp: 0,
      followers: 0,
      following: 0,
      posts: 0,
      joinDate: new Date().toISOString(),
      followingList: [],
      followersList: []
    }

    users.push(newUser)
    this.saveUsers(users)
    this.incrementCounter('USER_ID_COUNTER')
    
    return newUser
  }

  updateUser(id: number, updates: Partial<User>): User | null {
    const users = this.getUsers()
    const userIndex = users.findIndex(user => user.id === id)
    
    if (userIndex === -1) return null
    
    users[userIndex] = { ...users[userIndex], ...updates }
    this.saveUsers(users)
    
    return users[userIndex]
  }

  // 帖子管理
  getPosts(): Post[] {
    const posts = localStorage.getItem(this.STORAGE_KEYS.POSTS)
    return posts ? JSON.parse(posts) : []
  }

  savePosts(posts: Post[]): void {
    localStorage.setItem(this.STORAGE_KEYS.POSTS, JSON.stringify(posts))
  }

  getPostById(id: number): Post | null {
    const posts = this.getPosts()
    return posts.find(post => post.id === id) || null
  }

  createPost(postData: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'likes' | 'comments' | 'shares' | 'views'>): Post {
    const posts = this.getPosts()
    const counter = this.getCounter('POST_ID_COUNTER')
    
    const newPost: Post = {
      ...postData,
      id: counter,
      likes: 0,
      comments: 0,
      shares: 0,
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likedBy: [],
      collectedBy: []
    }

    posts.unshift(newPost)
    this.savePosts(posts)
    this.incrementCounter('POST_ID_COUNTER')
    
    // 更新用户帖子数量
    this.incrementUserPosts(postData.authorId)
    
    return newPost
  }

  updatePost(id: number, updates: Partial<Post>): Post | null {
    const posts = this.getPosts()
    const postIndex = posts.findIndex(post => post.id === id)
    
    if (postIndex === -1) return null
    
    posts[postIndex] = { 
      ...posts[postIndex], 
      ...updates, 
      updatedAt: new Date().toISOString() 
    }
    this.savePosts(posts)
    
    return posts[postIndex]
  }

  deletePost(id: number): boolean {
    const posts = this.getPosts()
    const postIndex = posts.findIndex(post => post.id === id)
    
    if (postIndex === -1) return false
    
    const post = posts[postIndex]
    posts.splice(postIndex, 1)
    this.savePosts(posts)
    
    // 更新用户帖子数量
    this.decrementUserPosts(post.authorId)
    
    return true
  }

  // 搜索功能
  searchPosts(query: string, filters?: {
    topic?: string
    authorId?: number
    hasImages?: boolean
    isHot?: boolean
    sortBy?: 'latest' | 'likes' | 'comments' | 'views'
  }): Post[] {
    let posts = this.getPosts()
    
    // 文本搜索
    if (query.trim()) {
      const searchTerm = query.toLowerCase()
      posts = posts.filter(post => 
        post.title.toLowerCase().includes(searchTerm) ||
        post.content.toLowerCase().includes(searchTerm) ||
        post.topic.toLowerCase().includes(searchTerm) ||
        post.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
      )
    }
    
    // 应用筛选
    if (filters) {
      if (filters.topic) {
        posts = posts.filter(post => post.topic === filters.topic)
      }
      
      if (filters.authorId) {
        posts = posts.filter(post => post.authorId === filters.authorId)
      }
      
      if (filters.hasImages) {
        posts = posts.filter(post => post.images && post.images.length > 0)
      }
      
      if (filters.isHot) {
        posts = posts.filter(post => post.isHot)
      }
      
      // 排序
      switch (filters.sortBy) {
        case 'likes':
          posts.sort((a, b) => b.likes - a.likes)
          break
        case 'comments':
          posts.sort((a, b) => b.comments - a.comments)
          break
        case 'views':
          posts.sort((a, b) => b.views - a.views)
          break
        default:
          posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      }
    }
    
    return posts
  }

  // 点赞功能
  toggleLike(postId: number, userId: number): boolean {
    const post = this.getPostById(postId)
    if (!post) return false
    
    const likedBy = post.likedBy || []
    const isLiked = likedBy.includes(userId)
    
    if (isLiked) {
      post.likedBy = likedBy.filter(id => id !== userId)
      post.likes = Math.max(0, post.likes - 1)
    } else {
      post.likedBy = [...likedBy, userId]
      post.likes = post.likes + 1
    }
    
    this.updatePost(postId, post)
    return !isLiked
  }

  // 收藏功能
  toggleCollect(postId: number, userId: number): boolean {
    const post = this.getPostById(postId)
    if (!post) return false
    
    const collectedBy = post.collectedBy || []
    const isCollected = collectedBy.includes(userId)
    
    if (isCollected) {
      post.collectedBy = collectedBy.filter(id => id !== userId)
    } else {
      post.collectedBy = [...collectedBy, userId]
    }
    
    this.updatePost(postId, post)
    return !isCollected
  }

  // 关注功能
  toggleFollow(followerId: number, followingId: number): boolean {
    const follower = this.getUserById(followerId)
    const following = this.getUserById(followingId)
    
    if (!follower || !following) return false
    
    const followingList = follower.followingList || []
    const followersList = following.followersList || []
    
    const isFollowing = followingList.includes(followingId)
    
    if (isFollowing) {
      // 取消关注
      follower.followingList = followingList.filter(id => id !== followingId)
      follower.following = Math.max(0, follower.following - 1)
      
      following.followersList = followersList.filter(id => id !== followerId)
      following.followers = Math.max(0, following.followers - 1)
    } else {
      // 关注
      follower.followingList = [...followingList, followingId]
      follower.following = follower.following + 1
      
      following.followersList = [...followersList, followerId]
      following.followers = following.followers + 1
    }
    
    this.updateUser(followerId, follower)
    this.updateUser(followingId, following)
    
    return !isFollowing
  }

  // 当前用户管理
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(this.STORAGE_KEYS.CURRENT_USER)
    if (!userStr) return null
    
    const userData = JSON.parse(userStr)
    return this.getUserById(userData.id)
  }

  setCurrentUser(user: User | null): void {
    if (user) {
      localStorage.setItem(this.STORAGE_KEYS.CURRENT_USER, JSON.stringify({ id: user.id }))
    } else {
      localStorage.removeItem(this.STORAGE_KEYS.CURRENT_USER)
    }
  }

  // 登录验证
  login(username: string, password: string): User | null {
    const user = this.getUserByUsername(username)
    if (user && user.password === password) {
      this.setCurrentUser(user)
      return user
    }
    return null
  }

  // 注册
  register(userData: {
    username: string
    nickname: string
    email: string
    password: string
    avatar?: string
  }): User | null {
    // 检查用户名是否已存在
    if (this.getUserByUsername(userData.username)) {
      return null
    }
    
    const newUser = this.createUser({
      ...userData,
      avatar: userData.avatar || PlaceholderImages.avatar(userData.nickname[0], 80),
    })
    
    this.setCurrentUser(newUser)
    return newUser
  }

  // 登出
  logout(): void {
    this.setCurrentUser(null)
  }

  // 辅助方法
  private getCounter(key: keyof typeof this.STORAGE_KEYS): number {
    const counter = localStorage.getItem(this.STORAGE_KEYS[key])
    return counter ? parseInt(counter) : 1
  }

  private incrementCounter(key: keyof typeof this.STORAGE_KEYS): void {
    const current = this.getCounter(key)
    localStorage.setItem(this.STORAGE_KEYS[key], String(current + 1))
  }

  private incrementUserPosts(userId: number): void {
    const user = this.getUserById(userId)
    if (user) {
      this.updateUser(userId, { posts: user.posts + 1 })
    }
  }

  private decrementUserPosts(userId: number): void {
    const user = this.getUserById(userId)
    if (user) {
      this.updateUser(userId, { posts: Math.max(0, user.posts - 1) })
    }
  }

  // 初始化默认数据
  initializeDefaultData(): void {
    const users = this.getUsers()
    const posts = this.getPosts()
    
    if (users.length === 0) {
      // 创建默认用户
      const defaultUsers = [
        {
          username: 'admin',
          nickname: '管理员',
          email: 'admin@campus.edu',
          password: 'admin123',
          avatar: PlaceholderImages.avatar('管', 80),
          badges: ['管理员', '创始人']
        },
        {
          username: 'student001',
          nickname: '校园探索者',
          email: 'student001@campus.edu',
          password: '123456',
          avatar: PlaceholderImages.avatar('探', 80)
        }
      ]
      
      defaultUsers.forEach(userData => this.createUser(userData))
    }
    
    if (posts.length === 0) {
      // 创建一些默认帖子
      const defaultPosts = [
        {
          title: '欢迎来到校园绳网！',
          content: '这是我们全新的校园论坛，大家可以在这里分享学习经验、校园生活、美食推荐等各种内容。让我们一起打造一个温馨的校园社区！',
          authorId: 1,
          topic: '校园生活',
          tags: ['公告', '欢迎'],
          isTop: true
        },
        {
          title: '期末复习攻略分享',
          content: '马上就要期末考试了，我来分享一下我的复习经验。首先制定详细的复习计划，然后按照计划执行，最后进行模拟考试。这样复习效果会更好！',
          authorId: 2,
          topic: '学习经验',
          tags: ['学习', '考试', '攻略'],
          isHot: true
        },
        {
          title: '校园美食推荐',
          content: '今天发现了一家超好吃的餐厅，就在学校东门附近。他们家的招牌菜是红烧肉，味道真的很棒！推荐大家去试试。',
          authorId: 3,
          topic: '美食推荐',
          tags: ['美食', '推荐', '餐厅']
        },
        {
          title: '校园摄影作品分享',
          content: '今天在校园里拍了一些照片，夕阳西下的校园真的很美。分享给大家看看，希望大家喜欢！',
          authorId: 4,
          topic: '摄影分享',
          tags: ['摄影', '校园', '夕阳']
        },
        {
          title: '社团活动招募',
          content: '我们摄影社团正在招募新成员！无论你是摄影新手还是老手，都欢迎加入我们。我们会定期组织外拍活动，一起记录校园的美好时光。',
          authorId: 1,
          topic: '社团活动',
          tags: ['社团', '招募', '摄影']
        }
      ]
      
      defaultPosts.forEach(postData => this.createPost(postData))
    }
  }

  // 清空所有数据
  clearAllData(): void {
    Object.values(this.STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key)
    })
  }

  // ==================== 消息相关方法 ====================
  
  // 发送消息
  sendMessage(senderId: number, receiverId: number, content: string, type: 'text' | 'image' | 'file' = 'text', attachments?: Array<{url: string, name: string, size: number, type: string}>): Message {
    const messageId = this.getCounter('MESSAGE_COUNTER')
    const now = new Date().toISOString()
    
    const message: Message = {
      id: messageId,
      senderId,
      receiverId,
      content,
      type,
      isRead: false,
      createdAt: now,
      updatedAt: now,
      attachments: attachments?.map((att, index) => ({
        id: messageId * 100 + index,
        ...att
      }))
    }
    
    const messages = this.getMessages()
    messages.push(message)
    localStorage.setItem(this.STORAGE_KEYS.MESSAGES, JSON.stringify(messages))
    localStorage.setItem(this.STORAGE_KEYS.MESSAGE_COUNTER, (messageId + 1).toString())
    
    // 更新对话
    this.updateConversation(senderId, receiverId, message)
    
    return message
  }
  
  // 获取消息列表
  getMessages(): Message[] {
    const messages = localStorage.getItem(this.STORAGE_KEYS.MESSAGES)
    return messages ? JSON.parse(messages) : []
  }
  
  // 获取两个用户之间的消息
  getMessagesBetweenUsers(userId1: number, userId2: number): Message[] {
    const messages = this.getMessages()
    return messages.filter(msg => 
      (msg.senderId === userId1 && msg.receiverId === userId2) ||
      (msg.senderId === userId2 && msg.receiverId === userId1)
    ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }
  
  // 标记消息为已读
  markMessageAsRead(messageId: number): void {
    const messages = this.getMessages()
    const message = messages.find(msg => msg.id === messageId)
    if (message) {
      message.isRead = true
      message.updatedAt = new Date().toISOString()
      localStorage.setItem(this.STORAGE_KEYS.MESSAGES, JSON.stringify(messages))
    }
  }
  
  // 标记用户的所有消息为已读
  markUserMessagesAsRead(userId: number, otherUserId: number): void {
    const messages = this.getMessages()
    messages.forEach(msg => {
      if (msg.senderId === otherUserId && msg.receiverId === userId && !msg.isRead) {
        msg.isRead = true
        msg.updatedAt = new Date().toISOString()
      }
    })
    localStorage.setItem(this.STORAGE_KEYS.MESSAGES, JSON.stringify(messages))
  }
  
  // ==================== 对话相关方法 ====================
  
  // 获取对话列表
  getConversations(userId: number): Conversation[] {
    const conversations = localStorage.getItem(this.STORAGE_KEYS.CONVERSATIONS)
    const allConversations: Conversation[] = conversations ? JSON.parse(conversations) : []
    
    return allConversations.filter(conv => conv.participants.includes(userId))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }
  
  // 更新或创建对话
  private updateConversation(senderId: number, receiverId: number, message: Message): void {
    const conversations = localStorage.getItem(this.STORAGE_KEYS.CONVERSATIONS)
    const allConversations: Conversation[] = conversations ? JSON.parse(conversations) : []
    
    // 查找现有对话
    let conversation = allConversations.find(conv => 
      conv.participants.includes(senderId) && conv.participants.includes(receiverId)
    )
    
    if (conversation) {
      // 更新现有对话
      conversation.lastMessage = message
      conversation.updatedAt = new Date().toISOString()
      if (message.receiverId === receiverId) {
        conversation.unreadCount++
      }
    } else {
      // 创建新对话
      const conversationId = this.getCounter('CONVERSATION_COUNTER')
      conversation = {
        id: conversationId,
        participants: [senderId, receiverId],
        lastMessage: message,
        unreadCount: message.receiverId === receiverId ? 1 : 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      allConversations.push(conversation)
      localStorage.setItem(this.STORAGE_KEYS.CONVERSATION_COUNTER, (conversationId + 1).toString())
    }
    
    localStorage.setItem(this.STORAGE_KEYS.CONVERSATIONS, JSON.stringify(allConversations))
  }
  
  // 获取对话的未读消息数量
  getUnreadCount(userId: number): number {
    const conversations = this.getConversations(userId)
    return conversations.reduce((total, conv) => total + conv.unreadCount, 0)
  }
  
  // 清空对话的未读数量
  clearConversationUnread(conversationId: number): void {
    const conversations = localStorage.getItem(this.STORAGE_KEYS.CONVERSATIONS)
    const allConversations: Conversation[] = conversations ? JSON.parse(conversations) : []
    
    const conversation = allConversations.find(conv => conv.id === conversationId)
    if (conversation) {
      conversation.unreadCount = 0
      localStorage.setItem(this.STORAGE_KEYS.CONVERSATIONS, JSON.stringify(allConversations))
    }
  }

  // ==================== 关注功能 ====================
  
  // 关注用户
  followUser(followerId: number, followingId: number): boolean {
    const users = this.getUsers()
    const follower = users.find(u => u.id === followerId)
    const following = users.find(u => u.id === followingId)
    
    if (!follower || !following) return false
    
    // 检查是否已经关注
    if (follower.followingList?.includes(followingId)) return false
    
    // 添加关注关系
    if (!follower.followingList) follower.followingList = []
    if (!following.followersList) following.followersList = []
    
    follower.followingList.push(followingId)
    following.followersList.push(followerId)
    
    // 更新关注数量
    follower.following++
    following.followers++
    
    this.saveUsers(users)
    
    // 创建关注通知
    this.createNotification({
      userId: followingId,
      type: 'follow',
      title: '新关注者',
      content: `${follower.nickname} 关注了您`,
      read: false,
      createdAt: new Date().toISOString()
    })
    
    return true
  }
  
  // 取消关注
  unfollowUser(followerId: number, followingId: number): boolean {
    const users = this.getUsers()
    const follower = users.find(u => u.id === followerId)
    const following = users.find(u => u.id === followingId)
    
    if (!follower || !following) return false
    
    // 检查是否已经关注
    if (!follower.followingList?.includes(followingId)) return false
    
    // 移除关注关系
    follower.followingList = follower.followingList.filter(id => id !== followingId)
    following.followersList = following.followersList.filter(id => id !== followerId)
    
    // 更新关注数量
    follower.following--
    following.followers--
    
    this.saveUsers(users)
    return true
  }
  
  // 检查是否已关注
  isFollowing(followerId: number, followingId: number): boolean {
    const user = this.getUserById(followerId)
    return user?.followingList?.includes(followingId) || false
  }
  
  // 获取关注列表
  getFollowingList(userId: number): User[] {
    const user = this.getUserById(userId)
    if (!user?.followingList) return []
    
    return user.followingList.map(id => this.getUserById(id)).filter(Boolean) as User[]
  }
  
  // 获取粉丝列表
  getFollowersList(userId: number): User[] {
    const user = this.getUserById(userId)
    if (!user?.followersList) return []
    
    return user.followersList.map(id => this.getUserById(id)).filter(Boolean) as User[]
  }
  
  // 获取互相关注的用户
  getMutualFollows(userId: number): User[] {
    const user = this.getUserById(userId)
    if (!user?.followingList) return []
    
    return user.followingList.filter(followingId => {
      const followingUser = this.getUserById(followingId)
      return followingUser?.followingList?.includes(userId)
    }).map(id => this.getUserById(id)).filter(Boolean) as User[]
  }
}

// 创建全局数据库实例
export const db = new LocalDatabase()

// 初始化默认数据
db.initializeDefaultData()
