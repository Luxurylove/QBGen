<template>
	<view class="login-page">
		<view class="bg-decor decor-1"></view>
		<view class="bg-decor decor-2"></view>

		<view class="login-wrap">
			<!-- 品牌区 -->
			<view class="logo-area">
				<view class="logo-icon">
					<text class="logo-letter">Q</text>
				</view>
				<view class="title">在线题库与考试系统</view>
				<view class="subtitle">基于 uni-app + uniCloud Serverless 架构</view>
			</view>

			<!-- 登录卡片 -->
			<view class="form-card">
				<view class="card-title">账号登录</view>

				<!-- 账号 -->
				<view class="input-group" :class="{ focused: focusUser }">
					<view class="input-icon">
						<ui-icon name="user" :size="32" color="var(--qb-text-muted)" />
					</view>
					<input
						class="input"
						v-model="username"
						aria-label="账号"
						autocomplete="username"
						placeholder="请输入账号"
						placeholder-class="ph"
						@focus="focusUser = true"
						@blur="focusUser = false"
					/>
					<view
						v-if="username"
						class="clear-btn"
						role="button"
						tabindex="0"
						aria-label="清除账号"
						@click="username = ''"
						@keydown.enter="username = ''"
						@keydown.space.prevent="username = ''"
					>
						<ui-icon name="x" :size="28" />
					</view>
				</view>

				<!-- 密码 -->
				<view class="input-group" :class="{ focused: focusPwd }">
					<view class="input-icon">
						<ui-icon name="lock" :size="32" color="var(--qb-text-muted)" />
					</view>
					<input
						class="input"
						v-model="password"
						:password="!showPwd"
						aria-label="密码"
						autocomplete="current-password"
						placeholder="请输入密码"
						placeholder-class="ph"
						@focus="focusPwd = true"
						@blur="focusPwd = false"
						@confirm="doLogin"
					/>
					<view
						class="eye-btn"
						role="button"
						tabindex="0"
						:aria-label="showPwd ? '隐藏密码' : '显示密码'"
						:aria-pressed="showPwd ? 'true' : 'false'"
						@click="showPwd = !showPwd"
						@keydown.enter="showPwd = !showPwd"
						@keydown.space.prevent="showPwd = !showPwd"
					>
						<ui-icon :name="showPwd ? 'eye-off' : 'eye'" :size="32" />
					</view>
				</view>

				<button
					class="btn-primary btn-block"
					:disabled="loading"
					:aria-busy="loading ? 'true' : 'false'"
					@click="doLogin"
				>
					<text v-if="loading" class="loading-dot"></text>
					{{ loading ? '登录中...' : '登 录' }}
				</button>
			</view>

			<!-- 演示账号 -->
			<view class="demo-tip">
				<view class="demo-label">演示账号（点击自动填充）</view>
				<view class="demo-row">
					<view
						class="demo-card card-tap"
						role="button"
						tabindex="0"
						aria-label="填充管理员账号 admin"
						@click="fill('admin', 'admin123')"
						@keydown.enter="fill('admin', 'admin123')"
					>
						<view class="demo-role">管理员</view>
						<view class="demo-account">admin</view>
					</view>
					<view
						class="demo-card card-tap"
						role="button"
						tabindex="0"
						aria-label="填充教师账号 teacher1"
						@click="fill('teacher1', '123456')"
						@keydown.enter="fill('teacher1', '123456')"
					>
						<view class="demo-role">教师</view>
						<view class="demo-account">teacher1</view>
					</view>
					<view
						class="demo-card card-tap"
						role="button"
						tabindex="0"
						aria-label="填充学生账号 student1"
						@click="fill('student1', '123456')"
						@keydown.enter="fill('student1', '123456')"
					>
						<view class="demo-role">学生</view>
						<view class="demo-account">student1</view>
					</view>
				</view>
				<view
					class="init-link"
					role="button"
					tabindex="0"
					@click="initData"
					@keydown.enter="initData"
				>
					<ui-icon name="zap" :size="26" color="var(--qb-warning)" />
					<text>首次使用？点此一键初始化演示数据</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { call } from '@/common/request.js'
import { setUser, getUser } from '@/common/auth.js'

const username = ref('')
const password = ref('')
const loading = ref(false)
const showPwd = ref(false)
const focusUser = ref(false)
const focusPwd = ref(false)

onShow(() => {
	if (getUser().uid) {
		uni.reLaunch({ url: '/pages/index/index' })
	}
})

