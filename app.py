DB_PATH = "backend/db/data.db"

from flask import Flask, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

# ---------------------------
# DB CONNECTION
# ---------------------------
def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# ---------------------------
# READINESS NORMALIZER
# ---------------------------
def normalize_readiness(value):
    if value is None:
        return "Not Ready"

    value = value.upper()

    if value in ["READY", "COMPLETE", "DONE"]:
        return "Ready"
    elif value in ["PARTIAL", "IN_PROGRESS", "ONGOING"]:
        return "Partial"
    else:
        return "Not Ready"


# ---------------------------
# SUPPLIER RISK ENGINE
# ---------------------------
def compute_supplier_risk(variances):
    if not variances:
        return "Approved"

    max_delay = max(variances)

    if max_delay > 10:
        return "At Risk"
    elif max_delay > 0:
        return "Pending"
    else:
        return "Approved"


# ---------------------------
# FEATURE READINESS MAP
# (FIXED: uses vehicle_code, NOT programme_id)
# ---------------------------
def get_feature_map():
    conn = get_db_connection()

    rows = conn.execute("""
        SELECT vehicle_code, milestone_status
        FROM feature_readiness
    """).fetchall()

    conn.close()

    return {
        row["vehicle_code"]: row["milestone_status"]
        for row in rows
    }


# ---------------------------
# SUPPLIER READINESS MAP
# ---------------------------
def get_supplier_map():
    conn = get_db_connection()

    rows = conn.execute("""
        SELECT programme_id, psw_variance_days
        FROM supplier_readiness
    """).fetchall()

    conn.close()

    supplier = {}

    for row in rows:
        pid = row["programme_id"]
        variance = row["psw_variance_days"] or 0

        if pid not in supplier:
            supplier[pid] = []

        supplier[pid].append(variance)

    return supplier


# ---------------------------
# CONCERNS MAP
# ---------------------------
def get_concerns_map():
    conn = get_db_connection()

    rows = conn.execute("""
        SELECT programme_id, concern, comment, score
        FROM quality_wcpa
    """).fetchall()

    conn.close()

    concerns = {}

    for row in rows:
        pid = row["programme_id"]

        if pid not in concerns:
            concerns[pid] = []

        concerns[pid].append({
            "concern": row["concern"],
            "comment": row["comment"],
            "score": row["score"]
        })

    return concerns


# ---------------------------
# MAIN API
# ---------------------------
@app.route("/api/projects")
def get_projects():
    conn = get_db_connection()

    programmes = conn.execute("""
        SELECT 
            Programme_ID,
            Vehicle_Code,
            Platform_Name,
            PM_Owner,
            Project_Status,
            Baseline_Programme_Completion
        FROM programmes_timing
    """).fetchall()

    conn.close()

    # Load supporting datasets
    feature_map = get_feature_map()
    supplier_map = get_supplier_map()
    concerns_map = get_concerns_map()

    result = []

    for row in programmes:

        programme_id = row["Programme_ID"]
        vehicle = row["Vehicle_Code"]

        # ---------------------------
        # FEATURE READINESS (BY VEHICLE)
        # ---------------------------
        raw_readiness = feature_map.get(vehicle)
        readiness = normalize_readiness(raw_readiness)

        # ---------------------------
        # SUPPLIER RISK (BY PROGRAMME)
        # ---------------------------
        variances = supplier_map.get(programme_id, [])
        supplierRisk = compute_supplier_risk(variances)

        # ---------------------------
        # CONCERNS
        # ---------------------------
        concerns = concerns_map.get(programme_id, [])

        # ---------------------------
        # FINAL OUTPUT
        # ---------------------------
        result.append({
            "id": programme_id,   # stable unique key for React
            "name": vehicle,
            "platform": row["Platform_Name"],
            "projectStatus": row["Project_Status"],
            "milestoneDate": row["Baseline_Programme_Completion"],
            "pmOwner": row["PM_Owner"],

            # intelligence layer
            "readiness": readiness,
            "supplierRisk": supplierRisk,
            "concerns": concerns
        })

    return jsonify(result)


# ---------------------------
# RUN SERVER
# ---------------------------
if __name__ == "__main__":
    app.run(debug=True)