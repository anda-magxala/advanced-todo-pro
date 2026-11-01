let users = JSON.parse(localStorage.getItem('todo_users') || '[]');
function switchTab(t){
  document.getElementById('loginForm').style.display = t==='login'?'block':'none';
  document.getElementById('regForm').style.display = t==='register'?'block':'none';
}
document.getElementById('regBtn').onclick = () => {
  const name=document.getElementById('regName').value.trim();
  const email=document.getElementById('regEmail').value.trim().toLowerCase();
  const pass=document.getElementById('regPass').value;
  const msg=document.getElementById('msg');
  if(!name||!email||!pass){msg.textContent="Fill all fields";msg.style.color="red";return;}
  if(pass.length<6){msg.textContent="Password 6+ chars";msg.style.color="red";return;}
  if(users.find(u=>u.email===email)){msg.textContent="Username exists";msg.style.color="red";return;}
  users.push({name,email,pass:btoa(pass)});
  localStorage.setItem('todo_users',JSON.stringify(users));
  msg.textContent="Account created! Login now";msg.style.color="green";switchTab('login');
};
document.getElementById('loginBtn').onclick = () => {
  const email=document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass=document.getElementById('loginPass').value;
  const user=users.find(u=>u.email===email && u.pass===btoa(pass));
  if(!user){document.getElementById('msg').textContent="Wrong username/password";return;}
  localStorage.setItem('todo_current_user',JSON.stringify(user));
  window.location.href="index.html";
};
if(localStorage.getItem('todo_current_user')){window.location.href="index.html";}