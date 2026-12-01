<template>
	<pc-layout :active="activeKey" title="在线练习">
		<view class="practice-wrap">
			<!-- 模式切换：胶囊分段 -->
			<view class="tabs" role="tablist" aria-label="练习模式">
				<text
					:class="['tab', mode === 'practice' && 'active']"
					role="tab"
					tabindex="0"
					:aria-selected="mode === 'practice' ? 'true' : 'false'"
					@click="switchMode('practice')"
					@keydown.enter="switchMode('practice')"
				>随机练习</text>
				<text
					:class="['tab', mode === 'wrong' && 'active']"
					role="tab"
					tabindex="0"
					:aria-selected="mode === 'wrong' ? 'true' : 'false'"
					@click="switchMode('wrong')"
					@keydown.enter="switchMode('wrong')"
				>错题本</text>
			</view>

			<!-- 随机练习：条件选择 -->
			<view v-if="mode === 'practice' && !started" class="card">
				<view class="section-title">练习条件</view>
				<view class="cond-grid">
					<view class="form-item">
						<text class="form-label">试题分类</text>
						<picker :range="categories" range-key="name" @change="e => cond.category_id = categories[e.detail.value]._id">
							<view class="picker-box">{{ cond.category_id ? catName(cond.category_id) : '全部分类' }}</view>
						</picker>
					</view>
					<view class="form-item">
						<text class="form-label">题型</text>
						<picker :range="typeOptions" @change="e => cond.type = typeValues[e.detail.value]">
							<view class="picker-box">{{ typeOptions[typeValues.indexOf(cond.type)] }}</view>
						</picker>
					</view>
					<view class="form-item">
						<text class="form-label">难度</text>
						<picker :range="diffOptions" @change="e => cond.difficulty = diffValues[e.detail.value]">
							<view class="picker-box">{{ diffOptions[diffValues.indexOf(cond.difficulty)] }}</view>
						</picker>
					</view>
					<view class="form-item">
						<text class="form-label">题目数量</text>
						<input class="form-input" type="number" v-model="cond.count" aria-label="题目数量" placeholder="默认5题，最多20题" />
					</view>
				</view>
				<button class="btn-primary start-btn" @click="start">开始练习</button>
			</view>

			<!-- 错题本列表 -->
			<template v-if="mode === 'wrong' && !started">
				<view v-if="!wrongList.length" class="card empty-card">
					<view class="empty-icon">
						<ui-icon name="book-open" :size="80" />
					</view>
					<view class="empty-text">暂无错题，去随机练习吧</view>
				</view>
				<view v-else class="wrong-grid">
					<view
						v-for="w in wrongList"
						:key="w._id"
						class="card wrong-card"
						role="button"
						tabindex="0"
						:aria-label="`练习错题：${w.question.stem}`"
						@click="startWrong(w)"
						@keydown.enter="startWrong(w)"
					>
						<view class="wrong-head">
							<view class="wrong-tags">
								<text class="tag tag-blue">{{ typeText[w.question.type] }}</text>
								<text class="tag tag-gray">{{ diffText[w.question.difficulty] }}</text>
							</view>
							<text class="tag tag-red">错 {{ w.wrong_count }} 次</text>
						</view>
						<view class="stem">{{ w.question.stem }}</view>
					</view>
				</view>
			</template>

			<!-- 作答区 -->
			<template v-if="started && current">
				<!-- 顶部进度卡 -->
				<view class="card progress-card">
					<view class="prog-row">
						<text class="muted">第 {{ index + 1 }} / {{ questions.length }} 题</text>
						<text class="prog-text">已答对 {{ rightCount }} 题</text>
					</view>
					<view class="prog-track" role="progressbar" :aria-valuenow="index + 1" :aria-valuemin="1" :aria-valuemax="questions.length">
						<view class="prog-fill" :style="{ width: ((index + 1) / questions.length) * 100 + '%' }"></view>
					</view>
				</view>

				<view class="card">
					<view class="q-head">
						<view class="q-tags">
							<text class="tag tag-blue">{{ typeText[current.type] }}</text>
							<text class="tag tag-gray">{{ diffText[current.difficulty] }}</text>
						</view>
					</view>
					<view class="stem">{{ current.stem }}</view>

					<!-- 单选 / 判断：圆形字母键 -->
					<view v-if="current.type === 'single' || current.type === 'judge'">
						<view
							v-for="o in currentOptions"
							:key="o.key"
							class="option"
							:class="{ active: answer === o.key }"
							role="button"
							tabindex="0"
							:aria-pressed="answer === o.key ? 'true' : 'false'"
							@click="!judged && (answer = o.key)"
							@keydown.enter="!judged && (answer = o.key)"
						>
							<text class="opt-key">{{ o.key }}</text>
							<text class="opt-text">{{ o.text || o.key }}</text>
						</view>
					</view>
					<!-- 多选 -->
					<view v-else-if="current.type === 'multiple'">
						<view
							v-for="o in currentOptions"
							:key="o.key"
							class="option"
							:class="{ active: answer.includes(o.key) }"
							role="button"
							tabindex="0"
							:aria-pressed="answer.includes(o.key) ? 'true' : 'false'"
							@click="toggleMulti(o.key)"
							@keydown.enter="toggleMulti(o.key)"
						>
							<text class="opt-key">{{ o.key }}</text>
							<text class="opt-text">{{ o.text }}</text>
						</view>
					</view>
					<!-- 填空 -->
					<view v-else-if="current.type === 'fill'" class="form-item">
						<input class="form-input" v-model="answer" :disabled="judged" aria-label="填空答案" placeholder="请输入答案" />
					</view>

					<!-- 判分结果：图标 + 文字双重表达，不单靠颜色 -->
					<view v-if="judged" :class="['result', result.is_correct ? 'result-right' : 'result-wrong']" role="status">
						<view class="result-head">
							<view class="result-icon">
								<ui-icon :name="result.is_correct ? 'check' : 'x'" :size="28" color="#fff" />
							</view>
							<text class="result-title">{{ result.is_correct ? '回答正确' : '回答错误' }}</text>
						</view>
						<view class="ra">参考答案：{{ fmtAnswer(result.answer) }}</view>
						<view v-if="result.analysis" class="result-line">解析：{{ result.analysis }}</view>
						<view v-if="!result.is_correct" class="result-line">已自动收录到错题本</view>
					</view>

					<view class="action-row">
						<button v-if="!judged" class="btn-primary action-btn" @click="submitAnswer">提交答案</button>
						<button v-else class="btn-primary action-btn" @click="next">
							{{ index + 1 >= questions.length ? '完成练习' : '下一题' }}
						</button>
					</view>
				</view>
			</template>

			<!-- 练习结束：居中卡片 -->
			<view v-if="finished" class="card finish">
				<view class="finish-icon">
					<ui-icon name="award" :size="96" color="var(--qb-warning)" />
				</view>
				<view class="finish-num">{{ rightCount }} / {{ questions.length }}</view>
				<view class="muted">本轮答对题数</view>
				<button class="btn-primary finish-btn" @click="reset">再来一组</button>
			</view>
		</view>
	</pc-layout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { call } from '@/common/request.js'
