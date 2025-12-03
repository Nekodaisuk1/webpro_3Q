export function initAuth({ onLogin, onLogout, api }){
  const modal = document.querySelector('#modal');
  document.querySelector('#show-login').addEventListener('click', ()=> modal.style.display='flex');
  document.querySelector('#close-modal').addEventListener('click', ()=> modal.style.display='none');

  document.querySelector('#register-btn').addEventListener('click', async ()=>{
    const email = document.querySelector('#email').value;
    const password = document.querySelector('#password').value;
    const res = await fetch(api.register, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email,password}) });
    const j = await res.json();
    if (!res.ok) { document.querySelector('#auth-error').textContent = j.error || 'Error'; return; }
    onLogin(j.token);
    modal.style.display='none';
  });

  document.querySelector('#login-btn').addEventListener('click', async ()=>{
    const email = document.querySelector('#email').value;
    const password = document.querySelector('#password').value;
    const res = await fetch(api.login, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email,password}) });
    const j = await res.json();
    if (!res.ok) { document.querySelector('#auth-error').textContent = j.error || 'Error'; return; }
    onLogin(j.token);
    modal.style.display='none';
  });

  document.querySelector('#logout').addEventListener('click', ()=> onLogout());
}
