export function initItems({ api, getToken, onItemsChanged }){
  const ul = document.querySelector('#items');

  async function loadItems(){
    const params = new URLSearchParams();
    const type = document.querySelector('#type-filter').value;
    const start = document.querySelector('#start-date').value;
    const end = document.querySelector('#end-date').value;
    if (type) params.set('type', type);
    if (start) params.set('start', start);
    if (end) params.set('end', end);
    const q = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(api.items + q, { headers: getToken() ? { 'Authorization': `Bearer ${getToken()}` } : {} });
    if (!res.ok) { if (res.status===401){ onItemsChanged('unauth'); } return; }
    const items = await res.json();
    ul.innerHTML='';
    for (const it of items){
      const li = document.createElement('li');
      li.classList.add('fade-in');
      const left = document.createElement('div');
      const dateStr = new Date(it.created_at).toLocaleString();
  const badge = `<span style="display:inline-block;padding:4px 8px;border-radius:999px;font-size:12px;background:${it.type==='Income'? 'rgba(5,150,105,0.12)':'rgba(225,29,72,0.08)'};color:${it.type==='Income'? '#047857':'#b91c1c'};margin-right:8px">${it.type==='Income'? '収入':'支出'}</span>`;
  left.innerHTML = `<div><strong>${badge}${it.event || '(無題)'}</strong></div><div class="meta">${dateStr} · ${it.type}</div>`;
      const right = document.createElement('div');
      const formatted = new Intl.NumberFormat('ja-JP').format(it.amount);
      const cls = it.type === 'Income' ? 'amount income' : 'amount expense';
      right.innerHTML = `<div class="${cls}">${formatted} 円</div><div style="display:flex;gap:6px;margin-top:6px"><button class="view" data-id="${it.id}">詳細</button><button class="edit" data-id="${it.id}">編集</button><button class="del" data-id="${it.id}">削除</button></div>`;
      li.appendChild(left); li.appendChild(right);
      ul.appendChild(li);
    }
    document.querySelectorAll('.view').forEach(b=>b.addEventListener('click', onView));
    document.querySelectorAll('.edit').forEach(b=>b.addEventListener('click', onEdit));
    document.querySelectorAll('.del').forEach(b=>b.addEventListener('click', onDelete));
    if (!items || items.length===0){ ul.innerHTML = '<div class="empty-state">この期間に表示する収支はありません。新しい収支を追加してください。</div>'; }
  }

  async function onView(e){
    const id = e.target.dataset.id;
    const res = await fetch(`/api/items/${id}`, { headers: getToken() ? { 'Authorization': `Bearer ${getToken()}` } : {} });
    if (!res.ok) return alert('取得失敗');
    const it = await res.json();
    document.querySelector('#detail-content').innerHTML = `<p><strong>${it.event}</strong></p><p>金額: ${it.amount}</p><p>区分: ${it.type}</p><p>日付: ${new Date(it.created_at).toLocaleString()}</p><p>メモ: ${it.memo||''}</p>`;
    document.querySelector('#detail').style.display='block';
  }

  // edit via modal
  let currentEditId = null;
  function openEditModal(item){
    currentEditId = item.id;
    document.querySelector('#edit-event').value = item.event || '';
    document.querySelector('#edit-amount').value = item.amount || '';
    document.querySelector('#edit-type').value = item.type || 'Expense';
    document.querySelector('#edit-memo').value = item.memo || '';
    document.querySelector('#edit-error').textContent = '';
    document.querySelector('#edit-modal').style.display = 'flex';
  }

  async function onEdit(e){
    const id = e.target.dataset.id;
    const res = await fetch(`/api/items/${id}`, { headers: getToken() ? { 'Authorization': `Bearer ${getToken()}` } : {} });
    if (!res.ok) return alert('取得失敗');
    const it = await res.json();
    openEditModal(it);
  }

  document.querySelector('#edit-cancel').addEventListener('click', ()=>{
    document.querySelector('#edit-modal').style.display = 'none';
    currentEditId = null;
  });

  document.querySelector('#edit-save').addEventListener('click', async ()=>{
    const newEvent = document.querySelector('#edit-event').value.trim();
    const newAmount = parseInt(document.querySelector('#edit-amount').value,10);
    const newType = document.querySelector('#edit-type').value;
    const newMemo = document.querySelector('#edit-memo').value.trim();
    if (!newAmount || !newType) { document.querySelector('#edit-error').textContent = '金額と区分は必須です'; return; }
    const put = await fetch(`/api/items/${currentEditId}`, { method:'PUT', headers: Object.assign({'Content-Type':'application/json'}, getToken() ? { 'Authorization': `Bearer ${getToken()}` } : {}), body: JSON.stringify({ event:newEvent, amount: newAmount, type:newType, memo:newMemo }) });
    if (!put.ok) { const j = await put.json().catch(()=>({})); document.querySelector('#edit-error').textContent = j.error || '更新失敗'; return; }
    document.querySelector('#edit-modal').style.display = 'none';
    currentEditId = null;
    await loadItems();
    onItemsChanged('updated');
  });

  async function onDelete(e){
    if (!confirm('削除してよいですか？')) return;
    const id = e.target.dataset.id;
    const res = await fetch(`/api/items/${id}`, { method:'DELETE', headers: getToken() ? { 'Authorization': `Bearer ${getToken()}` } : {} });
    if (!res.ok) return alert('削除失敗');
    await loadItems();
    onItemsChanged('deleted');
  }

  document.querySelector('#create-item').addEventListener('click', async ()=>{
    const event = document.querySelector('#event').value;
    const amount = parseInt(document.querySelector('#amount').value,10);
    const type = document.querySelector('#type').value;
    const memo = document.querySelector('#memo').value;
    const newDate = document.querySelector('#new-date') ? document.querySelector('#new-date').value : null;
    if (!amount || !type) { alert('金額と区分は必須です'); return; }
    const payload = { event, amount, type, memo };
    if (newDate) payload.created_at = newDate;
    const res = await fetch(api.items, { method:'POST', headers: Object.assign({'Content-Type':'application/json'}, getToken() ? { 'Authorization': `Bearer ${getToken()}` } : {}), body: JSON.stringify(payload) });
    if (!res.ok) { alert('作成失敗'); return; }
    document.querySelector('#event').value=''; document.querySelector('#amount').value=''; document.querySelector('#memo').value=''; if (document.querySelector('#new-date')) document.querySelector('#new-date').value='';
    await loadItems();
    onItemsChanged('created');
  });

  document.querySelector('#apply-filters').addEventListener('click', loadItems);

  return { loadItems };
}
