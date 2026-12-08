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


const calendarPage = document.getElementById('calendar-page');
const settingsPage = document.getElementById('settings-page');
const profileButton = document.getElementById('profile-button');
const profileDrawer = document.getElementById('profile-drawer');
const profileDrawerBackdrop = document.getElementById('profile-drawer-backdrop');
function openProfileDrawer() {
  settingsPage.hidden = false;
  profileDrawer.classList.add('is-open');
  profileDrawer.setAttribute('aria-hidden','false');
  profileDrawerBackdrop.hidden = false;
  profileButton.setAttribute('aria-expanded','true');
  document.body.classList.add('drawer-open');
}
function closeProfileDrawer() {
  profileDrawer.classList.remove('is-open');
  profileDrawer.setAttribute('aria-hidden','true');
  profileDrawerBackdrop.hidden = true;
  profileButton.setAttribute('aria-expanded','false');
  settingsPage.hidden = true;
  document.body.classList.remove('drawer-open');
}
profileButton.addEventListener('click',openProfileDrawer);
document.getElementById('profile-drawer-close').addEventListener('click',closeProfileDrawer);
profileDrawerBackdrop.addEventListener('click',closeProfileDrawer);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&profileDrawer.classList.contains('is-open'))closeProfileDrawer();});
const calendarFeedForm = document.getElementById('calendar-feed-form');
const calendarFeedUrl = document.getElementById('calendar-feed-url');
const calendarSettingsStatus = document.getElementById('calendar-settings-status');
const calendarFeedStatus = document.getElementById('calendar-feed-status');
const calendarEvents = document.getElementById('calendar-events');
let calendarFeed = localStorage.getItem('flowed-calendar-feed') || '';
let importedCalendarEvents = [];
let googleCalendarEvents = [];
let googleAccessToken = null;
let googleTokenClient = null;
let googleScriptWaiter = null;
const GOOGLE_CLIENT_ID = "895740139729-f3lofu5mb0pd190k9gm3uis5411ap72u.apps.googleusercontent.com";
const GOOGLE_CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.readonly';
const googleConnectButton = document.getElementById('google-calendar-connect');
const googleDisconnectButton = document.getElementById('google-calendar-disconnect');
const googleCalendarStatus = document.getElementById('google-calendar-status');
const firstLoadCalendar = document.getElementById('first-load-calendar');
const firstLoadGoogleConnect = document.getElementById('first-load-google-connect');
const firstLoadSkip = document.getElementById('first-load-skip');
const firstLoadCalendarStatus = document.getElementById('first-load-calendar-status');
function closeFirstLoadCalendar() {
  firstLoadCalendar.hidden = true;
  localStorage.setItem('flowed-calendar-welcome-seen','yes');
}
firstLoadSkip.addEventListener('click', closeFirstLoadCalendar);
firstLoadGoogleConnect.addEventListener('click', () => {
  requestGoogleCalendarAccess();
  firstLoadCalendarStatus.textContent = googleCalendarStatus.textContent;
  const observer = new MutationObserver(() => { firstLoadCalendarStatus.textContent = googleCalendarStatus.textContent; });
  observer.observe(googleCalendarStatus, {childList:true,subtree:true,characterData:true});
  window.setTimeout(() => observer.disconnect(), 30000);
});

calendarFeedUrl.value = calendarFeed;

