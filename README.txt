THE MODEST COLLECTIVE

Extract the ZIP into a writable folder. Install Node.js 24 if needed.
On Windows double-click Start-Windows.cmd. On macOS or Linux open a terminal
in the extracted folder and run node server.js.
Open http://127.0.0.1:3000/ in your browser. Keep the terminal open.
Stop the server with Ctrl+C. No npm install or separate database setup is needed.

store.sqlite is ready to use. database.js defines all five tables and
automatically creates a fresh database if the file is missing. Back up this
file before moving the project. It stores customer information locally.
The products and posts tables supply the shop, featured pieces and gallery.
Checkout saves orders and order_items together. Contact forms go to messages.
To view records, open store.sqlite in a SQLite viewer such as DB Browser for SQLite.

Opening public/index.html directly gives a preview only. It uses catalog.js
and does not save orders or messages. Google Maps needs an internet connection.
The five HTML files in public share style.css, Bootstrap 5.3.3 and app.js.
The clothing images are AI-generated. The store details and prices are examples.
This local demo uses cash on delivery. No payment processing or email is connected.
