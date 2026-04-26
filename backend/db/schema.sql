-- File: schema.sql

-- 1. Programmes Timing
CREATE TABLE programmes_timing (
    Programme_ID TEXT,
    Vehicle_Code TEXT,
    Platform_Name TEXT,
    PM_Owner TEXT,
    Project_Status TEXT,
    Baseline_Start_Date DATE,
    Baseline_Programme_Kickoff DATE,
    Baseline_Concept_Alignment_Complete DATE,
    Baseline_Design_Readiness_Achieved DATE,
    Baseline_Build_Preparation_Complete DATE,
    Baseline_Validation_Phase_Complete DATE,
    Baseline_Production_Readiness_Review DATE,
    Baseline_Programme_Completion DATE,
    Approved_Programme_Kickoff DATE,
    Approved_Concept_Alignment_Complete DATE,
    Approved_Design_Readiness_Achieved DATE,
    Approved_Build_Preparation_Complete DATE,
    Approved_Validation_Phase_Complete DATE,
    Approved_Production_Readiness_Review DATE,
    Approved_Programme_Completion DATE
);

-- 2. Waiting List (Monthly)
CREATE TABLE IF NOT EXISTS waiting_list (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year INTEGER,
    month INTEGER,
    region TEXT,
    customers INTEGER
);

-- 3. Weekly Waiting List
CREATE TABLE IF NOT EXISTS weekly_waiting_list (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year INTEGER,
    week INTEGER,
    customers_per_week INTEGER,
    cumulative_total INTEGER
);

-- 4. Feature Readiness
CREATE TABLE IF NOT EXISTS feature_readiness (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    programme_name TEXT,
    vehicle_code TEXT,
    platform_name TEXT,
    domain TEXT,
    milestone_baseline_status TEXT,
    milestone_status TEXT,
    assessment_date DATE,
    target_milestone_date DATE,
    readiness_summary TEXT
);

-- 5. Targets vs Actuals
CREATE TABLE IF NOT EXISTS targets_vs_actuals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year INTEGER,
    week INTEGER,
    target INTEGER,
    actual INTEGER
);