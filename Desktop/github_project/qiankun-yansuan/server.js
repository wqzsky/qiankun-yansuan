const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// API 配置
const DEFAULT_BASE_URL = process.env.DEFAULT_BASE_URL || "https://open.bigmodel.cn/api/paas/v4";
const DEFAULT_MODEL = process.env.DEFAULT_MODEL || "autoglm-phone";
const DEFAULT_APIKEY = process.env.DEFAULT_APIKEY || "26eddc5086674e36a43fdd47015f9399.2pPSvY5lC7j33a99";

// 中间件
app.use(cors());
app.use(express.json());

// 八卦基础数据
const baGua = {
    '乾': { number: 1, nature: '天', attribute: '金', direction: '西北', symbol: '☰' },
    '坤': { number: 2, nature: '地', attribute: '土', direction: '西南', symbol: '☷' },
    '震': { number: 3, nature: '雷', attribute: '木', direction: '东', symbol: '☳' },
    '巽': { number: 4, nature: '风', attribute: '木', direction: '东南', symbol: '☴' },
    '坎': { number: 5, nature: '水', attribute: '水', direction: '北', symbol: '☵' },
    '离': { number: 6, nature: '火', attribute: '火', direction: '南', symbol: '☲' },
    '艮': { number: 7, nature: '山', attribute: '土', direction: '东北', symbol: '☶' },
    '兑': { number: 8, nature: '泽', attribute: '金', direction: '西', symbol: '☱' }
};

// 六十四卦数据（简化版）
const liuShiSiGua = [
    { name: '乾为天', number: 1, upper: '乾', lower: '乾' },
    { name: '坤为地', number: 2, upper: '坤', lower: '坤' },
    { name: '水雷屯', number: 3, upper: '坎', lower: '震' },
    { name: '山水蒙', number: 4, upper: '艮', lower: '坎' },
    { name: '水天需', number: 5, upper: '坎', lower: '乾' },
    { name: '天水讼', number: 6, upper: '乾', lower: '坎' },
    { name: '地水师', number: 7, upper: '坤', lower: '坎' },
    { name: '水地比', number: 8, upper: '坎', lower: '坤' },
    { name: '风天小畜', number: 9, upper: '巽', lower: '乾' },
    { name: '天泽履', number: 10, upper: '乾', lower: '兑' },
    { name: '地天泰', number: 11, upper: '坤', lower: '乾' },
    { name: '天地否', number: 12, upper: '乾', lower: '坤' }
];

// 生成卦象（基于问题或随机）
function generateGua(question) {
    let upper, lower;
    
    if (!question || question.trim() === '') {
        // 随机生成
        const upperGuaNames = Object.keys(baGua);
        const lowerGuaNames = Object.keys(baGua);
        upper = upperGuaNames[Math.floor(Math.random() * upperGuaNames.length)];
        lower = lowerGuaNames[Math.floor(Math.random() * lowerGuaNames.length)];
    } else {
        // 根据问题生成
        const questionHash = question.length + question.charCodeAt(0);
        const guaNames = Object.keys(baGua);
        const upperIndex = questionHash % 8;
        const lowerIndex = (questionHash * 7) % 8;
        upper = guaNames[upperIndex];
        lower = guaNames[lowerIndex];
    }
    
    // 查找对应的六十四卦
    let gua = liuShiSiGua.find(g => g.upper === upper && g.lower === lower);
    
    if (!gua) {
        const guaNumber = (Object.keys(baGua).indexOf(upper) * 8 + Object.keys(baGua).indexOf(lower)) % 64 + 1;
        gua = {
            name: `${baGua[upper].nature}${baGua[lower].nature}`,
            number: guaNumber,
            upper: upper,
            lower: lower
        };
    }
    
    return gua;
}

// 调用大模型 API 生成卦象解释和建议
async function getGuaExplanationFromAI(gua, question) {
    const prompt = `你是一位精通易经八卦的占卜大师。请为以下卦象提供详细的解释和占卜建议。

卦象信息：
- 卦名：${gua.name}
- 卦序：第 ${gua.number} 卦
- 上卦：${gua.upper}（${baGua[gua.upper].nature}）
- 下卦：${gua.lower}（${baGua[gua.lower].nature}）

${question ? `用户的问题：${question}` : '用户进行了随机占卜'}

请按照以下格式回答：
1. 卦象解释：详细解释这个卦象的含义、象征意义和当前情况的对应关系（100-200字）
2. 占卜建议：根据卦象和用户的问题，提供具体的建议和指导（100-200字）

请用中文回答，语言要专业、准确，符合易经的传统解释。`;

    try {
        const response = await axios.post(
            `${DEFAULT_BASE_URL}/chat/completions`,
            {
                model: DEFAULT_MODEL,
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 1000
            },
            {
                headers: {
                    'Authorization': `Bearer ${DEFAULT_APIKEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const aiResponse = response.data.choices[0].message.content;
        
        // 解析 AI 返回的内容，分离解释和建议
        const explanationMatch = aiResponse.match(/卦象解释[：:]\s*([^占卜建议]+)/s);
        const adviceMatch = aiResponse.match(/占卜建议[：:]\s*(.+)/s);
        
        return {
            explanation: explanationMatch ? explanationMatch[1].trim() : aiResponse.split('占卜建议')[0].trim() || aiResponse,
            advice: adviceMatch ? adviceMatch[1].trim() : aiResponse.split('占卜建议')[1]?.trim() || '请根据卦象含义，结合自身情况灵活应对。'
        };
    } catch (error) {
        console.error('调用大模型 API 失败:', error.response?.data || error.message);
        
        // 如果 API 调用失败，返回默认解释
        return {
            explanation: `${baGua[gua.upper].nature}在上，${baGua[gua.lower].nature}在下。此卦象显示当前情况，需结合具体情况分析。`,
            advice: `根据此卦象，应${baGua[gua.upper].attribute}与${baGua[gua.lower].attribute}相结合，保持平衡，顺势而为。`
        };
    }
}

// API 路由：卦象推算
app.post('/api/divine', async (req, res) => {
    try {
        const { question } = req.body;
        
        // 生成卦象
        const gua = generateGua(question);
        
        // 调用大模型生成解释和建议
        const { explanation, advice } = await getGuaExplanationFromAI(gua, question);
        
        // 返回完整结果
        res.json({
            success: true,
            data: {
                name: gua.name,
                number: gua.number,
                upper: gua.upper,
                lower: gua.lower,
                upperNature: baGua[gua.upper].nature,
                lowerNature: baGua[gua.lower].nature,
                explanation: explanation,
                advice: advice
            }
        });
    } catch (error) {
        console.error('卦象推算错误:', error);
        res.status(500).json({
            success: false,
            message: '卦象推算失败，请稍后重试',
            error: error.message
        });
    }
});

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: '乾坤演算 API 服务运行正常' });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`🚀 乾坤演算 API 服务已启动`);
    console.log(`📡 服务地址: http://localhost:${PORT}`);
    console.log(`🔮 API 端点: http://localhost:${PORT}/api/divine`);
});
