<template>
	<view class="ui-icon" :style="wrapStyle" v-html="svg"></view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	name: { type: String, required: true },
	size: { type: [Number, String], default: 40 },
	color: { type: String, default: 'currentColor' },
	strokeWidth: { type: [Number, String], default: 1.8 },
	label: { type: String, default: '' }
})

const PATHS = {
	home: '<path d="M3 10.6 12 3.2l9 7.4V20a1.4 1.4 0 0 1-1.4 1.4h-4.3v-6.6H8.7v6.6H4.4A1.4 1.4 0 0 1 3 20z"/>',
	user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.6 20.4c.5-3.7 3.6-5.7 7.4-5.7s6.9 2 7.4 5.7"/>',
	users: '<circle cx="9.3" cy="8.2" r="3.4"/><path d="M3 20.2c.4-3.3 3.1-5.1 6.3-5.1s5.9 1.8 6.3 5.1"/><path d="M16.2 5.3a3.3 3.3 0 0 1 .3 6.3"/><path d="M17.6 15.4c2.1.8 3.3 2.3 3.5 4.4"/>',
	book: '<path d="M5.2 3.4h13.6v17.2H5.2z"/><path d="M9.2 3.4v17.2"/><path d="M5.2 7h1.6M5.2 17h1.6"/>',
	'book-open': '<path d="M12 6.8C10.4 5.2 7.9 4.4 4 4.4v12.9c3.9 0 6.4.8 8 2.4 1.6-1.6 4.1-2.4 8-2.4V4.4c-3.9 0-6.4.8-8 2.4z"/><path d="M12 6.8v12.9"/>',
	folder: '<path d="M3.2 7.4A1.5 1.5 0 0 1 4.7 6h3.9l1.9 2.3h8.8a1.5 1.5 0 0 1 1.5 1.5v8.4a1.5 1.5 0 0 1-1.5 1.5H4.7a1.5 1.5 0 0 1-1.5-1.5z"/>',
	settings: '<circle cx="12" cy="12" r="3.1"/><path d="M12 2.9v2.3M12 18.8v2.3M2.9 12h2.3M18.8 12h2.3M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
	file: '<path d="M6.2 3.2h6.9l4.7 4.7v12.9H6.2z"/><path d="M13.1 3.2v4.8h4.7"/><path d="M9.2 13h5.6M9.2 16.4h4"/>',
	clipboard: '<path d="M9.2 4.4h5.6v2.8H9.2z"/><path d="M9.2 5.6H7.1A1.5 1.5 0 0 0 5.6 7.1v12.3a1.5 1.5 0 0 0 1.5 1.5h9.8a1.5 1.5 0 0 0 1.5-1.5V7.1a1.5 1.5 0 0 0-1.5-1.5h-2.1"/><path d="M8.8 12.2h6.4M8.8 15.8h4.4"/>',
	'check-circle': '<circle cx="12" cy="12" r="8.8"/><path d="M8.1 12.3l2.7 2.7 5.1-5.4"/>',
	check: '<path d="M5 12.6l4.6 4.6L19 6.8"/>',
	x: '<path d="M6.2 6.2l11.6 11.6M17.8 6.2L6.2 17.8"/>',
	'bar-chart': '<path d="M5.2 20.2V11M12 20.2V3.8M18.8 20.2v-6.4"/>',
	trending: '<path d="M3.2 17.2l5.9-5.9 3.8 3.8 7.9-7.9"/><path d="M15.2 7.2h5.6v5.6"/>',
	target: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="0.9"/>',
	menu: '<path d="M4 7.2h16M4 12h16M4 16.8h16"/>',
	bulb: '<path d="M12 3.2a6 6 0 0 0-3.5 10.9c.5.4.8 1 .9 1.6h5.2c.1-.6.4-1.2.9-1.6A6 6 0 0 0 12 3.2z"/><path d="M9.8 18.6h4.4M10.6 21.1h2.8"/>',
	lock: '<rect x="4.9" y="10.6" width="14.2" height="9.9" rx="2.1"/><path d="M8.4 10.6V7.9a3.6 3.6 0 0 1 7.2 0v2.7"/><path d="M12 14.4v2.6"/>',
	eye: '<path d="M2.6 12S6.2 6.4 12 6.4 21.4 12 21.4 12 17.8 17.6 12 17.6 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.9"/>',
	'eye-off': '<path d="M4.2 4.2l15.6 15.6"/><path d="M9.9 6.8A9.9 9.9 0 0 1 12 6.6c5.8 0 9.4 5.6 9.4 5.6a17.6 17.6 0 0 1-2.5 3.2"/><path d="M6.7 8.1A16.9 16.9 0 0 0 2.6 12.2S6.2 17.8 12 17.8a9.7 9.7 0 0 0 3.3-.6"/><path d="M10 10.2a2.8 2.8 0 0 0 3.9 3.9"/>',
	zap: '<path d="M13.2 2.6L5 13.6h5.9L9.9 21.4l8.3-11.2h-6z"/>',
	tag: '<path d="M3.6 11.7V4.8a1.2 1.2 0 0 1 1.2-1.2h6.9a1.2 1.2 0 0 1 .85.35l7.5 7.5a1.2 1.2 0 0 1 0 1.7l-6.9 6.9a1.2 1.2 0 0 1-1.7 0l-7.5-7.5a1.2 1.2 0 0 1-.35-.85z"/><circle cx="7.9" cy="7.9" r="1.3"/>',
	shield: '<path d="M12 3.1l7.4 2.9v5.5c0 4.4-3 7.9-7.4 9.4-4.4-1.5-7.4-5-7.4-9.4V6z"/><path d="M9.3 12.1l1.9 1.9 3.6-3.8"/>',
	inbox: '<path d="M3.4 13.4h4.1l1.5 2.6h6l1.5-2.6h4.1"/><path d="M3.4 13.4L6.1 5h11.8l2.7 8.4v4.9a1.5 1.5 0 0 1-1.5 1.5H4.9a1.5 1.5 0 0 1-1.5-1.5z"/>',
	award: '<circle cx="12" cy="9.1" r="5.5"/><path d="M8.6 13.7L7.2 21l4.8-2.4L16.8 21l-1.4-7.3"/>',
	alert: '<path d="M12 4.3L2.9 19.9h18.2z"/><path d="M12 10v4.1"/><path d="M12 17.1h.01"/>',
	edit: '<path d="M4 20.2h4.1L18.6 9.7l-4.1-4.1L4 16.1z"/><path d="M14.2 5.9l4.1 4.1"/>',
	chevron: '<path d="M6.2 9.4L12 15.2l5.8-5.8"/>',
	refresh: '<path d="M19.9 12a7.9 7.9 0 1 1-2.3-5.6"/><path d="M19.9 3.8v4.7h-4.7"/>',
	'lock-open': '<rect x="4.9" y="10.6" width="14.2" height="9.9" rx="2.1"/><path d="M8.4 10.6V7.9a3.6 3.6 0 0 1 7-.9"/><path d="M12 14.4v2.6"/>',
	'chevron-left': '<path d="M14.6 5.6L8.2 12l6.4 6.4"/>',
	logout: '<path d="M9.4 20.4H5.2a1.5 1.5 0 0 1-1.5-1.5V5.1a1.5 1.5 0 0 1 1.5-1.5h4.2"/><path d="M15.4 16.4l4.4-4.4-4.4-4.4"/><path d="M19.8 12H9.6"/>'
}

const unit = computed(() => (typeof props.size === 'number' ? props.size + 'rpx' : props.size))

const wrapStyle = computed(() => ({
	width: unit.value,
	height: unit.value,
	color: props.color
}))

const svg = computed(() => {
	const body = PATHS[props.name] || ''
	const title = props.label ? `<title>${props.label}</title>` : ''
	const role = props.label ? 'img' : 'presentation'
	const aria = props.label ? `aria-label="${props.label}"` : 'aria-hidden="true"'
	return `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="${props.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" role="${role}" ${aria} focusable="false">${title}${body}</svg>`
})
</script>

<style scoped>
.ui-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	line-height: 0;
}
</style>
