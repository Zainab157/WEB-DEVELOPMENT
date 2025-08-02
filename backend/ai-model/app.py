from flask import Flask, request, jsonify
import pickle
import pandas as pd

app = Flask(__name__)

# Load the trained model and feature columns
with open('rf_model.pkl', 'rb') as f:
    data = pickle.load(f)
    model = data['model']
    feature_columns = data['features']

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    # Create DataFrame from input
    input_df = pd.DataFrame([{
        'Airline': data['Airline'],
        'Origin': data['Origin'],
        'Destination': data['Destination'],
        'ScheduledHour': data['ScheduledHour']
    }])

    # Convert categorical features to categories with codes matching training
    # For simplicity, assume the user inputs are actual category codes
    # If not, you'll need to encode them similarly or provide the category codes
    # Here, we assume the user provides category codes directly

    # Create dummy DataFrame with same columns as training
    input_encoded = pd.DataFrame(columns=feature_columns)

    # Fill in the values
    for col in feature_columns:
        if col in input_df.columns:
            input_encoded[col] = [input_df[col][0]]
        else:
            input_encoded[col] = [0]  # default if missing

    # Make sure the columns are in the same order
    input_encoded = input_encoded[feature_columns]

    # Predict
    prediction = model.predict(input_encoded)[0]
    return jsonify({'delay': 'Yes' if prediction == 1 else 'No'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)