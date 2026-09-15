import os
import json
import time
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import joblib

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_FILE = os.path.join(MODEL_DIR, 'model_rf.joblib')
METADATA_FILE = os.path.join(MODEL_DIR, 'model_metadata.json')

class MachineLearningPipeline:
    """
    Genuine Scikit-learn RandomForestRegressor Training Pipeline for EcoExchange AI.
    Generates a documented synthetic training dataset (1,000 samples) based on real EcoExchange features.
    """

    def generate_synthetic_dataset(self, num_samples=1000):
        print(f"[ML Dataset] Generating documented synthetic dataset ({num_samples} samples)...")
        np.random.seed(42)

        cat_match = np.random.choice([0.4, 0.85, 1.0], size=num_samples, p=[0.2, 0.3, 0.5])
        quality_grade = np.random.choice([0.5, 0.75, 1.0], size=num_samples, p=[0.2, 0.3, 0.5])
        qty_ratio = np.clip(np.random.normal(1.0, 0.3, num_samples), 0.1, 1.5)
        price_ratio = np.clip(np.random.normal(0.95, 0.2, num_samples), 0.5, 1.8)
        distance_km = np.random.exponential(30, num_samples)
        location_score = np.where(distance_km <= 5.0, 1.0, np.where(distance_km <= 50.0, 0.85, 0.5))
        carbon_saved_tons = np.random.uniform(1.0, 100.0, num_samples)
        carbon_score = np.where(carbon_saved_tons > 20.0, 1.0, np.where(carbon_saved_tons > 5.0, 0.8, 0.6))

        # Target match score calculation with noise
        budget_score = np.maximum(0.2, 1.0 - np.maximum(0.0, price_ratio - 1.0) * 1.5)
        quantity_score = np.minimum(1.0, qty_ratio)

        target_score = (
            (cat_match * 25.0) +
            (quality_grade * 20.0) +
            (quantity_score * 20.0) +
            (budget_score * 15.0) +
            (location_score * 10.0) +
            (carbon_score * 10.0) +
            np.random.normal(0, 1.5, num_samples)
        )
        target_score = np.clip(target_score, 0.0, 100.0)

        df = pd.DataFrame({
            'cat_match': cat_match,
            'quality_grade': quality_grade,
            'quantity_score': quantity_score,
            'budget_score': budget_score,
            'location_score': location_score,
            'carbon_score': carbon_score,
            'match_score': target_score
        })

        return df

    def train(self):
        df = self.generate_synthetic_dataset(1000)

        feature_cols = ['cat_match', 'quality_grade', 'quantity_score', 'budget_score', 'location_score', 'carbon_score']
        X = df[feature_cols]
        y = df['match_score']

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        model = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
        model.fit(X_train, y_train)

        y_pred = model.predict(X_test)

        mae = float(mean_absolute_error(y_test, y_pred))
        mse = float(mean_squared_error(y_test, y_pred))
        rmse = float(np.sqrt(mse))
        r2 = float(r2_score(y_test, y_pred))

        joblib.dump(model, MODEL_FILE)

        metadata = {
            'model_type': 'RandomForestRegressor',
            'model_version': 'v2.0-Scikit-ML',
            'dataset_source': 'Synthetic EcoExchange Dataset (Labeled)',
            'training_samples': len(X_train),
            'test_samples': len(X_test),
            'features': feature_cols,
            'metrics': {
                'mae': round(mae, 4),
                'mse': round(mse, 4),
                'rmse': round(rmse, 4),
                'r2_score': round(r2, 4)
            },
            'trained_at': time.strftime('%Y-%m-%d %H:%M:%S')
        }

        with open(METADATA_FILE, 'w') as f:
            json.dump(metadata, f, indent=2)

        print("[ML Training] Scikit-learn Random Forest Model trained successfully!")
        print(f"  MAE: {round(mae, 4)} | RMSE: {round(rmse, 4)} | R2 Score: {round(r2, 4)}")
        return metadata

if __name__ == '__main__':
    pipeline = MachineLearningPipeline()
    pipeline.train()
