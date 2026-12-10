/* 每日学习计划：根据当前进度、到期复习量和可用时间生成稳定的任务闭环。 */
export const PLAN_MINUTES = [60, 90, 120]

const TASK_BLUEPRINTS = {
  review: {
    id: 'review',
    type: '复习',
    title: '错词错题复习',
    description: '优先处理今天到期的复习内容，连续答对后移出复习池。',
    route: '/review',
    icon: 'review'
  },
  lesson: {
    id: 'lesson',
    type: '主线',
    title: '推荐关卡学习',
    description: '完成当前推荐关卡，保持主线进度持续向前。',
    route: '',
    icon: 'lesson'
  },
  listening: {
    id: 'listening',
    type: '输入',
    title: '精听与跟读',
    description: '选择一段适合当前水平的材料，先听大意，再看文本查漏。',
    route: '/listen',
    icon: 'listen'
  },
  output: {
    id: 'output',
    type: '输出',
    title: '口语或写作输出',
    description: '围绕今天的学习内容表达一次，并获得反馈。',
    route: '/chat',
    icon: 'output'
  },
  vocab: {
    id: 'vocab',
    type: '积累',
    title: '词汇快速巩固',
    description: '用卡片快速复习已学词汇，把易忘词加入生词本。',
    route: '/flashcards',
    icon: 'vocab'
  }
}

function weekdayTheme(dateKey) {
  const day = new Date(`${dateKey}T12:00:00`).getDay()
  if (day === 0 || day === 6) return '周末巩固：复习为主，搭配一次完整输出'
  if (day === 1) return '新周启动：先复习，再推进一个推荐关卡'
  if (day === 3) return '周中加强：今天多安排一次听力输入'
  if (day === 5) return '周末前收尾：完成主线，并用写作总结本周学习'
  return '稳步推进：输入、输出和复习保持平衡'
}

export function buildDailyPlan({ dateKey, minutes = 90, recommendedStage = 'L1-1', reviewDueCount = 0, completedTasks = {} }) {
  const safeMinutes = PLAN_MINUTES.includes(Number(minutes)) ? Number(minutes) : 90
  const ratio = safeMinutes / 90
  const taskMinutes = {
    review: Math.round((reviewDueCount > 0 ? 20 : 10) * ratio),
    lesson: Math.round(30 * ratio),
    listening: Math.round(15 * ratio),
    output: Math.round(15 * ratio),
    vocab: Math.round(10 * ratio)
  }
  const stageRoute = recommendedStage ? `/stage/${recommendedStage}` : '/map'
  const tasks = Object.values(TASK_BLUEPRINTS).map((task) => ({
    ...task,
    route: task.id === 'lesson' ? stageRoute : task.route,
    minutes: taskMinutes[task.id],
    completedAt: completedTasks[task.id] || 0
  }))
  const done = tasks.filter((task) => task.completedAt).length
  return {
    date: dateKey,
    minutes: safeMinutes,
    theme: weekdayTheme(dateKey),
    reviewDueCount,
    recommendedStage,
    tasks,
    completedCount: done,
    percent: Math.round((done / tasks.length) * 100),
    updatedAt: 0
  }
}

export function normalizePlanMinutes(value) {
  const n = Number(value)
  return PLAN_MINUTES.includes(n) ? n : 90
}
