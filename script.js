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


const listsPage = document.getElementById('lists-page');
const newListForm = document.getElementById('new-list-form');
const newListName = document.getElementById('new-list-name');
const listsContainer = document.getElementById('lists-container');
let savedLists = [];
try { savedLists = JSON.parse(localStorage.getItem('flowed-lists') || '[]'); if (!Array.isArray(savedLists)) savedLists = []; } catch { savedLists = []; }
const makeId = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
function saveLists() { localStorage.setItem('flowed-lists', JSON.stringify(savedLists)); }
function renderLists() {
  listsContainer.replaceChildren();
  if (!savedLists.length) {
    const empty = document.createElement('p');
    empty.className = 'lists-empty';
    empty.textContent = 'No lists yet. Create your first list above.';
    listsContainer.append(empty);
    return;
  }
  savedLists.forEach(list => {
    const card = document.createElement('article');
    card.className = 'list-card';
    const header = document.createElement('div');
    header.className = 'list-card-header';
    const heading = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = list.name;
    const count = document.createElement('span');
    const remaining = list.items.filter(item => !item.done).length;
    count.textContent = remaining + ' left · ' + list.items.length + ' total';
    heading.append(title,count);
    const deleteList = document.createElement('button');
    deleteList.type = 'button';
    deleteList.className = 'list-delete';
    deleteList.textContent = 'Delete list';
    deleteList.addEventListener('click', () => {
      savedLists = savedLists.filter(item => item.id !== list.id);
      saveLists();
      renderLists();
    });
    header.append(heading,deleteList);
    const addForm = document.createElement('form');
    addForm.className = 'list-add-form';
    const input = document.createElement('input');
    input.maxLength = 120;
    input.placeholder = 'Add an item…';
    input.setAttribute('aria-label','Add an item to ' + list.name);
    input.required = true;
    const addButton = document.createElement('button');
    addButton.type = 'submit';
    addButton.textContent = '+';
    addButton.setAttribute('aria-label','Add item');
    addForm.append(input,addButton);
    addForm.addEventListener('submit', event => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      list.items.push({id:makeId(),text:value,done:false});
      saveLists();
      renderLists();
    });
    const items = document.createElement('ul');
    items.className = 'list-items';
    if (!list.items.length) {
      const emptyItem = document.createElement('li');
      emptyItem.className = 'list-item-empty';
      emptyItem.textContent = 'Your items will show up here.';
      items.append(emptyItem);
    }
    list.items.forEach(item => {
      const row = document.createElement('li');
      if (item.done) row.classList.add('is-done');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = item.done;
      check.setAttribute('aria-label','Mark ' + item.text + ' complete');
      check.addEventListener('change', () => {
        item.done = check.checked;
        saveLists();
        renderLists();
      });
      const label = document.createElement('span');
      label.className = 'list-item-text';
      label.textContent = item.text;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'list-item-delete';
      remove.textContent = '×';
      remove.setAttribute('aria-label','Delete ' + item.text);
      remove.addEventListener('click', () => {
        list.items = list.items.filter(entry => entry.id !== item.id);
        saveLists();
        renderLists();
      });
      row.append(check,label,remove);
      items.append(row);
    });
    card.append(header,addForm,items);
    listsContainer.append(card);
  });
}
newListForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = newListName.value.trim();
  if (!name) return;
  savedLists.unshift({id:makeId(),name,items:[]});
  saveLists();
  renderLists();
  newListForm.reset();
});
renderLists();

const pageTitles={home:'Your day at a glance',tasks:'Tasks',notes:'Notes',journal:'My Journal',lists:'Lists',calendar:'Calendar',health:'Health flow',workout:'Workouts',recipes:'Recipes'};
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item === button));
  const page = button.dataset.page;
  const isHome = page === 'home';
  const isTasks = page === 'tasks';
  const isJournal = page === 'journal';
  const isNotes = page === 'notes';
  const isLists = page === 'lists';
  document.querySelector('.welcome-card').hidden = !isHome;
  document.querySelector('.section-heading').hidden = !isHome;
  document.querySelector('.dashboard-grid').hidden = !isHome;
  document.getElementById('tasks-page').hidden = !isTasks;
  document.getElementById('journal-page').hidden = !isJournal;
  document.getElementById('notes-page').hidden = !isNotes;
  listsPage.hidden = !isLists;
  const notice = document.getElementById('coming-soon');
  if (notice) notice.hidden = isHome || isTasks || isJournal || isNotes || isLists;
  if (isHome) {
    document.getElementById('page-title').textContent = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
    return;
  }
  document.getElementById('page-title').textContent = pageTitles[page];
  if (!isTasks && !isJournal && !isNotes && !isLists) {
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