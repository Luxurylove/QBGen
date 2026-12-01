<template>
	<pc-layout :active="activeKey" title="数据统计">
		<!-- 顶部概览：6 个统计卡 -->
		<view class="stat-grid">
			<view class="stat-box" v-for="s in countCards" :key="s.label">
				<view class="stat-box-icon" :style="{ background: s.bg }">
					<ui-icon :name="s.icon" :size="38" :color="s.color" />
				</view>
				<view class="stat-box-text">
					<view class="stat-box-val">{{ s.value }}</view>
					<view class="stat-box-label">{{ s.label }}</view>
				</view>
			</view>
		</view>

		<view class="charts">
			<!-- 题型分布 -->
			<view class="card" aria-label="题型分布条形图">
				<view class="card-title">题型分布</view>
				<view v-for="t in overview.typeStats" :key="t.type" class="bar-row">
					<text class="bar-label">{{ t.type_text }}</text>
					<view class="bar-track">
						<view class="bar-fill bar-blue" :style="{ width: pct(t.count, overview.counts.questions) + '%' }"></view>
					</view>
					<text class="bar-val">{{ t.count }}</text>
				</view>
			</view>

			<!-- 难度分布 -->
			<view class="card" aria-label="难度分布条形图">
				<view class="card-title">难度分布</view>
				<view v-for="d in overview.diffStats" :key="d.difficulty" class="bar-row">
					<text class="bar-label">{{ d.diff_text }}</text>
					<view class="bar-track">
						<view class="bar-fill bar-green" :style="{ width: pct(d.count, overview.counts.questions) + '%' }"></view>
					</view>
					<text class="bar-val">{{ d.count }}</text>
				</view>
			</view>

			<!-- 各考试成绩 -->
			<view class="card exam-card" v-if="scores.length" aria-label="各考试成绩与分数段分布">
				<view class="card-title">各考试成绩</view>
				<view v-for="e in scores" :key="e.exam_id" class="exam-block">
					<view class="row-between">
						<text class="exam-name">{{ e.exam_title }}</text>
						<text class="muted">{{ e.count }} 人已出分</text>
					</view>
					<view class="muted line">平均分 {{ e.avg_score }} · 及格率 {{ e.pass_rate }}%</view>
					<view class="bands">
						<view v-for="(b, i) in e.bands" :key="i" class="band">
							<view class="band-track">
								<view class="band-fill" :style="{ height: bandHeight(b, e.bands) + '%' }"></view>
							</view>
							<text class="band-num">{{ b }}</text>
							<text class="band-label">{{ bandLabels[i] }}</text>
						</view>
					</view>
				</view>
			</view>
			<view v-else class="empty-tip">暂无已出分的考试数据</view>
		</view>
	</pc-layout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { call } from '@/common/request.js'
import { requireLogin } from '@/common/auth.js'

const activeKey = '/pages/admin/stats/stats'
const overview = ref({ counts: {}, roleStats: [], typeStats: [], diffStats: [] })
const scores = ref([])
const bandLabels = ['<60', '60-69', '70-79', '80-89', '90+']

// 概览卡：图标名 + 同色系底色/描边色
const CARDS = [
	{ label: '用户', key: 'users', icon: 'users', bg: 'var(--qb-primary-soft)', color: 'var(--qb-primary-strong)' },
	{ label: '分类', key: 'categories', icon: 'folder', bg: 'var(--qb-accent-soft)', color: '#7C4DFF' },
	{ label: '题目', key: 'questions', icon: 'book', bg: 'var(--qb-success-soft)', color: 'var(--qb-success)' },
	{ label: '试卷', key: 'papers', icon: 'file', bg: 'var(--qb-warning-soft)', color: 'var(--qb-warning)' },
	{ label: '考试', key: 'exams', icon: 'clipboard', bg: 'var(--qb-info-soft)', color: '#0E7490' },
	{ label: '答卷', key: 'exam_records', icon: 'edit', bg: 'var(--qb-danger-soft)', color: 'var(--qb-danger)' }
]

const countCards = computed(() => {
	const c = overview.value.counts || {}
	return CARDS.map(x => ({ ...x, value: c[x.key] || 0 }))
})

