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
initAuth({ onLogin: async (t)=>{ setToken(t); await summary.loadSummary(); await items.loadItems(); }, onLogout: ()=>{ setToken(null); }, api });

document.querySelector('#close-detail').addEventListener('click', ()=> document.querySelector('#detail').style.display='none');

updateAuthUI();

// if token exists on load, fetch data
if (token){ (async ()=>{ await summary.loadSummary(); await items.loadItems(); })(); }

// open detail via query param if present
{
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (id && token){ (async ()=>{ const res = await fetch(`/api/items/${id}`, { headers: { 'Authorization': `Bearer ${token}` } }); if (res.ok){ const it = await res.json(); document.querySelector('#detail-content').innerHTML = `<p><strong>${it.event}</strong></p><p>金額: ${it.amount}</p><p>区分: ${it.type}</p><p>日付: ${new Date(it.created_at).toLocaleString()}</p><p>メモ: ${it.memo||''}</p>`; document.querySelector('#detail').style.display='block'; } })(); }
}