import { requireLogin } from '@/common/auth.js'

const activeKey = '/pages/student/practice/practice'
const typeText = { single: '单选', multiple: '多选', judge: '判断', fill: '填空', essay: '简答' }
const diffText = { 1: '简单', 2: '中等', 3: '困难' }
const typeOptions = ['全部题型', '单选题', '多选题', '判断题', '填空题']
const typeValues = ['', 'single', 'multiple', 'judge', 'fill']
const diffOptions = ['全部难度', '简单', '中等', '困难']
const diffValues = ['', 1, 2, 3]

const mode = ref('practice')
const categories = ref([])
const cond = ref({ category_id: '', type: '', difficulty: '', count: 5 })
const wrongList = ref([])

const started = ref(false)
const finished = ref(false)
const questions = ref([])
const index = ref(0)
const answer = ref('')
const judged = ref(false)
const result = ref({})
const rightCount = ref(0)

const current = computed(() => questions.value[index.value] || null)
const currentOptions = computed(() => {
	if (!current.value) return []
	if (current.value.type === 'judge') return [{ key: '对', text: '' }, { key: '错', text: '' }]
	return current.value.options || []
})

onShow(async () => {
	if (!requireLogin()) return
	categories.value = await call('qb-category', 'list')
	loadWrong()
})

function catName(id) {
	const c = categories.value.find(x => x._id === id)
	return c ? c.name : '全部分类'
}

async function loadWrong() {
	wrongList.value = await call('qb-practice', 'listWrong')
}

function switchMode(m) {
	mode.value = m
	reset()
	if (m === 'wrong') loadWrong()
}

