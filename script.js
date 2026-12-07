const welcome = document.getElementById('welcome');
const app = document.getElementById('app');
window.setTimeout(() => {
  welcome.classList.add('fade-out');
  app.classList.remove('is-hidden');
}, 1200);
welcome.addEventListener('transitionend', () => welcome.remove(), { once: true });

const now = new Date();
const hour = now.getHours();
document.getElementById('page-title').textContent = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
document.getElementById('date-pill').textContent = new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric'}).format(now);
document.getElementById('today-label').textContent = new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(now).toUpperCase();

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
let tasks = [];
try { tasks = JSON.parse(localStorage.getItem('flowed-tasks') || '[]'); } catch { tasks = []; }
function renderTasks() {
  taskList.replaceChildren();
  if (!tasks.length) {
    const empty = document.createElement('li'); empty.className='empty-state'; empty.textContent='Nothing on your list yet. Enjoy the breathing room.'; taskList.append(empty); return;
  }
  tasks.forEach((task,index) => {
    const li=document.createElement('li'); if(task.done) li.classList.add('done');
    const check=document.createElement('input'); check.type='checkbox'; check.checked=task.done; check.setAttribute('aria-label','Mark task complete'); check.addEventListener('change',()=>{tasks[index].done=check.checked;saveTasks();renderTasks();});
    const label=document.createElement('span'); label.textContent=task.text; li.append(check,label); taskList.append(li);
  });
}
function saveTasks(){localStorage.setItem('flowed-tasks',JSON.stringify(tasks));}
taskForm.addEventListener('submit',event=>{event.preventDefault();const value=taskInput.value.trim();if(!value)return;tasks.push({text:value,done:false});saveTasks();renderTasks();taskInput.value='';});
renderTasks();

const note=document.getElementById('quick-note');
note.value=localStorage.getItem('flowed-note')||'';
note.addEventListener('input',()=>{localStorage.setItem('flowed-note',note.value);document.getElementById('note-status').textContent='Saved on this device';});

const pageTitles={home:'Your day at a glance',tasks:'Tasks',notes:'Notes',lists:'Lists',calendar:'Calendar',health:'Health flow',workout:'Workouts',recipes:'Recipes'};
document.querySelectorAll('.nav-item').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('.nav-item').forEach(item=>item.classList.toggle('active',item===button));
  const page=button.dataset.page;
  if(page==='home'){document.getElementById('page-title').textContent=hour<12?'Good morning.':hour<18?'Good afternoon.':'Good evening.';document.querySelector('.welcome-card').hidden=false;document.querySelector('.section-heading').hidden=false;document.querySelector('.dashboard-grid').hidden=false;return;}
  document.getElementById('page-title').textContent=pageTitles[page];
  document.querySelector('.welcome-card').hidden=true;document.querySelector('.section-heading').hidden=true;document.querySelector('.dashboard-grid').hidden=true;
  const content=document.getElementById('page-content');
  let notice=document.getElementById('coming-soon');
  if(!notice){notice=document.createElement('div');notice.id='coming-soon';notice.className='panel';notice.style.marginTop='18px';content.insertBefore(notice,content.querySelector('footer'));}
  notice.innerHTML='<span class="eyebrow">COMING IN A FUTURE UPDATE</span><h2 style="font-weight:400">We are making room for '+pageTitles[page]+'.</h2><p style="color:#999;font-size:13px">This section will grow as we build FLOWED together.</p>';
}));
if('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(error=>console.warn('Offline support could not be enabled:',error)));
}