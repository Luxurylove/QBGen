<template>
	<pc-layout :active="activeKey" title="个人信息">
		<view class="profile-wrap">
			<!-- 用户信息：深蓝渐变卡（白字对比度 ≥4.9:1） -->
			<view class="user-card">
				<view class="avatar" aria-hidden="true">{{ user.name ? user.name[0] : '' }}</view>
				<view class="info">
					<view class="name">{{ user.name }}</view>
					<view class="account">账号：{{ user.username }}</view>
					<text :class="['tag role-tag', roleTag[user.role]]">{{ roleText[user.role] }}</text>
				</view>
			</view>

			<!-- 修改密码 -->
			<view class="card pwd-card">
				<view class="card-title">修改密码</view>

				<!-- 原密码 -->
				<view class="field" :class="{ focused: focusOld }">
					<view class="field-icon">
						<ui-icon name="lock" :size="32" />
					</view>
					<input
						class="field-input"
						v-model="oldPassword"
						:password="!showOld"
						aria-label="原密码"
						autocomplete="current-password"
						placeholder="请输入原密码"
						@focus="focusOld = true"
						@blur="focusOld = false"
					/>
					<view
						v-if="oldPassword"
						class="field-suffix"
						role="button"
						tabindex="0"
						:aria-label="showOld ? '隐藏原密码' : '显示原密码'"
						:aria-pressed="showOld ? 'true' : 'false'"
						@click="showOld = !showOld"
						@keydown.enter="showOld = !showOld"
					>
						<ui-icon :name="showOld ? 'eye-off' : 'eye'" :size="32" />
					</view>
				</view>

				<!-- 新密码 -->
				<view class="field" :class="{ focused: focusNew }">
					<view class="field-icon">
						<ui-icon name="lock-open" :size="32" />
					</view>
					<input
						class="field-input"
						v-model="newPassword"
						:password="!showNew"
						aria-label="新密码"
						autocomplete="new-password"
						placeholder="至少 6 位"
						@focus="focusNew = true"
						@blur="focusNew = false"
					/>
					<view
						v-if="newPassword"
						class="field-suffix"
						role="button"
						tabindex="0"
						:aria-label="showNew ? '隐藏新密码' : '显示新密码'"
						:aria-pressed="showNew ? 'true' : 'false'"
						@click="showNew = !showNew"
						@keydown.enter="showNew = !showNew"
					>
						<ui-icon :name="showNew ? 'eye-off' : 'eye'" :size="32" />
					</view>
				</view>
				<view class="helper-text">新密码至少 6 位，建议包含字母和数字</view>

				<!-- 确认新密码 -->
				<view class="field" :class="{ focused: focusConfirm }">
					<view class="field-icon">
						<ui-icon name="check-circle" :size="32" />
					</view>
					<input
						class="field-input"
						v-model="confirmPassword"
						:password="!showConfirm"
						aria-label="确认新密码"
						autocomplete="new-password"
						placeholder="再次输入新密码"
						@focus="focusConfirm = true"
						@blur="focusConfirm = false"
					/>
					<view
						v-if="confirmPassword"
						class="field-suffix"
						role="button"
						tabindex="0"
						:aria-label="showConfirm ? '隐藏确认密码' : '显示确认密码'"
						:aria-pressed="showConfirm ? 'true' : 'false'"
						@click="showConfirm = !showConfirm"
						@keydown.enter="showConfirm = !showConfirm"
					>
						<ui-icon :name="showConfirm ? 'eye-off' : 'eye'" :size="32" />
					</view>
				</view>

				<button class="btn-primary save-btn" @click="changePwd">保存新密码</button>
			</view>

			<!-- 退出登录：破坏性操作，与主操作视觉分离 -->
			<button class="btn-danger btn-block logout" @click="logout">退出登录</button>
		</view>
	</pc-layout>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { call } from '@/common/request.js'
import { getUser, clearUser, requireLogin, ROLE_TEXT } from '@/common/auth.js'

const activeKey = '/pages/profile/profile'
const roleText = ROLE_TEXT
const roleTag = { student: 'tag-blue', teacher: 'tag-green', admin: 'tag-red' }
const user = ref({})
const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

// 输入框聚焦态与密码可见性
const focusOld = ref(false)
const focusNew = ref(false)
const focusConfirm = ref(false)
const showOld = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

onShow(() => {
	if (!requireLogin()) return
	user.value = getUser()
})

async function changePwd() {
	if (!oldPassword.value || !newPassword.value) {
		uni.showToast({ title: '请输入原密码和新密码', icon: 'none' })
		return
	}
	if (newPassword.value !== confirmPassword.value) {
		uni.showToast({ title: '两次输入的新密码不一致', icon: 'none' })
		return
	}
	await call('qb-auth', 'changePassword', {
		oldPassword: oldPassword.value,
		newPassword: newPassword.value
	})
	uni.showToast({ title: '密码已修改', icon: 'success' })
	oldPassword.value = newPassword.value = confirmPassword.value = ''
	showOld.value = showNew.value = showConfirm.value = false
}

