document.addEventListener('DOMContentLoaded', function () {
<<<<<<< HEAD
  // ==================== CONFIGURARE FIREBASE ====================
  const firebaseConfig = {
    apiKey: "AIzaSyBwjhv1kCjvOG4UuftHj0mBpjpYXzg2PsQ",
    authDomain: "mimeo-20d0d.firebaseapp.com",
    projectId: "mimeo-20d0d",
    storageBucket: "mimeo-20d0d.appspot.com",
    messagingSenderId: "897995974347",
    appId: "1:897995974347:web:35d179dc7b11bf2c22dd4e",
    measurementId: "G-Q4B7MYX6CV"
  };

  // Inițializare servicii Firebase
  const app = firebase.initializeApp(firebaseConfig);
  const db = firebase.firestore();
  const storage = firebase.storage();
  const analytics = firebase.analytics();

  // ==================== UTILITARE GENERALE ====================
  /**
   * Afișează o notificare temporară pe ecran
   * @param {string} message - Mesajul de afișat
   * @param {string} type - Tipul notificării ('success' sau 'error')
   */
=======
  const calendarContainer = document.getElementById('calendar-container');
  const dateInput = document.getElementById('booking-date');
  let calendar;

  // Funcție pentru afișarea notificărilor
>>>>>>> 3ec2fcee613558436bd63f0a1f454c739126848f
  function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  }

<<<<<<< HEAD
  // Debugging pentru imagini
  window.addEventListener('load', function () {
    const images = ['background.jpg', 'mime1.jpg', 'mime2.jpg', 'mime3.jpg', 'mime4.jpg', 'mime5.jpg', 'photo1.jpg', 'photo2.jpg', 'photo3.jpg', 'photo4.jpg', 'photo5.jpg'];
    images.forEach(img => {
      const image = new Image();
      image.src = `/images/${img}`;
      image.onerror = () => {
        console.error(`Eroare la încărcarea imaginii: ${img}`);
        showNotification(`Imaginea ${img} nu a fost găsită!`, 'error');
      };
    });
  });

  // ==================== SISTEMUL DE REZERVĂRI ====================
  const bookingSystem = {
    calendarContainer: document.getElementById('calendar-container'),
    dateInput: document.getElementById('booking-date'),
    calendar: null,

    /**
     * Inițializează calendarul FullCalendar
     */
    initCalendar: function() {
      if (!this.calendarContainer || !this.calendarContainer.querySelector('#calendar')) {
        console.error('Elementul calendar nu a fost găsit!');
        showNotification('Eroare: Calendarul nu poate fi inițializat!', 'error');
        return;
      }

      this.calendar = new FullCalendar.Calendar(this.calendarContainer.querySelector('#calendar'), {
        initialView: 'dayGridMonth',
        locale: 'ro',
        height: 'auto',
        headerToolbar: {
          left: 'prev',
          center: 'title',
          right: 'next'
        },
        dayMaxEvents: true,
        events: this.fetchBookings.bind(this),
        dateClick: this.handleDateClick.bind(this)
      });

      this.calendar.render();
    },

    /**
     * Încarcă rezervările din Firestore și le transformă în evenimente calendar
     */
    fetchBookings: async function(fetchInfo, successCallback, failureCallback) {
      try {
        const querySnapshot = await db.collection('bookings').get();
        const bookings = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const dateCounts = {};

        bookings.forEach(booking => {
          if (booking.confirmed) {
            dateCounts[booking.date] = (dateCounts[booking.date] || 0) + 1;
          }
        });

        const events = Object.keys(dateCounts)
          .filter(date => dateCounts[date] >= 4)
          .map(date => ({
            start: date,
            display: 'background',
            className: 'fc-day-full',
            title: ''
          }));

        successCallback(events);
      } catch (err) {
        console.error('Eroare la încărcarea rezervărilor:', err);
        showNotification('Eroare la încărcarea calendarului', 'error');
        failureCallback(err);
      }
    },

    /**
     * Gestionează click-ul pe o dată în calendar
     */
    handleDateClick: async function(info) {
      const dateStr = info.dateStr;
      try {
        const querySnapshot = await db.collection('bookings')
          .where('date', '==', dateStr)
          .where('confirmed', '==', true)
          .get();
        const count = querySnapshot.size;

        if (count < 4) {
          this.dateInput.value = dateStr;
          this.calendarContainer.style.display = 'none';
        } else {
          showNotification('Data selectată este deja completă!', 'error');
        }
      } catch (err) {
        console.error('Eroare la verificarea datei:', err);
        showNotification('Eroare la selectarea datei', 'error');
      }
    },

    /**
     * Trimite o nouă rezervare
     */
    submitBooking: async function(event) {
      event.preventDefault();
      const form = event.target;
      const formData = new FormData(form);
      const bookingData = Object.fromEntries(formData.entries());

      if (!bookingData.phone || !bookingData.date) {
        showNotification('Completează toate câmpurile obligatorii!', 'error');
        return;
      }

      if (!/^\+[0-9]{10,12}$/.test(bookingData.phone)) {
        showNotification('Numărul de telefon trebuie să fie în formatul +40xxxxxxxxx!', 'error');
        return;
      }

      try {
        await db.collection('bookings').add({
          ...bookingData,
          id: Date.now(),
          confirmed: false,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        showNotification('Rezervare trimisă!', 'success');
        form.reset();
        if (this.calendar) this.calendar.refetchEvents();
      } catch (err) {
        console.error('Eroare la salvarea rezervării:', err);
        showNotification('Eroare la trimiterea rezervării', 'error');
      }
    },

    /**
     * Setează event listeners pentru sistemul de rezervări
     */
    setupEventListeners: function() {
      this.dateInput?.addEventListener('click', () => {
        if (this.calendarContainer.style.display === 'none' || !this.calendarContainer.style.display) {
          this.calendarContainer.style.display = 'block';
          if (!this.calendar) {
            this.initCalendar();
          } else {
            setTimeout(() => this.calendar.updateSize(), 0);
          }
        } else {
          this.calendarContainer.style.display = 'none';
        }
      });

      document.addEventListener('click', (event) => {
        if (!this.calendarContainer.contains(event.target) && event.target !== this.dateInput) {
          this.calendarContainer.style.display = 'none';
        }
      });

      document.querySelector('.booking-form')?.addEventListener('submit', this.submitBooking.bind(this));
    }
  };

  // ==================== SISTEMUL DE RECENZII ====================
  const reviewSystem = {
    /**
     * Încarcă recenzii din Firestore și le afișează
     */
    loadReviews: async function() {
      const reviewsContainer = document.getElementById('reviews-container');
      if (!reviewsContainer) return;

      try {
        const querySnapshot = await db.collection('reviews')
          .orderBy('date', 'desc')
          .get();

        reviewsContainer.innerHTML = '';

        if (querySnapshot.empty) {
          reviewsContainer.innerHTML = `
            ${this.createReviewCard('"Mimi Events a transformat nunta noastră într-un basm!"', 'Maria & Andrei').outerHTML}
            ${this.createReviewCard('"Petrecerea copiilor a fost un succes datorită Mimi Clown!"', 'Elena Popescu').outerHTML}
            ${this.createReviewCard('"Evenimentul corporate a fost memorabil!"', 'SC Global Solutions').outerHTML}
          `;
          this.initCarousels();
          return;
        }

        querySnapshot.forEach((doc) => {
          const review = doc.data();
          reviewsContainer.appendChild(this.createReviewCard(
            `"${review.text}"`,
            review.name || 'Anonim',
            review.imageUrl
          ));
        });

        const reviews = reviewsContainer.querySelectorAll('.review-card');
        reviews.forEach(review => {
          reviewsContainer.appendChild(review.cloneNode(true));
        });

        this.initCarousels();
      } catch (error) {
        console.error('Eroare la încărcarea recenziilor:', error);
        showNotification('Eroare la încărcarea recenziilor', 'error');
        reviewsContainer.innerHTML = '<p>Eroare la încărcarea recenziilor</p>';
      }
    },

    /**
     * Creează un element HTML pentru o recenzie
     */
    createReviewCard: function(text, author, imageUrl = '') {
      const card = document.createElement('div');
      card.className = 'review-card';
      card.innerHTML = `
        ${imageUrl ? `<img src="${imageUrl}" alt="Recenzie" class="review-image">` : ''}
        <p>${text}</p>
        <div class="author">— ${author}</div>
      `;
      return card;
    },

    /**
     * Trimite o nouă recenzie la Firestore
     */
    submitReview: async function(event) {
      event.preventDefault();
      const form = event.target;
      const formData = new FormData(form);
      const reviewData = Object.fromEntries(formData.entries());
      const imageFile = formData.get('image');

      if (!reviewData.phone || !reviewData.text) {
        showNotification('Completează toate câmpurile obligatorii!', 'error');
        return;
      }

      if (!/^\+[0-9]{10,12}$/.test(reviewData.phone)) {
        showNotification('Numărul de telefon trebuie să fie în formatul +40xxxxxxxxx!', 'error');
        return;
      }

      try {
        const querySnapshot = await db.collection('bookings')
          .where('phone', '==', reviewData.phone)
          .where('confirmed', '==', true)
          .get();
        const hasConfirmedBooking = !querySnapshot.empty;

        if (!hasConfirmedBooking) {
          showNotification('Doar clienții cu rezervare confirmată pot adăuga recenzii', 'error');
          return;
        }

        let imageUrl = '';
        if (imageFile && imageFile.size > 0) {
          const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
          if (!allowedTypes.includes(imageFile.type)) {
            showNotification('Sunt acceptate doar imagini JPEG, PNG sau GIF!', 'error');
            return;
          }
          if (imageFile.size > 5 * 1024 * 1024) {
            showNotification('Imaginea este prea mare (maxim 5MB)', 'error');
            return;
          }
          try {
            const storageRef = storage.ref(`reviews/${Date.now()}_${imageFile.name}`);
            await storageRef.put(imageFile);
            imageUrl = await storageRef.getDownloadURL();
          } catch (error) {
            console.error('Eroare la încărcarea imaginii:', error);
            showNotification('Eroare la încărcarea imaginii. Verificați configurația CORS a Firebase Storage.', 'error');
            return;
          }
        }

        await db.collection('reviews').add({
          phone: reviewData.phone,
          name: reviewData.name || 'Anonim',
          text: reviewData.text,
          imageUrl,
          date: firebase.firestore.FieldValue.serverTimestamp(),
          verified: true
        });

        showNotification('Recenzie adăugată!', 'success');
        form.reset();
        document.getElementById('review-form-container').style.display = 'none';
        this.loadReviews();
      } catch (error) {
        console.error('Eroare la adăugarea recenziei:', error);
        showNotification('Eroare la trimiterea recenziei', 'error');
      }
    },

    /**
     * Setează event listeners pentru sistemul de recenzii
     */
    setupEventListeners: function() {
      document.getElementById('add-review-btn')?.addEventListener('click', function() {
        const formContainer = document.getElementById('review-form-container');
        if (formContainer) {
          formContainer.style.display = formContainer.style.display === 'none' ? 'block' : 'none';
        }
      });

      document.getElementById('review-form')?.addEventListener('submit', this.submitReview.bind(this));
    },

    /**
     * Inițializează caruselul pentru recenzii
     */
    initCarousels: function() {
      const carousels = [
        { track: '.service-track', speed: 0.3 },
        { track: '.review-track', speed: 0.7 }
      ];

      carousels.forEach(carousel => {
        const track = document.querySelector(carousel.track);
        if (!track) return;

        let position = 0;
        const trackWidth = track.scrollWidth / 2;

        function animate() {
          if (track.parentElement.matches(':hover')) return;
          position -= carousel.speed;
          if (Math.abs(position) >= trackWidth) position = 0;
          track.style.transform = `translateX(${position}px)`;
          requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
      });
    }
  };

  // ==================== BUTON BACK TO TOP ====================
  const backToTopButton = document.getElementById('back-to-top');
  if (backToTopButton) {
    window.addEventListener('scroll', () => {
      backToTopButton.style.display = window.scrollY > 300 ? 'block' : 'none';
    });

    backToTopButton.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ==================== INITIALIZARE APLICATIE ====================
  bookingSystem.setupEventListeners();
  reviewSystem.setupEventListeners();
  reviewSystem.loadReviews();
=======
  // Inițializează calendarul FullCalendar
  function initCalendar() {
    if (!calendarContainer || !calendarContainer.querySelector('#calendar')) {
      console.error('Containerul sau elementul #calendar nu a fost găsit!');
      showNotification('Eroare: Calendarul nu poate fi inițializat!', 'error');
      return;
    }

    calendar = new FullCalendar.Calendar(calendarContainer.querySelector('#calendar'), {
      initialView: 'dayGridMonth',
      locale: 'ro',
      height: 'auto',
      headerToolbar: {
        left: 'prev',
        center: 'title',
        right: 'next'
      },
      dayMaxEvents: true,
      events: function (fetchInfo, successCallback, failureCallback) {
        try {
          const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
          const dateCounts = {};
          bookings.forEach(booking => {
            if (booking.confirmed) {
              dateCounts[booking.date] = (dateCounts[booking.date] || 0) + 1;
            }
          });

          const events = [];
          Object.keys(dateCounts).forEach(date => {
            if (dateCounts[date] >= 4) {
              events.push({
                start: date,
                display: 'background',
                className: 'fc-day-full',
                title: ''
              });
            }
          });

          successCallback(events);
        } catch (err) {
          console.error('Eroare la încărcarea evenimentelor:', err);
          showNotification(`Eroare la încărcarea calendarului: ${err.message}`, 'error');
          failureCallback(err);
        }
      },
      dateClick: function (info) {
        const dateStr = info.dateStr;
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const count = bookings.filter(b => b.date === dateStr && b.confirmed).length;
        if (count < 4) {
          dateInput.value = dateStr;
          calendarContainer.style.display = 'none';
        }
      }
    });

    calendar.render();
    window.calendar = calendar;
    console.log('Calendarul a fost inițializat cu succes.');
  }

  // Afișează/ascunde calendarul la clic pe inputul de dată
  dateInput.addEventListener('click', function () {
    if (calendarContainer.style.display === 'none' || !calendarContainer.style.display) {
      calendarContainer.style.display = 'block';
      if (!calendar) {
        initCalendar();
      } else {
        setTimeout(() => {
          calendar.updateSize();
        }, 0);
      }
    } else {
      calendarContainer.style.display = 'none';
    }
  });

  // Ascunde calendarul când se face clic în afara lui
  document.addEventListener('click', function (event) {
    if (!calendarContainer.contains(event.target) && event.target !== dateInput) {
      calendarContainer.style.display = 'none';
    }
  });

  // Trimite formularul de rezervare
  const form = document.querySelector('.booking-form');
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const eventType = document.getElementById('event_type').value;
    const date = dateInput.value;
    const details = document.getElementById('details').value;

    if (!phone || !date) {
      showNotification('Vă rugăm să completați toate câmpurile obligatorii!', 'error');
      return;
    }

    try {
      let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      const newBooking = {
        id: Date.now(),
        name,
        email,
        phone,
        event_type: eventType,
        date,
        details,
        confirmed: false
      };
      bookings.push(newBooking);
      localStorage.setItem('bookings', JSON.stringify(bookings));
      showNotification('Rezervare trimisă cu succes!', 'success');
      form.reset();
      if (calendar && typeof calendar.refetchEvents === 'function') {
        calendar.refetchEvents();
      }
    } catch (err) {
      console.error('Eroare la trimiterea formularului:', err);
      showNotification(`Eroare la trimiterea rezervării: ${err.message}`, 'error');
    }
  });

  // Butonul „Back to Top”
  const backToTopButton = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopButton.style.display = 'block';
    } else {
      backToTopButton.style.display = 'none';
    }
  });
  backToTopButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Animație carusele
  function initializeCarousels() {
    const carousels = [
      { track: '.type-track', speed: 0.5 },
      { track: '.service-track', speed: 0.3 },
      { track: '.review-track', speed: 0.7 }
    ];

    carousels.forEach(carousel => {
      const track = document.querySelector(carousel.track);
      if (!track) return;

      // Clonează elementele pentru derulare infinită
      const items = track.querySelectorAll('.type-card, .service-card, .review-card');
      items.forEach(item => {
        const clone = item.cloneNode(true);
        track.appendChild(clone);
      });

      let position = 0;
      const trackWidth = track.scrollWidth / 2; // Jumătate, din cauza clonării

      function animate() {
        if (track.parentElement.matches(':hover')) return;
        position -= carousel.speed;
        if (Math.abs(position) >= trackWidth) position = 0; // Resetare lină
        track.style.transform = `translateX(${position}px)`;
        requestAnimationFrame(animate); // Continuă animația
      }

      // Pornește animația și asigură persistența
      const animationFrame = requestAnimationFrame(animate);
      track.parentElement.addEventListener('mouseenter', () => cancelAnimationFrame(animationFrame));
      track.parentElement.addEventListener('mouseleave', () => requestAnimationFrame(animate));
    });
  }

  // Inițializează caruselele
  initializeCarousels();

  // Inițializează calendarul la încărcarea paginii
  initCalendar();
>>>>>>> 3ec2fcee613558436bd63f0a1f454c739126848f
});