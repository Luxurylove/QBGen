<template>
	<pc-layout :active="activeKey" title="数据统计">
		<view class="stats-wrap">
			<!-- 页头：说明 + 更新时间 + 刷新 -->
			<view class="page-head">
				<view class="page-head-text">
					<view class="page-head-title">数据统计</view>
					<view class="page-head-sub">
						题库、试卷与考试的整体运行情况<text v-if="updatedAt"> · 更新于 {{ updatedAt }}</text>
					</view>
				</view>
				<button
					class="btn-plain btn-sm refresh-btn"
					:disabled="loading"
					:aria-busy="loading ? 'true' : 'false'"
					@click="load"
				>
					<ui-icon name="refresh" :size="26" />
					<text>{{ loading ? '刷新中' : '刷新' }}</text>
				</button>
			</view>

			<!-- 加载骨架：避免数据回来前布局跳动 -->
			<template v-if="loading && !loaded">
				<view class="kpi-grid">
					<view v-for="i in 6" :key="i" class="kpi skeleton"></view>
				</view>
				<view class="charts">
					<view class="card skeleton-block"></view>
					<view class="card skeleton-block"></view>
				</view>
			</template>

			<template v-else>
				<!-- KPI 概览：标签 + 数值锚点 + 真实派生的副信息 -->
				<view class="kpi-grid">
					<view v-for="s in countCards" :key="s.label" class="kpi">
						<view class="kpi-top">
							<text class="kpi-label">{{ s.label }}</text>
							<view class="kpi-icon" :style="{ background: s.bg }">
								<ui-icon :name="s.icon" :size="30" :color="s.color" />
							</view>
						</view>
						<view class="kpi-val">{{ s.value }}</view>
						<view class="kpi-sub">{{ s.sub }}</view>
					</view>
				</view>

				<view class="charts">
					<!-- 题型分布：环形图 + 图例直接标数 -->
					<view class="card chart-card" aria-label="题型分布环形图">
						<view class="card-head">
							<view class="card-title">题型分布</view>
							<text class="card-meta">共 {{ totalQuestions }} 题</text>
						</view>
						<view v-if="overview.typeStats.length" class="donut-row">
							<view class="donut" :style="{ background: donutBg }" role="img" :aria-label="donutAria">
								<view class="donut-hole">
									<view class="donut-num">{{ totalQuestions }}</view>
									<view class="donut-cap">题目</view>
								</view>
							</view>
							<view class="legend">
								<view v-for="t in overview.typeStats" :key="t.type" class="legend-row">
									<view class="legend-sw" :style="{ background: typeColor(t.type) }"></view>
									<text class="legend-label">{{ t.type_text }}</text>
									<text class="legend-val">{{ t.count }}</text>
									<text class="legend-pct">{{ pct(t.count, totalQuestions) }}%</text>
								</view>
							</view>
						</view>
						<view v-else class="empty-tip">暂无题目数据</view>
					</view>

					<!-- 难度分布：数值直接标注 + 语义色进度条 -->
					<view class="card chart-card" aria-label="难度分布条形图">
						<view class="card-head">
							<view class="card-title">难度分布</view>
							<text class="card-meta">按题目数</text>
						</view>
						<view v-if="diffOrdered.length">
							<view v-for="d in diffOrdered" :key="d.difficulty" class="diff-row">
								<view class="diff-head">
									<text class="diff-label">{{ d.diff_text }}</text>
									<text class="diff-val">{{ d.count }} 题 · {{ pct(d.count, totalQuestions) }}%</text>
								</view>
								<view class="bar-track">
									<view
										class="bar-fill"
										:class="['diff-' + d.difficulty]"
										:style="{ width: pct(d.count, totalQuestions) + '%' }"
									></view>
								</view>
							</view>
						</view>
						<view v-else class="empty-tip">暂无题目数据</view>
					</view>
				</view>

				<!-- 角色构成：单条堆叠 + 图例 -->
				<view v-if="roleStats.length" class="card role-card" aria-label="用户角色构成堆叠条">
					<view class="card-head">
						<view class="card-title">角色构成</view>
						<text class="card-meta">共 {{ totalUsers }} 个账号</text>
					</view>
					<view class="stack-bar" role="img" :aria-label="roleAria">
						<view
							v-for="r in roleStats"
							:key="r.role"
							class="stack-seg"
							:style="{ width: rolePct(r) + '%', background: roleColor(r.role) }"
						></view>
					</view>
					<view class="stack-legend">
						<view v-for="r in roleStats" :key="r.role" class="legend-row inline">
							<view class="legend-sw" :style="{ background: roleColor(r.role) }"></view>
							<text class="legend-label">{{ roleText[r.role] }}</text>
							<text class="legend-val">{{ r.count }}</text>
							<text class="legend-pct">{{ rolePct(r) }}%</text>
						</view>
					</view>
				</view>

				<!-- 各考试成绩：指标 chip + 分数段柱状（细网格线） -->
				<view v-if="scores.length" class="card exam-card" aria-label="各考试成绩与分数段分布">
					<view class="card-head">
						<view class="card-title">各考试成绩</view>
						<text class="card-meta">{{ scores.length }} 场已出分</text>
					</view>
					<view v-for="e in scores" :key="e.exam_id" class="exam-block">
						<view class="row-between exam-head">
							<text class="exam-name">{{ e.exam_title }}</text>
							<view class="exam-chips">
								<text class="chip">
									<ui-icon name="trending" :size="24" color="var(--qb-primary-strong)" />
									平均分 {{ e.avg_score }}
								</text>
								<text class="chip">
									<ui-icon name="check-circle" :size="24" color="var(--qb-success)" />
									及格率 {{ e.pass_rate }}%
								</text>
								<text class="chip">
									<ui-icon name="users" :size="24" color="var(--qb-text-muted)" />
									{{ e.count }} 人已出分
								</text>
							</view>
						</view>
						<view class="bands">
							<view v-for="(b, i) in e.bands" :key="i" class="band">
								<text class="band-num" :class="{ zero: b === 0 }">{{ b }}</text>
								<view class="band-track">
									<view class="band-fill" :style="{ height: bandHeight(b, e.bands) + '%' }"></view>
								</view>
								<text class="band-label">{{ bandLabels[i] }}</text>
							</view>
						</view>
					</view>
				</view>
				<view v-else class="card empty-card">
					<view class="empty-icon">
						<ui-icon name="bar-chart" :size="80" />
					</view>
					<view class="empty-text">暂无已出分的考试数据</view>
					<view class="muted">学生交卷并完成阅卷后，这里会展示平均分、及格率与分数段分布</view>
				</view>
			</template>
		</view>
	</pc-layout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { call } from '@/common/request.js'
