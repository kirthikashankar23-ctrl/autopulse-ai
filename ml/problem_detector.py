"""
AI-Based Vehicle Problem Detection Module
Uses rule-augmented keyword & feature scoring (easily replaceable with a trained CNN / NLP model).
"""

PROBLEM_KNOWLEDGE_BASE = [
    {
        "keywords": ["squeak", "grind", "brake", "stopping", "pedal soft"],
        "problem": "Worn Brake Pads / Brake Fluid Issue",
        "causes": "Brake pad thickness below 3mm, warped rotors, or air/moisture in brake lines.",
        "solutions": "Inspect brake pads and rotors immediately. Replace worn pads and bleed/flush brake fluid.",
        "severity": "High",
        "professional_required": True,
    },
    {
        "keywords": ["smoke", "overheat", "temperature", "coolant", "steam", "radiator"],
        "problem": "Engine Overheating / Cooling System Leak",
        "causes": "Low coolant level, stuck thermostat, radiator leak, or failing water pump.",
        "solutions": "Pull over safely and let the engine cool. Check coolant reservoir for leaks and tow to a service centre if overheating persists.",
        "severity": "High",
        "professional_required": True,
    },
    {
        "keywords": ["battery", "won't start", "clicking", "dim light", "crank"],
        "problem": "Weak Battery or Faulty Alternator",
        "causes": "Aged battery (3+ years), corroded terminals, or insufficient alternator charging output.",
        "solutions": "Test battery voltage (should be ~12.6V off, ~14.2V running). Clean terminals or replace battery.",
        "severity": "Medium",
        "professional_required": True,
    },
    {
        "keywords": ["vibration", "shake", "steering", "pulling", "uneven tyre"],
        "problem": "Wheel Misalignment or Unbalanced Tyres",
        "causes": "Pothole impact, uneven tyre wear, low tyre pressure, or worn tie-rod ends.",
        "solutions": "Check tyre pressure immediately and schedule wheel balancing and alignment.",
        "severity": "Medium",
        "professional_required": True,
    },
    {
        "keywords": ["oil", "leak", "puddle", "burning smell"],
        "problem": "Engine Oil Leak / Low Lubrication",
        "causes": "Worn valve cover gasket, loose drain plug, or degraded oil filter seal.",
        "solutions": "Check dipstick level. Top up with recommended grade oil temporarily and repair the leak promptly.",
        "severity": "High",
        "professional_required": True,
    },
]

def detect_problem(symptoms: str = "", image_filename: str = "") -> dict:
    text = f"{symptoms} {image_filename}".lower()
    best_match = None
    best_score = 0

    for item in PROBLEM_KNOWLEDGE_BASE:
        score = sum(1 for kw in item["keywords"] if kw in text)
        if score > best_score:
            best_score = score
            best_match = item

    if best_match:
        return {
            "detected_problem": best_match["problem"],
            "possible_causes": best_match["causes"],
            "suggested_solutions": best_match["solutions"],
            "severity": best_match["severity"],
            "professional_service_required": best_match["professional_required"],
            "confidence": min(0.96, 0.72 + best_score * 0.08),
        }

    return {
        "detected_problem": "General Inspection Recommended",
        "possible_causes": "Minor sensor drift, routine wear and tear, or unspecified mechanical noise.",
        "suggested_solutions": "Run an OBD-II diagnostic scan and perform a visual inspection at a nearby service centre.",
        "severity": "Low",
        "professional_service_required": False,
        "confidence": 0.65,
    }
