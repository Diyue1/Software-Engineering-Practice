<template>
  <n-card class="filter-panel">
    <template #header>
      <div class="filter-header">
        <n-icon size="20" color="#FF6B35">
          <FilterIcon />
        </n-icon>
        <span class="filter-title">筛选器</span>
        <n-button
          text
          size="small"
          @click="resetFilters"
          class="reset-btn"
        >
          重置
        </n-button>
      </div>
    </template>

    <n-space vertical size="large">
      <!-- 内容类型 -->
      <div class="filter-section">
        <div class="section-title">内容类型</div>
        <n-checkbox-group v-model:value="filters.contentTypes">
          <n-space vertical>
            <n-checkbox value="all" label="全部" />
            <n-checkbox value="text" label="纯文字" />
            <n-checkbox value="image" label="图片" />
            <n-checkbox value="video" label="视频" />
          </n-space>
        </n-checkbox-group>
      </div>

      <!-- 话题分类 -->
      <div class="filter-section">
        <div class="section-title">话题分类</div>
        <div class="topic-grid">
          <n-tag
            v-for="topic in campusTopics"
            :key="topic.id"
            :type="filters.topics.includes(topic.name) ? 'primary' : 'default'"
            checkable
            :checked="filters.topics.includes(topic.name)"
            @update:checked="(checked) => toggleTopic(topic.name, checked)"
            class="topic-tag"
          >
            {{ topic.icon }} {{ topic.name }}
          </n-tag>
        </div>
      </div>

      <!-- 时间范围 -->
      <div class="filter-section">
        <div class="section-title">时间范围</div>
        <n-radio-group v-model:value="filters.timeRange">
          <n-space vertical>
            <n-radio value="all" label="全部时间" />
            <n-radio value="today" label="今天" />
            <n-radio value="week" label="本周" />
            <n-radio value="month" label="本月" />
            <n-radio value="custom" label="自定义" />
          </n-space>
        </n-radio-group>
        
        <div v-if="filters.timeRange === 'custom'" class="custom-time">
          <n-date-picker
            v-model:value="filters.customTimeRange"
            type="daterange"
            size="small"
            placeholder="选择时间范围"
          />
        </div>
      </div>

      <!-- 排序方式 -->
      <div class="filter-section">
        <div class="section-title">排序方式</div>
        <n-select
          v-model:value="filters.sortBy"
          :options="sortOptions"
          placeholder="选择排序方式"
        />
      </div>

      <!-- 热度筛选 -->
      <div class="filter-section">
        <div class="section-title">热度筛选</div>
        <div class="popularity-filters">
          <n-space>
            <n-tag
              :type="filters.isHot ? 'error' : 'default'"
              checkable
              :checked="filters.isHot"
              @update:checked="(checked) => filters.isHot = checked"
            >
              🔥 热门
            </n-tag>
            <n-tag
              :type="filters.isTop ? 'warning' : 'default'"
              checkable
              :checked="filters.isTop"
              @update:checked="(checked) => filters.isTop = checked"
            >
              📌 置顶
            </n-tag>
            <n-tag
              :type="filters.hasImages ? 'info' : 'default'"
              checkable
              :checked="filters.hasImages"
              @update:checked="(checked) => filters.hasImages = checked"
            >
              🖼️ 有图
            </n-tag>
          </n-space>
        </div>
      </div>

      <!-- 互动数量范围 -->
      <div class="filter-section">
        <div class="section-title">互动数量</div>
        <n-space vertical>
          <div class="range-item">
            <span class="range-label">点赞数：</span>
            <n-slider
              v-model:value="filters.likesRange"
              range
              :min="0"
              :max="1000"
              :step="10"
              :format-tooltip="(value) => `${value}+`"
            />
          </div>
          <div class="range-item">
            <span class="range-label">评论数：</span>
            <n-slider
              v-model:value="filters.commentsRange"
              range
              :min="0"
              :max="200"
              :step="5"
              :format-tooltip="(value) => `${value}+`"
            />
          </div>
        </n-space>
      </div>

      <!-- 应用筛选按钮 -->
      <div class="filter-actions">
        <n-button
          type="primary"
          block
          @click="applyFilters"
          class="apply-btn"
        >
          应用筛选 ({{ filteredCount }})
        </n-button>
      </div>
    </n-space>
  </n-card>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { campusTopics } from '@/data/mockData'
