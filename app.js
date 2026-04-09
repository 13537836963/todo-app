// ===== 数据 =====
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let selectedPriority = 'low';

function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// ===== 日期工具 =====
function today() {
  return new Date().toISOString().split('T')[0]; // "2026-04-08"
}

function daysLeft(deadline) {
  if (!deadline) return null;
  const diff = Math.ceil((new Date(deadline) - new Date(today())) / 86400000);
  return diff;
}

function deadlineText(deadline) {
  const days = daysLeft(deadline);
  if (days === null) return null;
  if (days < 0)  return { text: `已逾期 ${Math.abs(days)} 天`, cls: 'overdue' };
  if (days === 0) return { text: '今天截止', cls: 'overdue' };
  if (days <= 3) return { text: `还剩 ${days} 天`, cls: 'soon' };
  return { text: `还剩 ${days} 天`, cls: 'ok' };
}

const priorityLabel = { low: '低优先级', medium: '中优先级', high: '高优先级' };

// ===== 头部日期 =====
function renderDate() {
  const d = new Date();
  const week = ['日','一','二','三','四','五','六'][d.getDay()];
  document.getElementById('headerDate').textContent =
    `${d.getFullYear()} 年 ${d.getMonth()+1} 月 ${d.getDate()} 日  星期${week}`;
}

// ===== 统计卡片 =====
function renderStats() {
  const total = todos.filter(t => !t.done).length;
  const urgent = todos.filter(t => !t.done && t.priority === 'high').length;
  const done = todos.filter(t => t.done).length;

  document.getElementById('statsCards').innerHTML = `
    <div class="stat-card">
      <div class="stat-num">${total}</div>
      <div class="stat-label">待完成</div>
    </div>
    <div class="stat-card urgent">
      <div class="stat-num">${urgent}</div>
      <div class="stat-label">高优先级</div>
    </div>
    <div class="stat-card done-card">
      <div class="stat-num">${done}</div>
      <div class="stat-label">已完成</div>
    </div>
  `;
}

// ===== 添加 =====
function addTodo() {
  const input = document.getElementById('todoInput');
  const text = input.value.trim();
  if (!text) return;

  todos.unshift({
    id: Date.now(),
    text,
    done: false,
    priority: selectedPriority,
    deadline: document.getElementById('deadlineInput').value || null
  });

  save();
  render();
  input.value = '';
  input.focus();
}

// ===== 切换完成 =====
function toggleTodo(id) {
  const t = todos.find(t => t.id === id);
  t.done = !t.done;
  save();
  render();
}

// ===== 删除 =====
function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

// ===== 渲染列表 =====
function render() {
  renderDate();
  renderStats();

  const list = document.getElementById('todoList');

  if (todos.length === 0) {
    list.innerHTML = '<div class="empty">还没有待办事项，添加一个吧！</div>';
    return;
  }

  // 排序：高优先级在前，已完成在后
  const sorted = [...todos].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });

  list.innerHTML = sorted.map(todo => {
    const dl = deadlineText(todo.deadline);
    return `
      <li class="todo-item priority-${todo.priority} ${todo.done ? 'done' : ''}">
        <input type="checkbox" ${todo.done ? 'checked' : ''} onchange="toggleTodo(${todo.id})">
        <div class="todo-body">
          <div class="todo-text">${todo.text}</div>
          <div class="todo-meta">
            <span class="priority-tag ${todo.priority}">${priorityLabel[todo.priority]}</span>
            ${dl ? `<span class="deadline-tag ${dl.cls}">⏰ ${dl.text}</span>` : ''}
          </div>
        </div>
        <button class="delete-btn" onclick="deleteTodo(${todo.id})">✕</button>
      </li>
    `;
  }).join('');
}

// ===== 优先级按钮切换 =====
document.querySelectorAll('.priority-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedPriority = btn.dataset.priority;
  });
});

// ===== 事件绑定 =====
document.getElementById('addBtn').addEventListener('click', addTodo);
document.getElementById('todoInput').addEventListener('keypress', e => {
  if (e.key === 'Enter') addTodo();
});

// ===== AI 拆解任务 =====
async function breakdownTask() {
  const input = document.getElementById('aiInput');
  const btn = document.getElementById('aiBtn');
  const result = document.getElementById('aiResult');
  const task = input.value.trim();

  if (!task) return;

  btn.textContent = '拆解中...';
  btn.disabled = true;
  result.classList.add('hidden');

  try {
    const res = await fetch('http://localhost:3000/api/breakdown', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task })
    });

    const data = await res.json();

    result.innerHTML = `
      <div class="ai-result-header">AI 为「${task}」拆解了以下步骤：</div>
      <div class="ai-steps">
        ${data.steps.map((step, i) => `
          <div class="ai-step">
            <span class="ai-step-text">${step}</span>
            <button class="ai-add-btn" onclick="addFromAI(this, '${step.replace(/'/g, "\\'")}')">+ 加入清单</button>
          </div>
        `).join('')}
      </div>
      ${data.mock ? '<div class="ai-mock-tip">⚠ 当前为模拟响应，接入真实 API Key 后可使用 Claude AI</div>' : ''}
    `;
    result.classList.remove('hidden');
  } catch (err) {
    result.innerHTML = '<div class="ai-mock-tip">连接服务器失败，请确认服务器已启动</div>';
    result.classList.remove('hidden');
  }

  btn.textContent = '拆解';
  btn.disabled = false;
}

// 把 AI 步骤加入待办清单
function addFromAI(btn, text) {
  todos.unshift({
    id: Date.now(),
    text,
    done: false,
    priority: 'medium',
    deadline: null
  });
  save();
  render();
  btn.textContent = '✓ 已添加';
  btn.classList.add('added');
  btn.disabled = true;
}

document.getElementById('aiBtn').addEventListener('click', breakdownTask);
document.getElementById('aiInput').addEventListener('keypress', e => {
  if (e.key === 'Enter') breakdownTask();
});

// ===== 初始化 =====
render();
