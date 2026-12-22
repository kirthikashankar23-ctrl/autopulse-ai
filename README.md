# AutoPulse AI — Smart Vehicle Service & Maintenance Platform

An AI-powered full-stack web application built with **HTML, CSS, JavaScript, Bootstrap 5, Python Flask, MySQL, Scikit-learn, Leaflet.js (OpenStreetMap), and Chart.js**.

## Folder Structure
```
autopulse_ai/
├── app.py                     # Main Flask server & REST API routes
├── config.py                  # Configuration & environment settings
├── requirements.txt           # Python dependencies
├── README.md                  # Setup & run guide
├── database/
│   ├── schema.sql             # MySQL database schema
│   └── seed.sql               # Sample data for demo
├── ml/
│   ├── problem_detector.py    # AI symptom & image-based fault classifier
│   └── predictive_maintenance.py # Predictive maintenance engine
├── templates/
│   ├── index.html             # Landing / preview page
│   ├── login.html             # Separate User & Service Centre login
│   ├── register.html          # Registration page
│   └── dashboard.html         # Main interactive dashboard (all 6 modules)
└── static/
    ├── css/style.css          # Custom styling & dark/light theme
    └── js/app.js              # Frontend interactivity, API calls, maps & charts
```

## How to Run Step by Step

### 1. Prerequisites
- Python 3.9+
- MySQL Server 8.0+ (or XAMPP/WAMP)

### 2. Set Up Virtual Environment & Install Dependencies
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Configure MySQL Database
1. Start MySQL Server.
2. Open MySQL Workbench or CLI and run:
   ```sql
   SOURCE database/schema.sql;
   SOURCE database/seed.sql;
   ```
3. Update `MYSQL_USER` and `MYSQL_PASSWORD` in `config.py` (or set them as environment variables).

### 4. Run the Flask Application
```bash
python app.py
```
Open your browser and visit `http://127.0.0.1:5000`.

## Static Deployment (Netlify)
Netlify serves static sites and cannot run a persistent Python Flask server directly. A Netlify-ready static build is included in `dist/` (configured via `netlify.toml`), mirroring the demo Flask API and AI modules client-side with `localStorage`:
- **Publish directory:** `dist`
- **Routes:** `/` (`index.html`), `/login` (`login.html`), `/register` (`register.html`), `/dashboard` (`dashboard.html`)
- **Demo accounts:** `demo@autopulse.ai` / `demo123` (Vehicle Owner), `centre@autopulse.ai` / `centre123` (Service Centre)

