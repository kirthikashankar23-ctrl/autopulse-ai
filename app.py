import os
from datetime import datetime, timedelta
from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename

from config import Config
from ml.problem_detector import detect_problem
from ml.predictive_maintenance import predict_maintenance

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

# In-memory fallback stores for instant zero-config demo (swap with MySQL in production)
SERVICE_CENTRES = [
    {
        "id": 1,
        "name": "AutoCare Pro Hub",
        "address": "42 Anna Salai, Teynampet, Chennai",
        "phone": "+91 98400 11223",
        "rating": 4.8,
        "working_hours": "08:00 AM - 08:00 PM",
        "services": ["General Service", "Brake Repair", "AC Repair", "Diagnostics"],
        "lat": 13.0418,
        "lng": 80.2496,
    },
    {
        "id": 2,
        "name": "SpeedFix Motors",
        "address": "18 OMR IT Expressway, Thoraipakkam, Chennai",
        "phone": "+91 98400 44556",
        "rating": 4.6,
        "working_hours": "09:00 AM - 07:30 PM",
        "services": ["Engine Tune-up", "Oil Change", "Battery Check", "Wheel Alignment"],
        "lat": 12.9388,
        "lng": 80.2330,
    },
    {
        "id": 3,
        "name": "Metro Auto Experts",
        "address": "95 Velachery Main Rd, Chennai",
        "phone": "+91 98400 77889",
        "rating": 4.5,
        "working_hours": "08:30 AM - 08:00 PM",
        "services": ["Suspension", "Denting & Painting", "Tyre Replacement", "EV Check"],
        "lat": 12.9756,
        "lng": 80.2207,
    },
]

HEALTH_RECORDS = [
    {
        "id": 101,
        "date": "2026-08-14",
        "centre": "AutoCare Pro Hub",
        "repair_details": "Periodic 30,000 km service & brake pad inspection",
        "replaced_parts": "Engine Oil (5W-30), Oil Filter, Air Filter",
        "inspection_summary": "All systems normal; front brake pads at 45%.",
        "cost": 6450,
    },
    {
        "id": 102,
        "date": "2026-02-10",
        "centre": "SpeedFix Motors",
        "repair_details": "Wheel alignment, balancing & battery load test",
        "replaced_parts": "Wiper Blades (Set)",
        "inspection_summary": "Battery voltage healthy at 12.6V; tyres rotated.",
        "cost": 2100,
    },
]

USERS = {
    "demo@autopulse.ai": {
        "name": "Demo User",
        "password_hash": generate_password_hash("demo123"),
        "role": "user",
    },
    "centre@autopulse.ai": {
        "name": "AutoCare Pro Hub",
        "password_hash": generate_password_hash("centre123"),
        "role": "service_centre",
    },
}

STATUS_STEPS = [
    "Vehicle received",
    "Inspection in progress",
    "Repair in progress",
    "Service completed",
    "Ready for delivery",
]

LIVE_TRACKING = {
    "step_index": 1,
    "status": STATUS_STEPS[1],
    "estimated_completion": (datetime.now() + timedelta(hours=3)).strftime("%Y-%m-%d %I:%M %p"),
    "lat": 13.0418,
    "lng": 80.2496,
    "gps_mode": "Simulated GPS Tracking",
}

# --- Page Routes ---
@app.route("/")
def index():
    return render_template("index.html")

@app.route("/login")
def login_page():
    return render_template("login.html")

@app.route("/register")
def register_page():
    return render_template("register.html")

@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html", user=session.get("user"))

# --- Auth API ---
@app.route("/api/register", methods=["POST"])
def api_register():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    name = data.get("name", "Vehicle Owner")
    role = data.get("role", "user")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400
    if email in USERS:
        return jsonify({"error": "Account already exists."}), 409

    USERS[email] = {
        "name": name,
        "password_hash": generate_password_hash(password),
        "role": role,
    }
    return jsonify({"message": "Registration successful!", "email": email, "role": role}), 201

@app.route("/api/login", methods=["POST"])
def api_login():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "user")

    user = USERS.get(email)
    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid email or password."}), 401
    if user["role"] != role:
        return jsonify({"error": f"Please use the {user['role']} login tab."}), 403

    session["user"] = {"email": email, "name": user["name"], "role": user["role"]}
    return jsonify({"message": "Login successful!", "user": session["user"]})

@app.route("/api/forgot-password", methods=["POST"])
def api_forgot_password():
    data = request.get_json() or {}
    return jsonify({"message": f"Password reset link sent to {data.get('email', 'your email')} (demo)."})

# --- Service Centres & Live Tracking API ---
@app.route("/api/service-centres", methods=["GET"])
def api_service_centres():
    return jsonify(SERVICE_CENTRES)

@app.route("/api/book-service", methods=["POST"])
def api_book_service():
    data = request.get_json() or {}
    LIVE_TRACKING["step_index"] = 0
    LIVE_TRACKING["status"] = STATUS_STEPS[0]
    LIVE_TRACKING["estimated_completion"] = (datetime.now() + timedelta(hours=4)).strftime("%Y-%m-%d %I:%M %p")
    return jsonify({"message": f"Booking confirmed at centre #{data.get('centre_id')}!", "tracking": LIVE_TRACKING})

@app.route("/api/live-tracking", methods=["GET"])
def api_live_tracking():
    return jsonify({**LIVE_TRACKING, "steps": STATUS_STEPS})

@app.route("/api/live-tracking/advance", methods=["POST"])
def api_advance_tracking():
    idx = (LIVE_TRACKING["step_index"] + 1) % len(STATUS_STEPS)
    LIVE_TRACKING["step_index"] = idx
    LIVE_TRACKING["status"] = STATUS_STEPS[idx]
    return jsonify({**LIVE_TRACKING, "steps": STATUS_STEPS})

# --- AI Modules API ---
@app.route("/api/detect-problem", methods=["POST"])
def api_detect_problem():
    symptoms = request.form.get("symptoms", "")
    filename = ""
    if "image" in request.files and request.files["image"].filename:
        f = request.files["image"]
        filename = secure_filename(f.filename)
        f.save(os.path.join(app.config["UPLOAD_FOLDER"], filename))
    result = detect_problem(symptoms, filename)
    return jsonify(result)

@app.route("/api/predict-maintenance", methods=["POST"])
def api_predict_maintenance():
    data = request.get_json() or {}
    result = predict_maintenance(
        brand=data.get("brand", "Hyundai"),
        model=data.get("model", "i20"),
        year=int(data.get("year", 2022)),
        km_driven=int(data.get("km_driven", 28500)),
    )
    return jsonify(result)

# --- Digital Health Record API ---
@app.route("/api/health-records", methods=["GET"])
def api_health_records():
    return jsonify(HEALTH_RECORDS)

if __name__ == "__main__":
    app.run(debug=True, port=5000)
