export const MAX_LEVEL = 50;
export const LEVEL_STEP_EXP = 120;

export const POST_EXP_REWARD = 20;
export const REPLY_EXP_REWARD = 10;
export const LIKE_RECEIVED_EXP_REWARD = 5;
export const ADMIN_USER_IDS = ['user-1'];

export const dailyTasks = [
  {
    id: 'post_update',
    title: '发布 1 条动态',
    description: '分享今天的社区见闻或个人进展。',
    exp: 40,
    goal: 1,
    actionText: '记录发布',
  },
  {
    id: 'like_content',
    title: '给 3 个内容点赞',
    description: '为有价值的内容投出你的支持。',
    exp: 35,
    goal: 3,
    actionText: '点赞一次',
  },
  {
    id: 'finish_review',
    title: '完成 1 次评价',
    description: '为活动、服务或内容留下真实反馈。',
    exp: 45,
    goal: 1,
    actionText: '完成评价',
  },
  {
    id: 'help_neighbor',
    title: '回应 1 个求助',
    description: '在社区里提供一次可执行的帮助。',
    exp: 50,
    goal: 1,
    actionText: '回应求助',
  },
];

export const achievements = [
  { id: 'rookie', name: '初出茅庐', icon: '🌱', level: 1, description: '注册并开始社区成长。' },
  { id: 'spark', name: '活力新星', icon: '✨', level: 3, description: '达到 3 级，完成第一阶段成长。' },
  { id: 'helper', name: '热心达人', icon: '🤝', level: 6, description: '达到 6 级，持续参与社区互动。' },
  { id: 'reviewer', name: '慧眼评审', icon: '📝', level: 9, description: '达到 9 级，拥有稳定反馈能力。' },
  { id: 'guide', name: '社区向导', icon: '🧭', level: 12, description: '达到 12 级，熟悉社区协作节奏。' },
  { id: 'insight', name: '百事通', icon: '📚', level: 15, description: '达到 15 级，积累丰富社区知识。' },
  { id: 'streaker', name: '签到先锋', icon: '🔥', level: 18, description: '达到 18 级，保持稳定活跃。' },
  { id: 'builder', name: '共建能手', icon: '🧩', level: 21, description: '达到 21 级，为社区共建贡献力量。' },
  { id: 'mentor', name: '成长导师', icon: '🎓', level: 24, description: '达到 24 级，带动更多成员成长。' },
  { id: 'star', name: '社区之星', icon: '⭐', level: 27, description: '达到 27 级，成为社区活跃代表。' },
  { id: 'legend', name: '荣耀居民', icon: '🏆', level: 30, description: '达到 30 级，获得高阶荣誉徽章。' },
  { id: 'evergreen', name: '长青伙伴', icon: '🌿', level: 33, description: '达到 33 级，长期稳定贡献。' },
  { id: 'cohesion', name: '凝聚核心', icon: '🛡️', level: 36, description: '达到 36 级，持续带动社区协作。' },
  { id: 'beacon', name: '活跃灯塔', icon: '🔆', level: 39, description: '达到 39 级，成为高活跃成员代表。' },
  { id: 'architect', name: '共创架构师', icon: '🏗️', level: 42, description: '达到 42 级，推动社区规则与活动共创。' },
  { id: 'master', name: '社区典范', icon: '💎', level: 45, description: '达到 45 级，解锁顶级成长徽章。' },
  { id: 'summit', name: '巅峰伙伴', icon: '🏅', level: 48, description: '达到 48 级，接近满级荣誉。' },
];

export const initialTopics = [
  {
    id: 'topic-1',
    title: '新人报到：如何快速融入社区？',
    content: '大家好！我是新来的，想请教一下各位前辈，怎样才能快速融入这个社区，有哪些必做的任务和活动呢？希望能得到大家的建议～',
    authorId: 'user-2',
    isPinned: false,
    isDeleted: false,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'topic-2',
    title: '【公告】社区成长系统使用指南',
    content: '欢迎来到社区成长系统！在这里，你可以通过完成每日任务、参与讨论、帮助他人来获取经验值，提升等级并解锁成就徽章。\n\n主要功能：\n- 每日签到获取经验\n- 完成任务获得奖励\n- 参与话题讨论互动\n- 查看社区排行榜\n\n如有问题，欢迎在下方留言～',
    authorId: 'user-1',
    isPinned: true,
    isDeleted: false,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'topic-3',
    title: '分享一个高效完成每日任务的小技巧',
    content: '最近发现了一个小技巧：每天早上先签到，然后集中完成3个每日任务，这样效率最高！而且连续签到还有额外奖励哦～\n\n大家平时都是怎么安排每日任务的？欢迎交流！',
    authorId: 'user-3',
    isPinned: false,
    isDeleted: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'topic-4',
    title: '求助：第10级之后怎么快速升级？',
    content: '好不容易升到10级了，感觉升级变慢了好多。各位大佬有没有什么快速获取经验的方法推荐？先谢谢大家了！',
    authorId: 'user-4',
    isPinned: false,
    isDeleted: false,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
];

export const initialReplies = [
  {
    id: 'reply-1',
    topicId: 'topic-1',
    content: '欢迎欢迎！建议先从每日任务开始，每天坚持签到，很快就能上手的。有问题随时问～',
    authorId: 'user-3',
    isDeleted: false,
    createdAt: new Date(Date.now() - 86400000 * 2.5).toISOString(),
  },
  {
    id: 'reply-2',
    topicId: 'topic-1',
    content: '我也是新人，一起加油！可以加个好友吗？',
    authorId: 'user-4',
    isDeleted: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'reply-3',
    topicId: 'topic-2',
    content: '管理员辛苦了！这个指南很详细，对新人帮助很大。',
    authorId: 'user-2',
    isDeleted: false,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: 'reply-4',
    topicId: 'topic-3',
    content: '感谢分享！我一般是晚上做任务，感觉那时候时间比较充裕。',
    authorId: 'user-2',
    isDeleted: false,
    createdAt: new Date(Date.now() - 86400000 * 1.5).toISOString(),
  },
  {
    id: 'reply-5',
    topicId: 'topic-4',
    content: '可以多参与话题讨论，发帖和被点赞都有经验奖励的！',
    authorId: 'user-3',
    isDeleted: false,
    createdAt: new Date(Date.now() - 86400000 * 0.5).toISOString(),
  },
];
