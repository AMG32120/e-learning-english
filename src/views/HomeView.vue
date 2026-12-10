<template>
  <div class="page-container home">
    <header class="home-header">
      <div>
        <h1 class="page-title">{{ todayGreeting }}，{{ auth.nickname }}</h1>
        <p class="page-subtitle">专注今天的计划，比一次学很多更重要。</p>
      </div>
      <span class="home-date">{{ dateLabel }}</span>
    </header>

    <section class="card home-plan">
      <div class="home-plan-head">
        <div>
          <span class="section-label">今日学习计划</span>
          <h2>{{ nextTask ? nextTask.title : '今天的任务已全部完成' }}</h2>
        </div>
        <div class="home-plan-percent">{{ plan.percent }}<span>%</span></div>
      </div>
      <p class="home-plan-meta">
        已完成 {{ plan.completedCount }} / {{ plan.tasks.length }} 项 · 计划约 {{ plan.minutes }} 分钟
      </p>
      <div class="home-plan-bar" aria-hidden="true">
        <div class="home-plan-fill" :style="{ width: plan.percent + '%' }"></div>
      </div>
      <div class="home-plan-actions">
        <router-link :to="nextTask ? nextTask.route : '/plan'" class="btn btn-primary">
          {{ nextTask ? '继续学习' : '查看今日计划' }}
        </router-link>
        <router-link to="/plan" class="btn btn-ghost">全部任务</router-link>
      </div>
    </section>

    <section class="card home-overview">
      <div class="section-label">学习概览</div>
      <div class="home-stats">
        <router-link to="/progress" class="home-stat">
          <strong>{{ completedStages }}<span> / {{ availableTotal }}</span></strong>
          <span>已通关卡</span>
        </router-link>
        <router-link to="/review" class="home-stat">
          <strong>{{ reviewDueCount }}</strong>
          <span>待复习</span>
        </router-link>
        <router-link to="/progress" class="home-stat">
          <strong>{{ overallPercent }}<span>%</span></strong>
          <span>总进度</span>
        </router-link>
      </div>
      <router-link v-if="reviewDueCount > 0" to="/review" class="home-review-link">
        有 {{ reviewDueCount }} 项内容等待复习，优先巩固 →
      </router-link>
    </section>

    <section class="home-quick">
      <router-link to="/map" class="quick-item">
        <span class="quick-icon">▶</span>
        <span><strong>关卡学习</strong><small>沿主线循序渐进</small></span>
      </router-link>
      <router-link to="/practice" class="quick-item">
        <span class="quick-icon">✦</span>
        <span><strong>专项训练</strong><small>听力、口语与写作</small></span>
      </router-link>
      <router-link to="/report" class="quick-item">
        <span class="quick-icon">↗</span>
        <span><strong>学习周报</strong><small>回顾近期投入与效果</small></span>
      </router-link>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useProgressStore } from '../stores/progress'
import { LEVELS } from '../data/levels'

const auth = useAuthStore()
const progress = useProgressStore()
const plan = computed(() => progress.dailyPlan || progress.ensureDailyPlan())
const nextTask = computed(() => plan.value.tasks.find((task) => !task.completedAt))
const availableTotal = LEVELS.reduce(
  (sum, level) => sum + level.stages.filter((stage) => stage.available !== false).length,
  0
)
const completedStages = computed(() => progress.totalCompletedStages)
const reviewDueCount = computed(() => progress.reviewDueCount)
const overallPercent = computed(() => availableTotal ? Math.round(completedStages.value / availableTotal * 100) : 0)
const todayGreeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 12) return '早上好'
  if (hour < 18) return '下午好'
  return '晚上好'
})
const dateLabel = computed(() => new Intl.DateTimeFormat('zh-CN', {
  month: 'long',
  day: 'numeric',
  weekday: 'long'
}).format(new Date()))
</script>

<style scoped>
.home-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}
.home-date {
  color: var(--c-text-secondary);
  font-size: 13px;
  white-space: nowrap;
  padding-top: 10px;
}
.section-label {
  display: block;
  color: var(--c-primary);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: var(--space-xs);
}
.home-plan { border-left: 4px solid var(--c-primary); }
.home-plan-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-md); }
.home-plan h2 { font-size: 22px; line-height: 1.4; }
.home-plan-percent { color: var(--c-primary); font-size: 32px; font-weight: 800; white-space: nowrap; }
.home-plan-percent span { font-size: 16px; }
.home-plan-meta { color: var(--c-text-secondary); font-size: 13px; margin: 8px 0 12px; }
.home-plan-bar { height: 8px; border-radius: 999px; background: var(--c-primary-light); overflow: hidden; }
.home-plan-fill { height: 100%; border-radius: inherit; background: var(--c-primary); transition: width 0.3s ease; }
.home-plan-actions { display: flex; gap: var(--space-sm); margin-top: var(--space-md); }
.home-overview { margin-top: var(--space-md); }
.home-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-sm); }
.home-stat { display: flex; flex-direction: column; align-items: center; gap: 4px; color: inherit; text-decoration: none; padding: 8px 4px; }
.home-stat strong { color: var(--c-primary); font-size: 24px; }
.home-stat strong span { color: var(--c-text-secondary); font-size: 13px; font-weight: 500; }
.home-stat > span { color: var(--c-text-secondary); font-size: 13px; }
.home-review-link { display: block; margin-top: var(--space-md); padding-top: var(--space-md); border-top: 1px solid var(--c-border); color: var(--c-primary); font-size: 13px; text-decoration: none; }
.home-quick { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-md); margin-top: var(--space-md); }
.quick-item { display: flex; align-items: center; gap: 10px; padding: 16px; border: 1px solid var(--c-border); border-radius: 14px; background: var(--c-bg-card); color: inherit; text-decoration: none; }
.quick-icon { display: grid; place-items: center; flex: 0 0 34px; height: 34px; border-radius: 10px; background: var(--c-primary-light); color: var(--c-primary); font-weight: 700; }
.quick-item strong { display: block; font-size: 14px; }
.quick-item small { display: block; margin-top: 3px; color: var(--c-text-secondary); font-size: 12px; }
@media (max-width: 640px) {
  .home-header { flex-direction: column; gap: 0; }
  .home-date { padding-top: 0; }
  .home-plan h2 { font-size: 19px; }
  .home-plan-percent { font-size: 27px; }
  .home-quick { grid-template-columns: 1fr; gap: var(--space-sm); }
  .quick-item { padding: 13px 16px; }
}
</style>
