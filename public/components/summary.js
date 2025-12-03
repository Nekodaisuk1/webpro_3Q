export function initSummary({ api, getToken }){
  async function loadSummary(){
    if (!getToken()) return;
    const start = document.querySelector('#start-date').value;
    const end = document.querySelector('#end-date').value;
    const params = new URLSearchParams();
    if (start) params.set('start', start);
    if (end) params.set('end', end);
    const q = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(api.summary + q, { headers: getToken() ? { 'Authorization': `Bearer ${getToken()}` } : {} });
    if (!res.ok) return;
    const j = await res.json();
    const fmt = n => new Intl.NumberFormat('ja-JP').format(n) + ' 円';
    document.querySelector('#total-income').textContent = fmt(j.total_income || 0);
    document.querySelector('#total-expense').textContent = fmt(j.total_expense || 0);
    document.querySelector('#balance').textContent = fmt(j.balance || 0);
  }

  return { loadSummary };
}
