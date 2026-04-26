import sqlite3
import csv
from datetime import datetime
import os

def load_programmes_timing():
    # Paths
    DB_PATH = os.path.join(os.path.dirname(__file__), 'data.db')
    CSV_PATH = os.path.join(os.path.dirname(__file__), 'programmes_timing.csv')

    # Safe date parser
    def parse_date(date_str):
        try:
            return datetime.strptime(date_str, "%d/%m/%y").date()
        except ValueError:
            return datetime(2026, 1, 1).date()  # default if invalid

    # Connect to DB
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("DELETE FROM programmes_timing")
    # Open CSV and insert
    with open(CSV_PATH, newline='') as csvfile:
        reader = csv.DictReader(csvfile)

        for row in reader:
            cur.execute("""
                INSERT INTO programmes_timing (
                    Programme_ID, Vehicle_Code, Platform_Name, PM_Owner, Project_Status,
                    Baseline_Start_Date, Baseline_Programme_Kickoff, Baseline_Concept_Alignment_Complete,
                    Baseline_Design_Readiness_Achieved, Baseline_Build_Preparation_Complete,
                    Baseline_Validation_Phase_Complete, Baseline_Production_Readiness_Review,
                    Baseline_Programme_Completion, Approved_Programme_Kickoff,
                    Approved_Concept_Alignment_Complete, Approved_Design_Readiness_Achieved,
                    Approved_Build_Preparation_Complete, Approved_Validation_Phase_Complete,
                    Approved_Production_Readiness_Review, Approved_Programme_Completion
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                row['Programme_ID'], row['Vehicle_Code'], row['Platform_Name'], row['PM_Owner'], row['Project_Status'],
                parse_date(row['Baseline_Start_Date']),
                parse_date(row['Baseline_Programme_Kickoff']),
                parse_date(row['Baseline_Concept_Alignment_Complete']),
                parse_date(row['Baseline_Design_Readiness_Achieved']),
                parse_date(row['Baseline_Build_Preparation_Complete']),
                parse_date(row['Baseline_Validation_Phase_Complete']),
                parse_date(row['Baseline_Production_Readiness_Review']),
                parse_date(row['Baseline_Programme_Completion']),
                parse_date(row['Approved_Programme_Kickoff']),
                parse_date(row['Approved_Concept_Alignment_Complete']),
                parse_date(row['Approved_Design_Readiness_Achieved']),
                parse_date(row['Approved_Build_Preparation_Complete']),
                parse_date(row['Approved_Validation_Phase_Complete']),
                parse_date(row['Approved_Production_Readiness_Review']),
                parse_date(row['Approved_Programme_Completion'])
            ))

    conn.commit()
    conn.close()
    print("CSV data loaded successfully!")



DB_PATH = 'data.db'
import sqlite3
import csv

# <-- update if needed


def load_waiting_list():
    CSV_PATH = 'waiting_list.csv'
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute("DELETE FROM waiting_list")

    # Read CSV (already normalized format)
    with open(CSV_PATH, newline='') as csvfile:
        reader = csv.DictReader(csvfile)

        for row in reader:
            try:
                year = int(row['year'])
                month = int(row['month'])
                region = row['region']
                customers = int(row['customers'])
            except (ValueError, KeyError):
                continue  # skip bad rows safely

            cur.execute("""
                INSERT INTO waiting_list (year, month, region, customers)
                VALUES (?, ?, ?, ?)
            """, (year, month, region, customers))

    conn.commit()
    conn.close()

    print(" Waiting list data loaded successfully!")



def load_weekly_waiting_list():
    
    DB_PATH = "data.db"  
    CSV_PATH = "weekly_waiting_list.csv"  
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("DELETE FROM weekly_waiting_list")
    # Open the CSV and insert rows
    with open(CSV_PATH, newline='') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            year = int(row['year'])
            week = int(row['week'])
            customers_per_week = int(row['customers_per_week'])
            cumulative_total = int(row['cumulative_total'])

            cur.execute("""
                INSERT INTO weekly_waiting_list (year, week, customers_per_week, cumulative_total)
                VALUES (?, ?, ?, ?)
            """, (year, week, customers_per_week, cumulative_total))

    conn.commit()
    conn.close()
    print("Weekly waiting list loaded successfully!")



from datetime import datetime



def parse_date(date_str):
    """Parse date or default to 01/01/2026 if invalid."""
    try:
        return datetime.strptime(date_str, "%d/%m/%y").date()
    except ValueError:
        return datetime(2026, 1, 1).date()

def load_feature_readiness():
    CSV_PATH = "feature_readiness.csv"
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("DELETE FROM feature_readiness")

    # Open CSV and insert rows
    with open(CSV_PATH, newline='') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            cur.execute("""
            INSERT INTO feature_readiness (
                programme_name,
                vehicle_code,
                platform_name,
                domain,
                milestone_baseline_status,
                milestone_status,
                assessment_date,
                target_milestone_date,
                readiness_summary
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                row['Programme_Name'],
                row['Vehicle_Code'],
                row['Platform_Name'],
                row['Domain'],
                row['Milestone_Baseline_Status'],
                row['Milestone_Status'],
                parse_date(row['Assessment_Date']),
                parse_date(row['Target_Milestone_Date']),
                row['Readiness_Summary']
            ))

    conn.commit()
    conn.close()
    print("Feature Readiness data loaded successfully.")




