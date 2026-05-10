// ===== STATE =====
let allRooms = [];

// ===== MODAL =====
function openModal() {
  document.getElementById('modalOverlay').classList.add('active');
}

function closeModal(e) {
  if (!e || e.target === document.getElementById('modalOverlay')) {
    document.getElementById('modalOverlay').classList.remove('active');
  }
}

// ===== FETCH ROOMS FROM SERVER =====
async function fetchRooms() {
  try {
    const res = await fetch('/api/rooms');
    allRooms = await res.json();
    renderRooms(allRooms);
  } catch (err) {
    console.error('Could not fetch rooms:', err);
  }
}

// ===== POST A ROOM =====
async function postRoom() {
  const hostName   = document.getElementById('hostName').value.trim();
  const subject    = document.getElementById('subject').value.trim();
  const description= document.getElementById('description').value.trim();
  const mode       = document.getElementById('mode').value;
  const location   = document.getElementById('location').value.trim();
  const studyTime  = document.getElementById('studyTime').value;
  const maxMembers = document.getElementById('maxMembers').value;

  if (!hostName || !subject || !description || !location || !studyTime) {
    alert('Please fill in all required fields!');
    return;
  }

  const room = { hostName, subject, description, mode, location, studyTime, maxMembers: maxMembers || 10 };

  try {
    const res = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(room)
    });

    if (res.ok) {
      closeModal();
      clearForm();
      fetchRooms();
    }
  } catch (err) {
    console.error('Could not post room:', err);
  }
}

function clearForm() {
  ['hostName','subject','description','location','studyTime','maxMembers'].forEach(id => {
    document.getElementById(id).value = '';
  });
}

// ===== JOIN A ROOM =====
async function joinRoom(id) {
  try {
    await fetch(`/api/rooms/${id}/join`, { method: 'POST' });
    fetchRooms();
  } catch (err) {
    console.error('Could not join room:', err);
  }
}

// ===== FILTER =====
function filterRooms() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const mode   = document.getElementById('modeFilter').value;

  const filtered = allRooms.filter(room => {
    const matchSearch = room.subject.toLowerCase().includes(search) ||
                        room.description.toLowerCase().includes(search);
    const matchMode   = !mode || room.mode === mode;
    return matchSearch && matchMode;
  });

  renderRooms(filtered);
}

// ===== RENDER ROOMS =====
function renderRooms(rooms) {
  const grid  = document.getElementById('roomsGrid');
  const count = document.getElementById('roomCount');

  count.textContent = `${rooms.length} room${rooms.length !== 1 ? 's' : ''}`;

  if (rooms.length === 0) {
    grid.innerHTML = `<div class="empty-state">No rooms found. Try a different search or post one! 🚀</div>`;
    return;
  }

  grid.innerHTML = rooms.map(room => {
    const time = room.studyTime
      ? new Date(room.studyTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
      : 'TBD';

    const members  = room.members || 0;
    const maxMem   = room.maxMembers || 10;
    const isFull   = members >= maxMem;

    return `
      <div class="room-card">
        <div class="card-top">
          <div class="card-subject">${escHtml(room.subject)}</div>
          <span class="mode-badge ${room.mode}">${room.mode === 'online' ? '🌐 Online' : '📍 In-Person'}</span>
        </div>
        <div class="card-desc">${escHtml(room.description)}</div>
        <div class="card-meta">
          <span>🕐 ${time}</span>
          <span>📍 ${escHtml(room.location)}</span>
        </div>
        <div class="card-footer">
          <div>
            <div class="host-name">by <strong>${escHtml(room.hostName)}</strong></div>
            <div class="members-count">👥 ${members} / ${maxMem} joined</div>
          </div>
          <button class="btn-join" onclick="joinRoom('${room._id}')" ${isFull ? 'disabled style="opacity:0.4;cursor:not-allowed"' : ''}>
            ${isFull ? 'Full' : 'Join'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// ===== HELPERS =====
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

// ===== INIT =====
fetchRooms();