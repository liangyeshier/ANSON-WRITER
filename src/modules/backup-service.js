const fs = require('fs');
const path = require('path');

// 定义备份堡垒路径 (项目根目录/backups)
const BACKUP_DIR_NAME = 'backups';
const BACKUP_PATH = path.join(process.cwd(), BACKUP_DIR_NAME);

// 配置常量
const MAX_SNAPSHOTS = 10; // 严守 10 份上限
const DEFAULT_INTERVAL = 10 * 60 * 1000; // 默认 10 分钟

class BackupService {
    constructor() {
        this.timer = null;
        this.init();
    }

    init() {
        // 1. 启动时确保护城河（目录）存在
        if (!fs.existsSync(BACKUP_PATH)) {
            try {
                fs.mkdirSync(BACKUP_PATH, { recursive: true });
                console.log('BackupService: 堡垒目录已建立 ->', BACKUP_PATH);
            } catch (e) {
                console.error('BackupService: 无法建立备份目录', e);
            }
        }
    }

    /**
     * 核心：原子化写入快照
     * @param {Object} fullData - 包含章节、大纲、设定等所有数据的对象
     */
    async createSnapshot(fullData) {
        if (!fullData) return { success: false, msg: '无数据' };

        // 生成时间戳文件名 (替换掉 Windows 不支持的冒号)
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `snapshot_${timestamp}.json`;
        const finalPath = path.join(BACKUP_PATH, filename);
        const tempPath = finalPath + '.tmp'; // 临时文件路径

        try {
            const content = JSON.stringify(fullData, null, 2);
            
            // Step 1: 写入临时文件 (Atomic Write 关键步骤)
            // 如果这里断电，只会留下一个坏的 .tmp，原文件不受影响
            fs.writeFileSync(tempPath, content, 'utf8');
            
            // Step 2: 瞬间重命名
            // 这是一个原子操作，要么成功，要么失败，不会出现“写了一半”的情况
            fs.renameSync(tempPath, finalPath);
            
            console.log(`BackupService: 快照生成完毕 -> ${filename}`);
            
            // Step 3: 执行滚动清理 (保持最新的 10 份)
            this.rotateBackups();
            
            return { success: true, path: finalPath, time: new Date() };
        } catch (e) {
            console.error('BackupService: 备份失败', e);
            // 尝试清理临时文件
            if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
            return { success: false, error: e.message };
        }
    }

    /**
     * 核心：FIFO 滚动清理机制
     */
    rotateBackups() {
        try {
            // 1. 获取所有快照文件
            const files = fs.readdirSync(BACKUP_PATH)
                .filter(f => f.startsWith('snapshot_') && f.endsWith('.json'))
                .map(f => ({
                    name: f,
                    path: path.join(BACKUP_PATH, f),
                    // 获取文件修改时间用于排序
                    time: fs.statSync(path.join(BACKUP_PATH, f)).mtime.getTime()
                }))
                .sort((a, b) => b.time - a.time); // 降序排列：最新的在前面 [0], [1]...

            // 2. 检查数量是否超标
            if (files.length > MAX_SNAPSHOTS) {
                // 3. 找出所有“多余”的旧文件 (从第 11 个开始切片)
                const toDelete = files.slice(MAX_SNAPSHOTS);
                
                toDelete.forEach(file => {
                    fs.unlinkSync(file.path); // 物理删除
                    console.log(`BackupService: 滚动机制已移除过期快照 -> ${file.name}`);
                });
            }
        } catch (e) {
            console.error('BackupService: 滚动清理失败', e);
        }
    }

    /**
     * 启动自动巡航模式
     * @param {Function} dataGetter - 一个函数，调用后返回当前的最新全量数据
     */
    startAutoBackup(dataGetter) {
        if (this.timer) clearInterval(this.timer);
        
        console.log('BackupService: 自动备份引擎已启动 (每10分钟)');
        
        this.timer = setInterval(async () => {
            const data = dataGetter(); // 获取最新数据
            if (data) {
                await this.createSnapshot(data);
            }
        }, DEFAULT_INTERVAL);
    }

    stop() {
        if (this.timer) clearInterval(this.timer);
    }
    
    // 获取当前所有备份列表（用于UI展示）
    getHistory() {
        try {
            if (!fs.existsSync(BACKUP_PATH)) return [];
            return fs.readdirSync(BACKUP_PATH)
                .filter(f => f.startsWith('snapshot_') && f.endsWith('.json'))
                .map(f => {
                    const stat = fs.statSync(path.join(BACKUP_PATH, f));
                    return {
                        filename: f,
                        path: path.join(BACKUP_PATH, f),
                        time: stat.mtime,
                        size: (stat.size / 1024).toFixed(2) + ' KB'
                    };
                })
                .sort((a, b) => b.time - a.time); // 最新在前
        } catch (e) {
            return [];
        }
    }
}

// 导出单例
module.exports = new BackupService();