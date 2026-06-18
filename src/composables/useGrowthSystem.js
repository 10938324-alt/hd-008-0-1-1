import { computed, reactive, watch } from 'vue';
import { achievements, dailyTasks, POST_EXP_REWARD, REPLY_EXP_REWARD, LIKE_RECEIVED_EXP_REWARD, ADMIN_USER_IDS } from '../data/catalog';
import { getDateKey, getWeekKey, getYesterdayKey } from '../domain/dateRules';
import { applyGrowth, getLevelProgress, getRankScore } from '../domain/growthRules';
import {
  createDailyTaskState,
  createInitialState,
  createProfile,
  createTopic,
  createReply,
  createLike,
  createNotification,
  loadState,
  saveState,
} from '../services/storageService';

const SIGN_IN_BASE_EXP = 25;
const SIGN_IN_STREAK_BONUS = 5;
const SIGN_IN_BONUS_CAP = 30;

const state = reactive(loadState());
if (refreshByDate()) {
  saveState(state);
}

watch(
  state,
  (value) => {
    saveState(value);
  },
  { deep: true },
);

export function useGrowthSystem() {
  const currentProfile = computed(() => state.profiles.find((profile) => profile.id === state.currentUserId));
  const activeProfile = computed(
    () => state.profiles.find((profile) => profile.id === state.activeProfileId) || currentProfile.value,
  );
  const taskCards = computed(() =>
    dailyTasks.map((task) => {
      const taskState = state.dailyTasks.find((entry) => entry.id === task.id);
      const progress = taskState?.progress || 0;
      return {
        ...task,
        progress,
        claimed: Boolean(taskState?.claimed),
        completed: progress >= task.goal,
      };
    }),
  );
  const unlockedAchievements = computed(() => achievementDetails(activeProfile.value?.achievementIds || []));
  const lockedAchievements = computed(() =>
    achievements.filter((achievement) => !(activeProfile.value?.achievementIds || []).includes(achievement.id)),
  );
  const weeklyLeaderboard = computed(() =>
    [...state.profiles].sort((a, b) => Number(b.weeklyExp || 0) - Number(a.weeklyExp || 0)),
  );
  const totalLeaderboard = computed(() =>
    [...state.profiles].sort((a, b) => getRankScore(b) - getRankScore(a)),
  );
  const currentProgress = computed(() => getLevelProgress(currentProfile.value?.exp || 0));
  const activeProgress = computed(() => getLevelProgress(activeProfile.value?.exp || 0));
  const todaySignedIn = computed(() => currentProfile.value?.lastSignInDate === state.dateKey);
  const totals = computed(() => ({
    members: state.profiles.length,
    tasks: dailyTasks.length,
    achievements: achievements.length,
    todayClaimed: state.dailyTasks.filter((task) => task.claimed).length,
  }));

  function updateProfile(payload) {
    if (!currentProfile.value) return;
    currentProfile.value.nickname = payload.nickname?.trim() || currentProfile.value.nickname;
    currentProfile.value.avatar = payload.avatar || '';
    currentProfile.value.lastActiveAt = new Date().toISOString();
  }

  function registerProfile(payload) {
    const profile = createProfile({
      nickname: payload.nickname?.trim() || '新成员',
      avatar: payload.avatar || '',
    });
    state.profiles.unshift(profile);
    state.currentUserId = profile.id;
    state.activeProfileId = profile.id;
    resetDailyTasks();
  }

  function selectProfile(profileId) {
    state.activeProfileId = profileId;
  }

  function addTaskProgress(taskId) {
    const catalogTask = dailyTasks.find((task) => task.id === taskId);
    const taskState = state.dailyTasks.find((task) => task.id === taskId);
    if (!catalogTask || !taskState || taskState.claimed) return;
    taskState.progress = Math.min(catalogTask.goal, taskState.progress + 1);
  }

  function claimTask(taskId) {
    const catalogTask = dailyTasks.find((task) => task.id === taskId);
    const taskState = state.dailyTasks.find((task) => task.id === taskId);
    if (!catalogTask || !taskState || !currentProfile.value) return;
    if (taskState.claimed || taskState.progress < catalogTask.goal) return;

    grantExp(catalogTask.exp);
    taskState.claimed = true;
    currentProfile.value.stats.completedTasks += 1;
  }

  function signIn() {
    if (!currentProfile.value || todaySignedIn.value) return;

    const yesterdayKey = getYesterdayKey();
    const continued = currentProfile.value.lastSignInDate === yesterdayKey;
    const streak = continued ? currentProfile.value.stats.signInStreak + 1 : 1;
    const bonus = Math.min(SIGN_IN_BONUS_CAP, Math.max(0, streak - 1) * SIGN_IN_STREAK_BONUS);

    currentProfile.value.lastSignInDate = state.dateKey;
    currentProfile.value.stats.signInStreak = streak;
    currentProfile.value.stats.bestSignInStreak = Math.max(currentProfile.value.stats.bestSignInStreak, streak);
    currentProfile.value.stats.totalSignIns += 1;
    grantExp(SIGN_IN_BASE_EXP + bonus);
  }

  function resetAll() {
    Object.assign(state, createInitialState());
  }

  function grantExp(amount) {
    const profile = currentProfile.value;
    if (!profile) return;
    const nextProfile = applyGrowth(profile, amount);
    Object.assign(profile, nextProfile, {
      weeklyExp: Number(profile.weeklyExp || 0) + Number(amount || 0),
      lastActiveAt: new Date().toISOString(),
    });
  }

  function grantExpToUser(userId, amount) {
    const profile = state.profiles.find((p) => p.id === userId);
    if (!profile) return;
    const nextProfile = applyGrowth(profile, amount);
    Object.assign(profile, nextProfile, {
      weeklyExp: Number(profile.weeklyExp || 0) + Number(amount || 0),
    });
  }

  const isCurrentUserAdmin = computed(() => ADMIN_USER_IDS.includes(currentProfile.value?.id));

  const activeTopics = computed(() => {
    const topics = state.topics.filter((topic) => !topic.isDeleted);
    return topics.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return b.isPinned ? 1 : -1;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
  });

  const unreadNotificationCount = computed(() => {
    return state.notifications.filter(
      (n) => n.userId === currentProfile.value?.id && !n.isRead,
    ).length;
  });

  const userNotifications = computed(() => {
    return state.notifications
      .filter((n) => n.userId === currentProfile.value?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  });

  function getTopicById(topicId) {
    return state.topics.find((topic) => topic.id === topicId && !topic.isDeleted);
  }

  function getRepliesByTopicId(topicId) {
    return state.replies
      .filter((reply) => reply.topicId === topicId && !reply.isDeleted)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  function getReplyLikes(replyId) {
    return state.likes.filter((like) => like.targetType === 'reply' && like.targetId === replyId);
  }

  function hasUserLikedReply(replyId, userId) {
    return state.likes.some(
      (like) => like.targetType === 'reply' && like.targetId === replyId && like.userId === userId,
    );
  }

  function getReplyLikeCount(replyId) {
    return getReplyLikes(replyId).length;
  }

  function getAuthorProfile(authorId) {
    return state.profiles.find((profile) => profile.id === authorId);
  }

  function getTopicReplyCount(topicId) {
    return state.replies.filter((reply) => reply.topicId === topicId && !reply.isDeleted).length;
  }

  function createTopicPost(payload) {
    if (!currentProfile.value || !payload.title?.trim() || !payload.content?.trim()) return null;

    const topic = createTopic({
      title: payload.title.trim(),
      content: payload.content.trim(),
      authorId: currentProfile.value.id,
    });

    state.topics.unshift(topic);
    grantExp(POST_EXP_REWARD);
    addNotification(currentProfile.value.id, {
      type: 'exp',
      title: '发帖经验奖励',
      content: `发布话题「${topic.title}」，获得 ${POST_EXP_REWARD} 经验值`,
      relatedId: topic.id,
    });

    return topic;
  }

  function createReplyPost(topicId, content) {
    if (!currentProfile.value || !content?.trim()) return null;

    const topic = getTopicById(topicId);
    if (!topic) return null;

    const reply = createReply({
      topicId,
      content: content.trim(),
      authorId: currentProfile.value.id,
    });

    state.replies.push(reply);
    topic.updatedAt = new Date().toISOString();

    grantExp(REPLY_EXP_REWARD);
    addNotification(currentProfile.value.id, {
      type: 'exp',
      title: '回复经验奖励',
      content: `回复话题「${topic.title}」，获得 ${REPLY_EXP_REWARD} 经验值`,
      relatedId: topicId,
    });

    if (topic.authorId !== currentProfile.value.id) {
      addNotification(topic.authorId, {
        type: 'reply',
        title: '你的话题有新回复',
        content: `${currentProfile.value.nickname} 回复了你的话题「${topic.title}」`,
        relatedId: topicId,
      });
    }

    return reply;
  }

  function toggleLikeReply(replyId) {
    if (!currentProfile.value) return;

    const reply = state.replies.find((r) => r.id === replyId && !r.isDeleted);
    if (!reply) return;

    const existingLikeIndex = state.likes.findIndex(
      (like) =>
        like.targetType === 'reply' &&
        like.targetId === replyId &&
        like.userId === currentProfile.value.id,
    );

    if (existingLikeIndex >= 0) {
      state.likes.splice(existingLikeIndex, 1);
    } else {
      const like = createLike({
        targetType: 'reply',
        targetId: replyId,
        userId: currentProfile.value.id,
      });
      state.likes.push(like);

      if (reply.authorId !== currentProfile.value.id) {
        grantExpToUser(reply.authorId, LIKE_RECEIVED_EXP_REWARD);
        addNotification(reply.authorId, {
          type: 'like',
          title: '你的回复被点赞了',
          content: `${currentProfile.value.nickname} 赞了你的回复，获得 ${LIKE_RECEIVED_EXP_REWARD} 经验值`,
          relatedId: reply.topicId,
        });
      }
    }
  }

  function togglePinTopic(topicId) {
    if (!isCurrentUserAdmin.value) return;

    const topic = getTopicById(topicId);
    if (!topic) return;

    topic.isPinned = !topic.isPinned;
    topic.updatedAt = new Date().toISOString();
  }

  function deleteTopic(topicId, reason) {
    if (!isCurrentUserAdmin.value) return;
    if (!reason?.trim()) return;

    const topic = state.topics.find((t) => t.id === topicId);
    if (!topic) return;

    topic.isDeleted = true;
    topic.updatedAt = new Date().toISOString();

    if (topic.authorId !== currentProfile.value?.id) {
      addNotification(topic.authorId, {
        type: 'system',
        title: '话题被删除通知',
        content: `你的话题「${topic.title}」已被管理员删除。原因：${reason.trim()}`,
        relatedId: topicId,
      });
    }
  }

  function deleteReply(replyId, reason) {
    if (!isCurrentUserAdmin.value) return;
    if (!reason?.trim()) return;

    const reply = state.replies.find((r) => r.id === replyId);
    if (!reply) return;

    const topic = getTopicById(reply.topicId);
    reply.isDeleted = true;

    if (topic) {
      topic.updatedAt = new Date().toISOString();
    }

    if (reply.authorId !== currentProfile.value?.id) {
      addNotification(reply.authorId, {
        type: 'system',
        title: '回复被删除通知',
        content: `你的回复已被管理员删除。原因：${reason.trim()}`,
        relatedId: reply.topicId,
      });
    }
  }

  function addNotification(userId, payload) {
    const notification = createNotification({
      userId,
      type: payload.type || 'info',
      title: payload.title || '',
      content: payload.content || '',
      relatedId: payload.relatedId || '',
    });
    state.notifications.unshift(notification);
  }

  function markNotificationAsRead(notificationId) {
    const notification = state.notifications.find((n) => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
    }
  }

  function markAllNotificationsAsRead() {
    state.notifications
      .filter((n) => n.userId === currentProfile.value?.id && !n.isRead)
      .forEach((n) => {
        n.isRead = true;
      });
  }

  return {
    state,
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
    signInReward: SIGN_IN_BASE_EXP,
    isCurrentUserAdmin,
    activeTopics,
    unreadNotificationCount,
    userNotifications,
    updateProfile,
    registerProfile,
    selectProfile,
    addTaskProgress,
    claimTask,
    signIn,
    resetAll,
    getTopicById,
    getRepliesByTopicId,
    getReplyLikeCount,
    hasUserLikedReply,
    getAuthorProfile,
    getTopicReplyCount,
    createTopicPost,
    createReplyPost,
    toggleLikeReply,
    togglePinTopic,
    deleteTopic,
    deleteReply,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  };
}

function refreshByDate() {
  const todayKey = getDateKey();
  const weekKey = getWeekKey();
  let changed = false;

  if (state.dateKey !== todayKey) {
    state.dateKey = todayKey;
    resetDailyTasks();
    changed = true;
  }

  if (state.weekKey !== weekKey) {
    state.weekKey = weekKey;
    state.profiles.forEach((profile) => {
      profile.weeklyExp = 0;
    });
    changed = true;
  }

  return changed;
}

function resetDailyTasks() {
  state.dailyTasks = createDailyTaskState();
}

function achievementDetails(ids) {
  return ids
    .map((id) => achievements.find((achievement) => achievement.id === id))
    .filter(Boolean)
    .sort((a, b) => a.level - b.level);
}