function fill(u, p) {
	username.value = u
	password.value = p
}

async function doLogin() {
	if (!username.value || !password.value) {
		uni.showToast({ title: '请输入账号和密码', icon: 'none' })
		return
	}
	loading.value = true
	try {
		const user = await call('qb-auth', 'login', {
			username: username.value,
			password: password.value
		})
		setUser(user)
		uni.reLaunch({ url: '/pages/index/index' })
	} finally {
		loading.value = false
	}
}

function initData() {
	uni.showModal({
		title: '初始化演示数据',
		content: '将清空并重新写入演示数据（用户、分类、题目、试卷、考试），是否继续？',
		success: async (res) => {
			if (!res.confirm) return
			uni.showLoading({ title: '初始化中...' })
			try {
				await call('qb-init', 'run')
				uni.hideLoading()
				uni.showToast({ title: '初始化完成，请登录', icon: 'success' })
			} catch (e) {
				uni.hideLoading()
			}
		}
	})
}
</script>

<style scoped>
.login-page {
	min-height: 100vh;
	min-height: 100dvh;
	background: linear-gradient(180deg, #F0F5FF 0%, var(--qb-bg) 50%, var(--qb-bg) 100%);
	position: relative;
	overflow: hidden;
}

.bg-decor {
	position: absolute;
	border-radius: 50%;
	pointer-events: none;
}

.decor-1 {
	width: 600rpx;
	height: 600rpx;
	background: linear-gradient(135deg, rgba(59, 124, 255, 0.12), rgba(107, 157, 255, 0.04));
	top: -180rpx;
	right: -150rpx;
}

.decor-2 {
	width: 400rpx;
	height: 400rpx;
	background: linear-gradient(135deg, rgba(25, 161, 95, 0.1), rgba(59, 124, 255, 0.04));
	bottom: 100rpx;
	left: -120rpx;
}

.login-wrap {
	position: relative;
	padding: 140rpx 44rpx var(--qb-sp-8);
	min-height: 100vh;
	min-height: 100dvh;
	display: flex;
	flex-direction: column;
	box-sizing: border-box;
	/* PC 宽屏：内容限宽居中，避免登录卡片被拉满整屏 */
	width: 100%;
	max-width: 480px;
	margin: 0 auto;
}

/* ===== 品牌区 ===== */
.logo-area {
	text-align: center;
	margin-bottom: 56rpx;
}

.logo-icon {
	width: 128rpx;
	height: 128rpx;
	border-radius: 32rpx;
	background: var(--qb-primary-grad);
	display: flex;
	align-items: center;
	justify-content: center;
	margin: 0 auto var(--qb-sp-6);
	box-shadow: 0 12rpx 32rpx rgba(42, 92, 200, 0.35);
}

.logo-letter {
	color: var(--qb-text-inverse);
	font-size: 68rpx;
	font-weight: 800;
	line-height: 1;
}

.title {
	font-size: var(--qb-fs-2xl);
	font-weight: 700;
	color: var(--qb-text-strong);
	letter-spacing: 2rpx;
}

/* 副标题由 #9CA3AF(2.4:1) 提到 muted 令牌(4.5:1) */
.subtitle {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-muted);
	margin-top: 14rpx;
	letter-spacing: 1rpx;
}

/* ===== 登录卡片 ===== */
.form-card {
	background: var(--qb-surface);
	border-radius: var(--qb-r-lg);
	padding: var(--qb-sp-8) 36rpx 36rpx;
	box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.06);
}

.card-title {
	font-size: 32rpx;
	font-weight: 600;
	color: var(--qb-text-strong);
	margin-bottom: var(--qb-sp-7);
}

/* ===== 输入框组 ===== */
.input-group {
	display: flex;
	align-items: center;
	background: var(--qb-surface-alt);
	border: 2rpx solid var(--qb-border);
	border-radius: 14rpx;
	padding: 0 var(--qb-sp-5);
	margin-bottom: var(--qb-sp-5);
	height: var(--qb-touch);
	transition: background var(--qb-dur-fast) var(--qb-ease),
		border-color var(--qb-dur-fast) var(--qb-ease),
		box-shadow var(--qb-dur-fast) var(--qb-ease);
}

.input-group.focused {
	background: var(--qb-surface);
	border-color: var(--qb-primary);
	box-shadow: 0 0 0 4rpx var(--qb-primary-glow);
}

