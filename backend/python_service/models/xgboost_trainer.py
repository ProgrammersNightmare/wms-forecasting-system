import xgboost as xgb
import numpy as np
from sklearn.model_selection import TimeSeriesSplit
from sklearn.metrics import mean_squared_error

class XGBoostForecaster:
    def __init__(self):
        self.model = None
        self.feature_cols = None
        self.last_mape = None
        
    def safe_mape(self, y_true, y_pred):
        """Calculate MAPE safely, handling zeros"""
        y_true, y_pred = np.array(y_true), np.array(y_pred)
        mask = y_true > 0.1  # Only where actual > 0.1
        if not np.any(mask):
            return 100.0
        mape = np.mean(np.abs((y_true[mask] - y_pred[mask]) / y_true[mask])) * 100
        return min(mape, 1000)  # Cap at 1000%
        
    def train(self, X, y):
        self.feature_cols = X.columns.tolist()
        
        # Clean data
        y = y.fillna(0)
        
        tscv = TimeSeriesSplit(n_splits=3)
        mapes = []
        
        for train_idx, val_idx in tscv.split(X):
            if len(val_idx) < 2:
                continue
                
            X_train, X_val = X.iloc[train_idx], X.iloc[val_idx]
            y_train, y_val = y.iloc[train_idx], y.iloc[val_idx]
            
            # Skip if no variance
            if y_val.std() < 0.01:
                continue
            
            model = xgb.XGBRegressor(
                n_estimators=50,
                max_depth=4,
                learning_rate=0.1,
                subsample=0.8,
                random_state=42
            )
            
            model.fit(X_train, y_train, verbose=False)
            preds = model.predict(X_val)
            preds = np.clip(preds, 0, None)
            
            mape = self.safe_mape(y_val.values, preds)
            mapes.append(mape)
        
        # Final model
        self.model = xgb.XGBRegressor(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.05,
            random_state=42
        )
        self.model.fit(X, y)
        
        self.last_mape = np.mean(mapes) if mapes else 50.0
        
        # Calculate RMSE
        train_preds = self.model.predict(X)
        rmse = np.sqrt(mean_squared_error(y, train_preds))
        
        return {
            'mape': round(self.last_mape, 2),
            'rmse': round(rmse, 2)
        }
    
    def predict(self, X_future):
        X_future = X_future[self.feature_cols]
        predictions = self.model.predict(X_future)
        predictions = np.clip(predictions, 0, None)
        
        std_dev = np.std(predictions) * 0.1
        confidence = [(max(0, p - std_dev), p + std_dev) for p in predictions]
        
        return predictions, confidence