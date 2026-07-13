const slotData = [
  { time: '6:00 AM', period: 'morning', price: 500 }, { time: '7:30 AM', period: 'morning', price: 500 },
  { time: '9:00 AM', period: 'morning', price: 600 }, { time: '10:30 AM', period: 'morning', price: 600 },
  { time: '12:00 PM', period: 'afternoon', price: 650 }, { time: '1:30 PM', period: 'afternoon', price: 650 },
  { time: '3:00 PM', period: 'afternoon', price: 700 }, { time: '4:30 PM', period: 'afternoon', price: 700 },
  { time: '5:30 PM', period: 'evening', price: 850 }, { time: '6:30 PM', period: 'evening', price: 850 },
  { time: '7:30 PM', period: 'evening', price: 850 }, { time: '8:30 PM', period: 'evening', price: 750 },
  { time: '9:30 PM', period: 'evening', price: 650 }, { time: '10:00 PM', period: 'evening', price: 550 }
];

const state = { date: 'Today, Jul 13', filter: 'all', duration: 60, expanded: false, selected: null };
const slotGrid = document.querySelector('#slot-grid');
const bookingDialog = document.querySelector('#booking-dialog');
const joinDialog = document.querySelector('#join-dialog');

function adjustedPrice(base) { return Math.round(base * (state.duration / 60)); }
function formatPeso(amount) { return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(amount); }

function renderSlots() {
  const filtered = slotData.filter(slot => state.filter === 'all' || slot.period === state.filter);
  slotGrid.innerHTML = filtered.map((slot, index) => `
    <button class="slot ${!state.expanded && index >= 8 ? 'hidden-slot' : ''}" data-time="${slot.time}" data-price="${slot.price}">
      <span><b>${slot.time}</b><small>1–2 courts left</small></span><strong>${formatPeso(adjustedPrice(slot.price))}</strong>
    </button>`).join('');
  document.querySelector('#show-more').hidden = filtered.length <= 8;
  slotGrid.querySelectorAll('.slot').forEach(button => button.addEventListener('click', () => openBooking(button.dataset.time, Number(button.dataset.price))));
}

function openBooking(time, basePrice) {
  state.selected = { time, price: adjustedPrice(basePrice) };
  document.querySelector('#modal-date').textContent = state.date;
  document.querySelector('#modal-time').textContent = time;
  document.querySelector('#modal-duration').textContent = `${state.duration} min`;
  document.querySelector('#modal-price').textContent = formatPeso(state.selected.price);
  bookingDialog.querySelector('.booking-form-step').hidden = false;
  bookingDialog.querySelector('.success-step').hidden = true;
  bookingDialog.showModal();
}

document.querySelectorAll('.date-card').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.date-card').forEach(item => item.classList.remove('active'));
  button.classList.add('active'); state.date = button.dataset.date;
  document.querySelector('#chosen-date').textContent = state.date;
}));

document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => item.classList.remove('active'));
  button.classList.add('active'); state.filter = button.dataset.filter; state.expanded = false; renderSlots();
}));

document.querySelector('#duration-select').addEventListener('change', event => { state.duration = Number(event.target.value); renderSlots(); });
document.querySelector('#show-more').addEventListener('click', event => {
  state.expanded = !state.expanded; renderSlots();
  event.currentTarget.innerHTML = state.expanded ? 'Show fewer times <span>↑</span>' : 'Show all available times <span>↓</span>';
});

document.querySelector('#booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const firstName = new FormData(event.currentTarget).get('firstName');
  const reservation = { ...state.selected, date: state.date, duration: state.duration, firstName, confirmation: `FS-${Date.now().toString().slice(-6)}` };
  localStorage.setItem('fitSocietyReservation', JSON.stringify(reservation));
  document.querySelector('#success-copy').textContent = `${firstName}, your court is reserved for ${state.selected.time} on ${state.date}. Confirmation ${reservation.confirmation} has been saved.`;
  bookingDialog.querySelector('.booking-form-step').hidden = true;
  bookingDialog.querySelector('.success-step').hidden = false;
});

document.querySelectorAll('.dialog-close').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
document.querySelector('.dialog-done').addEventListener('click', () => bookingDialog.close());
[bookingDialog, joinDialog].forEach(dialog => dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); }));

document.querySelectorAll('[data-billing]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-billing]').forEach(item => item.classList.remove('active')); button.classList.add('active');
  const period = button.dataset.billing;
  document.querySelectorAll('.price b').forEach(price => price.textContent = Number(price.dataset[period]).toLocaleString('en-PH'));
}));

document.querySelectorAll('.plan-button').forEach(button => button.addEventListener('click', () => {
  document.querySelector('#selected-plan').textContent = `${button.dataset.plan}.`;
  joinDialog.querySelector('form').hidden = false; joinDialog.querySelector('.join-success').hidden = true; joinDialog.showModal();
}));

document.querySelector('#join-form').addEventListener('submit', event => {
  event.preventDefault(); event.currentTarget.hidden = true; joinDialog.querySelector('.join-success').hidden = false;
});

document.querySelectorAll('[data-login]').forEach(button => button.addEventListener('click', () => {
  const saved = localStorage.getItem('fitSocietyReservation');
  alert(saved ? `Welcome back! Your saved reservation is ${JSON.parse(saved).confirmation}.` : 'Member login will connect to your account portal.');
}));

const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');
menuToggle.addEventListener('click', () => { const open = mobileNav.classList.toggle('open'); menuToggle.setAttribute('aria-expanded', String(open)); });
mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { mobileNav.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); }));

document.querySelector('#newsletter-form').addEventListener('submit', event => {
  event.preventDefault(); document.querySelector('#newsletter-status').textContent = 'You’re in — see you in your inbox!'; event.currentTarget.reset();
});

renderSlots();
