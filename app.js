// ============================================================
// GrandVista HMS — Main Application Logic
// Node.js + MySQL backend API calls included as comments
// Frontend: Vanilla JS with localStorage for demo
// ============================================================

// ===== STATE =====
let DB = {
  rooms: [],
  guests: [],
  bookings: [],
  staff: [],
  invoices: [],
  foodOrders: [],
  settings: {
    hotelName: 'GrandVista Hotel',
    address: '123 MG Road, New Delhi',
    phone: '+91-11-12345678',
    email: 'info@grandvista.com',
    gst: '07AAACH7409R1ZZ'
  }
};

let currentInvoiceId = null;

// ===== MENU DATA (Restaurant) =====
const MENU = [
  { id: 'm1', name: 'Paneer Butter Masala', price: 280, category: 'Main Course' },
  { id: 'm2', name: 'Dal Makhani', price: 220, category: 'Main Course' },
  { id: 'm3', name: 'Veg Biryani', price: 250, category: 'Main Course' },
  { id: 'm4', name: 'Butter Naan', price: 60, category: 'Bread' },
  { id: 'm5', name: 'Tandoori Roti', price: 40, category: 'Bread' },
  { id: 'm6', name: 'Chicken Tikka', price: 380, category: 'Starter' },
  { id: 'm7', name: 'Veg Soup', price: 120, category: 'Starter' },
  { id: 'm8', name: 'Gulab Jamun', price: 100, category: 'Dessert' },
  { id: 'm9', name: 'Ice Cream', price: 120, category: 'Dessert' },
  { id: 'm10', name: 'Fresh Lime Soda', price: 80, category: 'Beverage' },
  { id: 'm11', name: 'Masala Chai', price: 60, category: 'Beverage' },
  { id: 'm12', name: 'Mineral Water', price: 30, category: 'Beverage' },
];

let selectedMenuItems = {};

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  if (DB.rooms.length === 0) seedRooms();
  if (DB.staff.length === 0) seedStaff();
  updateDateTime();
  setInterval(updateDateTime, 60000);
  renderAll();
  showModule('dashboard');
});

function updateDateTime() {
  const now = new Date();
  const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('topbar-date').textContent = now.toLocaleDateString('en-IN', opts);
}

// ===== SEED DATA =====
function seedRooms() {
  const types = [
    { type: 'Standard', price: 2500, amenities: 'WiFi, AC, TV' },
    { type: 'Deluxe', price: 4500, amenities: 'WiFi, AC, TV, Mini Bar, Balcony' },
    { type: 'Suite', price: 8000, amenities: 'WiFi, AC, TV, Mini Bar, Jacuzzi, Balcony' },
    { type: 'Presidential', price: 18000, amenities: 'WiFi, AC, TV, Mini Bar, Jacuzzi, Private Pool, Butler' }
  ];
  let id = 1;
  for (let floor = 1; floor <= 5; floor++) {
    for (let r = 1; r <= 10; r++) {
      const typeIndex = r <= 4 ? 0 : r <= 7 ? 1 : r <= 9 ? 2 : 3;
      const t = types[typeIndex];
      DB.rooms.push({
        id: 'R' + String(id).padStart(3,'0'),
        number: String(floor * 100 + r),
        floor, type: t.type, price: t.price,
        amenities: t.amenities, capacity: typeIndex < 2 ? 2 : 4,
        status: 'Available'
      });
      id++;
    }
  }
  saveToStorage();
}

function seedStaff() {
  DB.staff = [
    { id: 'S001', name: 'Rajesh Kumar', dept: 'Front Desk', role: 'Manager', phone: '9876543210', salary: 45000, shift: 'Morning (6AM-2PM)' },
    { id: 'S002', name: 'Priya Sharma', dept: 'Housekeeping', role: 'Supervisor', phone: '9876543211', salary: 28000, shift: 'Morning (6AM-2PM)' },
    { id: 'S003', name: 'Amit Singh', dept: 'Restaurant', role: 'Head Chef', phone: '9876543212', salary: 55000, shift: 'Afternoon (2PM-10PM)' },
    { id: 'S004', name: 'Sunita Devi', dept: 'Security', role: 'Guard', phone: '9876543213', salary: 22000, shift: 'Night (10PM-6AM)' },
  ];
  saveToStorage();
}

// ===== STORAGE =====
function saveToStorage() {
  localStorage.setItem('grandvista_db', JSON.stringify(DB));
}

function loadFromStorage() {
  const data = localStorage.getItem('grandvista_db');
  if (data) DB = JSON.parse(data);
}

