// auth.js - minimal frontend-only auth
document.addEventListener('DOMContentLoaded', ()=>{
  // signup
  const signupBtn = document.getElementById('signup-btn');
  if(signupBtn){
    signupBtn.addEventListener('click', ()=>{
      const name = document.getElementById('su-name').value.trim();
      const email = document.getElementById('su-email').value.trim();
      const password = document.getElementById('su-password').value.trim();
      if(!name || !email || !password){ alert('Fill all fields'); return; }
      const user = { name, email };
      setUser(user);
      showToast('Account created — logged in');
      window.location.href = 'index.html';
    });
  }

  // login
  const loginBtn = document.getElementById('login-btn');
  if(loginBtn){
    loginBtn.addEventListener('click', ()=>{
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();
      if(!email || !password) { alert('Enter credentials'); return; }
      // In a real app you'd verify. Here we accept any credentials.
      const user = { name: email.split('@')[0], email };
      setUser(user);
      showToast('Logged in');
      window.location.href = 'index.html';
    });
  }
});
