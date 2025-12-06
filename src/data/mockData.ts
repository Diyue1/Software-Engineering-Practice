// 校园论坛模拟数据
import { PlaceholderImages } from '@/utils/imageGenerator'

export interface User {
  id: number
  username: string
  nickname: string
  avatar: string
  email: string
  level: number
  exp: number
  followers: number
  following: number
  posts: number
  bio?: string
  badges?: string[]
  joinDate: string
  isVerified?: boolean
}

export interface Post {
  id: number
  title: string
  content: string
  authorId: number  // 改为authorId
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

// 校园话题数据
export const campusTopics = [
  { id: 1, name: '校园生活', icon: '🏫', count: 2341, color: '#FF6B35' },
  { id: 2, name: '学习经验', icon: '📚', count: 1987, color: '#4CAF50' },
  { id: 3, name: '美食推荐', icon: '🍜', count: 1756, color: '#FF9800' },
  { id: 4, name: '社团活动', icon: '🎭', count: 1543, color: '#9C27B0' },
  { id: 5, name: '考试攻略', icon: '📝', count: 1432, color: '#2196F3' },
  { id: 6, name: '实习求职', icon: '💼', count: 1321, color: '#607D8B' },
  { id: 7, name: '恋爱日常', icon: '💕', count: 1298, color: '#E91E63' },
  { id: 8, name: '旅行分享', icon: '✈️', count: 1167, color: '#00BCD4' },
  { id: 9, name: '科技数码', icon: '📱', count: 1089, color: '#795548' },
  { id: 10, name: '运动健身', icon: '🏃', count: 987, color: '#8BC34A' },
  { id: 11, name: '艺术创作', icon: '🎨', count: 876, color: '#FF5722' },
  { id: 12, name: '宿舍生活', icon: '🏠', count: 765, color: '#673AB7' }
]

// 用户数据
export const mockUsers: User[] = [
  {
    id: 1,
    username: 'campus_explorer',
    nickname: '校园探索者',
    avatar: PlaceholderImages.avatar('探', 80),
    email: 'explorer@campus.edu',
    level: 15,
    exp: 2580,
    followers: 1284,
    following: 389,
    posts: 142,
    bio: '热爱分享校园生活的大学生 🎓 | 摄影爱好者 📸',
    badges: ['活跃用户', '优质内容创作者', '摄影达人'],
    joinDate: '2023-09-01',
    isVerified: true
  },
  {
    id: 2,
    username: 'study_master',
    nickname: '学霸小王',
    avatar: PlaceholderImages.avatar('王', 80),
    email: 'studymaster@campus.edu',
    level: 18,
    exp: 3240,
    followers: 2156,
    following: 156,
    posts: 89,
    bio: '计算机系大三学生 💻 | 算法竞赛爱好者 🏆',
    badges: ['学习达人', '算法高手', '优秀回答者'],
    joinDate: '2023-08-15',
    isVerified: true
  },
  {
    id: 3,
    username: 'photo_artist',
    nickname: '摄影达人',
    avatar: PlaceholderImages.avatar('摄', 80),
    email: 'photographer@campus.edu',
    level: 12,
    exp: 1890,
    followers: 987,
    following: 234,
    posts: 156,
    bio: '用镜头记录校园美好时光 📷 | 视觉传达专业',
    badges: ['摄影师', '视觉艺术家'],
    joinDate: '2023-10-01'
  },
  {
    id: 4,
    username: 'sports_hero',
    nickname: '运动健将',
    avatar: PlaceholderImages.avatar('运', 80),
    email: 'sports@campus.edu',
    level: 14,
    exp: 2100,
    followers: 756,
    following: 189,
    posts: 67,
    bio: '篮球队队长 🏀 | 健身教练 💪 | 体育系',
    badges: ['运动达人', '健身教练'],
    joinDate: '2023-09-20'
  },
  {
    id: 5,
    username: 'art_soul',
    nickname: '文艺青年',
    avatar: PlaceholderImages.avatar('文', 80),
    email: 'artist@campus.edu',
    level: 11,
    exp: 1650,
    followers: 543,
    following: 298,
    posts: 134,
    bio: '中文系学生 📖 | 诗歌爱好者 ✍️ | 文学社社长',
    badges: ['文学爱好者', '诗人'],
    joinDate: '2023-09-10'
  }
]

// 帖子内容模板
export const postTemplates = [
  {
    topics: ['校园生活'],
    titles: [
      '今天的校园真的太美了！',
      '分享一下我的校园日常',
      '校园里的小确幸时刻',
      '遇到了超可爱的校园猫咪',
      '图书馆学习的一天',
      '食堂新菜品试吃报告'
    ],
    contents: [
      '今天路过梧桐大道，秋叶正黄，阳光透过叶子洒在地上，真的太治愈了！忍不住拍了好多照片分享给大家。',
      '又是充实的一天！早上去图书馆占座，中午和室友一起吃饭，下午上课，晚上参加社团活动。大学生活真的很精彩！',
      '在校园里发现了一只超可爱的橘猫，它好像已经成了这里的"校园明星"，每天都有同学给它喂食。',
      '食堂今天推出了新菜品，味道还不错！价格也很亲民，推荐给大家试试。',
      '图书馆的学习氛围真的很棒，看到大家都在认真学习，自己也更有动力了。'
    ]
  },
  {
    topics: ['学习经验'],
    titles: [
      '期末复习攻略分享',
      '如何高效记笔记？',
      '我的时间管理方法',
      '推荐几个学习APP',
      '考研经验分享',
      '英语学习心得'
    ],
    contents: [
      '马上就要期末考试了，分享一下我的复习方法：1.制定详细的复习计划 2.整理知识框架 3.多做真题练习。',
      '好的笔记方法可以大大提高学习效率！我推荐使用康奈尔笔记法，既能记录要点，又能及时复习。',
      '时间管理对大学生来说真的很重要，我用番茄工作法+待办清单的组合，效果很不错。',
      '分享几个我常用的学习APP：Forest专注学习、Anki记忆卡片、Notion笔记整理。',
      '作为一个成功上岸的学长，想和大家分享一些考研的心得体会和备考经验。'
    ]
  },
  {
    topics: ['美食推荐'],
    titles: [
      '校园周边美食探店',
      '深夜食堂推荐',
      '自制宿舍小食谱',
      '食堂隐藏菜单发现',
      '约会餐厅推荐',
      '减脂餐搭配分享'
    ],
    contents: [
      '最近发现了学校附近一家超好吃的小店，环境很棒，价格也不贵，强烈推荐给大家！',
      '熬夜学习的时候总想吃点什么，推荐几家24小时营业的美食店，拯救你的深夜饥饿。',
      '在宿舍也能做出美味的小食！只需要简单的工具和食材，分享几个超简单的食谱。',
      '食堂阿姨告诉我的隐藏菜单，味道绝了！而且价格还便宜，赶紧去试试。',
      '整理了几家适合情侣约会的餐厅，环境浪漫，菜品精致，记得提前预约哦。'
    ]
  }
]

// 生成随机帖子数据
export function generateMockPosts(count: number, startId: number = 1): Post[] {
  const posts: Post[] = []
  
  for (let i = 0; i < count; i++) {
    const id = startId + i
    const author = mockUsers[Math.floor(Math.random() * mockUsers.length)]
    const topic = campusTopics[Math.floor(Math.random() * campusTopics.length)]
    const template = postTemplates.find(t => t.topics.includes(topic.name)) || postTemplates[0]
    
    const title = template.titles[Math.floor(Math.random() * template.titles.length)]
    const content = template.contents[Math.floor(Math.random() * template.contents.length)]
    
    const hasImages = Math.random() > 0.4
    const imageCount = hasImages ? Math.floor(Math.random() * 4) + 1 : 0
    
    posts.push({
      id,
      title: `${title} #${id}`,
      content,
      authorId: author.id, // 使用authorId而不是author对象
      topic: topic.name,
      images: Array.from({ length: imageCount }, (_, idx) => ({
        id: idx + 1,
        url: PlaceholderImages.postCover(id, topic.name, 400, 300 + Math.floor(Math.random() * 200)),
        width: 400,
        height: 300 + Math.floor(Math.random() * 200)
      })),
      likes: Math.floor(Math.random() * 500) + 10,
      comments: Math.floor(Math.random() * 100) + 1,
      shares: Math.floor(Math.random() * 50),
      views: Math.floor(Math.random() * 1000) + 50,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      isHot: Math.random() > 0.8,
      isTop: Math.random() > 0.95,
      tags: Math.random() > 0.5 ? ['原创', '精华'] : undefined,
      likedBy: [],
      collectedBy: []
    })
  }
  
  return posts
}

// 生成评论数据
export function generateComments(postId: number, count: number = 5) {
  const comments = []
  
  for (let i = 0; i < count; i++) {
    const author = mockUsers[Math.floor(Math.random() * mockUsers.length)]
    const commentTexts = [
      '写得很好！很有帮助 👍',
      '同感！我也有类似的经历',
      '感谢分享，学到了很多',
      '照片拍得真不错！',
      '这个地方我也去过，确实很棒',
      '有同样的想法，支持楼主',
      '很实用的经验，收藏了',
      '期待更多这样的内容'
    ]
    
    comments.push({
      id: i + 1,
      author,
      content: commentTexts[Math.floor(Math.random() * commentTexts.length)],
      likes: Math.floor(Math.random() * 20),
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      replies: Math.random() > 0.7 ? [{
        id: 1,
        author: mockUsers[Math.floor(Math.random() * mockUsers.length)],
        content: '同意你的观点！',
        createdAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString()
      }] : []
    })
  }
  
  return comments
}

// 通知数据
export const mockNotifications = [
  {
    id: 1,
    type: 'like',
    user: '学霸小王',
    avatar: PlaceholderImages.avatar('王', 40),
    action: '点赞了你的帖子',
    target: '《校园生活分享》',
    read: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    type: 'comment',
    user: '摄影达人',
    avatar: PlaceholderImages.avatar('摄', 40),
    action: '评论了你的帖子',
    target: '《美食推荐指南》',
    read: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    type: 'follow',
    user: '运动健将',
    avatar: PlaceholderImages.avatar('运', 40),
    action: '关注了你',
    target: '',
    read: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 4,
    type: 'system',
    user: '系统通知',
    avatar: PlaceholderImages.avatar('系', 40),
    action: '你的帖子被推荐到首页',
    target: '《期末复习攻略》',
    read: false,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
  }
]

// 成就数据
export const achievements = [
  {
    id: 1,
    name: '新手上路',
    description: '发布第一篇帖子',
    icon: '🎯',
    unlocked: true,
    progress: 100,
    current: 1,
    target: 1,
    reward: '经验值 +10'
  },
  {
    id: 2,
    name: '人气王',
    description: '获得100个点赞',
    icon: '❤️',
    unlocked: false,
    progress: 65,
    current: 65,
    target: 100,
    reward: '称号：人气王'
  },
  {
    id: 3,
    name: '社交达人',
    description: '关注50个用户',
    icon: '👥',
    unlocked: false,
    progress: 30,
    current: 15,
    target: 50,
    reward: '经验值 +50'
  },
  {
    id: 4,
    name: '内容创作者',
    description: '发布10篇原创帖子',
    icon: '✍️',
    unlocked: true,
    progress: 100,
    current: 12,
    target: 10,
    reward: '徽章：创作者'
  },
  {
    id: 5,
    name: '活跃用户',
    description: '连续登录7天',
    icon: '📅',
    unlocked: true,
    progress: 100,
    current: 7,
    target: 7,
    reward: '经验值 +30'
  },
  {
    id: 6,
    name: '学习达人',
    description: '在学习经验话题发布5篇帖子',
    icon: '📚',
    unlocked: false,
    progress: 60,
    current: 3,
    target: 5,
    reward: '称号：学习达人'
  }
]

