<template>
	<pc-layout :active="activeKey" title="自动组卷">
		<view class="gen-wrap">
			<!-- ===== 组卷条件 ===== -->
			<view class="card">
				<view class="section-title">组卷条件</view>

				<view class="form-item">
					<text class="form-label"><text class="req">*</text>试卷标题</text>
					<input class="form-input" v-model="title" aria-label="试卷标题" placeholder="如：数据结构单元测试卷" />
				</view>

				<view class="row-2">
					<view class="form-item">
						<text class="form-label">考试时长（分钟）</text>
						<input class="form-input" type="number" v-model.number="duration" aria-label="考试时长（分钟）" />
					</view>
					<view class="form-item">
						<text class="form-label">及格分数</text>
						<input class="form-input" type="number" v-model.number="passScore" aria-label="及格分数" />
					</view>
				</view>

				<view class="form-item">
					<text class="form-label">抽题范围（不勾选则全部）</text>
					<view class="seg">
						<text
							v-for="c in cats"
							:key="c._id"
							class="seg-item"
							:class="{ active: selectedCats.includes(c._id) }"
							role="button"
							tabindex="0"
							:aria-pressed="selectedCats.includes(c._id) ? 'true' : 'false'"
							@click="toggleCat(c._id)"
							@keydown.enter="toggleCat(c._id)"
						>{{ c.name }}</text>
					</view>
				</view>

				<!-- 题型规则行：宽屏一行 grid，窄屏堆叠；v-for 保留 -->
				<view class="rule-list">
					<view v-for="r in rules" :key="r.type" class="rule-row">
						<view class="rule-name">{{ r.name }}</view>
						<view class="rule-field">
							<text class="rule-cap">每题</text>
							<input class="mini-input" type="number" v-model.number="r.score" :aria-label="`${r.name}每题分值`" />
							<text class="rule-cap">分</text>
						</view>
						<view class="rule-field">
							<text class="rule-cap">数量</text>
							<input class="mini-input" type="number" v-model.number="r.count" :aria-label="`${r.name}数量`" />
						</view>
						<view class="rule-field rule-diff">
							<text class="rule-cap">难度</text>
							<view class="seg">
								<text
									v-for="(d, i) in ['随机', '简单', '中等', '困难']"
									:key="i"
									class="seg-item small"
									:class="{ active: r.difficulty === i }"
									role="button"
									tabindex="0"
									:aria-pressed="r.difficulty === i ? 'true' : 'false'"
									:aria-label="`${r.name}难度：${d}`"
									@click="r.difficulty = i"
									@keydown.enter="r.difficulty = i"
								>{{ d }}</text>
							</view>
						</view>
					</view>
				</view>

				<button class="btn-primary gen-btn" @click="onGen(false)">生成试卷预览</button>
			</view>

			<!-- ===== 缺额警告（暖色，图标 + 文字双重表达） ===== -->
			<view v-if="shortages.length" class="card warn-card" role="status">
				<view class="warn-title">
					<ui-icon name="alert" :size="32" color="var(--qb-warning)" />
					<text>题库题量不足</text>
				</view>
				<view v-for="(s, i) in shortages" :key="i" class="warn-line">
					{{ s.label }}：需要 {{ s.need }} 道，现有 {{ s.have }} 道
				</view>
				<text class="muted">已按现有题量生成，可减少数量或先去题库补充试题</text>
			</view>

			<!-- ===== 试卷预览 ===== -->
			<view v-if="preview.length" class="card">
				<view class="preview-head">
					<view class="section-title">试卷预览（{{ preview.length }} 题 / 共 {{ totalScore }} 分）</view>
					<button class="btn-plain btn-sm" @click="onGen(true)">换一批</button>
				</view>

				<view v-for="(item, i) in preview" :key="item.question_id" class="preview-item">
					<view class="preview-tags">
						<text class="tag tag-blue">{{ typeText[item.question.type] }}</text>
						<text class="tag" :class="diffClass[item.question.difficulty]">{{ diffText[item.question.difficulty] }}</text>
						<text class="tag tag-gray">{{ item.score }}分</text>
					</view>
					<view class="preview-stem">{{ i + 1 }}. {{ item.question.stem }}</view>
					<view v-if="item.question.options && item.question.options.length" class="preview-options">
						<text v-for="o in item.question.options" :key="o.key" class="option-line">{{ o.key }}. {{ o.text }}</text>
					</view>
				</view>

				<button
					class="btn-primary gen-btn"
					:disabled="saving"
					:aria-busy="saving ? 'true' : 'false'"
					@click="onSave"
				>{{ saving ? '保存中...' : '保存试卷' }}</button>
			</view>
		</view>
	</pc-layout>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { call } from '@/common/request.js'
