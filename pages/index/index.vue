<template>
	<pc-layout :active="activeKey" title="工作台">
		<!-- 欢迎横幅 -->
		<view class="welcome">
			<view class="w-left">
				<view class="w-hello">{{ greeting }}，{{ user.name }}</view>
				<view class="w-sub">{{ today }} · 欢迎使用在线题库与考试系统</view>
			</view>
			<view class="w-badge">{{ roleText[user.role] }}工作台</view>
		</view>

		<!-- 快捷功能 -->
		<view class="section-title">快捷功能</view>
		<view class="quick-grid">
			<view
				v-for="m in menus"
				:key="m.url"
				class="quick-item"
				role="link"
				tabindex="0"
				@click="go(m.url)"
				@keydown.enter="go(m.url)"
				@keydown.space.prevent="go(m.url)"
			>
				<view class="qi-icon" :style="{ background: m.bg }">
					<ui-icon :name="m.icon" :size="38" :color="m.color" />
				</view>
				<view class="qi-text">
					<view class="qi-name">{{ m.label }}</view>
					<view class="qi-desc">{{ m.desc }}</view>
				</view>
			</view>
		</view>

		<!-- 使用提示 -->
		<view class="card tips-card">
			<view class="tips-title">
				<ui-icon name="bulb" :size="30" color="var(--qb-primary-strong)" />
				<text>使用提示</text>
			</view>
			<view class="tips-line" v-if="user.role === 'student'">进入「参加考试」查看可参加的考试；交卷后可在「我的成绩」查看分数与逐题解析，日常可通过「在线练习」巩固知识点。</view>
			<view class="tips-line" v-else-if="user.role === 'teacher'">先在「题库管理」录入试题并维护「分类管理」，再通过「自动组卷」智能抽题生成试卷；发布考试后在「在线阅卷」批改主观题。</view>
			<view class="tips-line" v-else>在「用户管理」维护师生账号，在「数据统计」查看平台整体运行数据与成绩分布。</view>
		</view>
	</pc-layout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getUser, requireLogin, ROLE_TEXT } from '@/common/auth.js'

const roleText = ROLE_TEXT
const user = ref({})
const activeKey = '/pages/index/index'

// bg 为图标底色（浅色调），color 为图标描边色，二者同色系保证可辨识
const MENUS = {
	student: [
		{ label: '参加考试', icon: 'clipboard', bg: 'var(--qb-primary-soft)', color: 'var(--qb-primary-strong)', desc: '查看并进入可参加的考试', url: '/pages/student/exam-list/exam-list' },
		{ label: '我的成绩', icon: 'bar-chart', bg: 'var(--qb-success-soft)', color: 'var(--qb-success)', desc: '历次考试成绩与解析', url: '/pages/student/my-scores/my-scores' },
		{ label: '在线练习', icon: 'target', bg: 'var(--qb-warning-soft)', color: 'var(--qb-warning)', desc: '随机练习与错题复习', url: '/pages/student/practice/practice' }
	],
	teacher: [
		{ label: '题库管理', icon: 'book', bg: 'var(--qb-primary-soft)', color: 'var(--qb-primary-strong)', desc: '试题录入、筛选与维护', url: '/pages/teacher/question-bank/question-bank' },
		{ label: '分类管理', icon: 'folder', bg: 'var(--qb-neutral-soft)', color: 'var(--qb-text-secondary)', desc: '知识点分类维护', url: '/pages/teacher/category-manage/category-manage' },
		{ label: '自动组卷', icon: 'settings', bg: 'var(--qb-warning-soft)', color: 'var(--qb-warning)', desc: '按规则智能抽题组卷', url: '/pages/teacher/paper-gen/paper-gen' },
		{ label: '试卷管理', icon: 'file', bg: 'var(--qb-accent-soft)', color: '#7C4DFF', desc: '试卷预览与管理', url: '/pages/teacher/paper-list/paper-list' },
		{ label: '考试管理', icon: 'clipboard', bg: 'var(--qb-info-soft)', color: '#0E7490', desc: '发布考试与过程管控', url: '/pages/teacher/exam-manage/exam-manage' },
		{ label: '在线阅卷', icon: 'check-circle', bg: 'var(--qb-danger-soft)', color: 'var(--qb-danger)', desc: '答卷批改与评分', url: '/pages/teacher/grading-list/grading-list' }
	],
	admin: [
		{ label: '用户管理', icon: 'users', bg: 'var(--qb-primary-soft)', color: 'var(--qb-primary-strong)', desc: '师生账号维护与授权', url: '/pages/admin/users/users' },
		{ label: '数据统计', icon: 'trending', bg: 'var(--qb-success-soft)', color: 'var(--qb-success)', desc: '平台数据总览分析', url: '/pages/admin/stats/stats' }
	]
}

const menus = computed(() => MENUS[user.value.role] || [])

const greeting = computed(() => {
	const h = new Date().getHours()
	if (h < 6) return '凌晨好'
	if (h < 9) return '早上好'
	if (h < 12) return '上午好'
	if (h < 14) return '中午好'
	if (h < 18) return '下午好'
	return '晚上好'
})

const today = computed(() => {
	const d = new Date()
	const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
	return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${week}`
})

onShow(() => {
	if (!requireLogin()) return
	user.value = getUser()
})

function go(url) {
	uni.navigateTo({ url })
}
</script>

<style scoped>
/* 欢迎横幅：深色渐变保证白字对比度 ≥4.9:1 */
.welcome {
	background: var(--qb-primary-grad);
	border-radius: 14rpx;
	padding: var(--qb-sp-8) var(--qb-sp-8);
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: var(--qb-sp-4);
	margin-bottom: var(--qb-sp-6);
	box-shadow: 0 8rpx 24rpx rgba(42, 92, 200, 0.25);
}

.w-hello {
	color: var(--qb-text-inverse);
	font-size: var(--qb-fs-2xl);
	font-weight: 700;
	line-height: 1.3;
}

.w-sub {
	color: var(--qb-text-inverse);
	font-size: var(--qb-fs-base);
	margin-top: var(--qb-sp-2);
	opacity: 0.95;
}

.w-badge {
	background: rgba(255, 255, 255, 0.18);
	border: 1rpx solid rgba(255, 255, 255, 0.55);
	color: var(--qb-text-inverse);
	font-size: var(--qb-fs-sm);
	padding: 10rpx var(--qb-sp-6);
	border-radius: var(--qb-r-pill);
	flex-shrink: 0;
}

.qi-text {
	min-width: 0;
}

/* 使用提示卡 */
.tips-card {
	margin-top: var(--qb-sp-6);
	background: #F8FAFF;
	border: 1rpx solid var(--qb-primary-soft);
}

.tips-title {
	display: flex;
	align-items: center;
	gap: 10rpx;
	font-size: var(--qb-fs-base);
	font-weight: 600;
	color: var(--qb-primary-strong);
	margin-bottom: var(--qb-sp-2);
}

.tips-line {
	font-size: var(--qb-fs-base);
	color: var(--qb-text-secondary);
	line-height: 1.8;
}
</style>