function logout() {
	uni.showModal({
		title: '退出登录',
		content: '确定要退出当前账号吗？',
		success: (res) => {
			if (!res.confirm) return
			clearUser()
			uni.reLaunch({ url: '/pages/login/login' })
		}
	})
}
</script>

<style scoped>
/* 限宽容器：宽屏居中 */
.profile-wrap {
	max-width: 720px;
	margin: 0 auto;
}

/* 用户信息卡：深蓝渐变，白字达 AA */
.user-card {
	display: flex;
	align-items: center;
	gap: var(--qb-sp-6);
	padding: var(--qb-sp-8) var(--qb-sp-7);
	border-radius: var(--qb-r-lg);
	background: var(--qb-primary-grad);
	box-shadow: var(--qb-sh-2);
	color: var(--qb-text-inverse);
	margin-bottom: var(--qb-sp-5);
	box-sizing: border-box;
}

/* 半透明头像：仅承载大号首字母（大字 AA 需 3:1） */
.avatar {
	width: 112rpx;
	height: 112rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.22);
	border: 2rpx solid rgba(255, 255, 255, 0.6);
	color: var(--qb-text-inverse);
	font-size: 44rpx;
	font-weight: 600;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.name {
	font-size: var(--qb-fs-xl);
	font-weight: 600;
	color: var(--qb-text-inverse);
	margin-bottom: var(--qb-sp-1);
}

/* 次要文字由 rgba(255,255,255,.82)(3.9:1) 提到 #F2F6FF(4.6:1) */
.account {
	font-size: var(--qb-fs-sm);
	color: #F2F6FF;
	margin-bottom: var(--qb-sp-2);
}

/* 深色半透明 chip：白字对比 6.7:1（白色半透明叠加会降低对比） */
.role-tag {
	margin-right: 0;
	background: rgba(0, 0, 0, 0.18);
	color: var(--qb-text-inverse);
}

.info {
	flex: 1;
	min-width: 0;
}

.card-title {
	font-size: var(--qb-fs-lg);
	font-weight: 600;
	color: var(--qb-text-strong);
	margin-bottom: var(--qb-sp-6);
}

/* ===== 输入框：前缀图标 + 聚焦联动 ===== */
.field {
	display: flex;
	align-items: center;
	background: var(--qb-surface-alt);
	border: 2rpx solid var(--qb-border);
	border-radius: 14rpx;
	padding: 0 22rpx;
	height: var(--qb-touch);
	margin-bottom: var(--qb-sp-4);
	transition: background var(--qb-dur-fast) var(--qb-ease),
		border-color var(--qb-dur-fast) var(--qb-ease),
		box-shadow var(--qb-dur-fast) var(--qb-ease);
}

.field-icon {
	display: flex;
	align-items: center;
	margin-right: var(--qb-sp-3);
	flex-shrink: 0;
	color: var(--qb-text-muted);
	opacity: 0.75;
	transition: opacity 180ms var(--qb-ease), color 180ms var(--qb-ease);
}

.field-input {
	flex: 1;
	height: var(--qb-touch);
	font-size: var(--qb-fs-md);
	color: var(--qb-text-strong);
	background: transparent;
	min-width: 0;
}

/* 行内后缀按钮：视觉 72rpx，::after 把触达区扩到 88rpx(44px) */
.field-suffix {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 72rpx;
	height: 72rpx;
	flex-shrink: 0;
	color: var(--qb-text-muted);
	cursor: pointer;
	border-radius: var(--qb-r-sm);
	transition: background var(--qb-dur-fast) var(--qb-ease), color var(--qb-dur-fast) var(--qb-ease);
}

.field-suffix::after {
	content: '';
	position: absolute;
	inset: -8rpx;
}

.field-suffix:active {
	background: var(--qb-neutral-soft);
	color: var(--qb-text-strong);
}

/* 聚焦态：白底 + 蓝色描边 + 光晕 + 图标变亮 */
.field.focused {
	background: var(--qb-surface);
	border-color: var(--qb-primary);
	box-shadow: 0 0 0 5rpx var(--qb-primary-glow);
}

.field.focused .field-icon {
	opacity: 1;
	color: var(--qb-primary-strong);
}

/* 字段辅助说明：紧跟新密码输入框，不随聚焦消失 */
.helper-text {
	font-size: var(--qb-fs-xs);
	color: var(--qb-text-muted);
	margin: -6rpx 0 var(--qb-sp-4);
}

/* PC 悬停态 */
@media (min-width: 900px) {
	.field:hover {
		border-color: var(--qb-primary-border);
		cursor: text;
	}

	.field-suffix:hover {
		background: var(--qb-neutral-soft);
		cursor: pointer;
	}
}

.save-btn {
	margin-top: var(--qb-sp-2);
	min-width: 240rpx;
	min-height: var(--qb-touch);
}

/* 退出登录：通栏危险按钮 */
.logout {
	margin-top: var(--qb-sp-3);
	min-height: 84rpx;
	line-height: 84rpx;
}

/* ===== 窄屏 ===== */
@media (max-width: 768px) {
	.save-btn {
		min-width: 0;
		width: 100%;
	}

	.user-card {
		padding: var(--qb-sp-7) 26rpx;
	}
}
</style>
