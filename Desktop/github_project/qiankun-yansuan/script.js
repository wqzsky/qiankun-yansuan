// ==================== 基础数据 ====================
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

const guaYao = {
    '乾': [1, 1, 1], '坤': [0, 0, 0], '震': [1, 0, 0], '巽': [0, 0, 1],
    '坎': [0, 1, 0], '离': [1, 0, 1], '艮': [0, 0, 1], '兑': [1, 1, 0]
};

const guaNames = Object.keys(baGua);

// 铜钱结果：3个正面=老阳(9)，2正1反=少阳(7)，1正2反=少阴(8)，3个反面=老阴(6)
const coinResults = {
    9: { name: '老阳', yao: 1, changing: true },
    7: { name: '少阳', yao: 1, changing: false },
    8: { name: '少阴', yao: 0, changing: false },
    6: { name: '老阴', yao: 0, changing: true }
};

// 当前占卜方式
let currentMethod = 'random';
let coinYaoResults = []; // 铜钱摇卦结果
let liuyaoResults = []; // 六爻占卜结果
let currentYaoStep = 0; // 当前摇卦步骤

// ==================== 工具函数 ====================
function getGuaByNumber(num) {
    const index = ((num - 1) % 8 + 8) % 8;
    return guaNames[index];
}

function getGuaByName(name) {
    return guaNames.find(g => g === name) || guaNames[0];
}

function findGuaIn64(upper, lower) {
    // 简化版：根据上下卦生成卦名和解释
    const upperNum = baGua[upper].number;
    const lowerNum = baGua[lower].number;
    const guaNum = (upperNum - 1) * 8 + lowerNum;
    
    return {
        name: `${baGua[upper].nature}${baGua[lower].nature}`,
        number: guaNum,
        upper: upper,
        lower: lower,
        explanation: `${baGua[upper].nature}在上，${baGua[lower].nature}在下。此卦象显示${baGua[upper].attribute}与${baGua[lower].attribute}的结合。`,
        advice: generateAdvice(upper, lower)
    };
}

function generateAdvice(upper, lower) {
    const adviceMap = {
        '乾乾': '当前时机有利，应积极进取，发挥领导才能。',
        '坤坤': '应以柔克刚，包容万物，保持耐心。',
        '震震': '充满活力，但需注意不要过于急躁。',
        '巽巽': '灵活变通，顺势而为。',
        '坎坎': '以柔克刚，智慧应对困难。',
        '离离': '热情主动，但需控制情绪。',
        '艮艮': '稳重踏实，厚德载物。',
        '兑兑': '和谐沟通，以和为贵。'
    };
    
    const key = upper + lower;
    return adviceMap[key] || `结合${baGua[upper].attribute}与${baGua[lower].attribute}的特性，保持平衡，顺势而为。`;
}

// ==================== 占卜方式实现 ====================

// 1. 随机占卜
function randomDivine(question) {
    const upper = guaNames[Math.floor(Math.random() * 8)];
    const lower = guaNames[Math.floor(Math.random() * 8)];
    return findGuaIn64(upper, lower);
}

// 2. 铜钱摇卦
function shakeCoin() {
    // 模拟三枚铜钱：0=反面，1=正面
    const coin1 = Math.floor(Math.random() * 2);
    const coin2 = Math.floor(Math.random() * 2);
    const coin3 = Math.floor(Math.random() * 2);
    const sum = coin1 + coin2 + coin3;
    
    // 计算结果：3正=9(老阳)，2正=7(少阳)，1正=8(少阴)，0正=6(老阴)
    let result;
    if (sum === 3) result = 9; // 老阳
    else if (sum === 2) result = 7; // 少阳
    else if (sum === 1) result = 8; // 少阴
    else result = 6; // 老阴
    
    return { coins: [coin1, coin2, coin3], result: result, ...coinResults[result] };
}

