ConvertX - setup
1. Copy this whole folder to xampp/htdocs/ConvertX
2. Start Apache + MySQL in XAMPP
3. In phpMyAdmin run database/database.sql (skip if your tables already match)
4. Open config.php and set $port to your MySQL port (XAMPP default is 3306)
5. Open http://localhost/ConvertX/index.php

Folder layout
  css/style.css        light + dark design
  js/theme.js          theme toggle, toast, live exchange-rate service (every page)
  js/i18n.js           10-language picker (every page)
  js/pwa.js            install button, offline notices (every page)
  js/motion.js         scroll reveal, value fades, count-up numbers (every page)
  js/converter.js      unit + currency conversion, recent, all-units table, share
  js/voice.js          voice input/output (converter page)
  js/calculators.js    EMI, BMI, age, discount
  js/favorites.js      favorites page
  js/history.js        history page + CSV export + print
  js/home.js           live rate on the home page
  sw.js                service worker (offline support)
  manifest.webmanifest app name, colours, icons
  icons/               app icons
  .htaccess            serves the manifest correctly on Apache
  *.php                pages and database endpoints
  database/database.sql

Installing as an app (phone or computer)
- Works on http://localhost on the same computer (Chrome / Edge: look for the
  "Install app" button in the menu bar or the install icon in the address bar).
- A phone cannot install from http://192.168.x.x. Browsers only allow installing
  from https://. To use it on a phone, put the folder on a host that has https
  (any PHP + MySQL hosting) and open that address on the phone.
- iPhone/iPad: Safari > Share > Add to Home Screen.
- After changing files, bump VERSION in sw.js so devices refresh their saved copy.

Notes
- Live rates: open.er-api.com first, then frankfurter.dev. Tables are cached for 10 minutes; the
  Refresh button and each conversion fetch fresh rates. If neither service is reachable the app
  shows an offline estimate and says so.
- Voice input needs Chrome or Edge and http://localhost (or https).
- Animations switch off automatically if the device has "reduce motion" turned on.
- Offline: pages and unit conversion keep working. History saves made offline wait on the device
  and are sent when the connection returns. Favorites and the History page need the server.
