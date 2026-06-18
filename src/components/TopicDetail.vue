<template>
  <div class="topic-detail-panel panel">
    <div class="topic-detail-header">
      <button class="back-button" @click="$emit('back')">
        ← 返回话题列表
      </button>
      <div v-if="isAdmin" class="topic-admin-bar">
        <button class="ghost-button small" @click="handleTogglePin">
          {{ topic?.isPinned ? '取消置顶' : '置顶话题' }}
        </button>
        <button class="ghost-button small danger" @click="openDeleteTopicDialog">
          删除话题
        </button>
      </div>
    </div>

    <div v-if="topic" class="topic-content">
      <div class="topic-title-section">
        <span v-if="topic.isPinned" class="pin-tag large">📌 置顶</span>
        <h2 class="topic-detail-title">{{ topic.title }}</h2>
      </div>

      <div class="topic-author-info">
        <span class="author-avatar large">{{ getAuthorInitial(topic.authorId) }}</span>
        <div class="author-details">
          <strong>{{ getAuthorName(topic.authorId) }}</strong>
          <span class="post-time">发布于 {{ formatFullTime(topic.createdAt) }}</span>
        </div>
      </div>

      <div class="topic-body">
        <p v-for="(paragraph, idx) in topicParagraphs" :key="idx">{{ paragraph }}</p>
      </div>
    </div>

    <div class="replies-section">
      <div class="replies-header">
        <h3>全部回复 ({{ replies.length }})</h3>
      </div>

      <div class="reply-list">
        <div
          v-for="reply in replies"
          :key="reply.id"
          class="reply-item"
        >
          <div class="reply-header">
            <span class="author-avatar">{{ getAuthorInitial(reply.authorId) }}</span>
            <div class="reply-author-info">
              <strong>{{ getAuthorName(reply.authorId) }}</strong>
              <span class="reply-time">{{ formatTime(reply.createdAt) }}</span>
            </div>
            <div v-if="isAdmin" class="reply-admin-actions">
              <button class="icon-button small danger" @click="openDeleteReplyDialog(reply.id)" title="删除回复">
                🗑️
              </button>
            </div>
          </div>
          <div class="reply-content">
            <p v-for="(paragraph, idx) in getReplyParagraphs(reply.content)" :key="idx">
              {{ paragraph }}
            </p>
          </div>
          <div class="reply-actions">
            <button
              class="like-button"
              :class="{ liked: isLikedByCurrentUser(reply.id) }"
              @click="handleLike(reply.id)"
            >
              <span class="like-icon">{{ isLikedByCurrentUser(reply.id) ? '❤️' : '🤍' }}</span>
              <span class="like-count">{{ getLikeCount(reply.id) }}</span>
            </button>
          </div>
        </div>

        <div v-if="replies.length === 0" class="empty-replies">
          <p>还没有回复，快来抢沙发吧！</p>
        </div>
      </div>
    </div>

    <div class="reply-input-section">
      <label>发表回复</label>
      <textarea
        v-model="replyContent"
        placeholder="分享你的想法..."
        rows="3"
        maxlength="300"
      ></textarea>
      <div class="reply-input-footer">
        <span class="char-count">{{ replyContent.length }}/300</span>
        <button
          class="primary-button"
          :disabled="!replyContent.trim()"
          @click="submitReply"
        >
          发表回复
        </button>
      </div>
    </div>

    <div v-if="showDeleteTopicDialog" class="modal-overlay" @click.self="closeDeleteTopicDialog">
      <div class="modal-content">
        <h3>删除话题</h3>
        <p>确定要删除这个话题吗？删除后无法恢复。</p>
        <div class="form-group">
          <label>删除原因 <span class="required">*</span></label>
          <input
            v-model="deleteTopicReason"
            type="text"
            placeholder="请填写删除原因（必填），将通知给作者"
          />
          <p v-if="!canDeleteTopic && deleteTopicReason !== ''" class="form-error">请填写有效的删除原因</p>
        </div>
        <div class="form-actions">
          <button class="ghost-button" @click="closeDeleteTopicDialog">取消</button>
          <button class="primary-button danger" @click="confirmDeleteTopic" :disabled="!canDeleteTopic">确认删除</button>
        </div>
      </div>
    </div>

    <div v-if="showDeleteReplyDialog" class="modal-overlay" @click.self="closeDeleteReplyDialog">
      <div class="modal-content">
        <h3>删除回复</h3>
        <p>确定要删除这条回复吗？删除后无法恢复。</p>
        <div class="form-group">
          <label>删除原因 <span class="required">*</span></label>
          <input
            v-model="deleteReplyReason"
            type="text"
            placeholder="请填写删除原因（必填），将通知给作者"
          />
          <p v-if="!canDeleteReply && deleteReplyReason !== ''" class="form-error">请填写有效的删除原因</p>
        </div>
        <div class="form-actions">
          <button class="ghost-button" @click="closeDeleteReplyDialog">取消</button>
          <button class="primary-button danger" @click="confirmDeleteReply" :disabled="!canDeleteReply">确认删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  topic: {
    type: Object,
    default: null,
  },
  replies: {
    type: Array,
    default: () => [],
  },
  profiles: {
    type: Array,
    default: () => [],
  },
  likes: {
    type: Array,
    default: () => [],
  },
  currentUserId: {
    type: String,
    default: '',
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits([
  'back',
  'create-reply',
  'toggle-like',
  'toggle-pin',
  'delete-topic',
  'delete-reply',
]);

const replyContent = ref('');
const showDeleteTopicDialog = ref(false);
const showDeleteReplyDialog = ref(false);
const deleteTopicReason = ref('');
const deleteReplyReason = ref('');
const deletingReplyId = ref('');

const topicParagraphs = computed(() => {
  if (!props.topic?.content) return [];
  return props.topic.content.split('\n').filter((p) => p.trim());
});

const canDeleteTopic = computed(() => {
  return deleteTopicReason.value.trim().length > 0;
});

const canDeleteReply = computed(() => {
  return deleteReplyReason.value.trim().length > 0;
});

function getAuthorName(authorId) {
  const profile = props.profiles.find((p) => p.id === authorId);
  return profile?.nickname || '未知用户';
}

function getAuthorInitial(authorId) {
  const name = getAuthorName(authorId);
  return name.charAt(0).toUpperCase();
}

function getReplyParagraphs(content) {
  return content.split('\n').filter((p) => p.trim());
}

function getLikeCount(replyId) {
  return props.likes.filter((like) => like.targetType === 'reply' && like.targetId === replyId).length;
}

function isLikedByCurrentUser(replyId) {
  return props.likes.some(
    (like) =>
      like.targetType === 'reply' &&
      like.targetId === replyId &&
      like.userId === props.currentUserId,
  );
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

function formatFullTime(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function submitReply() {
  if (!replyContent.value.trim()) return;
  emit('create-reply', replyContent.value);
  replyContent.value = '';
}

function handleLike(replyId) {
  emit('toggle-like', replyId);
}

function handleTogglePin() {
  emit('toggle-pin', props.topic.id);
}

function openDeleteTopicDialog() {
  deleteTopicReason.value = '';
  showDeleteTopicDialog.value = true;
}

function closeDeleteTopicDialog() {
  showDeleteTopicDialog.value = false;
  deleteTopicReason.value = '';
}

function confirmDeleteTopic() {
  if (canDeleteTopic.value) {
    emit('delete-topic', {
      topicId: props.topic.id,
      reason: deleteTopicReason.value.trim(),
    });
    closeDeleteTopicDialog();
  }
}

function openDeleteReplyDialog(replyId) {
  deletingReplyId.value = replyId;
  deleteReplyReason.value = '';
  showDeleteReplyDialog.value = true;
}

function closeDeleteReplyDialog() {
  showDeleteReplyDialog.value = false;
  deletingReplyId.value = '';
  deleteReplyReason.value = '';
}

function confirmDeleteReply() {
  if (deletingReplyId.value && canDeleteReply.value) {
    emit('delete-reply', {
      replyId: deletingReplyId.value,
      reason: deleteReplyReason.value.trim(),
    });
  }
  closeDeleteReplyDialog();
}
</script>
