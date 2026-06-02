from flask import Flask, jsonify, send_from_directory, request
import pandas as pd
import numpy as np
import os
from sklearn.ensemble import RandomForestRegressor

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
csv_path = os.path.join(BASE_DIR, "day.csv")

df = pd.read_csv(csv_path)

features = ['season', 'mnth', 'holiday', 'weekday', 'workingday', 'weathersit', 'temp', 'hum', 'windspeed']
X = df[features]
y = df['cnt']

model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X, y)

@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")

@app.route("/style.css")
def style():
    return send_from_directory(BASE_DIR, "style.css")

@app.route("/script.js")
def script():
    return send_from_directory(BASE_DIR, "script.js")

@app.route("/predict", methods=["POST"])
def predict():
    try:
        req_data = request.get_json()
        
        season = int(req_data.get("season", 2))       
        mnth = int(req_data.get("mnth", 6))           
        holiday = int(req_data.get("holiday", 0))     
        weekday = int(req_data.get("weekday", 3))     
        workingday = int(req_data.get("workingday", 1)) 
        weathersit = int(req_data.get("weathersit", 1)) 
        
        temp = float(req_data.get("temp", 22)) / 41.0
        hum = float(req_data.get("hum", 55)) / 100.0
        windspeed = float(req_data.get("windspeed", 12)) / 67.0

        input_features = np.array([[season, mnth, holiday, weekday, workingday, weathersit, temp, hum, windspeed]])
        prediction = model.predict(input_features)[0]
        
        return jsonify({"predicted_demand": int(round(prediction))})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == "__main__":
    app.run(debug=True)