function requestGoogleCalendarAccess() {
  if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
    googleCalendarStatus.textContent = 'Google sign-in is still loading. Wait a moment, then tap Connect Google Calendar again.';
    return;
  }
  googleConnectButton.disabled = true;
  googleCalendarStatus.textContent = 'Opening Google sign-in…';
  try {
    googleTokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: GOOGLE_CALENDAR_SCOPE,
      callback: async response => {
        if (response.error || !response.access_token) {
          googleCalendarStatus.textContent = 'Google access was not granted. You can try connecting again.';
          googleConnectButton.disabled = false;
          return;
        }
        googleAccessToken = response.access_token;
        closeFirstLoadCalendar();
        googleDisconnectButton.disabled = false;
        googleConnectButton.textContent = 'Reconnect Google Calendar';
        await loadGoogleCalendarEvents();
      },
      error_callback: error => {
        googleCalendarStatus.textContent = error && error.message ? error.message : 'Google sign-in popup could not open. Check whether your browser blocked it.';
        googleConnectButton.disabled = false;
      }
    });
    // Must be called synchronously from the user's click so the browser allows the OAuth popup.
    googleTokenClient.requestAccessToken({prompt:'consent'});
  } catch (error) {
    googleCalendarStatus.textContent = error.message || 'Google sign-in could not start.';
    googleConnectButton.disabled = false;
  }
}
async function loadGoogleCalendarEvents() {
  if (!googleAccessToken) return;
  googleCalendarStatus.textContent = 'Reading Google Calendar events…';
  try {
    const params = new URLSearchParams({
      timeMin: new Date().toISOString(),
      singleEvents: 'true',
      orderBy: 'startTime',
      maxResults: '100'
    });
    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?' + params.toString(), {
      headers: {Authorization: 'Bearer ' + googleAccessToken}
    });
    if (response.status === 401) throw new Error('Google access expired. Tap Reconnect Google Calendar to sign in again.');
    if (!response.ok) {
      const details = await response.json().catch(() => ({}));
      throw new Error(details.error && details.error.message ? details.error.message : 'Google Calendar returned ' + response.status + '.');
    }
    const data = await response.json();
    googleCalendarEvents = (data.items || []).filter(item => item.status !== 'cancelled' && item.start && (item.start.dateTime || item.start.date)).map(item => {
      const allDay = Boolean(item.start.date);
      return {
        title: item.summary || '(Untitled event)',
        start: allDay ? new Date(item.start.date + 'T00:00:00') : new Date(item.start.dateTime),
        end: item.end ? (item.end.date ? new Date(item.end.date + 'T00:00:00') : new Date(item.end.dateTime)) : null,
        location: item.location || '',
        description: item.description || '',
        allDay
      };
    }).filter(event => !Number.isNaN(event.start.getTime())).sort((a,b) => a.start - b.start);
    googleCalendarStatus.textContent = 'Google Calendar connected · ' + googleCalendarEvents.length + ' upcoming event' + (googleCalendarEvents.length === 1 ? '' : 's') + ' loaded.';
    googleConnectButton.disabled = false;
    renderCalendarEvents();
  } catch (error) {
    googleCalendarStatus.textContent = error.message || 'Could not load Google Calendar events.';
    googleConnectButton.disabled = false;
    renderCalendarEvents();
  }
}
googleConnectButton.addEventListener('click', requestGoogleCalendarAccess);
googleDisconnectButton.addEventListener('click', () => {
  if (googleAccessToken && window.google && google.accounts && google.accounts.oauth2) {
    google.accounts.oauth2.revoke(googleAccessToken, () => {});
  }
  googleAccessToken = null;
  googleCalendarEvents = [];
  googleDisconnectButton.disabled = true;
  googleConnectButton.disabled = false;
  googleConnectButton.textContent = 'Connect Google Calendar';
  googleCalendarStatus.textContent = 'Google Calendar disconnected from this session.';
  renderCalendarEvents();
});

