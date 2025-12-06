import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/components/Layout.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: Layout,
      children: [
        {
          path: '',
          name: 'Home',
          component: () => import('@/views/InterknotHome.vue')
        },
        {
          path: '/explore',
          name: 'Explore',
          component: () => import('@/views/Explore.vue').catch(() => {
            console.error('Failed to load Explore.vue')
            return import('@/views/ErrorPage.vue')
          })
        },
        {
          path: '/post/:id',
          name: 'PostDetail',
          component: () => import('@/views/PostDetail.vue').catch(() => import('@/views/ErrorPage.vue'))
        },
        {
          path: '/create',
          name: 'CreatePost',
          component: () => import('@/views/CreatePost.vue').catch(() => import('@/views/ErrorPage.vue'))
        },
        {
          path: '/profile/:id?',
          name: 'Profile',
          component: () => import('@/views/Profile.vue').catch(() => import('@/views/ErrorPage.vue'))
        },
        {
          path: '/settings',
          name: 'Settings',
          component: () => import('@/views/Settings.vue').catch(() => import('@/views/ErrorPage.vue'))
        },
        {
          path: '/messages',
          name: 'Messages',
          component: () => import('@/views/Messages.vue')
        }
      ]
    }
  ]
})

export default router


