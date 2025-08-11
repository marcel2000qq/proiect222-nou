document.addEventListener('DOMContentLoaded', function () {
  // ==================== CONFIGURARE FIREBASE (doar pentru recenzii) ====================
  const firebaseConfig = {
    apiKey: "AIzaSyBwjhv1kCjvOG4UuftHj0mBpjpYXzg2PsQ",
    authDomain: "mimeo-20d0d.firebaseapp.com",
    projectId: "mimeo-20d0d",
    storageBucket: "mimeo-20d0d.appspot.com",
    messagingSenderId: "897995974347",
    appId: "1:897995974347:web:35d179dc7b11bf2c22dd4e",
    measurementId: "G-Q4B7MYX6CV"
  };

  // Inițializare servicii Firebase (doar pentru recenzii)
  const app = firebase.initializeApp(firebaseConfig);
  const db = firebase.firestore();
  const storage = firebase.storage();
  const analytics = firebase.analytics();

  // Expose Firebase services globally for admin.js
  window.firebaseServices = { app, db, storage, analytics };

  // ==================== UTILITARE GENERALE ====================
  /**
   * Afișează o notificare temporară pe ecran
   * @param {string} message - Mesajul de afișat
   * @param {string} type - Tipul notificării ('success' sau 'error')
   */
  function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  }

  // Expose showNotification globally for admin.js
  window.showNotification = showNotification;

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

  // ==================== SISTEMUL DE REZERVĂRI (LOCAL) ====================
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
     * Încarcă rezervările din localStorage
     */
    fetchBookings: async function(fetchInfo, successCallback, failureCallback) {
      try {
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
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
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const count = bookings.filter(b => b.date === dateStr && b.confirmed).length;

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
     * Trimite o nouă rezervare în localStorage
     */
    submitBooking: async function(event) {
      event.preventDefault();
      const form = event.target;
      const formData = new FormData(form);
      const bookingData = Object.fromEntries(formData.entries());

      if (!bookingData.phone || !bookingData.date) {
        showNotification('Completează toate câmpurile obligatorii!', 'error');
        console.error('Câmpuri lipsă:', bookingData);
        return;
      }

      if (!/^\+[0-9]{10,12}$/.test(bookingData.phone)) {
        showNotification('Numărul de telefon trebuie să fie în formatul +40xxxxxxxxx!', 'error');
        console.error('Format telefon invalid:', bookingData.phone);
        return;
      }

      try {
        const bookingId = Date.now().toString();
        console.log('Încerc să salvez rezervarea cu ID:', bookingId, 'Date:', bookingData);
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        bookings.push({
          ...bookingData,
          id: bookingId,
          confirmed: false,
          createdAt: new Date().toISOString()
        });
        localStorage.setItem('bookings', JSON.stringify(bookings));
        console.log('Rezervare salvată cu succes:', bookingId);
        showNotification('Rezervare trimisă!', 'success');
        form.reset();
        if (this.calendar) this.calendar.refetchEvents();
      } catch (err) {
        console.error('Eroare la salvarea rezervării:', err);
        showNotification('Eroare la trimiterea rezervării: ' + err.message, 'error');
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
     * Încarcă recenzii din Firestore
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
        } else {
          querySnapshot.forEach((doc) => {
            const review = doc.data();
            reviewsContainer.appendChild(this.createReviewCard(
              `"${review.text}"`,
              review.name || 'Anonim',
              review.imageUrl
            ));
          });
        }

        // Duplicarea elementelor pentru bucla infinită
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
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const hasConfirmedBooking = bookings.some(b => b.phone === reviewData.phone && b.confirmed);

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
     * Inițializează caruselul pentru recenzii și servicii cu loop infinit
     */
    initCarousels: function() {
      const carousels = [
        { track: '.service-track', speed: 0.3 },
        { track: '.review-track', speed: 0.7 }
      ];

      carousels.forEach(carousel => {
        const track = document.querySelector(carousel.track);
        if (!track) return;

        // Duplicarea elementelor pentru bucla infinită
        const items = track.querySelectorAll('.service-card, .review-card');
        items.forEach(item => {
          track.appendChild(item.cloneNode(true));
        });

        let position = 0;
        const trackWidth = track.scrollWidth / 2; // Împărțim la 2 deoarece conținutul este duplicat

        function animate() {
          if (track.parentElement.matches(':hover')) {
            requestAnimationFrame(animate);
            return;
          }
          position -= carousel.speed;
          if (Math.abs(position) >= trackWidth) {
            position = 0; // Resetăm poziția pentru loop infinit
          }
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

  // ==================== CARUSEL IMAGINI ====================
  if (!window.MDWNonce111) {
    window.MDWNonce111 = true;
    var selector = "[class^='mdw-curved-slider'], [class*=' mdw-curved-slider']",
        scene = [], renderer = [], options = [], time = [], camera = [], slideAmount = [],
        currentContainerHeight = [], previousContainerHeight = [], planes = [];
    function getWidth(gap) { return 1 + gap / 100; }
    function getPlaneWidth(el, camera) {
      var vFov = camera.fov * Math.PI / 180,
          height = 2 * Math.tan(vFov / 2) * camera.position.z,
          aspect = el.clientWidth / el.clientHeight,
          width = height * aspect;
      return el.clientWidth / width;
    }
    function init(e = 'none') {
      Array.from(document.querySelectorAll(selector)).forEach(function (el, index) {
        if (e == 'none') {
          currentContainerHeight[index] = previousContainerHeight[index] = el.clientHeight;
        } else {
          currentContainerHeight[index] = el.clientHeight;
          if (mobileHeightChange && currentContainerHeight[index] == previousContainerHeight[index]) return;
        }
        previousContainerHeight[index] = currentContainerHeight[index];
        var className = el.getAttribute('class'),
            classNameIndex = className.indexOf('mdw-curved-slider'),
            shortClass = className.substring(classNameIndex, className.indexOf(' ', classNameIndex)),
            values = shortClass.split('-');
        options[index] = {
          speed: 30,
          gap: 10,
          curve: 12,
          direction: -1
        };
        values.forEach(function (value, i) {
          if (value == 'speed' && values[i + 1] && !isNaN(values[i + 1])) {
            options[index].speed = values[i + 1];
          }
          if (value == 'gap' && values[i + 1] && !isNaN(values[i + 1])) {
            options[index].gap = values[i + 1];
          }
          if (value == 'curve' && values[i + 1] && !isNaN(values[i + 1])) {
            options[index].curve = values[i + 1];
          }
          if (value == 'reverse') { options[index].direction = 1; }
        });
        var images = [
          '/images/mime1.jpg',
          '/images/mime2.jpg',
          '/images/mime3.jpg',
          '/images/mime4.jpg',
          '/images/mime5.jpg'
        ];
        var allImages = [];
        for (let i = 0; i < 10; i++) {
          allImages = allImages.concat(images);
        }
        time[index] = 0;
        slideAmount[index] = images.length;
        scene[index] = new THREE.Scene();
        camera[index] = new THREE.PerspectiveCamera(75, el.clientWidth / el.clientHeight, 0.1, 20);
        camera[index].position.z = 2;
        renderer[index] = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer[index].setSize(el.clientWidth, el.clientHeight);
        renderer[index].setPixelRatio(window.devicePixelRatio);
        var previousCanvas = el.querySelector('canvas');
        if (previousCanvas) { el.removeChild(previousCanvas); }
        el.appendChild(renderer[index].domElement);
        var geometry = new THREE.PlaneGeometry(1, 1, 20, 20),
            planeSpace = getPlaneWidth(el, camera[index]) * getWidth(options[index].gap),
            totalImage = Math.ceil(el.clientWidth / planeSpace) + allImages.length,
            initialOffset = 0;
        planes[index] = [];
        allImages.forEach(function (image, i) {
          var loader = new THREE.TextureLoader();
          loader.load(
            image,
            function (texture) {
              var material = new THREE.ShaderMaterial({
                uniforms: {
                  tex: { value: texture },
                  curve: { value: options[index].curve }
                },
                vertexShader: `
                  uniform float curve;
                  varying vec2 vertexUV;
                  void main(){
                    vertexUV = uv;
                    vec3 newPosition = position;
                    float distanceFromCenter = abs(modelMatrix*vec4(position, 1.0)).x;
                    newPosition.y *= 1.0 + (curve/100.0)*pow(distanceFromCenter,2.0);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
                  }
                `,
                fragmentShader: `
                  uniform sampler2D tex;
                  varying vec2 vertexUV;
                  void main(){
                    gl_FragColor = texture2D(tex, vertexUV);
                  }
                `
              });
              planes[index][i] = new THREE.Mesh(geometry, material);
              planes[index][i].position.x = i * getWidth(options[index].gap) - (totalImage * getWidth(options[index].gap) / 2);
              scene[index].add(planes[index][i]);
            }
          );
        });
      });
    }
    init();
    var currentWidth,
        previousWidth = window.innerWidth,
        mobileHeightChange = false;
    function onResize() {
      currentWidth = window.innerWidth;
      mobileHeightChange = currentWidth < 768 && currentWidth == previousWidth;
      init('resize');
      previousWidth = currentWidth;
    }
    window.addEventListener('resize', function () {
      onResize();
      setTimeout(onResize, 100);
    });
    var previousTime = 0;
    function animate(currentTime) {
      var timePassed = currentTime - previousTime;
      Array.from(document.querySelectorAll(selector)).forEach(function (el, index) {
        time[index] += options[index].direction * timePassed * 0.00001 * options[index].speed;
        var offset = time[index] * getWidth(options[index].gap);
        scene[index].position.x = -offset;
        renderer[index].render(scene[index], camera[index]);
      });
      previousTime = currentTime;
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  // ==================== INITIALIZARE APLICATIE ====================
  bookingSystem.setupEventListeners();
  reviewSystem.setupEventListeners();
  reviewSystem.loadReviews();
});