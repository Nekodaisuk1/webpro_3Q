const api = {
  register: '/api/register',
  login: '/api/login',
  items: '/api/items',
  summary: '/api/summary'
};

let token = localStorage.getItem('token') || null;

function authHeaders() {
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

function qs(sel) { return document.querySelector(sel); }

// Auth modal
const modal = qs('#modal');
qs('#show-login').addEventListener('click', ()=> modal.style.display='flex');
qs('#close-modal').addEventListener('click', ()=> modal.style.display='none');

qs('#register-btn').addEventListener('click', async ()=>{
  const email = qs('#email').value;
  const password = qs('#password').value;
  const res = await fetch(api.register, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email,password}) });
  const j = await res.json();
  if (!res.ok) { qs('#auth-error').textContent = j.error || 'Error'; return; }
  token = j.token; localStorage.setItem('token', token); modal.style.display='none'; onLogin();
});

qs('#login-btn').addEventListener('click', async ()=>{
  const email = qs('#email').value;
  const password = qs('#password').value;
  const res = await fetch(api.login, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email,password}) });
  const j = await res.json();
  if (!res.ok) { qs('#auth-error').textContent = j.error || 'Error'; return; }
  token = j.token; localStorage.setItem('token', token); modal.style.display='none'; onLogin();
});

qs('#logout').addEventListener('click', ()=>{
  token = null; localStorage.removeItem('token'); onLogout();
});

function onLogin(){
  qs('#show-login').style.display='none';
  qs('#logout').style.display='inline-block';
  loadAll();
}
function onLogout(){
  qs('#show-login').style.display='inline-block';
  qs('#logout').style.display='none';
  qs('#items').innerHTML='';
  qs('#total-income').textContent='0';
  qs('#total-expense').textContent='0';
  qs('#balance').textContent='0';
}

if (token) onLogin();

// Create item
qs('#create-item').addEventListener('click', async ()=>{
  const event = qs('#event').value;
  const amount = parseInt(qs('#amount').value,10);
  const type = qs('#type').value;
  const memo = qs('#memo').value;
  if (!amount || !type) { alert('金額と区分は必須です'); return; }
  const res = await fetch(api.items, { method:'POST', headers: Object.assign({'Content-Type':'application/json'}, authHeaders()), body: JSON.stringify({event,amount,type,memo}) });
  if (!res.ok) { alert('作成失敗'); return; }
  qs('#event').value=''; qs('#amount').value=''; qs('#memo').value=''; loadAll();
});

// Filters
qs('#apply-filters').addEventListener('click', loadAll);

async function loadAll(){
  await loadSummary();
  await loadItems();
}

function buildQuery(params){
  const s = new URLSearchParams();
  for (const k in params) if (params[k]) s.set(k, params[k]);
  return s.toString() ? `?${s.toString()}` : '';
}

async function loadSummary(){
  if (!token) return;
  const start = qs('#start-date').value;
  const end = qs('#end-date').value;
  const q = buildQuery({start,end});
  const res = await fetch(api.summary + q, { headers: authHeaders() });
  if (!res.ok) return;
  const j = await res.json();
  qs('#total-income').textContent = j.total_income;
  qs('#total-expense').textContent = j.total_expense;
  qs('#balance').textContent = j.balance;
}

async function loadItems(){
  if (!token) return;
  const type = qs('#type-filter').value;
  const start = qs('#start-date').value;
  const end = qs('#end-date').value;
  const q = buildQuery({type,start,end});
  const res = await fetch(api.items + q, { headers: authHeaders() });
  if (!res.ok) { if (res.status===401) onLogout(); return; }
  const items = await res.json();
  const ul = qs('#items'); ul.innerHTML='';
  for (const it of items){
    const li = document.createElement('li');
    const left = document.createElement('div');
    left.innerHTML = `<strong>${it.event || '(無題)'}</strong><div class="meta">${new Date(it.created_at).toLocaleString()} · ${it.type}</div>`;
    const right = document.createElement('div');
    right.innerHTML = `<div>${it.amount}</div><div style="display:flex;gap:6px;margin-top:6px"><button class="view" data-id="${it.id}">詳細</button><button class="edit" data-id="${it.id}">編集</button><button class="del" data-id="${it.id}">削除</button></div>`;
    li.appendChild(left); li.appendChild(right);
    ul.appendChild(li);
  }
  // attach handlers
  document.querySelectorAll('.view').forEach(b=>b.addEventListener('click', onView));
  document.querySelectorAll('.edit').forEach(b=>b.addEventListener('click', onEdit));
  document.querySelectorAll('.del').forEach(b=>b.addEventListener('click', onDelete));
}

async function onView(e){
  const id = e.target.dataset.id;
  const res = await fetch(`/api/items/${id}`, { headers: authHeaders() });
  if (!res.ok) return alert('取得失敗');
  const it = await res.json();
  qs('#detail-content').innerHTML = `<p><strong>${it.event}</strong></p><p>金額: ${it.amount}</p><p>区分: ${it.type}</p><p>日付: ${new Date(it.created_at).toLocaleString()}</p><p>メモ: ${it.memo||''}</p>`;
  qs('#detail').style.display='block';
}

qs('#close-detail').addEventListener('click', ()=> qs('#detail').style.display='none');

async function onEdit(e){
  const id = e.target.dataset.id;
  const res = await fetch(`/api/items/${id}`, { headers: authHeaders() });
  if (!res.ok) return alert('取得失敗');
  const it = await res.json();
  const newEvent = prompt('項目名', it.event);
  const newAmount = prompt('金額', it.amount);
  const newType = prompt('区分(Income/Expense)', it.type);
  const newMemo = prompt('メモ', it.memo);
  if (newAmount==null || !newType) return;
  const put = await fetch(`/api/items/${id}`, { method:'PUT', headers: Object.assign({'Content-Type':'application/json'}, authHeaders()), body: JSON.stringify({ event:newEvent, amount: parseInt(newAmount,10), type:newType, memo:newMemo }) });
  if (!put.ok) return alert('更新失敗');
  loadAll();
}

async function onDelete(e){
  if (!confirm('削除してよいですか？')) return;
  const id = e.target.dataset.id;
  const res = await fetch(`/api/items/${id}`, { method:'DELETE', headers: authHeaders() });
  if (!res.ok) return alert('削除失敗');
  loadAll();
}

// On page load check query param for detail id
(function checkQuery(){
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (id) {
    // open detail after auth
    const interval = setInterval(async ()=>{
      if (token){ clearInterval(interval); const res = await fetch(`/api/items/${id}`, { headers: authHeaders() }); if (res.ok){ const it = await res.json(); qs('#detail-content').innerHTML = `<p><strong>${it.event}</strong></p><p>金額: ${it.amount}</p><p>区分: ${it.type}</p><p>日付: ${new Date(it.created_at).toLocaleString()}</p><p>メモ: ${it.memo||''}</p>`; qs('#detail').style.display='block'; } }
    }, 300);
  }
})();