async function start() {
	const params = { ...cond.value }
	const list = await call('qb-practice', 'getQuestions', params)
	if (!list.length) {
		uni.showToast({ title: '没有符合条件的题目', icon: 'none' })
		return
	}
	beginRun(list)
}

function startWrong(w) {
	beginRun([w.question])
}

function beginRun(list) {
	questions.value = list
	index.value = 0
	rightCount.value = 0
	finished.value = false
	started.value = true
	resetAnswer()
}

function resetAnswer() {
	answer.value = current.value && current.value.type === 'multiple' ? [] : ''
	judged.value = false
	result.value = {}
}

function toggleMulti(key) {
	if (judged.value) return
	const i = answer.value.indexOf(key)
	if (i >= 0) answer.value.splice(i, 1)
	else answer.value.push(key)
}

async function submitAnswer() {
	const ua = answer.value
	if (ua === '' || (Array.isArray(ua) && !ua.length)) {
		uni.showToast({ title: '请先作答', icon: 'none' })
		return
	}
	result.value = await call('qb-practice', 'submit', {
		question_id: current.value._id,
		user_answer: ua
	})
	judged.value = true
	if (result.value.is_correct) rightCount.value++
}

function next() {
	if (index.value + 1 >= questions.value.length) {
		started.value = false
		finished.value = true
		loadWrong()
		return
	}
	index.value++
	resetAnswer()
}

function reset() {
	started.value = false
	finished.value = false
	questions.value = []
	index.value = 0
	rightCount.value = 0
}

function fmtAnswer(a) {
	if (Array.isArray(a)) return a.join('、')
	return a
}
</script>

<style scoped>
/* 限宽容器：宽屏居中 */
.practice-wrap {
	max-width: 980px;
	margin: 0 auto;
}

/* ===== 胶囊分段：白底圆角容器 + 深色渐变选中（白字 ≥4.9:1） ===== */
.tabs {
	display: flex;
	gap: var(--qb-sp-1);
	padding: var(--qb-sp-1);
	background: var(--qb-surface);
	border-radius: var(--qb-r-pill);
	box-shadow: var(--qb-sh-1);
	margin-bottom: var(--qb-sp-5);
}

.tab {
	flex: 1;
	text-align: center;
	font-size: var(--qb-fs-md);
	color: var(--qb-text-secondary);
	padding: var(--qb-sp-3) 0;
	border-radius: var(--qb-r-pill);
	cursor: pointer;
	transition: background var(--qb-dur-base) var(--qb-ease),
		color var(--qb-dur-base) var(--qb-ease),
		box-shadow var(--qb-dur-base) var(--qb-ease);
}

.tab.active {
	background: var(--qb-primary-grad);
	color: var(--qb-text-inverse);
	font-weight: 600;
	box-shadow: 0 4rpx 12rpx rgba(42, 92, 200, 0.28);
}

/* ===== 练习条件：宽屏两列 grid ===== */
.cond-grid {
	display: grid;
	grid-template-columns: 1fr;
	column-gap: var(--qb-sp-7);
}

