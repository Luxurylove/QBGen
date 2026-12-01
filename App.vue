<script>
	export default {
		onLaunch: function() {},
		onShow: function() {},
		onHide: function() {}
	}
</script>

<style>
	/* ========== 设计令牌（全局唯一真源，页面禁止硬编码色值） ========== */
	:root,
	page {
		/* 品牌色 */
		--qb-primary: #3B7CFF;
		--qb-primary-strong: #2F6AE0;
		--qb-primary-soft: #E8F0FF;
		--qb-primary-border: #B9CDFF;
		--qb-primary-glow: rgba(59, 124, 255, 0.12);
		/* 承载白色文字的渐变：两端对深底白字均 ≥4.9:1（亮蓝 #3B7CFF 上白字仅 3.88:1，不达 AA） */
		--qb-primary-grad: linear-gradient(135deg, #2A5CC8, #2F6AE0);
		/* 仅用于不承载正文的装饰面 */
		--qb-primary-grad-vivid: linear-gradient(135deg, #3B7CFF, #6B9DFF);

		/* 语义色 */
		--qb-success: #19A15F;
		--qb-success-soft: #E6F7EC;
		--qb-warning: #E68A00;
		--qb-warning-soft: #FFF3E4;
		--qb-danger: #F56C6C;
		--qb-danger-soft: #FDECEC;
		--qb-info-soft: #E0F7FA;
		--qb-accent-soft: #F3E8FF;
		--qb-neutral-soft: #F0F2F5;

		/* 文字：muted 由 #909399(3.0:1) 提到 #6B7280(4.8:1) 以满足 WCAG AA */
		--qb-text-strong: #1F2937;
		--qb-text: #303133;
		--qb-text-secondary: #4B5563;
		--qb-text-muted: #6B7280;
		--qb-text-inverse: #ffffff;

		/* 表面与描边 */
		--qb-bg: #F4F6FA;
		--qb-surface: #ffffff;
		--qb-surface-alt: #F8FAFC;
		--qb-surface-hover: #F6F9FF;
		--qb-border: #E5E7EB;
		--qb-border-light: #EDF0F5;
		--qb-divider: #F2F4F8;

		/* 深色侧边栏：weak 由 40% 白(2.6:1) 提到 #9AA6BC(6.3:1) */
		--qb-side-grad: linear-gradient(180deg, #1C2B4A 0%, #152238 100%);
		--qb-side-text: #ffffff;
		--qb-side-text-dim: #C6CEDD;
		--qb-side-text-weak: #9AA6BC;
		--qb-side-divider: rgba(255, 255, 255, 0.12);
		--qb-side-hover: rgba(255, 255, 255, 0.08);

		/* 字号阶梯（统一 2rpx 步进，不再出现 23/25/27/29） */
		--qb-fs-xs: 22rpx;
		--qb-fs-sm: 24rpx;
		--qb-fs-base: 26rpx;
		--qb-fs-md: 28rpx;
		--qb-fs-lg: 30rpx;
		--qb-fs-xl: 34rpx;
		--qb-fs-2xl: 40rpx;
		--qb-fs-3xl: 48rpx;

		/* 间距：8rpx(4pt) 节奏 */
		--qb-sp-1: 8rpx;
		--qb-sp-2: 12rpx;
		--qb-sp-3: 16rpx;
		--qb-sp-4: 20rpx;
		--qb-sp-5: 24rpx;
		--qb-sp-6: 28rpx;
		--qb-sp-7: 32rpx;
		--qb-sp-8: 40rpx;

		/* 圆角 / 阴影 / 层级 */
		--qb-r-sm: 8rpx;
		--qb-r-md: 12rpx;
		--qb-r-lg: 16rpx;
		--qb-r-pill: 999rpx;
		--qb-sh-1: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
		--qb-sh-2: 0 8rpx 24rpx rgba(59, 124, 255, 0.12);
		--qb-sh-side: 2rpx 0 12rpx rgba(0, 0, 0, 0.15);
		--qb-z-topbar: 100;
		--qb-z-mask: 150;
		--qb-z-side: 200;
		--qb-z-modal: 1000;

		/* 动效 */
		--qb-dur-fast: 150ms;
		--qb-dur-base: 220ms;
		--qb-ease: cubic-bezier(0.2, 0.8, 0.2, 1);

		/* 触控最小尺寸 44px */
		--qb-touch: 88rpx;
	}

	page {
		background-color: var(--qb-bg);
		font-size: var(--qb-fs-md);
		color: var(--qb-text);
		line-height: 1.6;
	}

	/* ========== 无障碍：键盘焦点可见 ========== */
	a:focus-visible,
	button:focus-visible,
	input:focus-visible,
	textarea:focus-visible,
	[tabindex]:focus-visible,
	.menu-item:focus-visible,
	.quick-item:focus-visible,
	.icon-btn:focus-visible {
		outline: 4rpx solid var(--qb-primary);
		outline-offset: 2rpx;
		border-radius: var(--qb-r-sm);
	}

	/* ========== 无障碍：尊重系统减少动态效果 ========== */
	@media (prefers-reduced-motion: reduce) {
		*,
		*::before,
		*::after {
			animation-duration: 1ms !important;
			animation-iteration-count: 1 !important;
			transition-duration: 1ms !important;
			scroll-behavior: auto !important;
		}
	}

	/* ========== 卡片 ========== */
	.card {
		background: var(--qb-surface);
		border-radius: var(--qb-r-md);
		padding: var(--qb-sp-6);
		margin-bottom: var(--qb-sp-4);
		box-shadow: var(--qb-sh-1);
		box-sizing: border-box;
	}

	/* ========== 按钮 ========== */
	.btn-primary {
		background: var(--qb-primary-grad);
		color: var(--qb-text-inverse);
		border-radius: 10rpx;
		font-size: var(--qb-fs-md);
		border: none;
		line-height: 1.9;
		padding: 0 var(--qb-sp-7);
	}

	.btn-plain {
		background: var(--qb-surface);
		color: var(--qb-primary);
		border: 1rpx solid var(--qb-primary);
		border-radius: 10rpx;
		font-size: var(--qb-fs-md);
		line-height: 1.9;
		padding: 0 var(--qb-sp-7);
	}

	.btn-danger {
		background: var(--qb-surface);
		color: var(--qb-danger);
		border: 1rpx solid var(--qb-danger);
		border-radius: 10rpx;
		font-size: var(--qb-fs-md);
		line-height: 1.9;
		padding: 0 var(--qb-sp-7);
	}

	.btn-sm {
		font-size: var(--qb-fs-sm) !important;
		line-height: 1.8 !important;
		padding: 0 22rpx !important;
	}

	.btn-block {
		width: 100%;
	}

	.btn-primary,
	.btn-plain,
	.btn-danger {
		cursor: pointer;
		transition: transform var(--qb-dur-fast) var(--qb-ease),
			box-shadow var(--qb-dur-fast) var(--qb-ease),
			opacity var(--qb-dur-fast) var(--qb-ease);
	}

	/* 按压反馈：150ms 内给出视觉响应，且不改变布局边界 */
	.btn-primary:active,
	.btn-plain:active,
	.btn-danger:active {
		transform: scale(0.98);
		opacity: 0.92;
	}

	button[disabled],
	.btn-primary[disabled],
	.btn-plain[disabled],
	.btn-danger[disabled] {
		opacity: 0.45;
		cursor: not-allowed;
		transform: none;
	}

	button::after {
		border: none;
	}

	/* 图标按钮：统一 44px 触达区，供眼睛/清除等小按钮使用 */
	.icon-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: var(--qb-touch);
		min-height: var(--qb-touch);
		padding: 0;
		background: transparent;
		border: none;
		color: var(--qb-text-muted);
		cursor: pointer;
		border-radius: var(--qb-r-sm);
		transition: background var(--qb-dur-fast) var(--qb-ease), color var(--qb-dur-fast) var(--qb-ease);
	}

	.icon-btn:active {
		background: var(--qb-neutral-soft);
	}

	/* ========== 标签 ========== */
	.tag {
		display: inline-flex;
		align-items: center;
		padding: 4rpx var(--qb-sp-3);
		border-radius: 6rpx;
		font-size: var(--qb-fs-xs);
		margin-right: 10rpx;
		line-height: 1.6;
	}

	.tag-blue { background: var(--qb-primary-soft); color: var(--qb-primary-strong); }
	.tag-green { background: var(--qb-success-soft); color: var(--qb-success); }
	.tag-orange { background: var(--qb-warning-soft); color: var(--qb-warning); }
	.tag-red { background: var(--qb-danger-soft); color: var(--qb-danger); }
	.tag-gray { background: var(--qb-neutral-soft); color: var(--qb-text-muted); }

	/* 带状态圆点的标签：颜色之外始终有文字，不单靠颜色传递信息 */
	.tag .dot {
		width: 10rpx;
		height: 10rpx;
		border-radius: 50%;
		margin-right: var(--qb-sp-1);
	}

	.tag-green .dot { background: var(--qb-success); }
	.tag-orange .dot { background: var(--qb-warning); }
	.tag-gray .dot { background: var(--qb-text-muted); }
	.tag-red .dot { background: var(--qb-danger); }
	.tag-blue .dot { background: var(--qb-primary); }

	/* ========== 表单 ========== */
	.form-item {
		margin-bottom: var(--qb-sp-5);
	}

	.form-label {
		font-size: var(--qb-fs-base);
		color: var(--qb-text-secondary);
		margin-bottom: var(--qb-sp-2);
		display: block;
	}

	.form-label .req {
		color: var(--qb-danger);
		margin-right: 6rpx;
	}

	.form-input, .form-textarea {
		background: var(--qb-surface-alt);
		border: 2rpx solid var(--qb-border);
		border-radius: var(--qb-r-md);
		padding: var(--qb-sp-3) var(--qb-sp-4);
		font-size: var(--qb-fs-md);
		width: 100%;
		box-sizing: border-box;
		transition: border-color var(--qb-dur-fast) var(--qb-ease),
			box-shadow var(--qb-dur-fast) var(--qb-ease),
			background var(--qb-dur-fast) var(--qb-ease);
	}

	/* 聚焦态：蓝色描边 + 光晕，uni-app H5 下 input 被包裹，用 focus-within 捕获 */
	.form-input:focus,
	.form-input:focus-within,
	.form-textarea:focus,
	.form-textarea:focus-within {
		background: var(--qb-surface);
		border-color: var(--qb-primary);
		box-shadow: 0 0 0 4rpx var(--qb-primary-glow);
		outline: none;
	}

	/* 悬停态（PC） */
	@media (min-width: 900px) {
		.form-input:hover,
		.form-textarea:hover {
			border-color: #9FBDFF;
		}
	}

	.form-textarea {
		line-height: 1.7;
	}

	/* ========== 数据表格（view + grid 实现，兼容全端） ========== */
	.table-card {
		padding: 0;
		overflow: hidden;
	}

	.tbl-scroll {
		width: 100%;
		overflow-x: auto;
	}

	/* 内部表格容器：各页面通过自定义 class 设定最小宽度与列模板 */
	.vtable {
		width: 100%;
	}

	.vhead {
		display: grid;
		background: var(--qb-surface-alt);
		border-bottom: 1rpx solid #EBEEF5;
	}

	.vrow {
		display: grid;
		border-bottom: 1rpx solid var(--qb-divider);
		transition: background 120ms var(--qb-ease);
	}

	.vrow:last-child {
		border-bottom: none;
	}

	@media (min-width: 900px) {
		.vrow:hover {
			background: var(--qb-surface-hover);
		}
	}

	.vth {
		padding: var(--qb-sp-4) var(--qb-sp-5);
		font-size: var(--qb-fs-sm);
		font-weight: 600;
		color: var(--qb-text-secondary);
		display: flex;
		align-items: center;
		white-space: nowrap;
		min-width: 0;
	}

	.vtd {
		padding: var(--qb-sp-4) var(--qb-sp-5);
		font-size: var(--qb-fs-base);
		color: var(--qb-text);
		display: flex;
		align-items: center;
		min-width: 0;
	}

	.vth.col-ops,
	.vtd.col-ops {
		justify-content: flex-end;
		white-space: nowrap;
	}

	.op-link {
		font-size: var(--qb-fs-base);
		padding: 4rpx 10rpx;
		cursor: pointer;
		border-radius: var(--qb-r-sm);
		transition: background var(--qb-dur-fast) var(--qb-ease);
	}

	.op-link:active {
		background: var(--qb-neutral-soft);
	}

	.op-edit { color: var(--qb-primary-strong); }
	.op-del { color: var(--qb-danger); }
	.op-view { color: var(--qb-success); }

	/* 单元格内主文字 + 副信息 */
	.cell-main {
		font-weight: 600;
		color: var(--qb-text-strong);
		line-height: 1.4;
	}

	.cell-sub {
		font-size: var(--qb-fs-xs);
		color: var(--qb-text-muted);
		margin-top: 4rpx;
	}

	/* ========== 页面操作栏（数量/标题 + 主操作按钮） ========== */
	.page-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: var(--qb-sp-4);
		gap: var(--qb-sp-3);
		flex-wrap: wrap;
	}

	.page-bar-title {
		font-size: var(--qb-fs-lg);
		font-weight: 600;
		color: var(--qb-text-strong);
	}

	.page-bar-ops {
		display: flex;
		align-items: center;
		gap: 14rpx;
	}

	/* 筛选栏：白底卡，内部 flex 换行 */
	.filter-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--qb-sp-3);
	}

	.filter-bar .field {
		display: flex;
		align-items: center;
		gap: 10rpx;
	}

	.filter-bar .field-label {
		font-size: var(--qb-fs-base);
		color: var(--qb-text-secondary);
		white-space: nowrap;
	}

	.filter-select {
		background: var(--qb-bg);
		border-radius: var(--qb-r-sm);
		padding: var(--qb-sp-2) var(--qb-sp-4);
		font-size: var(--qb-fs-base);
		color: var(--qb-text);
		min-width: 160rpx;
	}

	/* ========== 工作台：数据概览卡 ========== */
	.stat-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--qb-sp-4);
		margin-bottom: var(--qb-sp-4);
	}

	.stat-box {
		background: var(--qb-surface);
		border-radius: var(--qb-r-md);
		padding: var(--qb-sp-6);
		box-shadow: var(--qb-sh-1);
		display: flex;
		align-items: center;
		gap: 22rpx;
	}

	.stat-box-icon {
		width: 80rpx;
		height: 80rpx;
		border-radius: var(--qb-r-lg);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.stat-box-val {
		font-size: var(--qb-fs-2xl);
		font-weight: 700;
		color: var(--qb-text-strong);
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}

	.stat-box-label {
		font-size: var(--qb-fs-xs);
		color: var(--qb-text-muted);
		margin-top: 4rpx;
	}

	@media (min-width: 900px) {
		.stat-grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	/* 快捷入口宫格 */
	.quick-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--qb-sp-4);
	}

	.quick-item {
		background: var(--qb-surface);
		border: 1rpx solid var(--qb-border-light);
		border-radius: var(--qb-r-md);
		padding: var(--qb-sp-6);
		display: flex;
		align-items: center;
		gap: 22rpx;
		cursor: pointer;
		transition: border-color 180ms var(--qb-ease),
			box-shadow 180ms var(--qb-ease),
			transform var(--qb-dur-fast) var(--qb-ease);
	}

	.quick-item:active {
		transform: scale(0.99);
	}

	.quick-item .qi-icon {
		width: 76rpx;
		height: 76rpx;
		border-radius: 14rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.quick-item .qi-name {
		font-size: var(--qb-fs-md);
		font-weight: 600;
		color: var(--qb-text-strong);
	}

	.quick-item .qi-desc {
		font-size: var(--qb-fs-xs);
		color: var(--qb-text-muted);
		margin-top: 4rpx;
	}

	@media (min-width: 900px) {
		.quick-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.quick-item:hover {
			border-color: var(--qb-primary-border);
			box-shadow: var(--qb-sh-2);
			transform: translateY(-2rpx);
		}
	}

	/* 区块标题 */
	.section-title {
		font-size: var(--qb-fs-lg);
		font-weight: 600;
		color: var(--qb-text-strong);
		margin-bottom: var(--qb-sp-4);
		display: flex;
		align-items: center;
		gap: var(--qb-sp-2);
	}

	.section-title::before {
		content: '';
		width: 8rpx;
		height: 28rpx;
		border-radius: 4rpx;
		background: var(--qb-primary);
		flex-shrink: 0;
	}

	/* ========== 空状态 / 工具类 ========== */
	.empty-tip {
		text-align: center;
		color: var(--qb-text-muted);
		padding: 80rpx 0;
		font-size: var(--qb-fs-base);
	}

	.empty-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--qb-text-muted);
		margin-bottom: var(--qb-sp-3);
	}

	.row-between {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.muted {
		color: var(--qb-text-muted);
		font-size: var(--qb-fs-sm);
	}

	.text-primary { color: var(--qb-primary-strong); }
	.text-success { color: var(--qb-success); }
	.text-danger { color: var(--qb-danger); }
	.fw-600 { font-weight: 600; }
</style>