import { requireLogin, ROLE_TEXT } from '@/common/auth.js'

const activeKey = '/pages/admin/stats/stats'
const roleText = ROLE_TEXT
const overview = ref({ counts: {}, roleStats: [], typeStats: [], diffStats: [] })
const scores = ref([])
const loading = ref(false)
const loaded = ref(false)
const updatedAt = ref('')
const bandLabels = ['<60', '60-69', '70-79', '80-89', '90+']

// 图表用色：图例始终带文字标注，不单靠颜色传意
const TYPE_COLORS = { single: '#2F6AE0', multiple: '#7C4DFF', judge: '#0E7490', fill: '#E68A00', essay: '#19A15F' }
const ROLE_COLORS = { student: '#2F6AE0', teacher: '#19A15F', admin: '#E68A00' }

const CARDS = [
	{ label: '用户', key: 'users', icon: 'users', bg: 'var(--qb-primary-soft)', color: 'var(--qb-primary-strong)' },
	{ label: '分类', key: 'categories', icon: 'folder', bg: 'var(--qb-accent-soft)', color: '#7C4DFF' },
	{ label: '题目', key: 'questions', icon: 'book', bg: 'var(--qb-success-soft)', color: 'var(--qb-success)' },
	{ label: '试卷', key: 'papers', icon: 'file', bg: 'var(--qb-warning-soft)', color: 'var(--qb-warning)' },
	{ label: '考试', key: 'exams', icon: 'clipboard', bg: 'var(--qb-info-soft)', color: '#0E7490' },
	{ label: '答卷', key: 'exam_records', icon: 'edit', bg: 'var(--qb-danger-soft)', color: 'var(--qb-danger)' }
]

