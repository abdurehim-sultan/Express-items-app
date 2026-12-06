const form = document.getElementById('item-form');
const itemIdInput = document.getElementById('item-id');
const nameInput = document.getElementById('name');
const categoryInput = document.getElementById('category');
const statusInput = document.getElementById('status');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const itemsList = document.getElementById('items-list');
const itemCount = document.getElementById('item-count');
const logOutput = document.getElementById('log-output');
const clearLogsBtn = document.getElementById('clear-logs');

function addLog(method, path, status, duration) {
  const entry = document.createElement('div');
  entry.textContent = `[${new Date().toLocaleTimeString()}] ${method} ${path} -> ${status} (${duration}ms)`;
  logOutput.prepend(entry);
}

async function apiRequest(url, options = {}) {
  const start = performance.now();
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const duration = (performance.now() - start).toFixed(2);
  addLog(options.method || 'GET', url, response.status, duration);
  return response;
}

async function fetchItems() {
  const res = await apiRequest('/items');
  const items = await res.json();
  renderItems(items);
}

function renderItems(items) {
  itemCount.textContent = `${items.length} item${items.length === 1 ? '' : 's'}`;
  itemsList.innerHTML = items.map(item => `
    <div class="item-row">
      <div class="item-info">
        <h3>${item.name}</h3>
        <div class="item-meta">
          <span>#${item.id}</span>
          <span>•</span>
          <span>${item.category}</span>
          <span>•</span>
          <span class="status-tag status-${item.status}">${item.status}</span>
        </div>
      </div>
      <div class="item-actions">
        <button class="btn-edit" onclick="editItem(${item.id}, '${item.name.replace(/'/g, "\\'")}', '${item.category.replace(/'/g, "\\'")}', '${item.status}')">Edit</button>
        <button class="btn-delete" onclick="deleteItem(${item.id})">Delete</button>
      </div>
    </div>
  `).join('');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = itemIdInput.value;
  const payload = {
    name: nameInput.value,
    category: categoryInput.value,
    status: statusInput.value
  };

  if (id) {
    await apiRequest(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  } else {
    await apiRequest('/items', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  resetForm();
  fetchItems();
});

window.editItem = (id, name, category, status) => {
  itemIdInput.value = id;
  nameInput.value = name;
  categoryInput.value = category;
  statusInput.value = status;
  submitBtn.textContent = 'Update Item';
  cancelBtn.classList.remove('hidden');
};

window.deleteItem = async (id) => {
  await apiRequest(`/items/${id}`, { method: 'DELETE' });
  fetchItems();
};

function resetForm() {
  form.reset();
  itemIdInput.value = '';
  submitBtn.textContent = 'Add Item';
  cancelBtn.classList.add('hidden');
}

cancelBtn.addEventListener('click', resetForm);
clearLogsBtn.addEventListener('click', () => { logOutput.innerHTML = ''; });

fetchItems();
