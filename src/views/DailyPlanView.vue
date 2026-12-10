<template>
  <div class="page-container daily-plan-page">
    <header class="plan-heading">
      <div>
        <p class="plan-eyebrow">今日学习闭环</p>
        <h1 class="page-title">每天知道该学什么</h1>
        <p class="page-subtitle">{{ plan.theme }}</p>
      </div>
      <div class="plan-date">{{ dateLabel }}</div>
    </header>

    <section class="card plan-overview">
      <div class="plan-progress-ring" :style="{ '--plan-progress': plan.percent + '%' }">
        <div>
          <strong>{{ plan.percent }}%</strong>
          <span>今日完成</span>
        </div>
      </div>
      <div class="plan-overview-info">
        <div class="plan-overview-title">已完成 {{ plan.completedCount }} / {{ plan.tasks.length }} 项</div>
        <p>计划约 {{ plan.minutes }} 分钟。完成关卡、复习和听力后会自动勾选，输出任务请在完成后确认。</p>
        <div class="plan-minutes" aria-label="选择每日计划时长">
          <span>每天可用</span>
          <button
            v-for="minutes in PLAN_MINUTES"
            :key="minutes"
            :class="{ active: plan.minutes === minutes }"
            @click="progress.setPlanMinutes(minutes)"
          >{{ minutes }} 分钟</button>
        </div>
      </div>
    </section>

    <section class="plan-focus card">
      <div>
        <span class="focus-label">今日优先</span>
        <strong>{{ focusTitle }}</strong>
        <p>{{ focusDescription }}</p>
      </div>
      <router-link :to="focusRoute" class="btn btn-primary">立即开始</router-link>
    </section>

    <section class="plan-list" aria-label="今日任务列表">
      <article v-for="task in plan.tasks" :key="task.id" class="card plan-task" :class="{ done: task.completedAt }">
        <div class="task-icon" :class="task.icon" aria-hidden="true">{{ taskIcon(task.icon) }}</div>
        <div class="task-main">
          <div class="task-meta">
            <span>{{ task.type }}</span>
            <span>{{ task.minutes }} 分钟</span>
            <span v-if="task.completedAt" class="task-done-label">已完成</span>
          </div>
          <h2>{{ task.title }}</h2>
          <p>{{ task.description }}</p>
        </div>
        <div class="task-actions">
          <router-link :to="task.route" class="btn btn-soft">{{ task.completedAt ? '再练一次' : '开始任务' }}</router-link>
          <button
            class="task-check"
            :class="{ checked: task.completedAt }"
            :aria-label="task.completedAt ? '取消完成' : '标记完成'"
            @click="progress.completePlanTask(task.id, !task.completedAt)"
          >{{ task.completedAt ? '✓' : '○' }}</button>
        </div>
      </article>
    </section>

    <section class="plan-footer-card card">
      <div>
        <h2>学习建议</h2>
        <p>先复习，再学新内容，最后完成一次说或写。遇到不懂的句子保留下来，第二天优先复习。</p>
      </div>
      <router-link to="/report" class="btn btn-ghost">查看学习周报</router-link>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useProgressStore } from '../stores/progress'
import { PLAN_MINUTES } from '../services/dailyPlan'

const progress = useProgressStore()
const plan = computed(() => progress.dailyPlan || progress.ensureDailyPlan())
const dateLabel = computed(() => new Intl.DateTimeFormat('zh-CN', {
  month: 'long',
  day: 'numeric',
  weekday: 'long'
}).format(new Date()))

const focusTask = computed(() => {
  const tasks = plan.value.tasks
  return tasks.find((task) => task.id === 'review' && !task.completedAt)
    || tasks.find((task) => !task.completedAt)
    || tasks[0]
})
const focusTitle = computed(() => focusTask.value.title)
const focusDescription = computed(() => focusTask.value.description)
const focusRoute = computed(() => focusTask.value.route)

function taskIcon(icon) {
  return { review: '↻', lesson: '▶', listen: '◖', output: '✎', vocab: 'Aa' }[icon] || '•'
}
</script>

