'use strict';
// 统一入口云对象：原先 11 个业务云函数收敛到这里，模块与方法名保持不变。
// 阿里云对「单个函数 + 小时」有最低消费（约 90GBs/小时），保底消耗与函数数量成正比，
// 合并后同样的调试时长只按一个函数计费。
const { fail } = require('qb-common')

const modules = {
	'qb-auth': require('./modules/qb-auth'),
	'qb-user': require('./modules/qb-user'),
	'qb-category': require('./modules/qb-category'),
	'qb-question': require('./modules/qb-question'),
	'qb-paper': require('./modules/qb-paper'),
	'qb-exam': require('./modules/qb-exam'),
	'qb-answer': require('./modules/qb-answer'),
	'qb-practice': require('./modules/qb-practice'),
	'qb-grading': require('./modules/qb-grading'),
	'qb-stats': require('./modules/qb-stats'),
	'qb-init': require('./modules/qb-init')
}

module.exports = {
	async invoke(name, method, params) {
		const mod = modules[name]
		if (!mod) return fail(`未知的服务模块：${name}`)
		// 方法名来自客户端，只认模块自身定义的属性，避免命中原型链上的函数
		const fn = Object.prototype.hasOwnProperty.call(mod, method) ? mod[method] : null
		if (typeof fn !== 'function') return fail(`未知的方法：${name}.${method}`)
		return await fn(params || {})
	}
}