// ===== NAVIGATION =====
function showModule(module) {
  document.querySelectorAll('.module').forEach(m => m.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('module-' + module).classList.add('active');
  document.querySelector(`[data-module="${module}"]`).classList.add('active');
  const labels = { dashboard:'Dashboard', rooms:'Room Management', bookings:'Reservations', guests:'Guest Directory', checkin:'Check-In / Out', billing:'Billing', restaurant:'Restaurant', staff:'Staff', reports:'Reports', settings:'Settings' };
  document.getElementById('breadcrumb').textContent = labels[module] || module;
  if (module === 'dashboard') renderDashboard();
  if (module === 'rooms') renderRooms();
  if (module === 'bookings') renderBookings();
  if (module === 'guests') renderGuests();
  if (module === 'checkin') renderCheckin();
  if (module === 'billing') renderBills();
  if (module === 'restaurant') renderRestaurant();
  if (module === 'staff') renderStaff();
  if (module === 'reports') renderReports();
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ===== MODAL =====
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ===== TOAST =====
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  setTimeout(() => t.className = 'toast', 3000);
}

// ===== ID GENERATOR =====
function genId(prefix) {
  return prefix + Date.now().toString(36).toUpperCase();
}

// ===== RENDER ALL =====
function renderAll() {
  renderDashboard();
  renderRooms();
  renderBookings();
  renderGuests();
  renderCheckin();
  renderBills();
  renderRestaurant();
  renderStaff();
  renderReports();
}

// ============================================================
// DASHBOARD
// ============================================================
function renderDashboard() {
  const occupied = DB.rooms.filter(r => r.status === 'Occupied').length;
  const reserved = DB.bookings.filter(b => b.status === 'Reserved').length;
  const revenue = DB.invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0);

  document.getElementById('stat-total-rooms').textContent = DB.rooms.length;
  document.getElementById('stat-occupied').textContent = occupied;
  document.getElementById('stat-reservations').textContent = reserved;
  document.getElementById('stat-revenue').textContent = '₹' + revenue.toLocaleString('en-IN');

  // Room status mini grid
  const grid = document.getElementById('room-status-grid');
  grid.innerHTML = DB.rooms.map(r => {
    const cls = r.status === 'Available' ? 'available' : r.status === 'Occupied' ? 'occupied' : r.status === 'Reserved' ? 'reserved' : 'maintenance';
    return `<div class="room-dot ${cls}" title="Room ${r.number} - ${r.status}">${r.number}</div>`;
  }).join('');

  // Today's table
  const today = new Date().toISOString().slice(0, 10);
  const arrivals = DB.bookings.filter(b => b.checkIn === today && b.status === 'Reserved');
  const departures = DB.bookings.filter(b => b.checkOut === today && b.status === 'Checked-In');
  const rows = [...arrivals.map(b => ({ ...b, event: 'Arrival' })), ...departures.map(b => ({ ...b, event: 'Departure' }))];
  const tbody = document.getElementById('today-table');
  tbody.innerHTML = rows.length ? rows.map(b => `
    <tr>
      <td>${b.guestName}</td>
      <td>Room ${b.roomNumber}</td>
      <td>${b.event === 'Arrival' ? 'Check-In' : 'Check-Out'}</td>
      <td>${statusPill(b.status)}</td>
      <td>${b.event === 'Arrival' ? b.checkIn : b.checkOut}</td>
    </tr>
  `).join('') : '<tr><td colspan="5" class="empty-msg">No scheduled arrivals or departures today.</td></tr>';
}

// ============================================================
// ROOMS
// ============================================================
function renderRooms() {
  const fs = document.getElementById('room-filter-status').value;
  const ft = document.getElementById('room-filter-type').value;
  const q = document.getElementById('room-search').value.toLowerCase();

  let rooms = DB.rooms.filter(r => {
    return (!fs || r.status === fs) && (!ft || r.type === ft) && (!q || r.number.includes(q));
  });

  document.getElementById('rooms-grid').innerHTML = rooms.length ? rooms.map(r => `
    <div class="room-card">
      <div class="room-card-header">
        <div class="room-number">Room ${r.number}</div>
        <span class="room-status-badge badge-${r.status.toLowerCase().replace('-','')}">${r.status}</span>
      </div>
      <div class="room-type">Floor ${r.floor} · ${r.type} · ${r.capacity} Guests</div>
      <div class="room-price">₹${r.price.toLocaleString('en-IN')}<span style="font-size:12px;color:var(--text-muted)"> / night</span></div>
      <div class="room-amenities">${r.amenities}</div>
      <div class="room-actions">
        <button class="btn-xs" onclick="editRoom('${r.id}')">Edit</button>
        <button class="btn-xs" onclick="toggleMaintenance('${r.id}')">${r.status === 'Maintenance' ? 'Mark Available' : 'Maintenance'}</button>
        <button class="btn-xs danger" onclick="deleteRoom('${r.id}')">Delete</button>
      </div>
    </div>
  `).join('') : '<p style="color:var(--text-muted);padding:20px">No rooms found.</p>';
}

function saveRoom() {
  const id = document.getElementById('room-edit-id').value;
  const number = document.getElementById('room-number').value.trim();
  const floor = parseInt(document.getElementById('room-floor').value) || 1;
  const type = document.getElementById('room-type').value;
  const price = parseInt(document.getElementById('room-price').value);
  const capacity = parseInt(document.getElementById('room-capacity').value) || 2;
  const status = document.getElementById('room-status').value;
  const amenities = document.getElementById('room-amenities').value;

  if (!number || !price) return showToast('Room number and price are required.', 'error');
  if (DB.rooms.find(r => r.number === number && r.id !== id)) return showToast('Room number already exists.', 'error');

  if (id) {
    const idx = DB.rooms.findIndex(r => r.id === id);
    DB.rooms[idx] = { ...DB.rooms[idx], number, floor, type, price, capacity, status, amenities };
    showToast('Room updated successfully!');
  } else {
    DB.rooms.push({ id: genId('R'), number, floor, type, price, capacity, status, amenities });
    showToast('Room added successfully!');
    addActivity(`Room ${number} (${type}) added.`, 'gold');
  }

  saveToStorage();
  closeModal('room-modal');
  clearRoomForm();
  renderRooms();
  renderDashboard();
}

function editRoom(id) {
  const r = DB.rooms.find(r => r.id === id);
  document.getElementById('room-edit-id').value = r.id;
  document.getElementById('room-number').value = r.number;
  document.getElementById('room-floor').value = r.floor;
  document.getElementById('room-type').value = r.type;
  document.getElementById('room-price').value = r.price;
  document.getElementById('room-capacity').value = r.capacity;
  document.getElementById('room-status').value = r.status;
  document.getElementById('room-amenities').value = r.amenities;
  document.getElementById('room-modal-title').textContent = 'Edit Room ' + r.number;
  openModal('room-modal');
}

