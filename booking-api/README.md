# Booking API

## Descriere
Acesta este un API pentru gestionarea rezervărilor, construit cu Node.js și Express, care utilizează MongoDB pentru stocarea datelor.

## Cerințe
- Node.js
- MongoDB

## Instalare
1. Clonați acest repository:
   ```
   git clone <repository-url>
   ```
2. Navigați în directorul proiectului:
   ```
   cd booking-api
   ```
3. Instalați dependențele:
   ```
   npm install
   ```
4. Configurați variabilele de mediu:
   - Creați un fișier `.env` în rădăcina proiectului și adăugați următoarea linie:
     ```
     MONGODB_URI=<your-mongodb-connection-string>
     ```

## Utilizare
1. Porniți serverul:
   ```
   npm start
   ```
2. Accesați API-ul la `http://localhost:3000/api/bookings`.

## Rute
- `GET /api/bookings` - Obține toate rezervările.
- `POST /api/bookings` - Adaugă o rezervare nouă.
- `PUT /api/bookings/:id/confirm` - Confirmă o rezervare.
- `PUT /api/bookings/:id/date` - Schimbă data unei rezervări.

## Contribuții
Contribuțiile sunt binevenite! Vă rugăm să deschideți un issue sau un pull request pentru a discuta despre modificări.

## Licență
Acest proiect este licențiat sub Licența MIT.