import { requireLogin } from '@/common/auth.js'

const activeKey = '/pages/teacher/paper-gen/paper-gen'

const typeText = { single: '单选', multiple: '多选', judge: '判断', fill: '填空', essay: '简答' }
const diffText = { 1: '简单', 2: '中等', 3: '困难' }
const diffClass = { 1: 'tag-green', 2: 'tag-orange', 3: 'tag-red' }

const title = ref('')
const duration = ref(60)
const passScore = ref(60)
const cats = ref([])
const selectedCats = ref([])
const rules = ref([
	{ type: 'single', name: '单选题', count: 5, score: 4, difficulty: 0 },
	{ type: 'multiple', name: '多选题', count: 2, score: 8, difficulty: 0 },
	{ type: 'judge', name: '判断题', count: 3, score: 3, difficulty: 0 },
	{ type: 'fill', name: '填空题', count: 2, score: 7, difficulty: 0 },
	{ type: 'essay', name: '简答题', count: 1, score: 15, difficulty: 0 }
])
const preview = ref([])
const totalScore = ref(0)
const shortages = ref([])
const saving = ref(false)

onShow(async () => {
	if (!requireLogin()) return
	cats.value = await call('qb-category', 'list')
})

function toggleCat(id) {
	const i = selectedCats.value.indexOf(id)
	if (i >= 0) selectedCats.value.splice(i, 1)
	else selectedCats.value.push(id)
}

async function onGen() {
	const activeRules = rules.value.filter(r => r.count > 0)
	if (!activeRules.length) return uni.showToast({ title: '请至少设置一种题型数量', icon: 'none' })
	const res = await call('qb-paper', 'autoGen', {
		rules: activeRules,
		category_ids: selectedCats.value
	})
	preview.value = res.questions
	totalScore.value = res.total_score
	shortages.value = res.shortages
	if (!res.questions.length) {
		uni.showToast({ title: '没有抽到任何题目', icon: 'none' })
	}
}

async function onSave() {
	if (!title.value.trim()) return uni.showToast({ title: '请输入试卷标题', icon: 'none' })
	saving.value = true
	try {
		const genConfig = {
			mode: 'auto',
			rules: rules.value.filter(r => r.count > 0).map(r => ({ type: r.type, count: r.count, score: r.score, difficulty: r.difficulty })),
			category_ids: selectedCats.value
		}
		await call('qb-paper', 'save', {
			title: title.value,
			duration: duration.value,
			pass_score: passScore.value,
			questions: preview.value.map(x => ({ question_id: x.question_id, score: x.score })),
			gen_config: genConfig
		})
		uni.showToast({ title: '试卷已保存', icon: 'success' })
		setTimeout(() => uni.navigateBack(), 600)
	} finally {
		saving.value = false
	}
}
</script>

<style scoped>
/* 内容限宽 */
.gen-wrap {
	max-width: 1000px;
}

/* 时长 / 及格分：grid 两列，窄屏堆叠 */
.row-2 {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0 var(--qb-sp-5);
}

/* 分段选择 */
.seg {
	display: flex;
	flex-wrap: wrap;
	gap: var(--qb-sp-2);
}

