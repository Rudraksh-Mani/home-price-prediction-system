import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
import pickle

# Example dataset (expandable) with Chandigarh sectors
data = pd.DataFrame({
    'area': [800, 1200, 1500, 2000, 2500, 3000, 1800, 2200],
    'bedrooms': [2, 2, 3, 3, 4, 4, 3, 4],
    'bathrooms': [1, 1, 2, 2, 3, 3, 2, 3],
    'location': [
        'Sector 17, Chandigarh',
        'Sector 22, Chandigarh',
        'Sector 35, Chandigarh',
        'Sector 44, Chandigarh',
        'Sector 17, Chandigarh',
        'Sector 22, Chandigarh',
        'Sector 35, Chandigarh',
        'Sector 44, Chandigarh'
    ],
    'price': [50000, 80000, 120000, 150000, 130000, 180000, 140000, 200000]
})

# One-hot encode the location column
data_encoded = pd.get_dummies(data, columns=['location'])

# Features and target
X = data_encoded.drop('price', axis=1)
y = data_encoded['price']

# Split train/test
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train model
model = LinearRegression()
model.fit(X_train, y_train)

# Evaluate
score = model.score(X_test, y_test)
print(f"Model trained! R^2 score: {score:.2f}")

# Save the model in the same folder as app.py
with open('model.pkl', 'wb') as f:
    pickle.dump(model, f)

print("Model saved as model.pkl ✅")
