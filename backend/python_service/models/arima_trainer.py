import numpy as np
from statsmodels.tsa.arima.model import ARIMA as StatsARIMA

class ARIMAForecaster:
    def __init__(self):
        self.model = None
        self.order = (2, 1, 2)
        self.last_mape = None
        
    def safe_mape(self, y_true, y_pred):
        y_true, y_pred = np.array(y_true), np.array(y_pred)
        mask = y_true > 0.1
        if not np.any(mask):
            return 100.0
        mape = np.mean(np.abs((y_true[mask] - y_pred[mask]) / y_true[mask])) * 100
        return min(mape, 1000)
        
    def train(self, time_series):
        # Clean data
        time_series = np.array(time_series)
        time_series = np.nan_to_num(time_series, nan=0.0)
        
        # Simple split
        train_size = int(len(time_series) * 0.8)
        train, test = time_series[:train_size], time_series[train_size:]
        
        if len(test) < 5:
            test = train[-10:]
            train = train[:-10]
        
        # Use simple order (2,1,2)
        self.model = StatsARIMA(train, order=(2, 1, 2))
        self.model = self.model.fit()
        
        # Calculate metrics
        try:
            predictions = self.model.forecast(steps=len(test))
            predictions = np.clip(predictions, 0, None)
            self.last_mape = self.safe_mape(test, predictions)
            rmse = np.sqrt(np.mean((test - predictions) ** 2))
        except:
            self.last_mape = 100.0
            rmse = np.std(time_series)
        
        return {
            'mape': round(self.last_mape, 2),
            'rmse': round(rmse, 2),
            'order': (2, 1, 2)
        }
    
    def predict(self, steps):
        forecast = self.model.get_forecast(steps=steps)
        predictions = forecast.predicted_mean
        conf_int = forecast.conf_int()
        
        # FIX: Handle both pandas Series/Array and numpy arrays
        # If it's already a numpy array, don't call .values
        if hasattr(predictions, 'values'):
            predictions = predictions.values
        if hasattr(conf_int, 'values'):
            conf_int = conf_int.values
        
        predictions = np.clip(predictions, 0, None)
        conf_int = np.clip(conf_int, 0, None)
        
        return predictions, conf_int