function coinDivine() {
    if (coinYaoResults.length < 6) {
        return null; // 还未摇完6次
    }
    
    // 从下往上构建六爻
    const lowerYao = [];
    const upperYao = [];
    
    for (let i = 0; i < 3; i++) {
        lowerYao.push(coinYaoResults[i].yao);
    }
    for (let i = 3; i < 6; i++) {
        upperYao.push(coinYaoResults[i].yao);
    }
    
    // 根据爻线确定上下卦
    const lower = getGuaByYao(lowerYao);
    const upper = getGuaByYao(upperYao);
    
    return findGuaIn64(upper, lower);
}

function getGuaByYao(yaoArray) {
    // 根据三爻确定八卦
    for (const [name, yao] of Object.entries(guaYao)) {
        if (yao[0] === yaoArray[0] && yao[1] === yaoArray[1] && yao[2] === yaoArray[2]) {
            return name;
        }
    }
    return '乾'; // 默认
}

// 3. 时间起卦
function timeDivine(dateTime) {
    const date = new Date(dateTime);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours();
    
    // 上卦：年+月+日 除以8取余
    const upperNum = (year + month + day) % 8 || 8;
    // 下卦：年+月+日+时 除以8取余
    const lowerNum = (year + month + day + hour) % 8 || 8;
    
    const upper = getGuaByNumber(upperNum);
    const lower = getGuaByNumber(lowerNum);
    
    return findGuaIn64(upper, lower);
}

// 4. 数字起卦
function numberDivine(num1, num2, num3) {
    const upperNum = (num1 % 8) || 8;
    const lowerNum = (num2 % 8) || 8;
    
    const upper = getGuaByNumber(upperNum);
    const lower = getGuaByNumber(lowerNum);
    
    const gua = findGuaIn64(upper, lower);
    
    // 如果有动爻，添加说明
    if (num3 && num3 >= 1 && num3 <= 6) {
        gua.dongYao = num3;
        gua.explanation += ` 动爻在第${num3}爻，表示此爻位有变化。`;
    }
    
    return gua;
}

// 5. 梅花易数
function plumDivine(num1, num2, num3) {
    // 上卦：数字1除以8取余
    const upperNum = (num1 % 8) || 8;
    // 下卦：数字2除以8取余
    const lowerNum = (num2 % 8) || 8;
    // 动爻：数字3除以6取余（1-6）
    const dongYao = (num3 % 6) || 6;
    
    const upper = getGuaByNumber(upperNum);
    const lower = getGuaByNumber(lowerNum);
    
    const gua = findGuaIn64(upper, lower);
    gua.dongYao = dongYao;
    gua.explanation += ` 梅花易数起卦，动爻在第${dongYao}爻。`;
    
    return gua;
}

// 6. 六爻占卜
function liuyaoDivine() {
    if (liuyaoResults.length < 6) {
        return null; // 还未摇完6次
    }
    
    // 从下往上构建六爻
    const lowerYao = [];
    const upperYao = [];
    
    for (let i = 0; i < 3; i++) {
        lowerYao.push(liuyaoResults[i].yao);
    }
    for (let i = 3; i < 6; i++) {
        upperYao.push(liuyaoResults[i].yao);
    }
    
    const lower = getGuaByYao(lowerYao);
    const upper = getGuaByYao(upperYao);
    
    const gua = findGuaIn64(upper, lower);
    
    // 找出变爻
    const changingYao = [];
    for (let i = 0; i < 6; i++) {
        if (liuyaoResults[i].changing) {
            changingYao.push(i + 1);
        }
    }
    
    if (changingYao.length > 0) {
        gua.changingYao = changingYao;
        gua.explanation += ` 变爻在第${changingYao.join('、')}爻，表示这些爻位有变化。`;
    }
    
    return gua;
}

// ==================== UI 交互 ====================

// 占卜方式切换
document.querySelectorAll('.method-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        // 更新标签状态
        document.querySelectorAll('.method-tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        currentMethod = this.dataset.method;
        
        // 隐藏所有方法内容
        document.querySelectorAll('.method-content').forEach(content => {
            content.classList.add('hidden');
        });
        
        // 显示对应方法内容
        const methodId = currentMethod + 'Method';
        const methodContent = document.getElementById(methodId);
        if (methodContent) {
            methodContent.classList.remove('hidden');
        }
        
        // 重置状态
        resetAllMethods();
    });
});

