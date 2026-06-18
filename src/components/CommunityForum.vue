<template>
  <div class="forum-panel panel">
    <div class="panel-heading">
      <h2>社区话题讨论区</h2>
      <div class="forum-actions">
        <span class="count-badge">{{ topics.length }} 个话题</span>
        <button class="primary-button" @click="showCreateForm = !showCreateForm">
          {{ showCreateForm ? '取消' : '发起话题' }}
        </button>
      </div>
    </div>

    <div v-if="showCreateForm" class="create-topic-form">
      <div class="form-group">
        <label>话题标题</label>
        <input v-model="newTopic.title" type="text" placeholder="请输入话题标题..." maxlength="50" />
      </div>
      <div class="form-group">
        <label>话题内容</label>
        <textarea
          v-model="newTopic.content"
          placeholder="分享你的想法、问题或经验..."
          rows="4"
          maxlength="500"
        ></textarea>
      </div>
      <div class="form-actions">
        <button class="ghost-button" @click="cancelCreate">取消</button>
        <button class="primary-button" @click="submitTopic" :disabled="!canSubmit">
          发布话题
        </button>
      </div>
    </div>

    <div v-if="showDeleteDialog" class="modal-overlay" @click.self="closeDeleteDialog">
      <div class="modal-content">
        <h3>删除话题</h3>
        <p>确定要删除这个话题吗？删除后无法恢复。</p>
        <div class="form-group">
          <label>删除原因 <span class="required">*</span></label>
          <input
            v-model="deleteReason"
            type="text"
            placeholder="请填写删除原因（必填），将通知给作者"
          />
          <p v-if="!canDelete && deleteReason !== ''" class="form-error">请填写有效的删除原因</p>
        </div>
        <div class="form-actions">
          <button class="ghost-button" @click="closeDeleteDialog">取消</button>
          <button class="primary-button danger" @click="confirmDelete" :disabled="!canDelete">确认删除</button>
        </div>
      </div>
    </div>

    <div class="topic-list">
      <div
        v-for="topic in topics"
        :key="topic.id"
        class="topic-item"
        :class="{ pinned: topic.isPinned }"
      >
        <div class="topic-main" @click="$emit('select-topic', topic.id)">
          <div class="topic-icon">
            <span v-if="topic.isPinned" class="pin-badge">📌</span>
            <span v-else class="topic-emoji">💬</span>
          </div>
          <div class="topic-info">
            <h3 class="topic-title">
              <span v-if="topic.isPinned" class="pin-tag">置顶</span>
              {{ topic.title }}
            </h3>
            <p class="topic-preview">{{ topic.content }}</p>
            <div class="topic-meta">
              <span class="topic-author">
                <span class="author-avatar">{{ getAuthorInitial(topic.authorId) }}</span>
                {{ getAuthorName(topic.authorId) }}
              </span>
              <span class="topic-time">{{ formatTime(topic.updatedAt) }}</span>
              <span class="topic-stats">
                <span>💬 {{ getReplyCount(topic.id) }}</span>
              </span>
            </div>
          </div>
        </div>
        <div v-if="isAdmin" class="topic-admin-actions">
          <button class="icon-button" @click.stop="handleTogglePin(topic.id)" :title="topic.isPinned ? '取消置顶' : '置顶话题'">
            {{ topic.isPinned ? '📌' : '📍' }}
          </button>
          <button class="icon-button danger" @click.stop="openDeleteDialog(topic.id)" title="删除话题">
            🗑️
          </button>
        </div>
      </div>

      <div v-if="topics.length === 0" class="empty-state">
        <p>还没有话题，快来发起第一个话题吧！</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  topics: {
    type: Array,
    default: () => [],
  },
  profiles: {
    type: Array,
    default: () => [],
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  currentUserId: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['select-topic', 'create-topic', 'toggle-pin', 'delete-topic']);

const showCreateForm = ref(false);
const showDeleteDialog = ref(false);
const newTopic = ref({ title: '', content: '' });
const deleteTopicId = ref('');
const deleteReason = ref('');

const canSubmit = computed(() => {
  return newTopic.value.title.trim() && newTopic.value.content.trim();
});

const canDelete = computed(() => {
  return deleteReason.value.trim().length > 0;
});

function getAuthorName(authorId) {
  const profile = props.profiles.find((p) => p.id === authorId);
  return profile?.nickname || '未知用户';
}

function getAuthorInitial(authorId) {
  const name = getAuthorName(authorId);
  return name.charAt(0).toUpperCase();
}

function getReplyCount(topicId) {
  return props.replies?.filter((r) => r.topicId === topicId && !r.isDeleted).length || 0;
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

function cancelCreate() {
  showCreateForm.value = false;
  newTopic.value = { title: '', content: '' };
}

function submitTopic() {
  if (!canSubmit.value) return;
  emit('create-topic', {
    title: newTopic.value.title,
    content: newTopic.value.content,
  });
  cancelCreate();
}

function handleTogglePin(topicId) {
  emit('toggle-pin', topicId);
}

function openDeleteDialog(topicId) {
  deleteTopicId.value = topicId;
  deleteReason.value = '';
  showDeleteDialog.value = true;
}

function closeDeleteDialog() {
  showDeleteDialog.value = false;
  deleteTopicId.value = '';
  deleteReason.value = '';
}

function confirmDelete() {
  if (deleteTopicId.value && canDelete.value) {
    emit('delete-topic', {
      topicId: deleteTopicId.value,
      reason: deleteReason.value.trim(),
    });
  }
  closeDeleteDialog();
}
</script>
