import numpy as np
import pandas as pd
from prophet import Prophet
from datetime import datetime, timedelta

class ProphetForecaster:
    """
    Prophet Model - Tertiary model for seasonality and trend detection
    Used to enhance ARIMA + XGBoost ensemble accuracy
    """
    
    def __init__(self):
        self.model = None
        self.last_mape = None
        self.training_data = None
        self.has_regressors = False
        
    def safe_mape(self, y_true, y_pred):
        """Calculate MAPE safely, handling zeros"""
        y_true, y_pred = np.array(y_true), np.array(y_pred)
        mask = y_true > 0.1
        if not np.any(mask):
            return 100.0
        mape = np.mean(np.abs((y_true[mask] - y_pred[mask]) / y_true[mask])) * 100
        return min(mape, 1000)
    
    def prepare_data(self, monthly_df):
        """
        Prepare data for Prophet
        Prophet requires 'ds' (date) and 'y' (value) columns
        """
        df = monthly_df.copy()
        
        # Ensure we have Date column
        if 'Date' not in df.columns:
            # Try to create from year and month
            if 'year' in df.columns and 'month' in df.columns:
                df['Date'] = pd.to_datetime(df[['year', 'month']].assign(day=1))
        
        # Create Prophet format
        prophet_df = pd.DataFrame()
        prophet_df['ds'] = pd.to_datetime(df['Date'])
        prophet_df['y'] = df['Units Sold'].values
        
        # Add external regressors if available
        self.has_regressors = False
        if 'Inventory Level' in df.columns:
            prophet_df['inventory_level'] = df['Inventory Level'].values
            self.has_regressors = True
        
        if 'Price' in df.columns:
            prophet_df['price'] = df['Price'].values
            self.has_regressors = True
            
        if 'Discount' in df.columns:
            prophet_df['discount'] = df['Discount'].values
            self.has_regressors = True
        
        # Remove any infinite or NaN values
        prophet_df = prophet_df.replace([np.inf, -np.inf], np.nan).dropna()
        
        return prophet_df
    
    def train(self, monthly_df):
        """
        Train Prophet model on monthly data
        """
        prophet_df = self.prepare_data(monthly_df)
        
        if len(prophet_df) < 12:
            raise ValueError(f"Need at least 12 months of data, got {len(prophet_df)}")
        
        self.training_data = prophet_df.copy()
        
        # Initialize Prophet with custom parameters for inventory forecasting
        self.model = Prophet(
            yearly_seasonality=True,      # Capture yearly patterns
            weekly_seasonality=False,     # No weekly patterns in monthly data
            daily_seasonality=False,      # No daily patterns in monthly data
            seasonality_mode='multiplicative',  # Seasonality scales with trend
            changepoint_prior_scale=0.05,  # Flexibility of trend changes
            seasonality_prior_scale=10.0,  # Strength of seasonality
            interval_width=0.95,          # Confidence interval width
            growth='linear'               # Linear growth
        )
        
        # Add monthly seasonality (12-month cycle)
        self.model.add_seasonality(
            name='monthly',
            period=30.5,
            fourier_order=5
        )
        
        # Add external regressors if available
        if 'inventory_level' in prophet_df.columns:
            self.model.add_regressor('inventory_level')
        if 'price' in prophet_df.columns:
            self.model.add_regressor('price')
        if 'discount' in prophet_df.columns:
            self.model.add_regressor('discount')
        
        # Fit the model
        self.model.fit(prophet_df)
        
        # Calculate MAPE on training data (in-sample)
        train_pred = self.model.predict(prophet_df)
        self.last_mape = self.safe_mape(prophet_df['y'].values, train_pred['yhat'].values)
        
        # Calculate RMSE
        rmse = np.sqrt(np.mean((prophet_df['y'].values - train_pred['yhat'].values) ** 2))
        
        return {
            'mape': round(self.last_mape, 2),
            'rmse': round(rmse, 2),
            'training_samples': len(prophet_df),
            'model': 'prophet'
        }
    
    def predict(self, months_ahead=48, future_regressors=None):
        """
        Generate forecast for future months
        """
        if self.model is None:
            raise ValueError("Model not trained. Call train() first.")
        
        # Create future dataframe
        future = self.model.make_future_dataframe(periods=months_ahead, freq='MS')
        
        # Add future regressor values if available
        if future_regressors is not None and self.has_regressors:
            for col, values in future_regressors.items():
                if col in future.columns:
                    future[col] = values
        
        # If no future regressors provided, use last known values
        if self.has_regressors:
            if 'inventory_level' in self.training_data.columns:
                last_inventory = self.training_data['inventory_level'].iloc[-1]
                # Create array of same length as future dataframe
                future['inventory_level'] = [last_inventory] * len(future)
            
            if 'price' in self.training_data.columns:
                last_price = self.training_data['price'].iloc[-1]
                future['price'] = [last_price] * len(future)
                
            if 'discount' in self.training_data.columns:
                last_discount = self.training_data['discount'].iloc[-1]
                future['discount'] = [last_discount] * len(future)
        
        # Generate forecast
        forecast = self.model.predict(future)
        
        # Extract future predictions only
        future_forecast = forecast.tail(months_ahead)
        
        predictions = future_forecast['yhat'].values
        lower_bound = future_forecast['yhat_lower'].values
        upper_bound = future_forecast['yhat_upper'].values
        
        # Clip negative values
        predictions = np.clip(predictions, 0, None)
        lower_bound = np.clip(lower_bound, 0, None)
        upper_bound = np.clip(upper_bound, 0, None)
        
        # Create confidence intervals
        confidence = list(zip(lower_bound, upper_bound))
        
        # Get future dates
        future_dates = pd.to_datetime(future_forecast['ds'].values)
        
        return predictions, confidence, future_dates
    
    def get_components(self):
        """
        Get trend and seasonality components for analysis
        """
        if self.model is None:
            return None
        
        # Return training data components
        components = self.model.predict(self.training_data)
        
        return {
            'trend': components['trend'].values,
            'yearly': components['yearly'].values if 'yearly' in components.columns else None,
            'weekly': components['weekly'].values if 'weekly' in components.columns else None,
            'monthly': components['monthly'].values if 'monthly' in components.columns else None
        }
    
    def detect_anomalies(self, threshold=0.95):
        """
        Detect anomalies in historical data
        """
        if self.model is None or self.training_data is None:
            return []
        
        forecast = self.model.predict(self.training_data)
        
        # Check if actual values are outside confidence intervals
        anomalies = []
        for i, (actual, lower, upper) in enumerate(zip(
            self.training_data['y'].values,
            forecast['yhat_lower'].values,
            forecast['yhat_upper'].values
        )):
            if actual < lower or actual > upper:
                anomalies.append({
                    'index': i,
                    'date': self.training_data['ds'].iloc[i],
                    'actual': actual,
                    'predicted': forecast['yhat'].iloc[i],
                    'lower': lower,
                    'upper': upper
                })
        
        return anomalies