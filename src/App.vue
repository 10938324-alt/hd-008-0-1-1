<template>
  <div class="app-shell">
    <header class="app-header">
      <div>
        <p class="eyebrow">Community Growth</p>
        <h1>社区任务与成就成长系统</h1>
        <p class="subtle">完成每日任务、连续签到、升级解锁徽章，并查看社区成员成长排名。</p>
      </div>
      <div class="header-right">
        <NotificationPanel
          :notifications="userNotifications"
          :unread-count="unreadNotificationCount"
          @mark-read="markNotificationAsRead"
          @mark-all-read="markAllNotificationsAsRead"
          @click-notification="handleNotificationClick"
        />
        <div class="stat-strip">
          <div>
            <strong>{{ totals.members }}</strong>
            <span>成员</span>
          </div>
          <div>
            <strong>{{ totals.tasks }}</strong>
            <span>每日任务</span>
          </div>
          <div>
            <strong>{{ totals.achievements }}</strong>
            <span>成就徽章</span>
          </div>
          <div>
            <strong>{{ totals.todayClaimed }}</strong>
            <span>今日领取</span>
          </div>
        </div>
      </div>
    </header>

    <main class="app-main">
      <section class="workspace">
        <div class="left-column">
          <ProfileEditor
            :profile="currentProfile"
            :progress="currentProgress"
            :today-signed-in="todaySignedIn"
            :sign-in-reward="signInReward"
            @update="updateProfile"
            @register="registerProfile"
            @sign-in="signIn"
            @reset="resetAll"
          />
          <TaskBoard :tasks="taskCards" @progress="addTaskProgress" @claim="claimTask" />
          <AchievementGallery
            :unlocked="unlockedAchievements"
            :locked="lockedAchievements"
            :total="achievements.length"
          />
          <CommunityForum
            :topics="activeTopics"
            :profiles="state.profiles"
            :replies="state.replies"
            :is-admin="isCurrentUserAdmin"
            :current-user-id="currentProfile?.id"
            @select-topic="selectTopic"
            @create-topic="handleCreateTopic"
            @toggle-pin="togglePinTopic"
            @delete-topic="handleDeleteTopic"
          />
        </div>

        <aside class="right-column">
          <template v-if="!selectedTopicId">
            <MemberProfile
              :profile="activeProfile"
              :progress="activeProgress"
              :achievements="unlockedAchievements"
            />
            <LeaderboardPanel
              :weekly="weeklyLeaderboard"
              :total="totalLeaderboard"
              :active-profile-id="activeProfile.id"
              @select="selectProfile"
            />
          </template>
          <template v-else>
            <TopicDetail
              :topic="getTopicById(selectedTopicId)"
              :replies="getRepliesByTopicId(selectedTopicId)"
              :profiles="state.profiles"
              :likes="state.likes"
              :current-user-id="currentProfile?.id"
              :is-admin="isCurrentUserAdmin"
              @back="selectedTopicId = null"
              @create-reply="handleCreateReply"
              @toggle-like="toggleLikeReply"
              @toggle-pin="togglePinTopic"
              @delete-topic="handleDeleteTopicFromDetail"
              @delete-reply="handleDeleteReply"
            />
          </template>
        </aside>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import AchievementGallery from './components/AchievementGallery.vue';
import LeaderboardPanel from './components/LeaderboardPanel.vue';
import MemberProfile from './components/MemberProfile.vue';
import ProfileEditor from './components/ProfileEditor.vue';
import TaskBoard from './components/TaskBoard.vue';
import CommunityForum from './components/CommunityForum.vue';
import TopicDetail from './components/TopicDetail.vue';
import NotificationPanel from './components/NotificationPanel.vue';
import { useGrowthSystem } from './composables/useGrowthSystem';

const selectedTopicId = ref(null);

const {
  achievements,
  currentProfile,
  activeProfile,
  taskCards,
  unlockedAchievements,
  lockedAchievements,
  weeklyLeaderboard,
  totalLeaderboard,
  currentProgress,
  activeProgress,
  todaySignedIn,
  totals,
  signInReward,
  isCurrentUserAdmin,
  activeTopics,
  unreadNotificationCount,
  userNotifications,
  state,
  updateProfile,
  registerProfile,
  selectProfile,
  addTaskProgress,
  claimTask,
  signIn,
  resetAll,
  getTopicById,
  getRepliesByTopicId,
  createTopicPost,
  createReplyPost,
  toggleLikeReply,
  togglePinTopic,
  deleteTopic,
  deleteReply,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} = useGrowthSystem();

function selectTopic(topicId) {
  selectedTopicId.value = topicId;
}

function handleCreateTopic(payload) {
  createTopicPost(payload);
}

function handleCreateReply(content) {
  if (selectedTopicId.value) {
    createReplyPost(selectedTopicId.value, content);
  }
}

function handleDeleteTopic(payload) {
  deleteTopic(payload.topicId, payload.reason);
}

function handleDeleteTopicFromDetail(payload) {
  deleteTopic(payload.topicId, payload.reason);
  selectedTopicId.value = null;
}

function handleDeleteReply(payload) {
  deleteReply(payload.replyId, payload.reason);
}

function handleNotificationClick(notification) {
  if (notification.relatedId && notification.type !== 'system') {
    const topic = getTopicById(notification.relatedId);
    if (topic) {
      selectedTopicId.value = notification.relatedId;
    }
  }
}
</script>