function parseCalendarDate(value) {
  if (!value) return null;
  const raw = value.trim();
  const match = raw.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z|[+-]\d{4})?)?$/);
  if (!match) return null;
  const [,year,month,day,hour='00',minute='00',second='00',zone=''] = match;
  if (raw.includes('T')) {
    if (zone === 'Z') return new Date(Date.UTC(+year,+month-1,+day,+hour,+minute,+second));
    if (/^[+-]\d{4}$/.test(zone)) {
      const sign = zone[0] === '+' ? 1 : -1;
      const offset = sign * (Number(zone.slice(1,3))*60 + Number(zone.slice(3,5)));
      return new Date(Date.UTC(+year,+month-1,+day,+hour,+minute,+second) - offset*60000);
    }
    return new Date(+year,+month-1,+day,+hour,+minute,+second);
  }
  return new Date(+year,+month-1,+day);
}
function unescapeCalendarText(value='') {
  return value.replace(/\\n/gi,'\n').replace(/\\,/g,',').replace(/\\;/g,';').replace(/\\\\/g,'\\');
}
function parseCalendarFeed(text) {
  const lines = text.replace(/\r?\n[ \t]/g,'').split(/\r?\n/);
  const events = [];
  let current = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') { current = {}; continue; }
    if (line === 'END:VEVENT' && current) {
      if (current.start && current.summary) events.push({
        title: unescapeCalendarText(current.summary),
        start: parseCalendarDate(current.start),
        end: parseCalendarDate(current.end),
        location: unescapeCalendarText(current.location || ''),
        description: unescapeCalendarText(current.description || ''),
        allDay: !current.start.includes('T')
      });
      current = null;
      continue;
    }
    if (!current) continue;
    const split = line.indexOf(':');
    if (split < 0) continue;
    const key = line.slice(0,split).split(';')[0].toUpperCase();
    const value = line.slice(split+1);
    if (['DTSTART','DTEND','SUMMARY','LOCATION','DESCRIPTION'].includes(key)) current[key.toLowerCase()] = value;
  }
  return events.filter(event => event.start && !Number.isNaN(event.start.getTime())).sort((a,b)=>a.start-b.start);
}
function renderCalendarEvents() {
  calendarEvents.replaceChildren();
  const allEvents = [...importedCalendarEvents, ...googleCalendarEvents].sort((a,b) => a.start - b.start);
  if (!allEvents.length) {
    const empty = document.createElement('p');
    empty.className = 'calendar-empty';
    empty.textContent = (calendarFeed || googleAccessToken) ? 'No upcoming events were found in the connected calendar.' : 'Connect a calendar in Settings to see its events here.';
    calendarEvents.append(empty);
    return;
  }
  const today = new Date(); today.setHours(0,0,0,0);
  const upcoming = allEvents.filter(event => !event.end || event.end >= today || event.start >= today);
  if (!upcoming.length) {
    const empty = document.createElement('p'); empty.className='calendar-empty'; empty.textContent='No upcoming events were found.'; calendarEvents.append(empty); return;
  }
  upcoming.slice(0,100).forEach(event => {
    const card = document.createElement('article'); card.className='calendar-event-card';
    const date = document.createElement('time');
    date.textContent = new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric',...(event.allDay?{}:{hour:'numeric',minute:'2-digit'})}).format(event.start);
    const title = document.createElement('h3'); title.textContent=event.title;
    card.append(date,title);
    if (event.location) { const location=document.createElement('p'); location.className='calendar-event-detail'; location.textContent=event.location; card.append(location); }
    if (event.description) { const description=document.createElement('p'); description.className='calendar-event-detail'; description.textContent=event.description; card.append(description); }
    calendarEvents.append(card);
  });
}
async function refreshCalendarFeed() {
  if (!calendarFeed) { calendarFeedStatus.textContent='No calendar connected.'; renderCalendarEvents(); return; }
  calendarFeedStatus.textContent='Checking the read-only calendar feed…';
  try {
    const response = await fetch(calendarFeed, {cache:'no-store'});
    if (!response.ok) throw new Error('The calendar provider returned ' + response.status + '.');
    const body = await response.text();
    if (!body.includes('BEGIN:VCALENDAR')) throw new Error('That link did not return an iCalendar (.ics) feed.');
    importedCalendarEvents = parseCalendarFeed(body);
    calendarFeedStatus.textContent='Read-only calendar loaded · ' + importedCalendarEvents.length + ' event' + (importedCalendarEvents.length===1?'':'s') + ' found.';
    calendarSettingsStatus.textContent='Calendar link saved. Last checked just now.';
    renderCalendarEvents();
  } catch (error) {
    calendarFeedStatus.textContent='Could not read the calendar feed.';
    calendarSettingsStatus.textContent='Link saved, but FLOWED could not read it: ' + (error.message.includes('Failed to fetch') ? 'the provider may block browser access (CORS).' : error.message);
    calendarEvents.replaceChildren();
    const note=document.createElement('p'); note.className='calendar-empty'; note.textContent='The link is saved, but this calendar provider is not allowing FLOWED to read it directly. A secure read-only connection service will be needed for automatic syncing.'; calendarEvents.append(note);
  }
}
if (calendarFeed) {
  calendarSettingsStatus.textContent='A read-only calendar link is saved on this device.';
  refreshCalendarFeed();
}
calendarFeedForm.addEventListener('submit', async event => {
  event.preventDefault();
  const value=calendarFeedUrl.value.trim();
  if (!value) { calendarSettingsStatus.textContent='Paste a read-only .ics calendar link first.'; return; }
  let parsed;
  try { parsed=new URL(value); } catch { calendarSettingsStatus.textContent='Please enter a valid calendar link.'; return; }
  if (parsed.protocol !== 'https:') { calendarSettingsStatus.textContent='For safety, use an HTTPS calendar link.'; return; }
  calendarFeed=value;
  localStorage.setItem('flowed-calendar-feed',calendarFeed);
  await refreshCalendarFeed();
});
document.getElementById('calendar-disconnect').addEventListener('click', () => {
  calendarFeed=''; importedCalendarEvents=[];
  localStorage.removeItem('flowed-calendar-feed');
  calendarFeedUrl.value='';
  calendarSettingsStatus.textContent='Calendar disconnected. The saved link was removed from this device.';
  calendarFeedStatus.textContent='No calendar connected.';
  renderCalendarEvents();
});
document.getElementById('calendar-refresh').addEventListener('click', () => {
  refreshCalendarFeed();
  if (googleAccessToken) loadGoogleCalendarEvents();
});

const pageTitles={home:'Your day at a glance',tasks:'Tasks',notes:'Notes',journal:'My Journal',lists:'Lists',calendar:'Calendar',settings:'Settings',health:'Health flow',workout:'Workouts',recipes:'Recipes'};
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item === button));
  const page = button.dataset.page;
  const isHome = page === 'home';
  const isTasks = page === 'tasks';
  const isJournal = page === 'journal';
  const isNotes = page === 'notes';
  const isLists = page === 'lists';
  const isCalendar = page === 'calendar';
  const isSettings = page === 'settings';
  if (isSettings) openProfileDrawer(); else closeProfileDrawer();
  document.querySelector('.welcome-card').hidden = !isHome;
  document.querySelector('.section-heading').hidden = !isHome;
  document.querySelector('.dashboard-grid').hidden = !isHome;
  document.getElementById('tasks-page').hidden = !isTasks;
  document.getElementById('journal-page').hidden = !isJournal;
  document.getElementById('notes-page').hidden = !isNotes;
  listsPage.hidden = !isLists;
  calendarPage.hidden = !isCalendar;
  settingsPage.hidden = !isSettings;
  const notice = document.getElementById('coming-soon');
  if (notice) notice.hidden = isHome || isTasks || isJournal || isNotes || isLists || isCalendar || isSettings;
  if (isHome) {
    document.getElementById('page-title').textContent = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
    return;
  }
  document.getElementById('page-title').textContent = pageTitles[page];
  if (!isTasks && !isJournal && !isNotes && !isLists && !isCalendar && !isSettings) {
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