.input-icon {
	display: flex;
	align-items: center;
	margin-right: var(--qb-sp-3);
	flex-shrink: 0;
}

.input {
	flex: 1;
	height: var(--qb-touch);
	font-size: var(--qb-fs-lg);
	color: var(--qb-text-strong);
	min-width: 0;
}

/* 占位文字：#8C96A5(2.7:1) 提到 muted 令牌(4.8:1) */
.ph {
	color: var(--qb-text-muted);
}

/* 行内小按钮：视觉 72rpx，用 ::after 把触达区扩到 88rpx(44px) */
.clear-btn,
.eye-btn {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 72rpx;
	height: 72rpx;
	color: var(--qb-text-muted);
	flex-shrink: 0;
	cursor: pointer;
	border-radius: var(--qb-r-sm);
	transition: background var(--qb-dur-fast) var(--qb-ease), color var(--qb-dur-fast) var(--qb-ease);
}

.clear-btn::after,
.eye-btn::after {
	content: '';
	position: absolute;
	inset: -8rpx;
}

.clear-btn:active,
.eye-btn:active {
	background: var(--qb-neutral-soft);
	color: var(--qb-text-strong);
}

/* ===== 登录按钮 ===== */
.btn-block {
	width: 100%;
	height: var(--qb-touch);
	line-height: var(--qb-touch);
	margin-top: var(--qb-sp-2);
	border-radius: 14rpx;
	font-size: 32rpx;
	font-weight: 600;
	letter-spacing: 8rpx;
}

.btn-block:active {
	opacity: 0.85;
	transform: scale(0.99);
}

.loading-dot {
	display: inline-block;
	width: 28rpx;
	height: 28rpx;
	border: 4rpx solid rgba(255, 255, 255, 0.4);
	border-top-color: #fff;
	border-radius: 50%;
	animation: spin 0.8s linear infinite;
	margin-right: var(--qb-sp-2);
	vertical-align: middle;
}

@keyframes spin {
	to { transform: rotate(360deg); }
}

/* ===== 演示账号 ===== */
.demo-tip {
	margin-top: 48rpx;
	text-align: center;
}

.demo-label {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-muted);
	margin-bottom: var(--qb-sp-4);
}

.demo-row {
	display: flex;
	justify-content: center;
	gap: var(--qb-sp-3);
	margin-bottom: var(--qb-sp-6);
}

.demo-card {
	flex: 1;
	background: var(--qb-surface);
	border: 2rpx solid var(--qb-border-light);
	border-radius: 14rpx;
	padding: 18rpx 0;
	min-height: var(--qb-touch);
	box-sizing: border-box;
	text-align: center;
	cursor: pointer;
	transition: background var(--qb-dur-fast) var(--qb-ease),
		border-color var(--qb-dur-fast) var(--qb-ease),
		transform var(--qb-dur-fast) var(--qb-ease);
}

.demo-card:active {
	background: #F0F5FF;
	border-color: var(--qb-primary);
	transform: scale(0.97);
}

.demo-role {
	font-size: var(--qb-fs-sm);
	color: var(--qb-text-secondary);
	margin-bottom: 4rpx;
}

.demo-account {
	font-size: var(--qb-fs-base);
	font-weight: 600;
	color: var(--qb-primary-strong);
}

.init-link {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 6rpx;
	color: var(--qb-text-secondary);
	font-size: var(--qb-fs-sm);
	min-height: var(--qb-touch);
	padding: 0 var(--qb-sp-4);
	cursor: pointer;
	border-radius: var(--qb-r-sm);
	transition: background var(--qb-dur-fast) var(--qb-ease);
}

.init-link:active {
	background: var(--qb-neutral-soft);
}

/* ===== PC 宽屏优化：顶部留白收紧、卡片层次增强 ===== */
@media (min-width: 900px) {
	.login-wrap {
		justify-content: center;
		padding: 60px 32px 40px;
	}

	.logo-area {
		margin-bottom: 40px;
	}

	.form-card {
		border-radius: 16px;
		padding: 40px 36px 36px;
		box-shadow: 0 18px 48px rgba(31, 41, 55, 0.1);
	}

	.demo-tip {
		margin-top: 40px;
	}

	.demo-card {
		border-radius: 12px;
		padding: 14px 0;
	}

	.demo-card:hover {
		background: #F0F5FF;
		border-color: var(--qb-primary);
	}
}
</style>