onShow(async () => {
	if (!requireLogin()) return
	overview.value = await call('qb-stats', 'overview')
	scores.value = await call('qb-stats', 'scoreStats')
})

function pct(n, total) {
	return total > 0 ? Math.round((n / total) * 100) : 0
}

function bandHeight(n, bands) {
	const max = Math.max(...bands, 1)
	return Math.round((n / max) * 100)
}
</script>

<style scoped>
/* ===== 图表区：窄屏单列，宽屏两列 ===== */
.charts {
	display: grid;
	grid-template-columns: 1fr;
	gap: var(--qb-sp-4);
}

.charts > .card {
	margin-bottom: 0;
}

.card-title {
	font-weight: 600;
	font-size: var(--qb-fs-lg);
	color: var(--qb-text-strong);
	margin-bottom: var(--qb-sp-5);
}

/* 横向条形图：标签 + 轨道 + 填充 + 数值（数值直接标注，不单靠颜色） */
.bar-row {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-3);
	margin-bottom: 18rpx;
}

.bar-row:last-child {
	margin-bottom: 0;
}

.bar-label {
	width: 110rpx;
	font-size: var(--qb-fs-base);
	color: var(--qb-text-secondary);
	flex-shrink: 0;
}

.bar-track {
	flex: 1;
	height: 22rpx;
	background: var(--qb-bg);
	border-radius: var(--qb-r-pill);
	overflow: hidden;
	min-width: 0;
}

.bar-fill {
	height: 100%;
	border-radius: var(--qb-r-pill);
	transition: width var(--qb-dur-base) var(--qb-ease);
}

.bar-blue {
	background: linear-gradient(90deg, #2F6AE0, #6B9DFF);
}

.bar-green {
	background: linear-gradient(90deg, var(--qb-success), #45C785);
}

.bar-val {
	width: 60rpx;
	font-size: var(--qb-fs-base);
	color: var(--qb-text-secondary);
	text-align: right;
	flex-shrink: 0;
	font-variant-numeric: tabular-nums;
}

/* ===== 各考试成绩 ===== */
.exam-block {
	border-top: 1rpx solid var(--qb-divider);
	padding-top: var(--qb-sp-4);
	margin-top: var(--qb-sp-4);
}

.exam-block:first-of-type {
	border-top: none;
	padding-top: 0;
	margin-top: 0;
}

.exam-name {
	font-weight: 600;
	color: var(--qb-text-strong);
	font-size: var(--qb-fs-md);
}

.line {
	margin-top: var(--qb-sp-1);
}

/* 5 段分数柱 */
.bands {
	display: grid;
	grid-template-columns: repeat(5, minmax(0, 1fr));
	margin-top: var(--qb-sp-6);
}

.band {
	display: flex;
	flex-direction: column;
	align-items: center;
	min-width: 0;
}

.band-track {
	height: 170rpx;
	width: 44rpx;
	background: var(--qb-bg);
	border-radius: var(--qb-r-sm);
	display: flex;
	align-items: flex-end;
	overflow: hidden;
}

.band-fill {
	width: 100%;
	background: linear-gradient(180deg, #6B9DFF, #2F6AE0);
	border-radius: var(--qb-r-sm);
	min-height: 4rpx;
	transition: height var(--qb-dur-base) var(--qb-ease);
}

.band-num {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text);
	margin-top: 10rpx;
	font-variant-numeric: tabular-nums;
}

.band-label {
	font-size: var(--qb-fs-xs);
	color: var(--qb-text-muted);
	margin-top: 2rpx;
}

/* ===== 宽屏布局 ===== */
@media (min-width: 900px) {
	.charts {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.exam-card {
		grid-column: 1 / -1;
	}

	.charts > .empty-tip {
		grid-column: 1 / -1;
	}

	.bar-track {
		height: 24rpx;
	}

	.band-track {
		height: 200rpx;
		width: 48rpx;
	}
}

/* 超宽屏：概览一行 6 卡 */
@media (min-width: 1200px) {
	.stat-grid {
		grid-template-columns: repeat(6, minmax(0, 1fr));
	}
}
</style>
