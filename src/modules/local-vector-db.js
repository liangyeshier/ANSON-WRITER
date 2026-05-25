// src/modules/local-vector-db.js
// [Phase 500] 纯 JS 高维余弦向量检索引擎 (破壁版)

const fs = require('fs');
const path = require('path');
const os = require('os');

class LocalVectorDB {
    constructor() {
        this.isInitialized = false;
        this.memory = []; 
        // 🌟 终极物理路径防线：直接挂载到系统用户主目录的隐藏文件中，无视一切 Electron 权限封锁！
        // Windows: C:\Users\你的名字\.anson_rag_vectors.json
        // macOS: /Users/你的名字/.anson_rag_vectors.json
        this.dbPath = path.join(os.homedir(), '.anson_rag_vectors.json');
    }

    init() {
        if (this.isInitialized) return;
        this.loadDB();
        this.isInitialized = true;
    }

    loadDB() {
        try {
            if (fs.existsSync(this.dbPath)) {
                const data = fs.readFileSync(this.dbPath, 'utf-8');
                this.memory = JSON.parse(data);
                console.log(`🌌 宇宙冷库挂载成功，共存有 ${this.memory.length} 个灵魂碎片。路径: ${this.dbPath}`);
            }
        } catch (e) {
            console.error("向量库读取失败:", e);
        }
    }

    saveDB() {
        try {
            fs.writeFileSync(this.dbPath, JSON.stringify(this.memory));
        } catch (e) {
            console.error(`向量库写入失败 (路径: ${this.dbPath}):`, e);
        }
    }

    clear() {
        this.memory = [];
        this.saveDB();
    }

    insert(chunks, vectors) {
        this.init();
        if (chunks.length !== vectors.length) throw new Error("文本维度与数学维度不匹配！");
        for (let i = 0; i < chunks.length; i++) {
            this.memory.push({ text: chunks[i], vector: vectors[i] });
        }
        this.saveDB();
        return this.memory.length;
    }

    cosineSimilarity(vecA, vecB) {
        let dotProduct = 0, normA = 0, normB = 0;
        for (let i = 0; i < vecA.length; i++) {
            dotProduct += vecA[i] * vecB[i];
            normA += vecA[i] * vecA[i];
            normB += vecB[i] * vecB[i];
        }
        if (normA === 0 || normB === 0) return 0;
        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    search(queryVector, topK = 3) {
        this.init();
        if (this.memory.length === 0) return [];
        const results = this.memory.map(item => {
            return { text: item.text, score: this.cosineSimilarity(queryVector, item.vector) };
        });
        results.sort((a, b) => b.score - a.score);
        return results.slice(0, topK);
    }
}

module.exports = new LocalVectorDB();