def load_supplier_readiness():
    CSV_PATH = "supplier_readiness.csv"
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute("DELETE FROM supplier_readiness")
    
    

    # Load CSV
    with open(CSV_PATH, newline='') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            cur.execute("""
            INSERT INTO supplier_readiness (
                programme_id,
                vehicle_code,
                platform_name,
                supplier_code,
                part_number,
                approver_name,
                approver_role,
                psw_status,
                psw_target_date,
                psw_actual_date,
                psw_variance_days,
                programme_phase
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                row['Programme_ID'],
                row['Vehicle_Code'],
                row['Platform_Name'],
                row['Supplier_Code'],
                row['Part_Number'],
                row['Approver_Name'],
                row['Approver_Role'],
                row['PSW_Status'],
                parse_date(row['PSW_Target_Date']),
                parse_date(row['PSW_Actual_Date']),
                int(row['PSW_Variance_Days']),
                row['Programme_Phase']
            ))

    conn.commit()
    conn.close()
    print("Supplier Readiness data loaded successfully.")




def load_quality_wcpa():
    CSV_PATH = "quality_wcpa.csv" 
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    
    cur.execute("DELETE FROM quality_wcpa")

    with open(CSV_PATH, newline='', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        rows = [
            (
                row['Programme_ID'],
                row['Vehicle_Code'],
                row['Platform_Name'],
                row['Programme_Phase'],
                row['Assignee'],
                row['Process_Owner'],
                row['Component'],
                row['Concern'],
                row['Comment'],
                int(row['Score'])
            )
            for row in reader
        ]

    cur.executemany("""
        INSERT INTO quality_wcpa (
            programme_id, vehicle_code, platform_name, programme_phase,
            assignee, process_owner, component, concern, comment, score
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, rows)

    conn.commit()
    conn.close()
    print(f"{len(rows)} rows loaded into quality_wcpa")





def load_weekly_data():
    CSV_PATH = "weekly_forecast.csv" 
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("DELETE FROM weekly_data")
    with open(CSV_PATH, newline='', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        rows = [
            (
                int(row['Year']),
                row['Week'],             # keep as 'wk 1', 'wk 2', etc.
                row['Actual'],           # keep % as string
                row['Forecast']          # keep % as string
            )
            for row in reader
        ]

    cur.executemany("""
        INSERT INTO weekly_data (year, week, actual, forecast)
        VALUES (?, ?, ?, ?)
    """, rows)

    conn.commit()
    conn.close()
    print(f"{len(rows)} rows loaded into weekly_data")


 

def load_build_phase_data():
    CSV_PATH = "build_phase.csv"    
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("DELETE FROM build_phase_data")
    with open(CSV_PATH, newline='', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        rows = [
            (
                row['Build phase'],     # phase as text
                float(row['Target']),   # target as float
                float(row['Actual'])    # actual as float
            )
            for row in reader
        ]

    cur.executemany("""
        INSERT INTO build_phase_data (phase, target, actual)
        VALUES (?, ?, ?)
    """, rows)

    conn.commit()
    conn.close()
    print(f"{len(rows)} rows loaded into build_phase_data")

if __name__ == "__main__":
    load_weekly_data()
    load_build_phase_data()
    load_feature_readiness()
    load_programmes_timing()
    load_quality_wcpa()
    load_waiting_list()
    load_weekly_waiting_list()
    load_supplier_readiness()
   