const totalQuestions = computed(() => overview.value.counts.questions || 0)
const totalUsers = computed(() => overview.value.counts.users || 0)
const roleStats = computed(() => overview.value.roleStats || [])
const diffOrdered = computed(() => [...(overview.value.diffStats || [])].sort((a, b) => a.difficulty - b.difficulty))

// KPI 副信息：全部由已有数据派生，不造趋势数字
const countCards = computed(() => {
	const c = overview.value.counts || {}
	const subs = {
		users: roleStats.value.filter(r => r.count > 0).map(r => `${roleText[r.role]} ${r.count}`).join(' · ') || '暂无账号',
		categories: c.categories ? `平均 ${Math.round((c.questions || 0) / c.categories)} 题/分类` : '暂无分类',
		questions: `${(overview.value.typeStats || []).length} 种题型 · ${(overview.value.diffStats || []).length} 档难度`,
		papers: `支撑 ${c.exams || 0} 场考试`,
		exams: `${scores.value.length} 场已出分`,
		exam_records: c.users ? `人均 ${((c.exam_records || 0) / c.users).toFixed(1)} 份` : '暂无作答'
	}
	return CARDS.map(x => ({ ...x, value: c[x.key] || 0, sub: subs[x.key] || '' }))
})

const donutBg = computed(() => {
	const total = totalQuestions.value
	if (!total) return 'var(--qb-neutral-soft)'
	let acc = 0
	const stops = overview.value.typeStats.map(t => {
		const from = (acc / total) * 360
		acc += t.count
		const to = (acc / total) * 360
		return `${typeColor(t.type)} ${from}deg ${to}deg`
	})
	return `conic-gradient(${stops.join(', ')})`
})

const donutAria = computed(() =>
	overview.value.typeStats.map(t => `${t.type_text} ${t.count} 题`).join('，')
)

const roleAria = computed(() =>
	roleStats.value.map(r => `${roleText[r.role]} ${r.count} 人`).join('，')
)

onShow(() => {
	if (!requireLogin()) return
	load()
})

async function load() {
	loading.value = true
	try {
		const [ov, sc] = await Promise.all([
			call('qb-stats', 'overview'),
			call('qb-stats', 'scoreStats')
		])
		overview.value = ov
		scores.value = sc
		const d = new Date()
		const p = n => String(n).padStart(2, '0')
		updatedAt.value = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
		loaded.value = true
	} finally {
		loading.value = false
	}
}

function typeColor(type) {
	return TYPE_COLORS[type] || '#94A3B8'
}

function roleColor(role) {
	return ROLE_COLORS[role] || '#94A3B8'
}

function rolePct(r) {
	return totalUsers.value > 0 ? Math.round((r.count / totalUsers.value) * 100) : 0
}

function pct(n, total) {
	return total > 0 ? Math.round((n / total) * 100) : 0
}

function bandHeight(n, bands) {
	const max = Math.max(...bands, 1)
	return Math.round((n / max) * 100)
}
</script>

<style scoped>
.stats-wrap {
	max-width: 1200px;
	margin: 0 auto;
}

/* ===== 页头 ===== */
.page-head {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	gap: var(--qb-sp-4);
	margin-bottom: var(--qb-sp-5);
	flex-wrap: wrap;
}

.page-head-title {
	font-size: var(--qb-fs-xl);
	font-weight: 700;
	color: var(--qb-text-strong);
	line-height: 1.3;
}

.page-head-sub {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-muted);
	margin-top: 4rpx;
	font-variant-numeric: tabular-nums;
}

.refresh-btn {
	display: inline-flex;
	align-items: center;
	gap: 8rpx;
	min-height: 64rpx;
}

/* ===== KPI 卡：标签-数值-副信息 三段式 ===== */
.kpi-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--qb-sp-4);
	margin-bottom: var(--qb-sp-4);
}

.kpi {
	background: var(--qb-surface);
	border-radius: var(--qb-r-md);
	padding: var(--qb-sp-5) var(--qb-sp-5) var(--qb-sp-4);
	box-shadow: var(--qb-sh-1);
	border: 1rpx solid var(--qb-border-light);
	transition: box-shadow 180ms var(--qb-ease), transform 180ms var(--qb-ease);
}

