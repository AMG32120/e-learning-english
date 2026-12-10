const puppeteer = require('puppeteer-core')

async function main() {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: 'new',
    args: ['--no-sandbox']
  })
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.evaluateOnNewDocument(() => {
    if (localStorage.getItem('session')) return
    localStorage.setItem('session', JSON.stringify({ username: 'tester', loginAt: Date.now() }))
    localStorage.setItem('user_tester', JSON.stringify({
      version: 1,
      profile: { nickname: '测试学员' },
      theme: 'blue',
      onboardingDone: true,
      placementDone: true,
      dailyGoal: 20,
      planMinutes: 90,
      prefs: { ttsGender: 'female', studyMode: 'stage' },
      progress: { stages: {}, recommendedStage: 'L1-1' },
      reviewPool: {},
      checkins: {},
      badges: [],
      levelExams: {},
      stats: { quizCount: 0, quizCorrect: 0, dailySentence: { date: '', key: '' }, masteredWords: [], reviewDone: 0 }
    }))
  })
  await page.goto('http://127.0.0.1:4173/#/plan', { waitUntil: 'networkidle0' })
  await page.waitForSelector('.plan-task')
  const initial = await page.evaluate(() => ({
    title: document.title,
    heading: document.querySelector('h1')?.textContent,
    taskCount: document.querySelectorAll('.plan-task').length,
    percent: document.querySelector('.plan-progress-ring strong')?.textContent,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }))
  await page.screenshot({ path: 'tests/shots/daily-plan-desktop.png', fullPage: true })
  await page.evaluate(() => document.querySelectorAll('.plan-minutes button')[2].click())
  await new Promise((resolve) => setTimeout(resolve, 800))
  const switched = await page.evaluate(() => document.body.textContent.includes('计划约 120 分钟'))
  await page.click('.task-check')
  await new Promise((resolve) => setTimeout(resolve, 500))
  const persisted = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('user_tester'))
    return data.planMinutes === 120 && data.dailyPlan.tasks[0].completedAt > 0
  })
  await page.reload({ waitUntil: 'networkidle0' })
  await page.waitForSelector('.plan-task')
  const afterReload = await page.evaluate(() => ({
    percent: document.querySelector('.plan-progress-ring strong')?.textContent,
    minutes: document.body.textContent.includes('计划约 120 分钟')
  }))
  await page.setViewport({ width: 390, height: 844 })
  await new Promise((resolve) => setTimeout(resolve, 300))
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  await page.screenshot({ path: 'tests/shots/daily-plan-mobile.png', fullPage: true })
  await page.setViewport({ width: 1280, height: 900 })
  await page.goto('http://127.0.0.1:4173/#/', { waitUntil: 'networkidle0' })
  await page.waitForSelector('.home-plan')
  const home = await page.evaluate(() => ({
    heading: document.querySelector('h1')?.textContent,
    nextTask: document.querySelector('.home-plan h2')?.textContent,
    progress: document.querySelector('.home-plan-percent')?.textContent,
    topLinks: [...document.querySelectorAll('.top-nav-link')].map((link) => link.textContent),
    hasOldRecommendation: !!document.querySelector('.home-recommend'),
    hasOldGoal: !!document.querySelector('.home-goal'),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }))
  await page.screenshot({ path: 'tests/shots/home-desktop.png', fullPage: true })

  await page.goto('http://127.0.0.1:4173/#/practice', { waitUntil: 'networkidle0' })
  await page.waitForSelector('.training-tool')
  const practice = await page.evaluate(() => ({
    tools: [...document.querySelectorAll('.training-tool-copy strong')].map((node) => node.textContent),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }))
  await page.click('.training-tool[href="#/writing"]')
  await page.waitForFunction(() => location.hash === '#/writing')

  await page.goto('http://127.0.0.1:4173/#/profile', { waitUntil: 'networkidle0' })
  await page.waitForSelector('.profile-goal')
  const profile = await page.evaluate(() => ({
    planSetting: document.querySelector('.profile-goal')?.textContent.includes('每日计划时长'),
    oldGoalSetting: document.body.textContent.includes('设定每天要完成的题量')
  }))

  await page.goto('http://127.0.0.1:4173/#/', { waitUntil: 'networkidle0' })
  await page.setViewport({ width: 390, height: 844 })
  await new Promise((resolve) => setTimeout(resolve, 300))
  const homeMobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  await page.screenshot({ path: 'tests/shots/home-mobile.png', fullPage: true })
  console.log(JSON.stringify({ initial, switched, persisted, afterReload, mobileOverflow, home, practice, writingRoute: true, profile, homeMobileOverflow, errors }, null, 2))
  await browser.close()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