// 重置所有方法
function resetAllMethods() {
    coinYaoResults = [];
    liuyaoResults = [];
    currentYaoStep = 0;
    
    // 重置铜钱
    for (let i = 1; i <= 3; i++) {
        const coin = document.getElementById(`coin${i}`);
        if (coin) {
            coin.classList.remove('shaking');
            const result = coin.querySelector('.coin-result');
            if (result) result.textContent = '';
        }
    }
    
    // 重置进度
    document.querySelectorAll('.yao-item').forEach(item => {
        item.classList.remove('completed');
    });
    
    // 重置六爻
    document.querySelectorAll('.liuyao-step').forEach(step => {
        step.classList.remove('completed', 'active');
        const result = step.querySelector('.step-result');
        if (result) result.textContent = '';
    });
    
    if (document.getElementById('currentStep')) {
        document.getElementById('currentStep').textContent = '1';
    }
}

// 铜钱摇卦
document.getElementById('shakeCoinBtn')?.addEventListener('click', function() {
    if (coinYaoResults.length >= 6) {
        alert('已完成6次摇卦，请点击"开始演算"查看结果');
        return;
    }
    
    // 摇三枚铜钱
    const coins = [1, 2, 3];
    coins.forEach((coinNum, index) => {
        const coin = document.getElementById(`coin${coinNum}`);
        coin.classList.add('shaking');
        
        setTimeout(() => {
            const result = shakeCoin();
            coinYaoResults.push(result);
            
            coin.classList.remove('shaking');
            const resultDiv = coin.querySelector('.coin-result');
            resultDiv.textContent = result.name;
            
            // 更新进度
            const yaoItem = document.querySelector(`.yao-item[data-yao="${coinYaoResults.length}`);
            if (yaoItem) {
                yaoItem.classList.add('completed');
            }
        }, 500 * (index + 1));
    });
});

// 时间起卦 - 使用当前时间
document.getElementById('useCurrentTimeBtn')?.addEventListener('click', function() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    const dateTimeStr = `${year}-${month}-${day}T${hours}:${minutes}`;
    document.getElementById('timeInput').value = dateTimeStr;
});

// 梅花易数 - 随机生成
document.getElementById('randomPlumBtn')?.addEventListener('click', function() {
    document.getElementById('plum1').value = Math.floor(Math.random() * 100) + 1;
    document.getElementById('plum2').value = Math.floor(Math.random() * 100) + 1;
    document.getElementById('plum3').value = Math.floor(Math.random() * 100) + 1;
});

// 六爻占卜
document.getElementById('liuyaoShakeBtn')?.addEventListener('click', function() {
    if (liuyaoResults.length >= 6) {
        alert('已完成6次摇卦，请点击"开始演算"查看结果');
        return;
    }
    
    const step = liuyaoResults.length + 1;
    const stepElement = document.querySelector(`.liuyao-step[data-step="${step}"]`);
    
    if (stepElement) {
        stepElement.classList.add('active');
        
        setTimeout(() => {
            const result = shakeCoin();
            liuyaoResults.push(result);
            
            stepElement.classList.remove('active');
            stepElement.classList.add('completed');
            
            const resultDiv = stepElement.querySelector('.step-result');
            resultDiv.textContent = `${result.name} (${result.result})`;
            
            if (document.getElementById('currentStep')) {
                document.getElementById('currentStep').textContent = Math.min(step + 1, 6);
            }
            
            if (step >= 6) {
                this.disabled = true;
                this.textContent = '已完成';
            }
        }, 800);
    }
});