function deleteRoom(id) {
  if (!confirm('Delete this room?')) return;
  const r = DB.rooms.find(r => r.id === id);
  if (r.status === 'Occupied') return showToast('Cannot delete an occupied room.', 'error');
  DB.rooms = DB.rooms.filter(r => r.id !== id);
  saveToStorage(); renderRooms(); renderDashboard();
  showToast('Room deleted.');
}

function toggleMaintenance(id) {
  const r = DB.rooms.find(r => r.id === id);
  if (r.status === 'Occupied') return showToast('Cannot change occupied room status.', 'error');
  r.status = r.status === 'Maintenance' ? 'Available' : 'Maintenance';
  saveToStorage(); renderRooms(); renderDashboard();
  showToast(`Room ${r.number} marked as ${r.status}.`);
}

function clearRoomForm() {
  ['room-edit-id','room-number','room-floor','room-price','room-capacity','room-amenities'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('room-type').value = 'Standard';
  document.getElementById('room-status').value = 'Available';
  document.getElementById('room-modal-title').textContent = 'Add New Room';
}

// ============================================================
// BOOKINGS
// ============================================================
function renderBookings() {
  const q = document.getElementById('booking-search').value.toLowerCase();
  const fs = document.getElementById('booking-filter').value;
  let bookings = DB.bookings.filter(b => {
    return (!fs || b.status === fs) && (!q || b.guestName.toLowerCase().includes(q) || b.roomNumber.includes(q));
  }).sort((a,b) => b.createdAt - a.createdAt);

  document.getElementById('bookings-table').innerHTML = bookings.length ? bookings.map(b => `
    <tr>
      <td><strong style="color:var(--gold)">${b.id}</strong></td>
      <td>${b.guestName}</td>
      <td>Room ${b.roomNumber}</td>
      <td>${b.checkIn}</td>
      <td>${b.checkOut}</td>
      <td>${b.nights}</td>
      <td>₹${b.amount.toLocaleString('en-IN')}</td>
      <td>${statusPill(b.status)}</td>
      <td>
        ${b.status === 'Reserved' ? `<button class="btn-xs danger" onclick="cancelBooking('${b.id}')">Cancel</button>` : ''}
        ${b.status === 'Checked-Out' ? `<button class="btn-xs" onclick="viewInvoice('${b.id}')">Invoice</button>` : ''}
      </td>
    </tr>
  `).join('') : '<tr><td colspan="9" class="empty-msg">No bookings found.</td></tr>';
}

function openBookingModal() {
  // Populate available rooms
  const sel = document.getElementById('booking-room');
  const avail = DB.rooms.filter(r => r.status === 'Available');
  sel.innerHTML = avail.map(r => `<option value="${r.id}" data-price="${r.price}">${r.number} - ${r.type} (₹${r.price}/night)</option>`).join('');
  // Set default dates
  const today = new Date().toISOString().slice(0,10);
  const tmrw = new Date(Date.now() + 86400000).toISOString().slice(0,10);
  document.getElementById('booking-checkin').value = today;
  document.getElementById('booking-checkout').value = tmrw;
  calcBookingAmount();
  openModal('booking-modal');
}

function calcBookingAmount() {
  const checkin = document.getElementById('booking-checkin').value;
  const checkout = document.getElementById('booking-checkout').value;
  const roomSel = document.getElementById('booking-room');
  const selOpt = roomSel.options[roomSel.selectedIndex];
  if (!checkin || !checkout || !selOpt) return;
  const nights = Math.ceil((new Date(checkout) - new Date(checkin)) / 86400000);
  if (nights <= 0) return;
  const rate = parseInt(selOpt.getAttribute('data-price')) || 0;
  const total = nights * rate;
  document.getElementById('sum-nights').textContent = nights;
  document.getElementById('sum-rate').textContent = '₹' + rate.toLocaleString('en-IN');
  document.getElementById('sum-total').textContent = '₹' + total.toLocaleString('en-IN');
  document.getElementById('booking-summary').style.display = 'block';
}

function saveBooking() {
  const guestName = document.getElementById('booking-guest').value.trim();
  const phone = document.getElementById('booking-phone').value.trim();
  const email = document.getElementById('booking-email').value.trim();
  const roomSel = document.getElementById('booking-room');
  const roomId = roomSel.value;
  const checkin = document.getElementById('booking-checkin').value;
  const checkout = document.getElementById('booking-checkout').value;
  const adults = parseInt(document.getElementById('booking-adults').value) || 1;
  const children = parseInt(document.getElementById('booking-children').value) || 0;
  const requests = document.getElementById('booking-requests').value;

  if (!guestName || !phone || !roomId || !checkin || !checkout) return showToast('Please fill all required fields.', 'error');

  const nights = Math.ceil((new Date(checkout) - new Date(checkin)) / 86400000);
  if (nights <= 0) return showToast('Check-out must be after check-in.', 'error');

  const room = DB.rooms.find(r => r.id === roomId);
  const amount = nights * room.price;

  const booking = {
    id: 'BK' + String(DB.bookings.length + 1).padStart(4, '0'),
    guestName, phone, email, roomId,
    roomNumber: room.number, roomType: room.type,
    checkIn: checkin, checkOut: checkout, nights, adults, children,
    requests, amount, status: 'Reserved',
    createdAt: Date.now()
  };

  DB.bookings.push(booking);
  // Mark room as Reserved
  room.status = 'Reserved';

  // Auto-add guest if not exists
  if (!DB.guests.find(g => g.phone === phone)) {
    DB.guests.push({ id: genId('G'), name: guestName, phone, email, idType: 'Aadhaar', idNum: '', nationality: 'Indian', address: '' });
  }

  saveToStorage();
  closeModal('booking-modal');
  clearBookingForm();
  renderBookings();
  renderDashboard();
  addActivity(`New booking ${booking.id} for ${guestName} (Room ${room.number}).`, 'blue');
  showToast(`Booking ${booking.id} confirmed!`);
}

function cancelBooking(id) {
  if (!confirm('Cancel this booking?')) return;
  const b = DB.bookings.find(b => b.id === id);
  b.status = 'Cancelled';
  const room = DB.rooms.find(r => r.id === b.roomId);
  if (room && room.status === 'Reserved') room.status = 'Available';
  saveToStorage(); renderBookings(); renderDashboard();
  showToast('Booking cancelled.');
}

function clearBookingForm() {
  ['booking-guest','booking-phone','booking-email','booking-checkin','booking-checkout','booking-requests'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  document.getElementById('booking-summary').style.display = 'none';
}

// ============================================================
// GUESTS
// ============================================================
function renderGuests() {
  const q = document.getElementById('guest-search').value.toLowerCase();
  let guests = DB.guests.filter(g => !q || g.name.toLowerCase().includes(q) || g.phone.includes(q));
  document.getElementById('guests-grid').innerHTML = guests.length ? guests.map(g => `
    <div class="guest-card">
      <div class="guest-avatar">${g.name[0].toUpperCase()}</div>
      <div>
        <div class="guest-name">${g.name}</div>
        <div class="guest-detail">📞 ${g.phone}</div>
        ${g.email ? `<div class="guest-detail">✉ ${g.email}</div>` : ''}
        ${g.idType ? `<div class="guest-detail">🪪 ${g.idType}: ${g.idNum || 'N/A'}</div>` : ''}
        <div class="guest-detail">🌍 ${g.nationality || 'Indian'}</div>
        <div class="room-actions" style="margin-top:10px">
          <button class="btn-xs" onclick="editGuest('${g.id}')">Edit</button>
          <button class="btn-xs danger" onclick="deleteGuest('${g.id}')">Delete</button>
        </div>
      </div>
    </div>
  `).join('') : '<p style="color:var(--text-muted);padding:20px">No guests found.</p>';
}

function saveGuest() {
  const id = document.getElementById('guest-edit-id').value;
  const name = document.getElementById('guest-name').value.trim();
  const phone = document.getElementById('guest-phone').value.trim();
  const email = document.getElementById('guest-email').value.trim();
  const idType = document.getElementById('guest-idtype').value;
  const idNum = document.getElementById('guest-idnum').value.trim();
  const nationality = document.getElementById('guest-nationality').value.trim() || 'Indian';
  const address = document.getElementById('guest-address').value.trim();

  if (!name || !phone) return showToast('Name and phone are required.', 'error');

  if (id) {
    const idx = DB.guests.findIndex(g => g.id === id);
    DB.guests[idx] = { ...DB.guests[idx], name, phone, email, idType, idNum, nationality, address };
    showToast('Guest updated!');
  } else {
    DB.guests.push({ id: genId('G'), name, phone, email, idType, idNum, nationality, address });
    showToast('Guest added!');
    addActivity(`New guest ${name} registered.`, 'green');
  }

  saveToStorage();
  closeModal('guest-modal');
  clearGuestForm();
  renderGuests();
}

function editGuest(id) {
  const g = DB.guests.find(g => g.id === id);
  document.getElementById('guest-edit-id').value = g.id;
  document.getElementById('guest-name').value = g.name;
  document.getElementById('guest-phone').value = g.phone;
  document.getElementById('guest-email').value = g.email || '';
  document.getElementById('guest-idtype').value = g.idType || 'Aadhaar';
  document.getElementById('guest-idnum').value = g.idNum || '';
  document.getElementById('guest-nationality').value = g.nationality || 'Indian';
  document.getElementById('guest-address').value = g.address || '';
  openModal('guest-modal');
}

function deleteGuest(id) {
  if (!confirm('Delete this guest?')) return;
  DB.guests = DB.guests.filter(g => g.id !== id);
  saveToStorage(); renderGuests();
  showToast('Guest deleted.');
}

function clearGuestForm() {
  ['guest-edit-id','guest-name','guest-phone','guest-email','guest-idnum','guest-nationality','guest-address'].forEach(id => document.getElementById(id).value = '');
}

// ============================================================
// CHECK-IN / CHECK-OUT
// ============================================================
function renderCheckin() {
  // Check-in select (Reserved bookings)
  const reserved = DB.bookings.filter(b => b.status === 'Reserved');
  const ciSel = document.getElementById('checkin-booking-select');
  ciSel.innerHTML = reserved.length
    ? reserved.map(b => `<option value="${b.id}">${b.id} — ${b.guestName} (Room ${b.roomNumber})</option>`).join('')
    : '<option value="">No reserved bookings</option>';
  updateCheckinInfo();

  // Check-out select (Checked-in bookings)
  const checkedIn = DB.bookings.filter(b => b.status === 'Checked-In');
  const coSel = document.getElementById('checkout-booking-select');
  coSel.innerHTML = checkedIn.length
    ? checkedIn.map(b => `<option value="${b.id}">${b.id} — ${b.guestName} (Room ${b.roomNumber})</option>`).join('')
    : '<option value="">No checked-in guests</option>';
  updateCheckoutInfo();

  ciSel.onchange = updateCheckinInfo;
  coSel.onchange = updateCheckoutInfo;

  // Currently checked-in table
  const tbody = document.getElementById('checkedin-table');
  tbody.innerHTML = checkedIn.length ? checkedIn.map(b => {
    const days = Math.ceil((new Date() - new Date(b.checkIn)) / 86400000);
    return `<tr>
      <td>${b.guestName}</td>
      <td>Room ${b.roomNumber} (${b.roomType})</td>
      <td>${b.checkIn}</td>
      <td>${b.checkOut}</td>
      <td>${days} day(s)</td>
      <td>₹${b.amount.toLocaleString('en-IN')}</td>
    </tr>`;
  }).join('') : '<tr><td colspan="6" class="empty-msg">No guests currently checked in.</td></tr>';
}

function updateCheckinInfo() {
  const sel = document.getElementById('checkin-booking-select');
  const id = sel.value;
  const box = document.getElementById('checkin-info');
  if (!id) { box.innerHTML = 'Select a booking to see details.'; return; }
  const b = DB.bookings.find(b => b.id === id);
  if (!b) return;
  box.innerHTML = `<strong>${b.guestName}</strong> | Room ${b.roomNumber} (${b.roomType})<br>
    Check-In: ${b.checkIn} | Check-Out: ${b.checkOut}<br>
    Nights: ${b.nights} | Amount: <strong style="color:var(--gold)">₹${b.amount.toLocaleString('en-IN')}</strong>`;
}

function updateCheckoutInfo() {
  const sel = document.getElementById('checkout-booking-select');
  const id = sel.value;
  const box = document.getElementById('checkout-info');
  if (!id) { box.innerHTML = 'Select a booking to see details.'; return; }
  const b = DB.bookings.find(b => b.id === id);
  if (!b) return;
  const foodTotal = DB.foodOrders.filter(o => o.bookingId === b.id).reduce((s, o) => s + o.total, 0);
  box.innerHTML = `<strong>${b.guestName}</strong> | Room ${b.roomNumber}<br>
    Stay: ₹${b.amount.toLocaleString('en-IN')} | Food: ₹${foodTotal.toLocaleString('en-IN')}<br>
    <strong style="color:var(--gold)">Total Due: ₹${(b.amount + foodTotal).toLocaleString('en-IN')}</strong>`;
}

function performCheckin() {
  const id = document.getElementById('checkin-booking-select').value;
  if (!id) return showToast('Select a booking first.', 'error');
  const b = DB.bookings.find(b => b.id === id);
  b.status = 'Checked-In';
  b.actualCheckin = new Date().toISOString();
  const room = DB.rooms.find(r => r.id === b.roomId);
  if (room) room.status = 'Occupied';
  saveToStorage(); renderCheckin(); renderDashboard();
  addActivity(`${b.guestName} checked into Room ${b.roomNumber}.`, 'green');
  showToast(`${b.guestName} checked in to Room ${b.roomNumber}!`);
}

function performCheckout() {
  const id = document.getElementById('checkout-booking-select').value;
  if (!id) return showToast('Select a booking first.', 'error');
  const b = DB.bookings.find(b => b.id === id);
  b.status = 'Checked-Out';
  b.actualCheckout = new Date().toISOString();
  const room = DB.rooms.find(r => r.id === b.roomId);
  if (room) room.status = 'Available';

  // Generate invoice
  const foodOrders = DB.foodOrders.filter(o => o.bookingId === b.id);
  const foodTotal = foodOrders.reduce((s, o) => s + o.total, 0);
  const invoice = {
    id: 'INV' + String(DB.invoices.length + 1).padStart(4, '0'),
    bookingId: b.id, guestName: b.guestName,
    roomNumber: b.roomNumber, roomType: b.roomType,
    nights: b.nights, roomAmount: b.amount, foodAmount: foodTotal,
    total: b.amount + foodTotal, status: 'Pending',
    createdAt: Date.now(), gstPercent: 18
  };
  DB.invoices.push(invoice);

  saveToStorage(); renderCheckin(); renderDashboard(); renderBills();
  addActivity(`${b.guestName} checked out from Room ${b.roomNumber}. Invoice ${invoice.id} generated.`, 'red');
  showToast(`Check-out done! Invoice ${invoice.id} generated.`);
}

// ============================================================
// BILLING
// ============================================================
function renderBills() {
  const q = document.getElementById('bill-search').value.toLowerCase();
  const fs = document.getElementById('bill-filter').value;
  let invoices = DB.invoices.filter(i => {
    return (!fs || i.status === fs) && (!q || i.guestName.toLowerCase().includes(q) || i.id.toLowerCase().includes(q));
  }).sort((a,b) => b.createdAt - a.createdAt);

  document.getElementById('bills-table').innerHTML = invoices.length ? invoices.map(i => `
    <tr>
      <td><strong style="color:var(--gold)">${i.id}</strong></td>
      <td>${i.guestName}</td>
      <td>Room ${i.roomNumber}</td>
      <td>₹${i.roomAmount.toLocaleString('en-IN')}</td>
      <td>₹${i.foodAmount.toLocaleString('en-IN')}</td>
      <td><strong>₹${i.total.toLocaleString('en-IN')}</strong></td>
      <td>${statusPill(i.status)}</td>
      <td>
        <button class="btn-xs" onclick="openInvoice('${i.id}')">View</button>
        ${i.status === 'Pending' ? `<button class="btn-xs" onclick="currentInvoiceId='${i.id}';markPaid()">Pay</button>` : ''}
      </td>
    </tr>
  `).join('') : '<tr><td colspan="8" class="empty-msg">No invoices found.</td></tr>';
}

function openInvoice(id) {
  currentInvoiceId = id;
  const i = DB.invoices.find(inv => inv.id === id);
  const gst = Math.round(i.total * 0.18);
  const grandTotal = i.total + gst;
  document.getElementById('invoice-body').innerHTML = `
    <div class="invoice-print">
      <div class="invoice-header">
        <div>
          <div class="invoice-title">GrandVista Hotel</div>
          <div style="font-size:12px;color:var(--text-muted)">123 MG Road, New Delhi | GST: 07AAACH7409R1ZZ</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:20px;font-weight:700;color:var(--gold)">${i.id}</div>
          <div style="font-size:12px;color:var(--text-muted)">${new Date(i.createdAt).toLocaleDateString('en-IN')}</div>
          <div style="margin-top:4px">${statusPill(i.status)}</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;font-size:13px">
        <div>
          <div style="font-size:10px;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px">Bill To</div>
          <div style="font-weight:600">${i.guestName}</div>
          <div style="color:var(--text-secondary)">Room ${i.roomNumber} (${i.roomType})</div>
        </div>
        <div>
          <div style="font-size:10px;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px">Stay Details</div>
          <div style="color:var(--text-secondary)">Nights: ${i.nights}</div>
        </div>
      </div>
      <table class="invoice-table">
        <thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
        <tbody>
          <tr><td>Room Charges (${i.nights} nights × ₹${(i.roomAmount/i.nights).toLocaleString('en-IN')})</td><td style="text-align:right">₹${i.roomAmount.toLocaleString('en-IN')}</td></tr>
          <tr><td>Food & Beverage</td><td style="text-align:right">₹${i.foodAmount.toLocaleString('en-IN')}</td></tr>
          <tr><td>GST (18%)</td><td style="text-align:right">₹${gst.toLocaleString('en-IN')}</td></tr>
        </tbody>
      </table>
      <div class="invoice-total">Grand Total: ₹${grandTotal.toLocaleString('en-IN')}</div>
    </div>
  `;
  openModal('invoice-modal');
}

function markPaid() {
  if (!currentInvoiceId) return;
  const i = DB.invoices.find(inv => inv.id === currentInvoiceId);
  i.status = 'Paid';
  saveToStorage(); renderBills(); renderDashboard();
  closeModal('invoice-modal');
  addActivity(`Invoice ${i.id} marked as paid. ₹${i.total.toLocaleString('en-IN')} collected.`, 'green');
  showToast(`Invoice ${i.id} marked as Paid!`);
}

function viewInvoice(bookingId) {
  const inv = DB.invoices.find(i => i.bookingId === bookingId);
  if (inv) openInvoice(inv.id);
  else showToast('Invoice not found.', 'error');
}

// ============================================================
// RESTAURANT
// ============================================================
function renderRestaurant() {
  // Menu grid
  document.getElementById('menu-grid').innerHTML = MENU.map(m => `
    <div class="menu-item">
      <div class="menu-item-cat">${m.category}</div>
      <div class="menu-item-name">${m.name}</div>
      <div class="menu-item-price">₹${m.price}</div>
    </div>
  `).join('');

  // Populate food-room select
  const sel = document.getElementById('food-room');
  const checkedInRooms = DB.bookings.filter(b => b.status === 'Checked-In').map(b => b.roomNumber);
  sel.innerHTML = ['Restaurant Table', ...checkedInRooms.map(r => `Room ${r}`)].map(r => `<option>${r}</option>`).join('');

  // Active orders
  const orders = DB.foodOrders.slice(-10).reverse();
  document.getElementById('orders-list').innerHTML = orders.length ? orders.map(o => `
    <div class="order-card">
      <div class="order-card-header">
        <strong>${o.id}</strong>
        <span class="order-status ${o.status === 'Delivered' ? 'status-delivered' : 'status-pending'}">${o.status}</span>
      </div>
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:6px">${o.location} · ${new Date(o.createdAt).toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit'})}</div>
      <div style="font-size:12px">${o.items.map(i => i.name + ' ×' + i.qty).join(', ')}</div>
      <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center">
        <strong style="color:var(--gold)">₹${o.total}</strong>
        ${o.status === 'Pending' ? `<button class="btn-xs" onclick="deliverOrder('${o.id}')">Mark Delivered</button>` : ''}
      </div>
    </div>
  `).join('') : '<p style="color:var(--text-muted);font-size:13px">No orders yet.</p>';

  renderMenuSelectGrid();
}

function renderMenuSelectGrid() {
  selectedMenuItems = {};
  document.getElementById('menu-select-grid').innerHTML = MENU.map(m => `
    <div class="menu-select-item" id="msi-${m.id}" onclick="toggleMenuItem('${m.id}')">
      <span style="font-size:13px">+</span>
      <div>
        <div style="font-weight:600;font-size:12px">${m.name}</div>
        <div style="color:var(--gold);font-size:11px">₹${m.price}</div>
      </div>
    </div>
  `).join('');
  updateOrderTotal();
}

function toggleMenuItem(id) {
  const el = document.getElementById('msi-' + id);
  if (selectedMenuItems[id]) {
    delete selectedMenuItems[id];
    el.classList.remove('selected');
  } else {
    selectedMenuItems[id] = 1;
    el.classList.add('selected');
  }
  updateOrderTotal();
}

function updateOrderTotal() {
  const total = Object.keys(selectedMenuItems).reduce((s, id) => {
    const item = MENU.find(m => m.id === id);
    return s + (item ? item.price * selectedMenuItems[id] : 0);
  }, 0);
  document.getElementById('order-total-display').textContent = '₹' + total.toLocaleString('en-IN');
}

function placeOrder() {
  const keys = Object.keys(selectedMenuItems);
  if (!keys.length) return showToast('Select at least one item.', 'error');
  const location = document.getElementById('food-room').value;
  const items = keys.map(id => {
    const m = MENU.find(m => m.id === id);
    return { id, name: m.name, price: m.price, qty: selectedMenuItems[id] };
  });
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  // Find booking id for room orders
  const bookingId = (() => {
    const match = location.match(/Room (\d+)/);
    if (!match) return null;
    const b = DB.bookings.find(b => b.roomNumber === match[1] && b.status === 'Checked-In');
    return b ? b.id : null;
  })();

  const order = {
    id: 'FO' + String(DB.foodOrders.length + 1).padStart(3, '0'),
    bookingId, location, items, total, status: 'Pending',
    createdAt: Date.now()
  };
  DB.foodOrders.push(order);
  saveToStorage();
  closeModal('food-order-modal');
  renderRestaurant();
  addActivity(`Food order ${order.id} placed for ${location} — ₹${total}.`, 'gold');
  showToast(`Order ${order.id} placed!`);
}

function deliverOrder(id) {
  const o = DB.foodOrders.find(o => o.id === id);
  o.status = 'Delivered';
  saveToStorage(); renderRestaurant();
  showToast(`Order ${id} marked as delivered.`);
}

// ============================================================
// STAFF
// ============================================================
function renderStaff() {
  const deptColors = { 'Front Desk': 'var(--blue)', 'Housekeeping': 'var(--green)', 'Restaurant': 'var(--gold)', 'Security': 'var(--red)', 'Maintenance': 'var(--orange)', 'Management': '#a78bfa' };
  document.getElementById('staff-grid').innerHTML = DB.staff.length ? DB.staff.map(s => `
    <div class="staff-card">
      <div class="staff-dept-badge">${s.dept}</div>
      <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">
        <div class="user-avatar" style="background:${deptColors[s.dept]||'var(--gold)'}40;color:${deptColors[s.dept]||'var(--gold)'};border:1px solid ${deptColors[s.dept]||'var(--gold)'}50">${s.name[0]}</div>
        <div>
          <div style="font-weight:600;font-size:14px">${s.name}</div>
          <div style="font-size:12px;color:var(--text-secondary)">${s.role || ''}</div>
        </div>
      </div>
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:4px">📞 ${s.phone || 'N/A'}</div>
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:4px">🕐 ${s.shift}</div>
      <div style="font-size:13px;color:var(--gold-light);font-weight:600;margin-bottom:12px">₹${(s.salary || 0).toLocaleString('en-IN')}/mo</div>
      <div class="room-actions">
        <button class="btn-xs" onclick="editStaff('${s.id}')">Edit</button>
        <button class="btn-xs danger" onclick="deleteStaff('${s.id}')">Remove</button>
      </div>
    </div>
  `).join('') : '<p style="color:var(--text-muted);padding:20px">No staff records.</p>';
}

function saveStaff() {
  const id = document.getElementById('staff-edit-id').value;
  const name = document.getElementById('staff-name').value.trim();
  const dept = document.getElementById('staff-dept').value;
  const role = document.getElementById('staff-role').value.trim();
  const phone = document.getElementById('staff-phone').value.trim();
  const salary = parseInt(document.getElementById('staff-salary').value) || 0;
  const shift = document.getElementById('staff-shift').value;

  if (!name) return showToast('Staff name is required.', 'error');

  if (id) {
    const idx = DB.staff.findIndex(s => s.id === id);
    DB.staff[idx] = { ...DB.staff[idx], name, dept, role, phone, salary, shift };
    showToast('Staff updated!');
  } else {
    DB.staff.push({ id: genId('S'), name, dept, role, phone, salary, shift });
    showToast('Staff added!');
    addActivity(`${name} joined as ${dept}.`, 'blue');
  }

  saveToStorage();
  closeModal('staff-modal');
  clearStaffForm();
  renderStaff();
}

function editStaff(id) {
  const s = DB.staff.find(s => s.id === id);
  document.getElementById('staff-edit-id').value = s.id;
  document.getElementById('staff-name').value = s.name;
  document.getElementById('staff-dept').value = s.dept;
  document.getElementById('staff-role').value = s.role || '';
  document.getElementById('staff-phone').value = s.phone || '';
  document.getElementById('staff-salary').value = s.salary || '';
  document.getElementById('staff-shift').value = s.shift;
  openModal('staff-modal');
}

function deleteStaff(id) {
  if (!confirm('Remove this staff member?')) return;
  DB.staff = DB.staff.filter(s => s.id !== id);
  saveToStorage(); renderStaff();
  showToast('Staff removed.');
}

function clearStaffForm() {
  ['staff-edit-id','staff-name','staff-role','staff-phone','staff-salary'].forEach(id => document.getElementById(id).value = '');
}

// ============================================================
// REPORTS
// ============================================================
function renderReports() {
  const total = DB.rooms.length;
  const occupied = DB.rooms.filter(r => r.status === 'Occupied').length;
  const available = DB.rooms.filter(r => r.status === 'Available').length;
  const maintenance = DB.rooms.filter(r => r.status === 'Maintenance').length;
  const occ_rate = total ? Math.round((occupied / total) * 100) : 0;

  document.getElementById('report-occupancy').innerHTML = `
    <div class="report-stat-row"><span>Total Rooms</span><span class="report-stat-val">${total}</span></div>
    <div class="report-stat-row"><span>Occupied</span><span class="report-stat-val" style="color:var(--red)">${occupied}</span></div>
    <div class="report-stat-row"><span>Available</span><span class="report-stat-val" style="color:var(--green)">${available}</span></div>
    <div class="report-stat-row"><span>Maintenance</span><span class="report-stat-val" style="color:var(--orange)">${maintenance}</span></div>
    <div class="report-stat-row"><span>Occupancy Rate</span><span class="report-stat-val">${occ_rate}%</span></div>
    <div class="report-stat-row"><span>Total Guests</span><span class="report-stat-val">${DB.guests.length}</span></div>
  `;

  const totalRevenue = DB.invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
  const pending = DB.invoices.filter(i => i.status === 'Pending').reduce((s, i) => s + i.total, 0);
  const totalBookings = DB.bookings.length;
  const checkedOut = DB.bookings.filter(b => b.status === 'Checked-Out').length;

  document.getElementById('report-revenue').innerHTML = `
    <div class="report-stat-row"><span>Total Revenue (Paid)</span><span class="report-stat-val">₹${totalRevenue.toLocaleString('en-IN')}</span></div>
    <div class="report-stat-row"><span>Pending Dues</span><span class="report-stat-val" style="color:var(--orange)">₹${pending.toLocaleString('en-IN')}</span></div>
    <div class="report-stat-row"><span>Total Bookings</span><span class="report-stat-val">${totalBookings}</span></div>
    <div class="report-stat-row"><span>Completed Stays</span><span class="report-stat-val">${checkedOut}</span></div>
    <div class="report-stat-row"><span>Food Orders</span><span class="report-stat-val">${DB.foodOrders.length}</span></div>
    <div class="report-stat-row"><span>Staff Count</span><span class="report-stat-val">${DB.staff.length}</span></div>
  `;

  // Bar chart by room type
  const types = ['Standard', 'Deluxe', 'Suite', 'Presidential'];
  const maxCount = Math.max(...types.map(t => DB.bookings.filter(b => b.roomType === t).length), 1);
  document.getElementById('bar-chart').innerHTML = types.map(t => {
    const count = DB.bookings.filter(b => b.roomType === t).length;
    const height = Math.max(Math.round((count / maxCount) * 120), 4);
    return `<div class="bar-group">
      <div class="bar-val">${count}</div>
      <div class="bar" style="height:${height}px"></div>
      <div class="bar-label">${t}</div>
    </div>`;
  }).join('');

  // Booking history
  document.getElementById('report-bookings-table').innerHTML = DB.bookings.length
    ? DB.bookings.slice().reverse().map(b => `
      <tr>
        <td>${b.id}</td><td>${b.guestName}</td><td>Room ${b.roomNumber}</td>
        <td>${b.checkIn}</td><td>${b.checkOut}</td>
        <td>₹${b.amount.toLocaleString('en-IN')}</td>
        <td>${statusPill(b.status)}</td>
      </tr>
    `).join('')
    : '<tr><td colspan="7" class="empty-msg">No booking history yet.</td></tr>';
}

// ============================================================
// SETTINGS
// ============================================================
function saveSettings() {
  DB.settings.hotelName = document.getElementById('setting-name').value;
  DB.settings.address = document.getElementById('setting-address').value;
  DB.settings.phone = document.getElementById('setting-phone').value;
  DB.settings.email = document.getElementById('setting-email').value;
  DB.settings.gst = document.getElementById('setting-gst').value;
  saveToStorage();
  showToast('Settings saved!');
}

// ============================================================
// HELPERS
// ============================================================
function statusPill(status) {
  const map = {
    'Available': 'background:rgba(76,175,125,0.15);color:#4caf7d;border:1px solid rgba(76,175,125,0.3)',
    'Occupied': 'background:rgba(224,92,92,0.15);color:#e05c5c;border:1px solid rgba(224,92,92,0.3)',
    'Reserved': 'background:rgba(91,155,213,0.15);color:#5b9bd5;border:1px solid rgba(91,155,213,0.3)',
    'Maintenance': 'background:rgba(224,144,80,0.15);color:#e09050;border:1px solid rgba(224,144,80,0.3)',
    'Checked-In': 'background:rgba(76,175,125,0.15);color:#4caf7d;border:1px solid rgba(76,175,125,0.3)',
    'Checked-Out': 'background:rgba(139,139,139,0.15);color:#8a8fa8;border:1px solid rgba(139,139,139,0.3)',
    'Cancelled': 'background:rgba(224,92,92,0.15);color:#e05c5c;border:1px solid rgba(224,92,92,0.3)',
    'Paid': 'background:rgba(76,175,125,0.15);color:#4caf7d;border:1px solid rgba(76,175,125,0.3)',
    'Pending': 'background:rgba(224,144,80,0.15);color:#e09050;border:1px solid rgba(224,144,80,0.3)',
    'Delivered': 'background:rgba(76,175,125,0.15);color:#4caf7d;border:1px solid rgba(76,175,125,0.3)',
  };
  const style = map[status] || '';
  return `<span class="status-pill" style="${style}">${status}</span>`;
}

function addActivity(msg, type = 'gold') {
  const list = document.getElementById('activity-list');
  const colorMap = { gold: 'gold-dot', green: 'green-dot', blue: 'blue-dot', red: 'red-dot' };
  const item = document.createElement('div');
  item.className = 'activity-item';
  item.innerHTML = `<span class="activity-dot ${colorMap[type] || 'gold-dot'}"></span><span>${msg}</span>`;
  list.prepend(item);
  while (list.children.length > 8) list.removeChild(list.lastChild);
}

// Override openModal for booking to pre-populate rooms
const _origOpenModal = openModal;
document.addEventListener('click', (e) => {
  if (e.target.closest('[onclick="openModal(\'booking-modal\')"]')) {
    openBookingModal();
  }
});
