# The Modest Collective

A simple modest-clothing storefront demo for men's and women's clothing. The project uses HTML, CSS, Bootstrap 5.3.3 and browser-side JavaScript, with a small Node.js server and a local SQLite database.

## Requirements

- **Node.js 24 or newer** (recommended)
- A modern web browser
- A code editor such as Visual Studio Code (optional)

No XAMPP, PHP, Apache, MySQL, separate SQLite server, or `npm install` is required. The project uses Node.js's built-in `node:sqlite` module and has no third-party Node dependencies.

## Run locally on Windows

1. Download or clone this repository, then extract it if it was downloaded as a ZIP.
2. Install Node.js 24 or newer from <https://nodejs.org/>.
3. Open the project folder.
4. Double-click `Start-Windows.cmd`, **or** open a terminal in the project folder and run:

   ```bash
   node server.js
   ```

5. Open <http://127.0.0.1:3000/> in your browser.
6. Keep the terminal open while using the site. Press `Ctrl+C` in the terminal to stop the server.

Check your Node.js version with:

```bash
node -v
```

## Run locally on macOS or Linux

1. Install Node.js 24 or newer.
2. Open a terminal in the project folder.
3. Run:

   ```bash
   node server.js
   ```

4. Visit <http://127.0.0.1:3000/>.

## Project structure

```text
The-Modest-Collective/
├── server.js                 # Local HTTP server and API endpoints
├── database.js               # Creates/uses the SQLite database and database operations
├── Start-Windows.cmd         # Windows launcher
├── public/
│   ├── index.html            # Home page
│   ├── shop.html             # Shop and product catalogue
│   ├── gallery.html          # Gallery
│   ├── about.html            # About page
│   ├── contact.html          # Contact page
│   ├── app.js                # Cart, forms and API interactions
│   ├── catalog.js            # Example catalogue data used to seed the database / preview
│   ├── style.css             # Custom styles
│   ├── bootstrap.min.css     # Bootstrap stylesheet
│   └── images/               # Website images
└── store.sqlite              # Local SQLite database (created automatically if absent)
```

## Database

The SQLite database is stored in `store.sqlite` in the project root. `database.js` creates the tables and inserts the sample products and gallery posts when it initializes a new database.

The database contains:

- `products` — product catalogue
- `posts` — gallery/editorial posts
- `orders` — customer order details
- `order_items` — products, sizes and quantities in each order
- `messages` — contact form submissions

Orders and their order items are saved together. The server uses the product prices stored in the database when calculating an order total.

You can inspect the database with [DB Browser for SQLite](https://sqlitebrowser.org/). Stop the server before manually editing the database. Back up `store.sqlite` before moving the project or making database changes.

**Privacy:** `store.sqlite` can contain customer names, phone numbers, email addresses, delivery addresses, orders and contact messages. Do not commit a database containing real customer information to a public GitHub repository. The `.gitignore` file excludes the local database and its SQLite journal files. Each developer or deployment environment can create its own database on first run.

## Preview mode

You can open `public/index.html` directly in a browser for a visual preview. In this mode, the site reads the sample catalogue from `catalog.js`; checkout and contact forms are demonstrations only and do not save data.

For the full experience, run `node server.js` and open `http://127.0.0.1:3000/`.

## API routes

The local server provides these routes:

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/products` | Read products |
| GET | `/api/posts` | Read gallery posts |
| POST | `/api/orders` | Save an order and its items |
| POST | `/api/messages` | Save a contact message |

## GitHub

To upload the project:

1. Create a new repository on <https://github.com/>.
2. Do not initialize it with a README if you are uploading this existing project with its own README.
3. In the project folder, open a terminal and run:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

   Replace the remote URL with your repository's actual URL.

4. Refresh the GitHub repository page and check that the source files and `README.md` are visible.

The `.gitignore` file excludes the local SQLite database. Keep real customer data out of GitHub.

## Important deployment note

Pushing this project to GitHub stores and displays its source code; it does **not** run the Node.js server or make the complete application publicly accessible.

GitHub Pages only serves static files. It cannot run `server.js` or provide this project's SQLite-backed API. To publish the full working website online, you need a hosting service that supports a Node.js server and persistent storage for the SQLite database, or you need to adapt the backend and database to a hosting platform's supported services.

## Current demo limitations

- Checkout is cash-on-delivery demonstration logic; no online payment gateway is connected.
- Contact forms save messages to the local database; no email service is connected.
- Product names, prices and store content are sample data and should be replaced before real use.
- The Google Maps embed requires an internet connection.
- This project is a learning/demo storefront, not a production-ready e-commerce system.
