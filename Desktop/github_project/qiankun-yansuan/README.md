# 乾坤演算 - 易经八卦占卜系统

一个基于易经八卦的现代化占卜网页应用，结合传统文化与现代设计，集成大模型 API 提供智能卦象解释。

## 功能特点

- ✨ 现代化的用户界面设计
- 🎲 智能卦象生成算法
- 🤖 **集成大模型 API，提供专业的卦象解释和建议**
- 📱 响应式设计，支持移动端
- 🎨 精美的动画效果
- 📖 详细的卦象解释和建议

## 使用方法

### 方式一：使用 API 服务（推荐）

1. **安装依赖**
   ```bash
   npm install
   ```

2. **启动后端服务**
   ```bash
   npm start
   ```
   服务将在 `http://localhost:3000` 启动

3. **打开前端页面**
   - 直接在浏览器中打开 `index.html` 文件
   - 或者使用本地服务器（如 `python -m http.server 8000`）

4. **开始占卜**
   - 输入你想问的问题（可选）
   - 点击"开始演算"按钮
   - 系统会调用大模型 API 生成专业的卦象解释和建议

### 方式二：纯前端模式

如果后端服务未运行，系统会自动回退到本地卦象生成模式。

## 技术栈

- **前端**：HTML5, CSS3, JavaScript (ES6+)
- **后端**：Node.js + Express
- **AI 服务**：智谱 AI 大模型 API (autoglm-phone)

## 卦象说明

系统基于传统易经八卦理论：
- **八卦**：乾、坤、震、巽、坎、离、艮、兑
- **六十四卦**：由两个八卦组合而成
- **爻线**：实线代表阳爻，虚线代表阴爻

## 文件结构

```
qiankun-yansuan/
├── index.html      # 主页面
├── style.css       # 样式文件
├── script.js       # 前端逻辑文件（已集成 API 调用）
├── server.js       # 后端 API 服务
├── package.json    # Node.js 依赖配置
└── README.md       # 说明文档
```

## API 配置

后端服务已预配置大模型 API：
- **API 地址**：`https://open.bigmodel.cn/api/paas/v4`
- **模型**：`autoglm-phone`
- **API Key**：已内置在 `server.js` 中

如需修改配置，可以：
1. 直接编辑 `server.js` 中的配置常量
2. 或设置环境变量：`DEFAULT_BASE_URL`, `DEFAULT_MODEL`, `DEFAULT_APIKEY`

## API 接口说明

### POST `/api/divine`

进行卦象推算

**请求体**：
```json
{
  "question": "我想问事业运势"
}
```

**响应**：
```json
{
  "success": true,
  "data": {
    "name": "乾为天",
    "number": 1,
    "upper": "乾",
    "lower": "乾",
    "upperNature": "天",
    "lowerNature": "天",
    "explanation": "AI 生成的卦象解释...",
    "advice": "AI 生成的占卜建议..."
  }
}
```

### GET `/api/health`

健康检查接口

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 注意事项

本系统仅供娱乐和学习使用，占卜结果仅供参考，不应作为重要决策的唯一依据。

