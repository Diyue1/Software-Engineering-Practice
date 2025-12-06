<template>
  <n-config-provider :theme="theme" :theme-overrides="themeOverrides">
    <n-global-style />
    <n-message-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <router-view />
        </n-notification-provider>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { 
  darkTheme, 
  type GlobalThemeOverrides,
  NConfigProvider,
  NGlobalStyle,
  NMessageProvider,
  NDialogProvider,
  NNotificationProvider
} from 'naive-ui'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()

const theme = computed(() => themeStore.isDark ? darkTheme : null)

// 绝区零风格主题配置
const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#FF6B35',
    primaryColorHover: '#FF8A65',
    primaryColorPressed: '#E65100',
    primaryColorSuppl: '#FF9800',
    infoColor: '#00BCD4',
    successColor: '#4CAF50',
    warningColor: '#FF9800',
    errorColor: '#F44336',
    textColorBase: '#FFFFFF',
    textColor1: '#FFFFFF',
    textColor2: 'rgba(255, 255, 255, 0.82)',
    textColor3: 'rgba(255, 255, 255, 0.52)',
    textColorDisabled: 'rgba(255, 255, 255, 0.38)',
    placeholderColor: 'rgba(255, 255, 255, 0.38)',
    iconColor: 'rgba(255, 255, 255, 0.82)',
    iconColorHover: '#FFFFFF',
    iconColorPressed: 'rgba(255, 255, 255, 0.82)',
    iconColorDisabled: 'rgba(255, 255, 255, 0.38)',
    opacity1: '0.82',
    opacity2: '0.72',
    opacity3: '0.38',
    opacity4: '0.24',
    opacity5: '0.18',
    dividerColor: 'rgba(255, 255, 255, 0.09)',
    borderColor: 'rgba(255, 255, 255, 0.24)',
    closeIconColor: 'rgba(255, 255, 255, 0.52)',
    closeIconColorHover: 'rgba(255, 255, 255, 0.82)',
    closeIconColorPressed: 'rgba(255, 255, 255, 0.82)',
    clearColor: 'rgba(255, 255, 255, 0.38)',
    clearColorHover: 'rgba(255, 255, 255, 0.52)',
    clearColorPressed: 'rgba(255, 255, 255, 0.52)',
    scrollbarColor: 'rgba(255, 255, 255, 0.2)',
    scrollbarColorHover: 'rgba(255, 255, 255, 0.3)',
    scrollbarWidth: '5px',
    scrollbarHeight: '5px',
    scrollbarBorderRadius: '5px',
    progressRailColor: 'rgba(255, 255, 255, 0.12)',
    railColor: 'rgba(255, 255, 255, 0.12)',
    popoverColor: '#1F1F23',
    tableColor: '#1F1F23',
    cardColor: '#18181C',
    modalColor: '#1F1F23',
    bodyColor: '#101014',
    tagColor: '#18181C',
    avatarColor: 'rgba(255, 255, 255, 0.18)',
    invertedColor: '#101014',
    inputColor: 'rgba(255, 255, 255, 0.1)',
    codeColor: 'rgba(255, 255, 255, 0.12)',
    tabColor: 'rgba(255, 255, 255, 0.04)',
    actionColor: 'rgba(255, 255, 255, 0.06)',
    tableHeaderColor: 'rgba(255, 255, 255, 0.06)',
    hoverColor: 'rgba(255, 255, 255, 0.09)',
    tableColorHover: 'rgba(255, 255, 255, 0.06)',
    tableColorStriped: 'rgba(255, 255, 255, 0.05)',
    pressedColor: 'rgba(255, 255, 255, 0.05)',
    opacityDisabled: '0.38',
    inputColorDisabled: 'rgba(255, 255, 255, 0.06)',
    buttonColor2: 'rgba(255, 255, 255, 0.08)',
    buttonColor2Hover: 'rgba(255, 255, 255, 0.12)',
    buttonColor2Pressed: 'rgba(255, 255, 255, 0.08)',
    boxShadow1: '0 1px 2px -2px rgba(0, 0, 0, .08), 0 3px 6px 0 rgba(0, 0, 0, .06), 0 5px 12px 4px rgba(0, 0, 0, .04)',
    boxShadow2: '0 3px 6px -4px rgba(0, 0, 0, .12), 0 6px 16px 0 rgba(0, 0, 0, .08), 0 9px 28px 8px rgba(0, 0, 0, .05)',
    boxShadow3: '0 6px 16px -9px rgba(0, 0, 0, .08), 0 9px 28px 0 rgba(0, 0, 0, .05), 0 12px 48px 16px rgba(0, 0, 0, .03)'
  }
}
</script>

<style>
body {
  margin: 0;
  padding: 0;
  font-family: var(--interknot-font-family);
  background: var(--interknot-gradient-bg);
  min-height: 100vh;
}

#app {
  min-height: 100vh;
}

/* 绝区零风格的滚动条 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: var(--interknot-gradient-primary);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--interknot-gradient-secondary);
}
</style>