.seg-item {
	background: var(--qb-neutral-soft);
	border: 2rpx solid transparent;
	border-radius: var(--qb-r-sm);
	padding: 10rpx var(--qb-sp-5);
	font-size: var(--qb-fs-base);
	color: var(--qb-text-secondary);
	cursor: pointer;
	min-height: 56rpx;
	box-sizing: border-box;
	transition: background var(--qb-dur-fast) var(--qb-ease),
		color var(--qb-dur-fast) var(--qb-ease),
		border-color var(--qb-dur-fast) var(--qb-ease);
}

.seg-item:active {
	border-color: var(--qb-primary-border);
}

.seg-item.small {
	padding: 6rpx 18rpx;
	font-size: var(--qb-fs-sm);
}

/* 选中态用深蓝，白字对比 4.9:1（亮蓝上白字仅 3.9:1） */
.seg-item.active {
	background: var(--qb-primary-strong);
	color: var(--qb-text-inverse);
	font-weight: 600;
}

/* 题型规则行 */
.rule-list {
	border: 1rpx solid var(--qb-border-light);
	border-radius: 10rpx;
	overflow: hidden;
	margin-bottom: var(--qb-sp-1);
}

.rule-row {
	display: grid;
	grid-template-columns: 150rpx 1fr 1fr 2fr;
	align-items: center;
	gap: var(--qb-sp-5);
	padding: var(--qb-sp-5) var(--qb-sp-5);
	border-bottom: 1rpx solid var(--qb-divider);
}

.rule-row:last-child {
	border-bottom: none;
}

.rule-name {
	font-weight: 600;
	color: var(--qb-text-strong);
	font-size: var(--qb-fs-base);
}

.rule-field {
	display: flex;
	align-items: center;
	gap: 10rpx;
	min-width: 0;
}

.rule-diff {
	flex-wrap: wrap;
}

.rule-cap {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-muted);
	white-space: nowrap;
}

.mini-input {
	width: 90rpx;
	background: var(--qb-bg);
	border: 2rpx solid var(--qb-border);
	border-radius: var(--qb-r-sm);
	text-align: center;
	padding: 8rpx 0;
	font-size: var(--qb-fs-base);
	color: var(--qb-text-strong);
	font-variant-numeric: tabular-nums;
	transition: border-color var(--qb-dur-fast) var(--qb-ease), box-shadow var(--qb-dur-fast) var(--qb-ease);
}

.mini-input:focus,
.mini-input:focus-within {
	border-color: var(--qb-primary);
	box-shadow: 0 0 0 4rpx var(--qb-primary-glow);
	outline: none;
}

/* 大按钮 */
.gen-btn {
	width: 100%;
	min-height: var(--qb-touch);
	line-height: var(--qb-touch);
	border-radius: var(--qb-r-md);
	font-size: var(--qb-fs-lg);
	font-weight: 600;
	margin-top: var(--qb-sp-5);
}

/* 缺额警告卡：暖色 */
.warn-card {
	background: var(--qb-warning-soft);
	border: 1rpx solid #FFE1A3;
}

.warn-title {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-2);
	color: #B26A00;
	font-weight: 600;
	margin-bottom: var(--qb-sp-2);
}

.warn-line {
	color: #B26A00;
	font-size: var(--qb-fs-base);
	margin-bottom: var(--qb-sp-1);
	font-variant-numeric: tabular-nums;
}

/* 预览 */
.preview-head {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: var(--qb-sp-3);
	flex-wrap: wrap;
}

.preview-head .section-title {
	margin-bottom: 0;
}

.preview-item {
	border-top: 1rpx solid var(--qb-border-light);
	padding: 22rpx 0;
}

.preview-tags {
	display: flex;
	flex-wrap: wrap;
}

.preview-stem {
	margin: var(--qb-sp-2) 0;
	line-height: 1.7;
	color: var(--qb-text-strong);
}

.preview-options {
	display: flex;
	flex-direction: column;
	gap: var(--qb-sp-1);
}

.option-line {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-secondary);
	line-height: 1.6;
}

/* 窄屏：规则行堆叠为单列；两列表单堆叠 */
@media (max-width: 768px) {
	.row-2 {
		grid-template-columns: 1fr;
	}

	.rule-row {
		grid-template-columns: 1fr;
		gap: 14rpx;
	}
}
</style>
