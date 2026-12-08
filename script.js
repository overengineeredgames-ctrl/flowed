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
const tasksPageForm = document.getElementById('tasks-page-form');
const tasksPageInput = document.getElementById('tasks-page-input');
const tasksPageList = document.getElementById('tasks-page-list');
let tasks = [];
try { tasks = JSON.parse(localStorage.getItem('flowed-tasks') || '[]'); } catch { tasks = []; }
function saveTasks() { localStorage.setItem('flowed-tasks', JSON.stringify(tasks)); }
function renderTaskList(list, showDelete) {
  list.replaceChildren();
  if (!tasks.length) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = 'Nothing on your list yet. Enjoy the breathing room.';
    list.append(empty);
    return;
  }
  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.dataset.taskIndex = index;
    if (task.done) li.classList.add('done');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = task.done;
    check.setAttribute('aria-label', 'Mark task complete');
    check.addEventListener('change', () => {
      if (check.checked) completeTask(index);
    });
    const label = document.createElement('span');
    label.className = 'task-label';
    label.textContent = task.text;
    li.append(check, label);
    if (showDelete) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'task-delete';
      remove.textContent = 'Delete';
      remove.setAttribute('aria-label', 'Delete ' + task.text);
      remove.addEventListener('click', () => {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      });
      li.append(remove);
    }
    list.append(li);
  });
}
function completeTask(index) {
  if (!tasks[index] || tasks[index].done) return;
  tasks[index].done = true;
  saveTasks();
  document.querySelectorAll('[data-task-index="' + index + '"]').forEach(row => {
    row.classList.add('task-completing');
    const checkbox = row.querySelector('input[type="checkbox"]');
    if (checkbox) checkbox.disabled = true;
  });
  window.setTimeout(() => {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
  }, 1450);
}
function renderTasks() {
  renderTaskList(taskList, false);
  renderTaskList(tasksPageList, true);
}
function addTask(input) {
  const value = input.value.trim();
  if (!value) return;
  tasks.push({text:value, done:false});
  saveTasks();
  renderTasks();
  input.value = '';
}
taskForm.addEventListener('submit', event => { event.preventDefault(); addTask(taskInput); });
tasksPageForm.addEventListener('submit', event => { event.preventDefault(); addTask(tasksPageInput); });
renderTasks();

const journalForm = document.getElementById('journal-form');
const journalTitle = document.getElementById('journal-title');
const journalBody = document.getElementById('journal-body');
const journalEntries = document.getElementById('journal-entries');
const journalCount = document.getElementById('journal-count');
document.getElementById('journal-date').textContent = new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(new Date());
let journalItems = [];
try { journalItems = JSON.parse(localStorage.getItem('flowed-journal') || '[]'); } catch { journalItems = []; }
function saveJournal() { localStorage.setItem('flowed-journal', JSON.stringify(journalItems)); }
function renderJournal() {
  journalEntries.replaceChildren();
  journalCount.textContent = journalItems.length + (journalItems.length === 1 ? ' entry' : ' entries');
  if (!journalItems.length) {
    const empty = document.createElement('p');
    empty.className = 'journal-empty';
    empty.textContent = 'Your journal starts with your first entry.';
    journalEntries.append(empty);
    return;
  }
  journalItems.forEach((entry,index) => {
    const card = document.createElement('article');
    card.className = 'journal-entry';
    const head = document.createElement('div');
    head.className = 'journal-entry-head';
    const info = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = entry.title;
    const date = document.createElement('time');
    date.textContent = entry.date;
    info.append(title,date);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'journal-entry-delete';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label','Delete journal entry ' + entry.title);
    remove.addEventListener('click',() => {
      journalItems.splice(index,1);
      saveJournal();
      renderJournal();
    });
    head.append(info,remove);
    const body = document.createElement('p');
    body.textContent = entry.body;
    card.append(head,body);
    journalEntries.append(card);
  });
}
journalForm.addEventListener('submit',event => {
  event.preventDefault();
  const title = journalTitle.value.trim();
  const body = journalBody.value.trim();
  if (!title || !body) return;
  journalItems.unshift({
    title,
    body,
    date: new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date())
  });
  saveJournal();
  renderJournal();
  journalForm.reset();
});
renderJournal();