<style scoped>
.plan-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}
.plan-eyebrow {
  color: var(--c-primary);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: var(--space-xs);
}
.plan-date {
  color: var(--c-text-secondary);
  font-size: 13px;
  white-space: nowrap;
  padding-top: 28px;
}
.plan-overview {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
}
.plan-progress-ring {
  --plan-progress: 0%;
  width: 116px;
  height: 116px;
  flex: 0 0 116px;
  border-radius: 50%;
  background: conic-gradient(var(--c-primary) var(--plan-progress), var(--c-primary-light) 0);
  display: grid;
  place-items: center;
}
.plan-progress-ring > div {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  background: var(--c-bg-card);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.plan-progress-ring strong {
  color: var(--c-primary);
  font-size: 26px;
  line-height: 1.1;
}
.plan-progress-ring span {
  color: var(--c-text-secondary);
  font-size: 12px;
  margin-top: 4px;
}
.plan-overview-info { flex: 1; min-width: 0; }
.plan-overview-title { font-size: 18px; font-weight: 700; }
.plan-overview-info p {
  color: var(--c-text-secondary);
  font-size: 13px;
  line-height: 1.7;
  margin: 6px 0 12px;
}
.plan-minutes {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-xs);
  font-size: 13px;
  color: var(--c-text-secondary);
}
.plan-minutes button {
  border: 1px solid var(--c-border);
  border-radius: 999px;
  background: var(--c-bg-card);
  color: var(--c-text-secondary);
  padding: 5px 12px;
  cursor: pointer;
}
.plan-minutes button.active {
  border-color: var(--c-primary);
  background: var(--c-primary-light);
  color: var(--c-primary);
}
.plan-focus {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  border-left: 4px solid var(--c-primary);
}
.focus-label {
  display: block;
  color: var(--c-primary);
  font-size: 12px;
  margin-bottom: 4px;
}
.plan-focus strong { font-size: 17px; }
.plan-focus p {
  color: var(--c-text-secondary);
  font-size: 13px;
  margin-top: 4px;
}
.plan-list {
  display: grid;
  gap: var(--space-md);
  margin: var(--space-lg) 0;
}
.plan-task {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}
.plan-task.done { border-color: var(--c-accent); }
.task-icon {
  width: 46px;
  height: 46px;
  flex: 0 0 46px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: var(--c-primary-light);
  color: var(--c-primary);
  font-weight: 700;
}
.task-icon.listen { background: var(--c-bg-soft); color: var(--c-accent); }
.task-icon.output { background: var(--c-bg-soft); color: var(--c-warn); }
.task-main { flex: 1; min-width: 0; }
.task-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--c-text-muted);
  font-size: 12px;
}
.task-done-label { color: var(--c-accent); }
.task-main h2 { font-size: 16px; margin: 3px 0; }
.task-main p { color: var(--c-text-secondary); font-size: 13px; line-height: 1.6; }
.task-actions {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex: 0 0 auto;
}
.task-check {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--c-border);
  background: var(--c-bg-card);
  color: var(--c-text-muted);
  font-size: 20px;
  cursor: pointer;
}
.task-check.checked {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
}
.plan-footer-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
}
.plan-footer-card h2 { font-size: 15px; }
.plan-footer-card p { color: var(--c-text-secondary); font-size: 13px; margin-top: 4px; }
@media (max-width: 640px) {
  .plan-heading { flex-direction: column; gap: 0; }
  .plan-date { padding-top: 0; }
  .plan-overview { align-items: flex-start; gap: var(--space-md); }
  .plan-progress-ring { width: 92px; height: 92px; flex-basis: 92px; }
  .plan-progress-ring > div { width: 72px; height: 72px; }
  .plan-progress-ring strong { font-size: 21px; }
  .plan-focus, .plan-footer-card { align-items: flex-start; flex-direction: column; }
  .plan-task { align-items: flex-start; flex-wrap: wrap; }
  .task-actions { width: 100%; justify-content: flex-end; }
}
</style>
