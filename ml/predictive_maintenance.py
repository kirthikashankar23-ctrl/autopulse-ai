"""
AI-Based Predictive Vehicle Maintenance Module
Calculates upcoming maintenance alerts and health scores from vehicle age and mileage.
"""
from datetime import datetime

def predict_maintenance(brand: str, model: str, year: int, km_driven: int) -> dict:
    current_year = datetime.now().year
    age = max(0, current_year - int(year))
    km = max(0, int(km_driven))

    alerts = []

    # Oil Change (every 10,000 km)
    oil_remaining = 10000 - (km % 10000)
    alerts.append({
        "component": "Engine Oil Change",
        "due_in_km": oil_remaining,
        "status": "Urgent" if oil_remaining <= 1500 else ("Upcoming" if oil_remaining <= 3500 else "Good"),
        "recommendation": "Replace engine oil and oil filter to maintain engine efficiency."
    })

    # Brake Inspection (every 15,000 km)
    brake_remaining = 15000 - (km % 15000)
    alerts.append({
        "component": "Brake Inspection",
        "due_in_km": brake_remaining,
        "status": "Urgent" if brake_remaining <= 2000 else ("Upcoming" if brake_remaining <= 4500 else "Good"),
        "recommendation": "Check brake pad thickness, discs, and brake fluid level."
    })

    # Battery Check (age-based)
    battery_status = "Urgent" if age >= 4 else ("Upcoming" if age == 3 else "Good")
    alerts.append({
        "component": "Battery Health Check",
        "due_in_km": max(0, 40000 - (km % 40000)),
        "status": battery_status,
        "recommendation": "Load-test battery cells and inspect terminals for corrosion."
    })

    # Tyre Replacement (every 45,000 km)
    tyre_remaining = 45000 - (km % 45000)
    alerts.append({
        "component": "Tyre Replacement / Rotation",
        "due_in_km": tyre_remaining,
        "status": "Urgent" if tyre_remaining <= 4000 else ("Upcoming" if tyre_remaining <= 10000 else "Good"),
        "recommendation": "Inspect tread depth and rotate tyres for even wear."
    })

    # General Servicing (every 20,000 km)
    general_remaining = 20000 - (km % 20000)
    alerts.append({
        "component": "General Servicing",
        "due_in_km": general_remaining,
        "status": "Urgent" if general_remaining <= 2500 else ("Upcoming" if general_remaining <= 6000 else "Good"),
        "recommendation": "Full multi-point inspection, air/cabin filter check, and fluid top-up."
    })

    health_score = max(45, 100 - (age * 3) - (km // 15000) * 4)

    return {
        "vehicle": f"{brand} {model} ({year})",
        "age_years": age,
        "kilometers_driven": km,
        "health_score": health_score,
        "alerts": alerts,
    }
