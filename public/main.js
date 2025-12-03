import { initAuth } from './components/auth.js';
import { initItems } from './components/items.js';
import { initSummary } from './components/summary.js';

const api = { register: '/api/register', login: '/api/login', items: '/api/items', summary: '/api/summary' };

let token = localStorage.getItem('token') || null;

function getToken(){ return token; }

function setToken(t){ token = t; if (t) localStorage.setItem('token', t); else localStorage.removeItem('token'); updateAuthUI(); }

function updateAuthUI(){
  if (token){ document.querySelector('#show-login').style.display='none'; document.querySelector('#logout').style.display='inline-block'; }
  else { document.querySelector('#show-login').style.display='inline-block'; document.querySelector('#logout').style.display='none'; }
  // display user email if token present
  const emailSpan = document.querySelector('#user-email');
  if (token){
    try{
      const payload = JSON.parse(atob(token.split('.')[1]));
      emailSpan.textContent = payload.email || '';
    }catch(e){ emailSpan.textContent = ''; }
  } else { emailSpan.textContent = ''; }
}

const summary = initSummary({ api, getToken });
const items = initItems({ api, getToken, onItemsChanged: async ()=>{ await summary.loadSummary(); } });
initAuth({ onLogin: async (t)=>{ setToken(t); await summary.loadSummary(); await items.loadItems(); checkDetailView(); }, onLogout: ()=>{ setToken(null); window.location.href='/'; }, api });

// Handle back to list button
document.querySelector('#back-to-list').addEventListener('click', ()=> {
  window.history.pushState({}, '', window.location.pathname);
  showListView();
});

function showListView(){
  document.querySelector('#detail-view').style.display='none';
  document.querySelector('#summary').style.display='flex';
  document.querySelector('#controls').style.display='block';
  document.querySelector('#list').style.display='block';
}

function showDetailView(){
  document.querySelector('#detail-view').style.display='block';
  document.querySelector('#summary').style.display='none';
  document.querySelector('#controls').style.display='none';
  document.querySelector('#list').style.display='none';
}

async function checkDetailView(){
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (id && token){
    // Show detail view
    showDetailView();
    const res = await fetch(`/api/items/${id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    if (res.ok){
      const it = await res.json();
      const formatted = new Intl.NumberFormat('ja-JP').format(it.amount);
      document.querySelector('#detail-content').innerHTML = `
        <div style="background:#f9fafb;padding:20px;border-radius:8px;margin-bottom:16px">
          <h3 style="margin:0 0 12px 0;color:var(--primary)">${it.event || '(無題)'}</h3>
          <div style="display:grid;gap:12px">
            <div><strong>金額:</strong> <span style="font-size:18px;color:${it.type==='Income'?'#059669':'#e11d48'}">${formatted} 円</span></div>
            <div><strong>区分:</strong> ${it.type === 'Income' ? '収入' : '支出'}</div>
            <div><strong>日付:</strong> ${new Date(it.created_at).toLocaleString('ja-JP')}</div>
            ${it.memo ? `<div><strong>メモ:</strong><br/>${it.memo}</div>` : ''}
          </div>
        </div>
      `;
    } else {
      document.querySelector('#detail-content').innerHTML = '<p style="color:var(--danger)">項目が見つかりませんでした。</p>';
    }
  } else {
    showListView();
  }
}

updateAuthUI();

// if token exists on load, fetch data or show detail
if (token){
  (async ()=>{
    const params = new URLSearchParams(location.search);
    if (params.get('id')){
      await checkDetailView();
    } else {
      await summary.loadSummary();
      await items.loadItems();
    }
  })();
}

// Handle browser back/forward
window.addEventListener('popstate', ()=>{
  if (token) checkDetailView();
});
