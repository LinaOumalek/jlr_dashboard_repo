import sqlite3

# Path to your database file
db_path = "backend/db/data.db"

# Connect to SQLite (will create the file if it doesn't exist)
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Read schema.sql
with open("backend/db/schema.sql", "r") as f:
    schema_sql = f.read()

# Execute schema
cursor.executescript(schema_sql)
conn.commit()
conn.close()

print("Database created successfully at", db_path)