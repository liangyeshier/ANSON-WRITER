/**
 * Anson AI Writer - Phase 6.0 New Features Module
 * 专门用于存储新增的扩展功能配置与逻辑，确保不污染核心架构。
 */

// 扩展的角色身份等级字典
// 涵盖了从主角到炮灰，以及网文特有的反派、大佬、宠物等分类
const ROLE_IDENTITY_LEVELS = [
    "天命主角", 
    "女主", 
    "红颜", 
    "核心配角", 
    "配角", 
    "核心次角", 
    "次角", 
    "隐世大佬", 
    "护道者",
    "神兽/宠物",
    "反派BOSS", 
    "天命反派",
    "幕后黑手", 
    "反派配角", 
    "反派次角", 
    "金手指/器灵",
    "路人/炮灰"
];

// 获取身份列表
function getRoleLevels() {
    return ROLE_IDENTITY_LEVELS;
}

// 导出模块
module.exports = {
    getRoleLevels
};