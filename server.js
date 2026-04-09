// server.js — 后端服务器，负责调用 Claude API
const http = require('http');
const fs = require('fs');
const path = require('path');

// 尝试加载真实的 Anthropic SDK
let Anthropic;
try {
  Anthropic = require('@anthropic-ai/sdk');
} catch (e) {}

const API_KEY = process.env.ANTHROPIC_API_KEY;

// 模拟 Claude 响应（没有 API Key 时使用）
function mockClaudeResponse(task) {
  const responses = {
    default: [
      `研究 "${task}" 的背景和基本概念`,
      `列出完成所需的具体步骤`,
      `准备所需的工具和资源`,
      `执行第一个关键步骤`,
      `检查进度并调整计划`
    ]
  };
  return responses.default.map(step => step.replace('${task}', task));
}

// 调用真实 Claude API
async function callClaude(task) {
  if (!Anthropic || !API_KEY) {
    // 没有 Key，返回模拟数据
    await new Promise(r => setTimeout(r, 800)); // 模拟延迟
    return mockClaudeResponse(task);
  }

  const client = new Anthropic.default({ apiKey: API_KEY });
  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `请把以下任务拆解成 3-5 个具体可执行的小步骤，每步一行，不要编号，不要多余解释：\n\n${task}`
    }]
  });

  const text = response.content[0].text;
  return text.split('\n').filter(line => line.trim());
}

// HTTP 服务器
const server = http.createServer(async (req, res) => {
  // 允许跨域
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API 路由：拆解任务
  if (req.method === 'POST' && req.url === '/api/breakdown') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const { task } = JSON.parse(body);
        const steps = await callClaude(task);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ steps, mock: !API_KEY }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // 静态文件服务
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
  const ext = path.extname(filePath);
  const mimeTypes = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript' };

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' });
    res.end(data);
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(API_KEY ? '✓ 使用真实 Claude API' : '⚠ 未检测到 API Key，使用模拟响应');
});
