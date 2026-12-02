'use strict';
const STORAGE_KEY = 'focus-tasks-v1';
const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const list = document.querySelector('#task-list');
const status = document.querySelector('#status');
let filter = 'all';
let tasks = [];
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  if (!Array.isArray(saved) || !saved.every(t => t && typeof t.id === 'string' && typeof t.text === 'string' && typeof t.completed === 'boolean')) throw new Error('Invalid data');
  tasks = saved;
} catch {
  status.textContent = 'Не удалось прочитать сохранённые задачи. Список доступен, но сохранение может быть ограничено.';
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); status.textContent = ''; }
  catch { status.textContent = 'Браузер не разрешил сохранение. После обновления страницы изменения могут потеряться.'; }
}
function render() {
  const completed = tasks.filter(t => t.completed).length;
  document.querySelector('#counter').textContent = `${tasks.length - completed} осталось`;
  document.querySelector('#progress-label').textContent = `${completed} из ${tasks.length}`;
  const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  document.querySelector('#progress-fill').style.width = `${percent}%`;
  document.querySelector('.progress').setAttribute('aria-valuenow', String(percent));
  list.replaceChildren();
  const visible = tasks.filter(t => filter === 'all' || (filter === 'completed' ? t.completed : !t.completed));
  for (const task of visible) {
    const row = document.createElement('li'); row.className = `task${task.completed ? ' done' : ''}`;
    const label = document.createElement('label');
    const check = document.createElement('input'); check.type = 'checkbox'; check.checked = task.completed;
    check.addEventListener('change', () => { task.completed = check.checked; save(); render(); });
    const text = document.createElement('span'); text.className = 'task-text'; text.textContent = task.text;
    label.append(check, text);
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'delete'; remove.setAttribute('aria-label', `Удалить задачу: ${task.text}`);
    remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7M14 10v7"/></svg>';
    remove.addEventListener('click', () => { tasks = tasks.filter(t => t.id !== task.id); save(); render(); input.focus(); });
    row.append(label, remove); list.append(row);
  }
  document.querySelector('#empty').hidden = visible.length > 0;
  document.querySelector('#empty-title').textContent = tasks.length === 0 ? 'Здесь начинается порядок' : filter === 'active' ? 'Всё готово. Можно выдохнуть.' : 'Пока нет выполненных задач';
  document.querySelector('#empty-description').textContent = tasks.length === 0 ? 'Добавьте первую задачу — и освободите для неё место в дне.' : filter === 'active' ? 'Все задачи выполнены. Добавьте новую, когда будете готовы.' : 'Отметьте задачу галочкой — она появится здесь.';
}
form.addEventListener('submit', event => {
  event.preventDefault(); const text = input.value.trim();
  if (!text) { input.setCustomValidity('Введите текст задачи'); input.reportValidity(); return; }
  tasks.push({id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, text, completed: false});
  input.value = ''; filter = 'all'; updateFilters(); save(); render(); input.focus();
});
input.addEventListener('input', () => input.setCustomValidity(''));
function updateFilters() { document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter))); }
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; updateFilters(); render(); }));
window.addEventListener('storage', event => { if (event.key === STORAGE_KEY) location.reload(); });
render();
