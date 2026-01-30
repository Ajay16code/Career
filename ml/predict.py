import pickle
import pandas as pd

MODEL_PATH = 'models/career_model.pkl'

def load_model(path=MODEL_PATH):
    try:
        with open(path, 'rb') as f:
            return pickle.load(f)
    except Exception:
        return None


def predict(dummy_input):
    model = load_model()
    if model is None:
        return {'error': 'model not available', 'input': dummy_input}
    # placeholder: real model prediction would go here
    return {'prediction': 'Software Engineer'}

if __name__ == '__main__':
    print(predict({'skills': ['python', 'statistics']}))
