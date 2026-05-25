// src/modules/font-library-ZiTiKu.js
// [A.E.G.I.S V11] 全域字体生态矩阵库 (ZiTiKu)
// 说明：未来需要增加任何新字体，只需在此处追加一行 JSON 对象即可，UI 将自动渲染。

module.exports = [
    // --- 基础阵列 (系统预装，绝对安全) ---
    { name: '黑体 (现代)', value: "'Microsoft YaHei', 'PingFang SC', sans-serif" },
    { name: '楷体 (沉浸)', value: "'KaiTi', 'Kaiti SC', STKaiti, serif" },
    { name: '宋体 (复古)', value: "'SimSun', 'Songti SC', NSimSun, serif" },
    { name: '苹方 (苹果)', value: "'PingFang SC', -apple-system, sans-serif" },
    
    // --- 高阶阵列 (建议未来打包进软件内的开源字体) ---
    { name: '霞鹜文楷 (优雅)', value: "'LXGW WenKai', 'KaiTi', serif" },
    { name: '思源黑体 (工业)', value: "'Source Han Sans CN', 'Noto Sans CJK SC', sans-serif" },
    { name: '思源宋体 (文学)', value: "'Source Han Serif CN', 'Noto Serif CJK SC', serif" },
    { name: 'Fira Code (极客)', value: "'Fira Code', Consolas, monospace" },

    // --- 专属外置高定字库 ---
    // value 里面的名字，必须和 core.css 里面 @font-face 的 font-family 完全一致！
    { name: '青鸟华光简美黑', value: "'QingNiaoHuaGuangJianMeiHei', sans-serif" }
];