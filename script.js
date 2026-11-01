// ===== AUTH CHECK & USER INFO =====
const currentUser = JSON.parse(localStorage.getItem('todo_current_user') || 'null');
if (!currentUser) {
  window.location.href = "login.html";
}

const els = {
  title: document.getElementById('title'), 
  desc: document.getElementById('desc'),
  category: document.getElementById('category'), 
  priority: document.getElementById('priority'),
  dueDate: document.getElementById('dueDate'), 
  addBtn: document.getElementById('addBtn'),
  list: document.getElementById('todoList'), 
  search: document.getElementById('search'),
  filterStatus: document.getElementById('filterStatus'), 
  filterCategory: document.getElementById('filterCategory'),
  sortBy: document.getElementById('sortBy'), 
  total: document.getElementById('total'),
  left: document.getElementById('left'), 
  progress: document.getElementById('progress'),
  progressText: document.getElementById('progressText'), 
  themeBtn: document.getElementById('themeBtn'),
  userName: document.getElementById('userName'),
  logoutBtn: document.getElementById('logoutBtn'),
  clearBtn: document.getElementById('clearBtn')
};

// Show logged in user name
if (els.userName) {
  els.userName.textContent = "Hi, " + currentUser.name + " 👋";
}

// ===== PER-USER STORAGE =====
// Each user has their own key: pro_todos_john, pro_todos_sarah etc
const STORAGE_KEY = 'pro_todos_' + currentUser.email;
let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let editIndex = null;

// Save to that user's storage only
function save() { 
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); 
  render(); 
}

// ===== LOGOUT =====
if (els.logoutBtn) {
  els.logoutBtn.onclick = () => {
    localStorage.removeItem('todo_current_user');
    window.location.href = "login.html";
  };
}

// ===== ADD / UPDATE TASK =====
els.addBtn.onclick = () => {
  if (!els.title.value.trim()) return;
  
  const task = {
    id: Date.now(), 
    title: els.title.value.trim(), 
    desc: els.desc.value.trim(),
    category: els.category.value, 
    priority: els.priority.value,
    dueDate: els.dueDate.value, 
    done: false, 
    created: Date.now()
  };

  if (editIndex !== null) {
    // Keep old id and done status when editing
    todos[editIndex] = {...todos[editIndex], ...task, id: todos[editIndex].id, done: todos[editIndex].done};
    editIndex = null; 
    els.addBtn.textContent = "Add Task +";
  } else {
    todos.unshift(task);
  }
  
  els.title.value = ''; 
  els.desc.value = ''; 
  els.dueDate.value = '';
  save();
};

// Enter key to add
els.title.addEventListener('keypress', e => { if(e.key === 'Enter') els.addBtn.click(); });

// ===== RENDER WITH FILTERS, SEARCH, SORT =====
function render(){
  let filtered = [...todos];
  const s = els.search.value.toLowerCase();
  
  if (s) filtered = filtered.filter(t => (t.title + " " + t.desc).toLowerCase().includes(s));
  if (els.filterStatus.value === 'active') filtered = filtered.filter(t => !t.done);
  if (els.filterStatus.value === 'completed') filtered = filtered.filter(t => t.done);
  if (els.filterCategory.value !== 'all') filtered = filtered.filter(t => t.category === els.filterCategory.value);
  
  if (els.sortBy.value === 'dueDate') filtered.sort((a,b) => (a.dueDate||'9999') > (b.dueDate||'9999') ? 1 : -1);
  if (els.sortBy.value === 'priority') { 
    const o = {High:0, Medium:1, Low:2}; 
    filtered.sort((a,b) => o[a.priority] - o[b.priority]); 
  }
  if (els.sortBy.value === 'newest') filtered.sort((a,b) => b.created - a.created);

  els.list.innerHTML = filtered.map((t) => {
    const realIndex = todos.findIndex(x => x.id === t.id);
    return `<li class="todo ${t.done?'done':''}" draggable="true" data-id="${t.id}">
      <div class="t-left">
        <input type="checkbox" ${t.done?'checked':''} onchange="toggle(${realIndex})">
        <div>
          <div class="t-title"><b>${t.title}</b> <span class="badge ${t.priority}">${t.priority}</span> <span class="category">${t.category}</span></div>
          ${t.desc ? `<div style="font-size:12px; opacity:.7; margin-top:3px">${t.desc}</div>` : ''}
          ${t.dueDate ? `<div style="font-size:11px; margin-top:4px">📅 ${t.dueDate}</div>` : ''}
        </div>
      </div>
      <div class="t-actions">
        <button onclick="edit(${realIndex})">✏️</button>
        <button onclick="removeTask(${realIndex})">🗑️</button>
      </div>
    </li>`;
  }).join('');

  // Stats
  els.total.textContent = `${todos.length} total`;
  els.left.textContent = `${todos.filter(t=>!t.done).length} left`;
  const pct = todos.length ? Math.round(todos.filter(t=>t.done).length / todos.length * 100) : 0;
  els.progress.style.width = pct + '%';
  els.progressText.textContent = pct + '% done';
  
  enableDrag();
}

// ===== ACTIONS =====
window.toggle = i => { todos[i].done = !todos[i].done; save(); }
window.removeTask = i => { todos.splice(i,1); save(); }
window.edit = i => { 
  const t = todos[i]; 
  els.title.value = t.title; 
  els.desc.value = t.desc; 
  els.category.value = t.category; 
  els.priority.value = t.priority; 
  els.dueDate.value = t.dueDate;
  editIndex = i; 
  els.addBtn.textContent = "Update Task"; 
  window.scrollTo({top:0, behavior:'smooth'});
}

// Clear completed
if (els.clearBtn) {
  els.clearBtn.onclick = () => { todos = todos.filter(t => !t.done); save(); }
}

// Filters
els.search.oninput = els.filterStatus.onchange = els.filterCategory.onchange = els.sortBy.onchange = render;

// Theme
els.themeBtn.onclick = () => { 
  document.body.classList.toggle('dark'); 
  els.themeBtn.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙'; 
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light'); 
}
if (localStorage.getItem('theme') === 'dark'){ 
  document.body.classList.add('dark'); 
  els.themeBtn.textContent = '☀️'; 
}

// Drag & Drop
function enableDrag(){
  let dragSrc = null;
  document.querySelectorAll('.todo').forEach(el => {
    el.addEventListener('dragstart', e => { dragSrc = el; el.classList.add('dragging'); });
    el.addEventListener('dragend', e => el.classList.remove('dragging'));
    el.addEventListener('dragover', e => e.preventDefault());
    el.addEventListener('drop', e => {
      e.preventDefault();
      if(!dragSrc) return;
      const id1 = +dragSrc.dataset.id, id2 = +el.dataset.id;
      const i1 = todos.findIndex(t => t.id === id1), i2 = todos.findIndex(t => t.id === id2);
      if(i1 === -1 || i2 === -1) return;
      const [moved] = todos.splice(i1,1); 
      todos.splice(i2,0,moved); 
      save();
    });
  });
}

render();