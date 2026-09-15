import os
import json
import joblib
import pandas as pd

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_FILE = os.path.join(MODEL_DIR, 'model_rf.joblib')
METADATA_FILE = os.path.join(MODEL_DIR, 'model_metadata.json')

class MachineLearningInferenceEngine:
    def __init__(self):
        self.model = None
        self.metadata = None
        self.load_model()

    def load_model(self):
        try:
            if os.path.exists(MODEL_FILE) and os.path.exists(METADATA_FILE):
                self.model = joblib.load(MODEL_FILE)
                with open(METADATA_FILE, 'r') as f:
                    self.metadata = json.load(f)
                print(f"[ML Model] Loaded version {self.metadata.get('model_version')} successfully.")
            else:
                print("[ML Model] Model files not found. Falling back to Rule-Based engine.")
        except Exception as e:
            print(f"[ML Model] Error loading model: {e}")

    def predict_match(self, material, buyer_requirement):
        if self.model is None:
            return None

        # Extract features from inputs
        mat_cat = str(material.get('category', '')).strip().lower()
        req_cat = str(buyer_requirement.get('category', '')).strip().lower()
        cat_match = 1.0 if (mat_cat and req_cat and mat_cat == req_cat) else 0.4

        mat_grade = str(material.get('qualityGrade', material.get('quality_grade', 'Grade A'))).strip().lower()
        quality_grade = 1.0 if 'grade a' in mat_grade else (0.75 if 'grade b' in mat_grade else 0.5)

        avail_qty = float(material.get('quantity', 1))
        req_qty = float(buyer_requirement.get('requestedQuantity', buyer_requirement.get('requested_quantity', 1)))
        quantity_score = min(1.0, avail_qty / req_qty) if req_qty > 0 else 1.0

        mat_price = float(material.get('price', 0))
        target_price = float(buyer_requirement.get('offerPrice', buyer_requirement.get('offer_price', 0)))
        if target_price > 0 and mat_price > target_price:
            budget_score = max(0.2, 1.0 - ((mat_price - target_price) / target_price) * 1.5)
        else:
            budget_score = 1.0

        mat_loc = str(material.get('city', material.get('location', 'Hyderabad'))).strip().lower()
        req_loc = str(buyer_requirement.get('city', buyer_requirement.get('location', 'Hyderabad'))).strip().lower()
        location_score = 1.0 if mat_loc == req_loc else 0.85

        carbon_saved = float(material.get('carbonSaving', material.get('carbon_saving', avail_qty * 1.8)))
        carbon_score = 1.0 if carbon_saved > 20 else (0.8 if carbon_saved > 5 else 0.6)

        df_input = pd.DataFrame([{
            'cat_match': cat_match,
            'quality_grade': quality_grade,
            'quantity_score': quantity_score,
            'budget_score': budget_score,
            'location_score': location_score,
            'carbon_score': carbon_score,
        }])

        predicted_score = float(self.model.predict(df_input)[0])
        predicted_score = round(min(100.0, max(0.0, predicted_score)), 1)

        return {
            'predictedMatchScore': predicted_score,
            'modelVersion': self.metadata.get('model_version', 'v2.0-Scikit-ML'),
            'modelType': self.metadata.get('model_type', 'RandomForestRegressor'),
            'evaluationMetrics': self.metadata.get('metrics', {}),
            'datasetSource': self.metadata.get('dataset_source', 'Synthetic Dataset'),
            'isMlPrediction': True,
        }

if __name__ == '__main__':
    engine = MachineLearningInferenceEngine()
    if engine.model:
        res = engine.predict_match(
            {'category': 'Ferrous Metals', 'quantity': 50, 'price': 32000, 'city': 'Hyderabad'},
            {'category': 'Ferrous Metals', 'requestedQuantity': 15, 'offerPrice': 35000, 'city': 'Hyderabad'}
        )
        print("ML Inference Output:", json.dumps(res, indent=2))
