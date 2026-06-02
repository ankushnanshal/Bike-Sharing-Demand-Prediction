import os
import sqlite3
import pandas as pd
from flask import Flask, request, jsonify, render_template
from sklearn.ensemble import RandomForestRegressor

app = Flask(__name__, static_folder='.', template_folder='.')

DB_PATH = "users.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

init_db()

csv_path = "day.csv"
if not os.path.exists(csv_path):
    raise FileNotFoundError(f"Critical Error: 'day.csv' dataset missing from: {os.path.abspath(csv_path)}")

df = pd.read_csv(csv_path)
features = ["temp", "hum", "windspeed", "season", "weathersit", "mnth", "workingday"]
target = "cnt"

X = df[features]
y = df[target]

ml_model = RandomForestRegressor(n_estimators=100, random_state=42)
ml_model.fit(X, y)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/style.css')
def serve_css():
    return app.send_static_file('style.css')

@app.route('/script.js')
def serve_js():
    return app.send_static_file('script.js')

@app.route('/predict', methods=['POST'])
def predict():
    req_data = request.get_json() or {}
    try:
        temp = float(req_data.get("temp", 22))
        hum = float(req_data.get("hum", 55))
        windspeed = float(req_data.get("windspeed", 12))
        
        season = int(req_data.get("season", 2))
        weathersit = int(req_data.get("weathersit", 1))
        mnth = int(req_data.get("mnth", 6))
        workingday = int(req_data.get("workingday", 1))

        input_matrix = [[temp, hum, windspeed, season, weathersit, mnth, workingday]]
        prediction = ml_model.predict(input_matrix)[0]
        
        return jsonify({"predicted_demand": int(prediction)})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json() or {}
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not name or not email or not password:
        return jsonify({"status": "error", "message": "All database fields are required."}), 400

    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", (name, email, password))
        conn.commit()
        conn.close()
        return jsonify({"status": "success", "message": "Account created successfully! Please Sign In."})
    except sqlite3.IntegrityError:
        return jsonify({"status": "error", "message": "This email address is already registered."}), 400

@app.route('/signin', methods=['POST'])
def signin():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"status": "error", "message": "Email and password are required fields."}), 400

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT name, password FROM users WHERE email = ?", (email,))
    user_record = cursor.fetchone()
    conn.close()

    if user_record:
        if user_record[1] == password:
            return jsonify({
                "status": "success", 
                "message": "Access authorized.", 
                "user_name": user_record[0]
            })
        else:
            return jsonify({"status": "error", "message": "The password you entered is incorrect."}), 401
    else:
        return jsonify({"status": "error", "message": "No account found with this email address."}), 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)