@media (min-width: 900px) {
	.kpi-grid {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.kpi:hover {
		box-shadow: var(--qb-sh-2);
		transform: translateY(-2rpx);
	}
}

@media (min-width: 1200px) {
	.kpi-grid {
		grid-template-columns: repeat(6, minmax(0, 1fr));
	}
}

.kpi-top {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: var(--qb-sp-3);
}

.kpi-label {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-secondary);
	font-weight: 500;
}

.kpi-icon {
	width: 56rpx;
	height: 56rpx;
	border-radius: var(--qb-r-md);
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.kpi-val {
	font-size: var(--qb-fs-3xl);
	font-weight: 700;
	color: var(--qb-text-strong);
	line-height: 1.15;
	font-variant-numeric: tabular-nums;
}

.kpi-sub {
	font-size: var(--qb-fs-xs);
	color: var(--qb-text-muted);
	margin-top: 6rpx;
	min-height: 32rpx;
	font-variant-numeric: tabular-nums;
}

/* ===== 图表卡通用 ===== */
.charts {
	display: grid;
	grid-template-columns: 1fr;
	gap: var(--qb-sp-4);
}

.charts > .card {
	margin-bottom: 0;
}

@media (min-width: 900px) {
	.charts {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

.card-head {
	display: flex;
	justify-content: space-between;
	align-items: baseline;
	gap: var(--qb-sp-3);
	margin-bottom: var(--qb-sp-5);
}

.card-title {
	font-weight: 600;
	font-size: var(--qb-fs-lg);
	color: var(--qb-text-strong);
}

.card-meta {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-muted);
	font-variant-numeric: tabular-nums;
}

.role-card,
.exam-card {
	margin-top: var(--qb-sp-4);
}

/* ===== 环形图 + 图例 ===== */
.donut-row {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-6);
}

.donut {
	width: 220rpx;
	height: 220rpx;
	border-radius: 50%;
	position: relative;
	flex-shrink: 0;
}

.donut-hole {
	position: absolute;
	inset: 22%;
	background: var(--qb-surface);
	border-radius: 50%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.donut-num {
	font-size: var(--qb-fs-xl);
	font-weight: 700;
	color: var(--qb-text-strong);
	line-height: 1.1;
	font-variant-numeric: tabular-nums;
}

.donut-cap {
	font-size: var(--qb-fs-xs);
	color: var(--qb-text-muted);
}

.legend {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: var(--qb-sp-2);
}

.legend-row {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-2);
	font-size: var(--qb-fs-base);
}

.legend-sw {
	width: 18rpx;
	height: 18rpx;
	border-radius: 5rpx;
	flex-shrink: 0;
}

.legend-label {
	color: var(--qb-text-secondary);
	flex: 1;
	min-width: 0;
}

.legend-row.inline .legend-label {
	flex: none;
}

.legend-val {
	color: var(--qb-text-strong);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}

.legend-pct {
	width: 72rpx;
	text-align: right;
	color: var(--qb-text-muted);
	font-size: var(--qb-fs-sm);
	font-variant-numeric: tabular-nums;
}

/* ===== 难度条 ===== */
.diff-row {
	margin-bottom: var(--qb-sp-5);
}

.diff-row:last-child {
	margin-bottom: 0;
}

.diff-head {
	display: flex;
	justify-content: space-between;
	align-items: baseline;
	margin-bottom: var(--qb-sp-2);
}

.diff-label {
	font-size: var(--qb-fs-base);
	color: var(--qb-text-secondary);
}

.diff-val {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-muted);
	font-variant-numeric: tabular-nums;
}

.bar-track {
	height: 20rpx;
	background: var(--qb-bg);
	border-radius: var(--qb-r-pill);
	overflow: hidden;
}

.bar-fill {
	height: 100%;
	border-radius: var(--qb-r-pill);
	transition: width var(--qb-dur-base) var(--qb-ease);
}

.diff-1 { background: var(--qb-success); }
.diff-2 { background: var(--qb-warning); }
.diff-3 { background: var(--qb-danger); }