// ==================== 主演算函数 ====================
function performDivine() {
    const question = document.getElementById('question').value;
    let gua = null;
    
    switch (currentMethod) {
        case 'random':
            gua = randomDivine(question);
            break;
            
        case 'coin':
            gua = coinDivine();
            if (!gua) {
                alert('请先完成6次铜钱摇卦！');
                return null;
            }
            break;
            
        case 'time':
            const timeInput = document.getElementById('timeInput').value;
            if (!timeInput) {
                alert('请选择日期时间！');
                return null;
            }
            gua = timeDivine(timeInput);
            break;
            
        case 'number':
            const num1 = parseInt(document.getElementById('num1').value);
            const num2 = parseInt(document.getElementById('num2').value);
            const num3 = parseInt(document.getElementById('num3').value);
            if (!num1 || !num2 || num1 < 1 || num1 > 8 || num2 < 1 || num2 > 8) {
                alert('请输入有效的数字（上卦和下卦：1-8）！');
                return null;
            }
            gua = numberDivine(num1, num2, num3);
            break;
            
        case 'plum':
            const plum1 = parseInt(document.getElementById('plum1').value) || Math.floor(Math.random() * 100) + 1;
            const plum2 = parseInt(document.getElementById('plum2').value) || Math.floor(Math.random() * 100) + 1;
            const plum3 = parseInt(document.getElementById('plum3').value) || Math.floor(Math.random() * 100) + 1;
            gua = plumDivine(plum1, plum2, plum3);
            break;
            
        case 'liuyao':
            gua = liuyaoDivine();
            if (!gua) {
                alert('请先完成6次摇卦！');
                return null;
            }
            break;
    }
    
    return gua;
}

// ==================== 绘制和显示 ====================
function drawGua(upperGua, lowerGua) {
    const guaImage = document.getElementById('guaImage');
    guaImage.innerHTML = '';
    
    const upperYao = guaYao[upperGua];
    const lowerYao = guaYao[lowerGua];
    
    // 上卦（从下往上）
    for (let i = 2; i >= 0; i--) {
        const yao = document.createElement('div');
        yao.className = 'yao';
        if (upperYao[i] === 0) yao.classList.add('broken');
        yao.style.animationDelay = `${(2 - i) * 0.2}s`;
        guaImage.appendChild(yao);
    }
    
    const separator = document.createElement('div');
    separator.style.height = '20px';
    guaImage.appendChild(separator);
    
    // 下卦（从下往上）
    for (let i = 2; i >= 0; i--) {
        const yao = document.createElement('div');
        yao.className = 'yao';
        if (lowerYao[i] === 0) yao.classList.add('broken');
        yao.style.animationDelay = `${(5 - i) * 0.2}s`;
        guaImage.appendChild(yao);
    }
}

function showResult(gua) {
    document.getElementById('guaName').textContent = gua.name;
    document.getElementById('guaNumber').textContent = `第 ${gua.number} 卦`;
    document.getElementById('upperGua').textContent = `${gua.upper} (${baGua[gua.upper].nature})`;
    document.getElementById('lowerGua').textContent = `${gua.lower} (${baGua[gua.lower].nature})`;
    document.getElementById('guaOrder').textContent = `${gua.number} / 64`;
    document.getElementById('guaExplanation').innerHTML = `<p>${gua.explanation}</p>`;
    document.getElementById('guaAdvice').innerHTML = `<p>${gua.advice}</p>`;
    
    drawGua(gua.upper, gua.lower);
    
    document.getElementById('result').classList.remove('hidden');
    document.getElementById('loading').classList.add('hidden');
}

// ==================== 事件监听 ====================
document.getElementById('castBtn').addEventListener('click', function() {
    const resultSection = document.getElementById('result');
    const loadingSection = document.getElementById('loading');
    const castBtn = this;
    
    resultSection.classList.add('hidden');
    loadingSection.classList.remove('hidden');
    castBtn.disabled = true;
    castBtn.querySelector('.btn-text').textContent = '演算中...';
    
    setTimeout(() => {
        const gua = performDivine();
        
        if (gua) {
            showResult(gua);
        } else {
            loadingSection.classList.add('hidden');
        }
        
        castBtn.disabled = false;
        castBtn.querySelector('.btn-text').textContent = '开始演算';
    }, 1500);
});

document.getElementById('resetBtn')?.addEventListener('click', function() {
    document.getElementById('result').classList.add('hidden');
    resetAllMethods();
});

// 初始化：显示随机占卜
document.addEventListener('DOMContentLoaded', function() {
    resetAllMethods();
});
