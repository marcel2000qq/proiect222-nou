document.addEventListener('DOMContentLoaded', function () {
  const showNotification = window.showNotification || function(msg) { alert(msg); };

  const adminSystem = {
    secret: 'admin123',
    input: '',
    adminBtn: null,
    adminPanel: null,

    init: function() {
      this.adminBtn = document.createElement('a');
      this.adminBtn.id = 'admin-link';
      this.adminBtn.href = '#';
      this.adminBtn.className = 'btn';
      this.adminBtn.style.cssText = 'position: fixed; top: 2rem; right: 2rem; z-index: 9999; display: none;';
      this.adminBtn.textContent = 'Admin';
      document.body.appendChild(this.adminBtn);

      this.adminPanel = document.createElement('div');
      this.adminPanel.id = 'admin-bookings';
      this.adminPanel.className = 'admin-panel';
      document.body.appendChild(this.adminPanel);

      this.setupEventListeners();
    },

    setupEventListeners: function() {
      document.addEventListener('keydown', (e) => {
        this.input += e.key;
        if (this.input.length > this.secret.length) {
          this.input = this.input.slice(-this.secret.length);
        }
        if (this.input === this.secret) {
          this.adminBtn.style.display = 'block';
          this.adminBtn.onclick = (ev) => {
            ev.preventDefault();
            this.updateAdminPanel();
            this.adminPanel.style.display = 'block';
          };
        }
      });

      const adminTrigger = document.getElementById('admin-trigger');
      if (adminTrigger) {
        let tapCount = 0;
        let tapTimeout;
        adminTrigger.addEventListener('touchstart', (e) => {
          e.preventDefault();
          tapCount++;
          if (tapCount === 1) {
            tapTimeout = setTimeout(() => tapCount = 0, 500);
          }
          if (tapCount === 3) {
            tapCount = 0;
            clearTimeout(tapTimeout);
            const passwordContainer = document.getElementById('admin-password-container');
            passwordContainer.style.display = 'block';
            setTimeout(() => {
              passwordContainer.style.display = 'none';
              document.getElementById('admin-password').value = '';
            }, 10000);
          }
        });
      }

      window.checkAdminPassword = () => {
        const passwordInput = document.getElementById('admin-password');
        if (passwordInput.value === this.secret) {
          this.adminBtn.style.display = 'block';
          this.adminBtn.onclick = (ev) => {
            ev.preventDefault();
            this.updateAdminPanel();
            this.adminPanel.style.display = 'block';
          };
          document.getElementById('admin-password-container').style.display = 'none';
          passwordInput.value = '';
        } else {
          showNotification('Parolă incorectă!', 'error');
          passwordInput.value = '';
        }
      };
    },

    updateAdminPanel: function() {
      const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      
      this.adminPanel.innerHTML = `
        <h2>Rezervări</h2>
        <button class="close-btn">Închide</button>
        <div id="bookings-container"></div>
      `;

      const bookingsContainer = this.adminPanel.querySelector('#bookings-container');
      
      if (bookings.length === 0) {
        bookingsContainer.innerHTML = '<p>Nu există rezervări disponibile.</p>';
      } else {
        bookings.forEach(booking => {
          const bookingDiv = document.createElement('div');
          bookingDiv.className = 'booking-entry';
          bookingDiv.innerHTML = `
            <p><strong>ID:</strong> ${booking.id}</p>
            <p><strong>Nume:</strong> ${booking.name || 'N/A'}</p>
            <p><strong>Telefon:</strong> ${booking.phone}</p>
            <p><strong>Email:</strong> ${booking.email || 'N/A'}</p>
            <p><strong>Tip eveniment:</strong> ${booking.event_type || 'N/A'}</p>
            <p><strong>Data:</strong> ${booking.date}</p>
            <p><strong>Detalii:</strong> ${booking.details || 'N/A'}</p>
            <p><strong>Confirmat:</strong> ${booking.confirmed ? 'Da' : 'Nu'}</p>
            <div class="action-buttons">
              ${!booking.confirmed ? `<button class="confirm-btn" data-id="${booking.id}">Confirmă</button>` : ''}
              <button class="date-btn" data-id="${booking.id}">Schimbă data</button>
              <button class="delete-btn" data-id="${booking.id}">Șterge</button>
            </div>
          `;
          bookingsContainer.appendChild(bookingDiv);
        });

        const closeBtn = this.adminPanel.querySelector('.close-btn');
        closeBtn.addEventListener('click', () => {
          this.adminPanel.style.display = 'none';
        });

        this.adminPanel.querySelectorAll('.confirm-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
            const idx = bookings.findIndex(b => b.id === id);
            if (idx !== -1) {
              bookings[idx].confirmed = true;
              localStorage.setItem('bookings', JSON.stringify(bookings));
              showNotification('Rezervare confirmată!', 'success');
              this.updateAdminPanel();
            }
          });
        });

        this.adminPanel.querySelectorAll('.date-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const newDate = prompt('Introdu noua dată (YYYY-MM-DD):');
            if (newDate && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(newDate)) {
              const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
              const idx = bookings.findIndex(b => b.id === id);
              if (idx !== -1) {
                bookings[idx].date = newDate;
                localStorage.setItem('bookings', JSON.stringify(bookings));
                showNotification('Data actualizată!', 'success');
                this.updateAdminPanel();
              }
            } else {
              showNotification('Data introdusă nu este validă!', 'error');
            }
          });
        });

        this.adminPanel.querySelectorAll('.delete-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            if (confirm('Ești sigur că vrei să ștergi această rezervare?')) {
              const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
              const idx = bookings.findIndex(b => b.id === id);
              if (idx !== -1) {
                bookings.splice(idx, 1);
                localStorage.setItem('bookings', JSON.stringify(bookings));
                showNotification('Rezervare ștearsă!', 'success');
                this.updateAdminPanel();
              }
            }
          });
        });
      }
    }
  };

  adminSystem.init();
});