/* ===== 角色堆叠条 ===== */
.stack-bar {
	display: flex;
	height: 28rpx;
	border-radius: var(--qb-r-pill);
	overflow: hidden;
	background: var(--qb-bg);
}

.stack-seg {
	height: 100%;
	transition: width var(--qb-dur-base) var(--qb-ease);
}

.stack-legend {
	display: flex;
	flex-wrap: wrap;
	gap: var(--qb-sp-2) var(--qb-sp-6);
	margin-top: var(--qb-sp-4);
}

/* ===== 考试成绩 ===== */
.exam-block {
	border-top: 1rpx solid var(--qb-divider);
	padding-top: var(--qb-sp-5);
	margin-top: var(--qb-sp-5);
}

.exam-block:first-of-type {
	border-top: none;
	padding-top: 0;
	margin-top: 0;
}

.exam-head {
	flex-wrap: wrap;
	gap: var(--qb-sp-2);
}

.exam-name {
	font-weight: 600;
	color: var(--qb-text-strong);
	font-size: var(--qb-fs-md);
}

.exam-chips {
	display: flex;
	flex-wrap: wrap;
	gap: var(--qb-sp-2);
}

.chip {
	display: inline-flex;
	align-items: center;
	gap: 6rpx;
	background: var(--qb-neutral-soft);
	color: var(--qb-text-secondary);
	border-radius: var(--qb-r-pill);
	padding: 6rpx 18rpx;
	font-size: var(--qb-fs-xs);
	font-variant-numeric: tabular-nums;
}

/* 分数段柱：数值在柱顶，轨道带 25% 细网格线 */
.bands {
	display: grid;
	grid-template-columns: repeat(5, minmax(0, 1fr));
	gap: var(--qb-sp-3);
	margin-top: var(--qb-sp-5);
}

.band {
	display: flex;
	flex-direction: column;
	align-items: center;
	min-width: 0;
}

.band-num {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text);
	font-weight: 600;
	margin-bottom: 6rpx;
	font-variant-numeric: tabular-nums;
}

.band-num.zero {
	color: var(--qb-text-muted);
	font-weight: 400;
}

.band-track {
	height: 180rpx;
	width: 100%;
	max-width: 72rpx;
	background-color: var(--qb-bg);
	background-image: repeating-linear-gradient(
		to top,
		transparent 0,
		transparent calc(25% - 1px),
		var(--qb-divider) calc(25% - 1px),
		var(--qb-divider) 25%
	);
	border-radius: var(--qb-r-sm);
	display: flex;
	align-items: flex-end;
	justify-content: center;
	overflow: hidden;
}

.band-fill {
	width: 100%;
	background: linear-gradient(180deg, #6B9DFF, #2F6AE0);
	border-radius: var(--qb-r-sm);
	min-height: 4rpx;
	transition: height var(--qb-dur-base) var(--qb-ease);
}

.band-label {
	font-size: var(--qb-fs-xs);
	color: var(--qb-text-muted);
	margin-top: 8rpx;
	font-variant-numeric: tabular-nums;
}

@media (min-width: 900px) {
	.band-track {
		height: 210rpx;
	}
}

/* ===== 空状态 / 骨架 ===== */
.empty-card {
	text-align: center;
	padding: 80rpx var(--qb-sp-5);
	margin-top: var(--qb-sp-4);
}

.empty-text {
	color: var(--qb-text-secondary);
	font-size: var(--qb-fs-md);
	font-weight: 600;
	margin-top: var(--qb-sp-4);
}

.empty-card .muted {
	margin-top: var(--qb-sp-2);
}

.skeleton,
.skeleton-block {
	background-color: var(--qb-neutral-soft);
	background-image: linear-gradient(90deg, transparent 25%, rgba(255, 255, 255, 0.7) 37%, transparent 63%);
	background-size: 400% 100%;
	animation: shimmer 1.3s var(--qb-ease) infinite;
}

.skeleton {
	height: 190rpx;
	border-radius: var(--qb-r-md);
}

.skeleton-block {
	height: 320rpx;
}

@keyframes shimmer {
	0% { background-position: 100% 0; }
	100% { background-position: 0 0; }
}
</style>