import { FunnelOutline as FilterIcon } from '@vicons/ionicons5'

const emit = defineEmits<{
  filtersChanged: [filters: any]
}>()

const filters = ref({
  contentTypes: ['all'],
  topics: [] as string[],
  timeRange: 'all',
  customTimeRange: null as [number, number] | null,
  sortBy: 'latest',
  isHot: false,
  isTop: false,
  hasImages: false,
  likesRange: [0, 1000] as [number, number],
  commentsRange: [0, 200] as [number, number]
})

const sortOptions = [
  { label: '最新发布', value: 'latest' },
  { label: '最多点赞', value: 'likes' },
  { label: '最多评论', value: 'comments' },
  { label: '最多浏览', value: 'views' },
  { label: '最多分享', value: 'shares' }
]

const filteredCount = computed(() => {
  let count = 0
  
  if (filters.value.contentTypes.length > 0 && !filters.value.contentTypes.includes('all')) {
    count += filters.value.contentTypes.length
  }
  
  if (filters.value.topics.length > 0) {
    count += filters.value.topics.length
  }
  
  if (filters.value.timeRange !== 'all') {
    count += 1
  }
  
  if (filters.value.sortBy !== 'latest') {
    count += 1
  }
  
  if (filters.value.isHot) count += 1
  if (filters.value.isTop) count += 1
  if (filters.value.hasImages) count += 1
  
  if (filters.value.likesRange[0] > 0 || filters.value.likesRange[1] < 1000) {
    count += 1
  }
  
  if (filters.value.commentsRange[0] > 0 || filters.value.commentsRange[1] < 200) {
    count += 1
  }
  
  return count
})

const toggleTopic = (topicName: string, checked: boolean) => {
  if (checked) {
    if (!filters.value.topics.includes(topicName)) {
      filters.value.topics.push(topicName)
    }
  } else {
    const index = filters.value.topics.indexOf(topicName)
    if (index > -1) {
      filters.value.topics.splice(index, 1)
    }
  }
}

const resetFilters = () => {
  filters.value = {
    contentTypes: ['all'],
    topics: [],
    timeRange: 'all',
    customTimeRange: null,
    sortBy: 'latest',
    isHot: false,
    isTop: false,
    hasImages: false,
    likesRange: [0, 1000],
    commentsRange: [0, 200]
  }
  applyFilters()
}

const applyFilters = () => {
  emit('filtersChanged', { ...filters.value })
}

// 监听筛选条件变化，自动应用
watch(filters, () => {
  applyFilters()
}, { deep: true })
</script>

<style scoped>
.filter-panel {
  background: rgba(31, 31, 35, 0.9);
  border: 1px solid rgba(255, 107, 53, 0.2);
}

.filter-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-title {
  flex: 1;
  font-weight: 600;
}

.reset-btn {
  color: rgba(255, 255, 255, 0.6);
}

.reset-btn:hover {
  color: #FF6B35;
}

.filter-section {
  padding: 0;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #FFFFFF;
}

.topic-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.topic-tag {
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 12px;
}

.topic-tag:hover {
  transform: translateY(-1px);
}

.custom-time {
  margin-top: 12px;
}

.popularity-filters {
  margin-top: 8px;
}

.range-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.range-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  min-width: 60px;
}

.filter-actions {
  margin-top: 8px;
}

.apply-btn {
  background: linear-gradient(45deg, #FF6B35, #FF9800);
  border: none;
  font-weight: 600;
}

/* 组件样式覆盖 */
:deep(.n-checkbox .n-checkbox__label) {
  color: #FFFFFF;
}

:deep(.n-radio .n-radio__label) {
  color: #FFFFFF;
}

:deep(.n-slider .n-slider-handle) {
  background: linear-gradient(45deg, #FF6B35, #FF9800);
  border: none;
}

:deep(.n-slider .n-slider-rail__fill) {
  background: linear-gradient(45deg, #FF6B35, #FF9800);
}
</style>

