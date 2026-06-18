<template>
  <div class="notification-panel">
    <button
      class="notification-button"
      @click="togglePanel"
      :class="{ 'has-unread': unreadCount > 0 }"
    >
      🔔
      <span v-if="unreadCount > 0" class="notification-badge">
        {{ unreadCount > 99 ? '99+' : unreadCount }}
      </span>
    </button>

    <div v-if="isOpen" class="notification-dropdown panel">
      <div class="notification-header">
        <h3>消息通知</h3>
        <button v-if="unreadCount > 0" class="ghost-button small" @click="handleMarkAllRead">
          全部已读
        </button>
      </div>

      <div class="notification-list">
        <div
          v-for="notification in notifications"
          :key="notification.id"
          class="notification-item"
          :class="{ unread: !notification.isRead }"
          @click="handleNotificationClick(notification)"
        >
          <div class="notification-icon">
            {{ getNotificationIcon(notification.type) }}
          </div>
          <div class="notification-content">
            <div class="notification-title">{{ notification.title }}</div>
            <div class="notification-text">{{ notification.content }}</div>
            <div class="notification-time">{{ formatTime(notification.createdAt) }}</div>
          </div>
          <div v-if="!notification.isRead" class="unread-dot"></div>
        </div>

        <div v-if="notifications.length === 0" class="empty-notifications">
          <p>暂无通知消息</p>
        </div>
      </div>
    </div>

    <div v-if="isOpen" class="notification-backdrop" @click="isOpen = false"></div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  notifications: {
    type: Array,
    default: () => [],
  },
  unreadCount: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(['mark-read', 'mark-all-read', 'click-notification']);

const isOpen = ref(false);

function togglePanel() {
  isOpen.value = !isOpen.value;
}

function getNotificationIcon(type) {
  const icons = {
    exp: '✨',
    reply: '💬',
    like: '❤️',
    system: '📢',
    info: 'ℹ️',
  };
  return icons[type] || '📩';
}

function formatTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;
  return date.toLocaleDateString('zh-CN');
}

function handleNotificationClick(notification) {
  if (!notification.isRead) {
    emit('mark-read', notification.id);
  }
  emit('click-notification', notification);
}

function handleMarkAllRead() {
  emit('mark-all-read');
}
</script>
