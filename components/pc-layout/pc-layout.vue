<template>
	<view class="pc-layout">
		<!-- 移动端遮罩 -->
		<view
			v-if="mobileOpen"
			class="pc-mask"
			aria-hidden="true"
			@click="closeDrawer"
		></view>

		<!-- ===== 深色侧边栏 ===== -->
		<view
			class="sidebar"
			:class="{ open: mobileOpen }"
			role="navigation"
			aria-label="主导航"
		>
			<!-- 品牌区 -->
			<view class="brand">
				<view class="brand-logo" aria-hidden="true">Q</view>
				<view class="brand-text">
					<view class="brand-name">题库考试系统</view>
					<view class="brand-sub">QBGen · v1.0</view>
				</view>
			</view>

			<!-- 菜单 -->
			<scroll-view scroll-y class="menu-scroll">
				<view class="menu-group">
					<view
						v-for="m in menus"
						:key="m.key"
						class="menu-item"
						:class="{ active: m.key === active }"
						:aria-current="m.key === active ? 'page' : undefined"
						role="link"
						tabindex="0"
						@click="goMenu(m)"
						@keydown.enter="goMenu(m)"
						@keydown.space.prevent="goMenu(m)"
					>
						<ui-icon class="menu-icon" :name="m.icon" :size="34" />
						<text class="menu-label">{{ m.label }}</text>
					</view>
				</view>
			</scroll-view>

			<!-- 底部用户区 -->
			<view class="side-user">
				<view class="su-avatar" aria-hidden="true">{{ user.name ? user.name[0] : '?' }}</view>
				<view class="su-info">
					<view class="su-name">{{ user.name }}</view>
					<view class="su-role">{{ roleText[user.role] }}</view>
				</view>
			</view>
		</view>

		<!-- ===== 右侧主区域 ===== -->
		<view class="main">
			<!-- 顶部栏 -->
			<view class="topbar" role="banner">
				<view class="tb-left">
					<view
						class="tb-toggle"
						role="button"
						tabindex="0"
						aria-label="打开导航菜单"
						aria-expanded="false"
						@click="openDrawer"
						@keydown.enter="openDrawer"
						@keydown.space.prevent="openDrawer"
					>
						<ui-icon name="menu" :size="40" />
					</view>
					<text class="tb-title">{{ title }}</text>
				</view>
				<view class="tb-right">
					<slot name="topbar"></slot>
				</view>
			</view>

			<!-- 页面内容 -->
			<view class="content" role="main">
				<slot></slot>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { getUser, ROLE_TEXT } from '@/common/auth.js'

defineProps({
	// 当前页面菜单标识（子页面可传所属父菜单 key 以保持高亮）
	active: { type: String, default: '' },
	// 顶部栏标题
	title: { type: String, default: '' }
})

const user = getUser()
const roleText = ROLE_TEXT
const mobileOpen = ref(false)

// 三角色菜单：key 与 pages.json 路由一致，icon 对应 ui-icon 组件图标名
const MENUS = {
	student: [
		{ key: '/pages/index/index', label: '工作台', icon: 'home' },
		{ key: '/pages/student/exam-list/exam-list', label: '参加考试', icon: 'clipboard' },
		{ key: '/pages/student/my-scores/my-scores', label: '我的成绩', icon: 'bar-chart' },
		{ key: '/pages/student/practice/practice', label: '在线练习', icon: 'target' },
		{ key: '/pages/profile/profile', label: '个人信息', icon: 'user' }
	],
	teacher: [
		{ key: '/pages/index/index', label: '工作台', icon: 'home' },
		{ key: '/pages/teacher/question-bank/question-bank', label: '题库管理', icon: 'book' },
		{ key: '/pages/teacher/category-manage/category-manage', label: '分类管理', icon: 'folder' },
		{ key: '/pages/teacher/paper-gen/paper-gen', label: '自动组卷', icon: 'settings' },
		{ key: '/pages/teacher/paper-list/paper-list', label: '试卷管理', icon: 'file' },
		{ key: '/pages/teacher/exam-manage/exam-manage', label: '考试管理', icon: 'clipboard' },
		{ key: '/pages/teacher/grading-list/grading-list', label: '在线阅卷', icon: 'check-circle' },
		{ key: '/pages/profile/profile', label: '个人信息', icon: 'user' }
	],
	admin: [
		{ key: '/pages/index/index', label: '工作台', icon: 'home' },
		{ key: '/pages/admin/users/users', label: '用户管理', icon: 'users' },
		{ key: '/pages/admin/stats/stats', label: '数据统计', icon: 'trending' },
		{ key: '/pages/profile/profile', label: '个人信息', icon: 'user' }
	]
}

const menus = computed(() => MENUS[user.role] || [])

function goMenu(m) {
	mobileOpen.value = false
	uni.reLaunch({ url: m.key })
}

function openDrawer() {
	mobileOpen.value = true
}

function closeDrawer() {
	mobileOpen.value = false
}

function onKeydown(e) {
	if (e.key === 'Escape' && mobileOpen.value) closeDrawer()
}

onMounted(() => {
	// #ifdef H5
	document.addEventListener('keydown', onKeydown)
	// #endif
})

onBeforeUnmount(() => {
	// #ifdef H5
	document.removeEventListener('keydown', onKeydown)
	// #endif
})
</script>