const notesForm = document.getElementById('notes-form');
const notesTitle = document.getElementById('notes-title');
const notesBody = document.getElementById('notes-body');
const notesList = document.getElementById('notes-list');
const notesCount = document.getElementById('notes-count');
const notesStatus = document.getElementById('notes-form-status');
const notesCancel = document.getElementById('notes-cancel');
const notesSave = document.getElementById('notes-save');
let noteItems = [];
let editingNoteId = null;
try { noteItems = JSON.parse(localStorage.getItem('flowed-notes') || '[]'); if (!Array.isArray(noteItems)) noteItems = []; } catch { noteItems = []; }
function saveNotes() { localStorage.setItem('flowed-notes', JSON.stringify(noteItems)); }
function resetNoteEditor() {
  editingNoteId = null;
  notesForm.reset();
  notesSave.textContent = 'Confirm note';
  notesCancel.hidden = true;
  notesStatus.textContent = 'Notes are saved on this device.';
}
function renderNotes() {
  notesList.replaceChildren();
  notesList.className = 'notes-list notes-title-list';
  notesCount.textContent = noteItems.length + (noteItems.length === 1 ? ' note' : ' notes');
  if (!noteItems.length) {
    const empty = document.createElement('p');
    empty.className = 'notes-empty';
    empty.textContent = 'Your saved notes will appear here.';
    notesList.append(empty);
    return;
  }
  noteItems.forEach(noteItem => {
    const row = document.createElement('div');
    row.className = 'note-title-row';
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'note-title-open';
    open.textContent = noteItem.title;
    open.addEventListener('click', () => {
      editingNoteId = noteItem.id;
      notesTitle.value = noteItem.title;
      notesBody.value = noteItem.body;
      notesSave.textContent = 'Confirm changes';
      notesCancel.hidden = false;
      notesStatus.textContent = 'Opened note. Make changes, then confirm.';
      notesForm.scrollIntoView({behavior:'smooth',block:'start'});
    });
    const date = document.createElement('time');
    date.className = 'note-title-date';
    date.textContent = noteItem.date;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'note-title-delete';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', 'Delete note ' + noteItem.title);
    remove.addEventListener('click', () => {
      noteItems = noteItems.filter(item => item.id !== noteItem.id);
      saveNotes();
      if (editingNoteId === noteItem.id) resetNoteEditor();
      renderNotes();
    });
    row.append(open,date,remove);
    notesList.append(row);
  });
}

const homeNoteForm = document.getElementById('home-note-form');
const homeNoteTitle = document.getElementById('home-note-title');
const homeNoteBody = document.getElementById('quick-note');
function saveHomeNote(event) {
  if (event) event.preventDefault();
  const title = homeNoteTitle.value.trim();
  const body = homeNoteBody.value.trim();
  if (!title || !body) return;
  noteItems.unshift({
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2),
    title,
    body,
    date: new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date())
  });
  saveNotes();
  renderNotes();
  homeNoteForm.reset();
  document.getElementById('note-status').textContent = 'Note saved. Find it in the Notes tab.';
}
homeNoteForm.addEventListener('submit', saveHomeNote);
document.getElementById('home-note-confirm').addEventListener('click', saveHomeNote);

notesForm.addEventListener('submit', event => {
  event.preventDefault();
  const title = notesTitle.value.trim();
  const body = notesBody.value.trim();
  if (!title || !body) return;
  if (editingNoteId !== null) {
    const existing = noteItems.find(item => item.id === editingNoteId);
    if (existing) {
      existing.title = title;
      existing.body = body;
      existing.date = new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date());
    }
  } else {
    noteItems.unshift({
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2),
      title,
      body,
      date: new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date())
    });
  }
  saveNotes();
  renderNotes();
  resetNoteEditor();
});
notesCancel.addEventListener('click', resetNoteEditor);
renderNotes();

const pageTitles={home:'Your day at a glance',tasks:'Tasks',notes:'Notes',journal:'My Journal',lists:'Lists',calendar:'Calendar',health:'Health flow',workout:'Workouts',recipes:'Recipes'};
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item === button));
  const page = button.dataset.page;
  const isHome = page === 'home';
  const isTasks = page === 'tasks';
  const isJournal = page === 'journal';
  const isNotes = page === 'notes';
  document.querySelector('.welcome-card').hidden = !isHome;
  document.querySelector('.section-heading').hidden = !isHome;
  document.querySelector('.dashboard-grid').hidden = !isHome;
  document.getElementById('tasks-page').hidden = !isTasks;
  document.getElementById('journal-page').hidden = !isJournal;
  document.getElementById('notes-page').hidden = !isNotes;
  const notice = document.getElementById('coming-soon');
  if (notice) notice.hidden = isHome || isTasks || isJournal || isNotes;
  if (isHome) {
    document.getElementById('page-title').textContent = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
    return;
  }
  document.getElementById('page-title').textContent = pageTitles[page];
  if (!isTasks && !isJournal && !isNotes) {
    let comingSoon = document.getElementById('coming-soon');
    if (!comingSoon) {
      comingSoon = document.createElement('div');
      comingSoon.id = 'coming-soon';
      comingSoon.className = 'panel';
      comingSoon.style.marginTop = '18px';
      document.getElementById('page-content').insertBefore(comingSoon, document.querySelector('footer'));
    }
    comingSoon.hidden = false;
    comingSoon.innerHTML = '<span class="eyebrow">COMING IN A FUTURE UPDATE</span><h2 style="font-weight:400">We are making room for ' + pageTitles[page] + '.</h2><p style="color:#999;font-size:13px">This section will grow as we build FLOWED together.</p>';
  }
}));

if('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(error=>console.warn('Offline support could not be enabled:',error)));
}