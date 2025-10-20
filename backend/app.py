from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import pandas as pd

app = Flask(__name__)
CORS(app)

# Load model
with open('model.pkl', 'rb') as f:
    model = pickle.load(f)

# List of one-hot encoded location columns used in training
location_columns = [
    'location_Sector 17, Chandigarh',
    'location_Sector 22, Chandigarh',
    'location_Sector 35, Chandigarh',
    'location_Sector 44, Chandigarh'
]

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    area = float(data['area'])
    bedrooms = int(data['bedrooms'])
    bathrooms = int(data['bathrooms'])
    location = data['location']

    # Create a DataFrame with the same structure as training
    input_dict = {
        'area': [area],
        'bedrooms': [bedrooms],
        'bathrooms': [bathrooms]
    }

    # Add one-hot encoded location columns
    for loc in location_columns:
        input_dict[loc] = [1 if location == loc.replace('location_', '') else 0]

    input_df = pd.DataFrame(input_dict)

    # Predict
    try:
        predicted_price = model.predict(input_df)[0]
        predicted_price_inr = round(predicted_price, -3)
    except Exception as e:
        return jsonify({
            "predicted_price": "Error",
            "note": f"⚠️ Prediction failed: {str(e)}"
        })

    # Notes
    note = ""
    if area < 200:
        note = "⚠️ Area too small! Typical houses are usually above 200 sq.ft."
    elif predicted_price_inr < 0:
        note = "⚠️ Invalid input — check your area or location."

    return jsonify({
        "predicted_price": f"₹{predicted_price_inr:,}",
        "note": note
    })

if __name__ == '__main__':
    app.run(debug=True)