<style scoped>
.pc-layout {
	min-height: 100vh;
	min-height: 100dvh;
	background: var(--qb-bg);
}

/* ===== 侧边栏 ===== */
.sidebar {
	position: fixed;
	left: 0;
	top: 0;
	bottom: 0;
	width: 230px;
	background: var(--qb-side-grad);
	display: flex;
	flex-direction: column;
	z-index: var(--qb-z-side);
	box-shadow: var(--qb-sh-side);
}

/* 品牌区 */
.brand {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-3);
	padding: var(--qb-sp-7) var(--qb-sp-6);
	border-bottom: 1rpx solid var(--qb-side-divider);
}

.brand-logo {
	width: 64rpx;
	height: 64rpx;
	border-radius: 14rpx;
	background: var(--qb-primary-grad);
	color: var(--qb-side-text);
	font-size: var(--qb-fs-xl);
	font-weight: 700;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.brand-name {
	color: var(--qb-side-text);
	font-size: var(--qb-fs-md);
	font-weight: 600;
	line-height: 1.3;
}

.brand-sub {
	color: var(--qb-side-text-weak);
	font-size: var(--qb-fs-xs);
	margin-top: 4rpx;
}

/* 菜单 */
.menu-scroll {
	flex: 1;
	min-height: 0;
}

.menu-group {
	padding: var(--qb-sp-3) 14rpx;
}

.menu-item {
	display: flex;
	align-items: center;
	gap: 18rpx;
	min-height: var(--qb-touch);
	padding: var(--qb-sp-3) 22rpx;
	border-radius: 10rpx;
	margin-bottom: 6rpx;
	position: relative;
	color: var(--qb-side-text-dim);
	cursor: pointer;
	transition: background var(--qb-dur-fast) var(--qb-ease), color var(--qb-dur-fast) var(--qb-ease);
}

.menu-icon {
	flex-shrink: 0;
}

.menu-label {
	color: var(--qb-side-text-dim);
	font-size: var(--qb-fs-base);
}

@media (min-width: 769px) {
	.menu-item:hover {
		background: var(--qb-side-hover);
	}

	.menu-item:hover .menu-label {
		color: var(--qb-side-text);
	}
}

.menu-item:active {
	background: var(--qb-side-hover);
}

.menu-item.active {
	background: var(--qb-primary-grad);
	box-shadow: 0 6rpx 16rpx rgba(59, 124, 255, 0.35);
}

.menu-item.active .menu-label {
	color: var(--qb-side-text);
	font-weight: 600;
}

.menu-item:focus-visible {
	outline: 4rpx solid #9FBDFF;
	outline-offset: -4rpx;
}

/* 底部用户 */
.side-user {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-3);
	padding: var(--qb-sp-5) var(--qb-sp-6);
	border-top: 1rpx solid var(--qb-side-divider);
}

.su-avatar {
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	background: rgba(59, 124, 255, 0.9);
	color: var(--qb-side-text);
	font-size: var(--qb-fs-md);
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.su-name {
	color: var(--qb-side-text);
	font-size: var(--qb-fs-base);
	font-weight: 600;
}

.su-role {
	color: var(--qb-side-text-weak);
	font-size: var(--qb-fs-xs);
	margin-top: 4rpx;
}

/* ===== 主区域 ===== */
.main {
	margin-left: 230px;
	display: flex;
	flex-direction: column;
	min-height: 100vh;
	min-height: 100dvh;
	min-width: 0;
}

/* 顶部栏 */
.topbar {
	position: sticky;
	top: 0;
	height: 56px;
	background: var(--qb-surface);
	border-bottom: 1rpx solid var(--qb-border);
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 var(--qb-sp-6);
	z-index: var(--qb-z-topbar);
	box-shadow: 0 1rpx 6rpx rgba(0, 0, 0, 0.03);
}

.tb-left {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-2);
	min-width: 0;
}

.tb-toggle {
	display: none;
	align-items: center;
	justify-content: center;
	min-width: var(--qb-touch);
	min-height: var(--qb-touch);
	margin-left: -12rpx;
	color: var(--qb-text-secondary);
	border-radius: var(--qb-r-sm);
	cursor: pointer;
	transition: background var(--qb-dur-fast) var(--qb-ease);
}

.tb-toggle:active {
	background: var(--qb-neutral-soft);
}

.tb-title {
	font-size: var(--qb-fs-lg);
	font-weight: 600;
	color: var(--qb-text-strong);
}

.tb-right {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-3);
}

/* 内容区：宽屏限宽，避免长行超出可读范围 */
.content {
	flex: 1;
	width: 100%;
	max-width: 1440px;
	margin: 0 auto;
	padding: var(--qb-sp-5) var(--qb-sp-6) var(--qb-sp-8);
	box-sizing: border-box;
}

/* ===== 移动端 / 窄屏：侧边栏变抽屉 ===== */
.pc-mask {
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: var(--qb-z-mask);
}

@media (max-width: 768px) {
	.sidebar {
		transform: translateX(-100%);
		transition: transform var(--qb-dur-base) var(--qb-ease);
	}

	.sidebar.open {
		transform: translateX(0);
	}

	.main {
		margin-left: 0;
	}

	.tb-toggle {
		display: inline-flex;
	}
}
</style>