@media (min-width: 900px) {
	.cond-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

.start-btn {
	margin-top: var(--qb-sp-1);
	min-width: 240rpx;
	min-height: var(--qb-touch);
}

.picker-box {
	background: var(--qb-bg);
	border: 2rpx solid var(--qb-border);
	border-radius: 10rpx;
	padding: var(--qb-sp-3) var(--qb-sp-4);
	font-size: var(--qb-fs-md);
	color: var(--qb-text);
	min-height: var(--qb-touch);
	box-sizing: border-box;
}

/* ===== 错题本 ===== */
.wrong-grid {
	display: grid;
	grid-template-columns: 1fr;
	gap: var(--qb-sp-5);
}

.wrong-grid > .card {
	margin: 0;
}

@media (min-width: 900px) {
	.wrong-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

.wrong-card {
	cursor: pointer;
	transition: border-color 180ms var(--qb-ease), box-shadow 180ms var(--qb-ease), transform var(--qb-dur-fast) var(--qb-ease);
}

.wrong-card:active {
	transform: scale(0.99);
}

@media (min-width: 900px) {
	.wrong-card:hover {
		border-color: var(--qb-primary-border);
		box-shadow: var(--qb-sh-2);
	}
}

.wrong-head {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.wrong-tags {
	display: flex;
}

.stem {
	margin: var(--qb-sp-3) 0 0;
	line-height: 1.7;
	color: var(--qb-text-strong);
	font-size: var(--qb-fs-md);
}

/* ===== 顶部进度卡 ===== */
.progress-card {
	padding: var(--qb-sp-5) var(--qb-sp-6);
}

.prog-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.prog-text {
	font-size: var(--qb-fs-sm);
	font-weight: 600;
	color: var(--qb-primary-strong);
	font-variant-numeric: tabular-nums;
}

.prog-track {
	height: 12rpx;
	background: var(--qb-bg);
	border-radius: var(--qb-r-pill);
	overflow: hidden;
	margin-top: var(--qb-sp-3);
}

.prog-fill {
	height: 100%;
	border-radius: var(--qb-r-pill);
	background: linear-gradient(90deg, #2F6AE0, #6B9DFF);
	transition: width var(--qb-dur-base) var(--qb-ease);
}

/* ===== 题目卡 ===== */
.q-head {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.q-tags {
	display: flex;
}

/* 选项：圆形字母键（同 take-exam） */
.option {
	display: flex;
	align-items: flex-start;
	gap: var(--qb-sp-3);
	border: 2rpx solid var(--qb-border);
	border-radius: var(--qb-r-md);
	padding: 22rpx var(--qb-sp-5);
	margin-bottom: var(--qb-sp-3);
	background: var(--qb-surface);
	cursor: pointer;
	transition: background var(--qb-dur-fast) var(--qb-ease),
		border-color var(--qb-dur-fast) var(--qb-ease);
}

.opt-key {
	width: 44rpx;
	height: 44rpx;
	line-height: 44rpx;
	text-align: center;
	border-radius: 50%;
	background: var(--qb-neutral-soft);
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-secondary);
	flex-shrink: 0;
}

.opt-text {
	flex: 1;
	font-size: var(--qb-fs-md);
	line-height: 44rpx;
	color: var(--qb-text);
}

.option.active {
	border-color: var(--qb-primary);
	background: var(--qb-primary-soft);
}

.option.active .opt-key {
	background: var(--qb-primary-strong);
	color: var(--qb-text-inverse);
}

.option.active .opt-text {
	color: var(--qb-primary-strong);
	font-weight: 500;
}

@media (min-width: 900px) {
	.option:hover {
		border-color: var(--qb-primary-border);
		cursor: pointer;
	}
}

/* ===== 判分结果 ===== */
.result {
	border-radius: var(--qb-r-md);
	padding: var(--qb-sp-5);
	margin: var(--qb-sp-5) 0;
	font-size: var(--qb-fs-md);
}

.result-right {
	background: var(--qb-success-soft);
	color: var(--qb-success);
}

.result-wrong {
	background: var(--qb-danger-soft);
	color: var(--qb-danger);
}

.result-head {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-2);
	margin-bottom: var(--qb-sp-2);
}

.result-icon {
	width: 44rpx;
	height: 44rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.result-right .result-icon {
	background: var(--qb-success);
}

.result-wrong .result-icon {
	background: var(--qb-danger);
}

.result-title {
	font-size: var(--qb-fs-lg);
	font-weight: 600;
}

.result-line {
	margin-top: 6rpx;
	line-height: 1.6;
}

.ra {
	margin: var(--qb-sp-1) 0;
	line-height: 1.6;
}

/* 操作按钮区 */
.action-row {
	display: flex;
	justify-content: center;
	margin-top: var(--qb-sp-6);
}

.action-btn {
	min-width: 280rpx;
	min-height: var(--qb-touch);
}

/* ===== 练习结束卡 ===== */
.finish {
	text-align: center;
	padding: 80rpx var(--qb-sp-5);
}

.finish-icon {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: var(--qb-sp-5);
}

.finish-num {
	font-size: 80rpx;
	font-weight: 700;
	color: var(--qb-primary-strong);
	line-height: 1.1;
	margin-bottom: var(--qb-sp-2);
	font-variant-numeric: tabular-nums;
}

.finish-btn {
	margin-top: var(--qb-sp-8);
	min-width: 280rpx;
	min-height: var(--qb-touch);
}

/* ===== 空状态 ===== */
.empty-card {
	text-align: center;
	padding: 80rpx 0;
}

.empty-text {
	color: var(--qb-text-muted);
	font-size: var(--qb-fs-base);
	margin-top: var(--qb-sp-5);
}

/* ===== 窄屏 ===== */
@media (max-width: 768px) {
	.action-btn,
	.start-btn,
	.finish-btn {
		min-width: 0;
		width: 100%;
	}

	.finish-num {
		font-size: 68rpx;
	}
}
</style>
