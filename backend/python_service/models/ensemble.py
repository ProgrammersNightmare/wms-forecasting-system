import numpy as np
import pandas as pd
from datetime import datetime

class TripleEnsembleForecaster:
    """
    Triple Model Ensemble: ARIMA (Primary) + XGBoost (Secondary) + Prophet (Tertiary)
    
    As per proposal requirements:
    - ARIMA is the MAIN model (50% weight minimum)
    - XGBoost enhances ARIMA accuracy (30% weight)
    - Prophet ensures higher accuracy with seasonality (20% weight)
    """
    
    def __init__(self, min_arima_weight=0.50, min_xgboost_weight=0.20, min_prophet_weight=0.10):
        self.arima = None
        self.xgb = None
        self.prophet = None
        
        # Minimum weights to ensure model hierarchy
        self.min_arima_weight = min_arima_weight
        self.min_xgboost_weight = min_xgboost_weight
        self.min_prophet_weight = min_prophet_weight
        
        # Actual weights (will be calculated based on performance)
        self.weights = {
            'arima': 0.50,
            'xgboost': 0.30,
            'prophet': 0.20
        }
        
        # Performance tracking
        self.mape_scores = {
            'arima': None,
            'xgboost': None,
            'prophet': None
        }
        
        self.rmse_scores = {
            'arima': None,
            'xgboost': None,
            'prophet': None
        }
        
        self.is_fitted = False
        self.monthly_history = None
        self.training_metadata = None
        
    def set_models(self, arima_model, xgboost_model, prophet_model):
        """
        Set the three models for ensemble
        """
        self.arima = arima_model
        self.xgb = xgboost_model
        self.prophet = prophet_model
        
    def calculate_dynamic_weights(self):
        """
        Calculate ensemble weights based on model performance (MAPE).
        Lower MAPE = Higher weight.
        """
        # Get valid MAPE scores
        valid_mapes = {}
        for model_name, mape in self.mape_scores.items():
            if mape is not None and mape != float('inf') and mape > 0:
                valid_mapes[model_name] = mape
        
        if not valid_mapes:
            # Default weights if no valid MAPEs
            self.weights = {
                'arima': 0.50,
                'xgboost': 0.30,
                'prophet': 0.20
            }
            return self.weights
        
        # Calculate inverse MAPE (lower error = higher weight)
        inverse_mapes = {k: 1.0 / (v + 0.001) for k, v in valid_mapes.items()}
        total_inverse = sum(inverse_mapes.values())
        
        # Calculate raw weights
        raw_weights = {k: v / total_inverse for k, v in inverse_mapes.items()}
        
        # Apply minimum weight constraints
        # Ensure ARIMA gets at least 50%
        if raw_weights.get('arima', 0) < self.min_arima_weight:
            deficit = self.min_arima_weight - raw_weights.get('arima', 0)
            raw_weights['arima'] = self.min_arima_weight
            
            # Take from other models proportionally
            others_total = raw_weights.get('xgboost', 0) + raw_weights.get('prophet', 0)
            if others_total > 0:
                xgb_share = raw_weights.get('xgboost', 0) / others_total
                prophet_share = raw_weights.get('prophet', 0) / others_total
                
                raw_weights['xgboost'] = max(self.min_xgboost_weight, 
                                             raw_weights.get('xgboost', 0) - deficit * xgb_share)
                raw_weights['prophet'] = max(self.min_prophet_weight,
                                            raw_weights.get('prophet', 0) - deficit * prophet_share)
        
        # Normalize to ensure sum = 1.0
        total = sum(raw_weights.values())
        self.weights = {k: v / total for k, v in raw_weights.items()}
        
        return self.weights
    
    def train(self, monthly_df, feature_engineer_fn=None):
        """
        Train all three models and calculate ensemble weights
        """
        self.monthly_history = monthly_df.copy()
        self.is_fitted = True
        
        training_results = {}
        
        # 1. Train ARIMA (Primary Model)
        print("🎯 Training ARIMA (Primary Model)...")
        try:
            from .arima_trainer import ARIMAForecaster
            self.arima = ARIMAForecaster()
            arima_results = self.arima.train(monthly_df['Units Sold'].values)
            self.mape_scores['arima'] = arima_results['mape']
            self.rmse_scores['arima'] = arima_results['rmse']
            training_results['arima'] = arima_results
            print(f"   ✅ ARIMA MAPE: {arima_results['mape']:.2f}%")
        except Exception as e:
            print(f"   ❌ ARIMA training failed: {e}")
            self.mape_scores['arima'] = float('inf')
            training_results['arima'] = {'error': str(e)}
        
        # 2. Train XGBoost (Secondary Model)
        print("🚀 Training XGBoost (Secondary Model)...")
        try:
            from .xgboost_trainer import XGBoostForecaster
            self.xgb = XGBoostForecaster()
            
            # Engineer features if function provided
            if feature_engineer_fn:
                X, y = feature_engineer_fn(monthly_df)
            else:
                X, y = self._default_feature_engineering(monthly_df)
            
            if X is not None and len(X) >= 12:
                xgb_results = self.xgb.train(X, y)
                self.mape_scores['xgboost'] = xgb_results['mape']
                self.rmse_scores['xgboost'] = xgb_results['rmse']
                training_results['xgboost'] = xgb_results
                print(f"   ✅ XGBoost MAPE: {xgb_results['mape']:.2f}%")
            else:
                raise ValueError("Insufficient data for XGBoost")
        except Exception as e:
            print(f"   ❌ XGBoost training failed: {e}")
            self.mape_scores['xgboost'] = float('inf')
            training_results['xgboost'] = {'error': str(e)}
        
        # 3. Train Prophet (Tertiary Model)
        print("🔮 Training Prophet (Tertiary Model)...")
        try:
            from .prophet_trainer import ProphetForecaster
            self.prophet = ProphetForecaster()
            prophet_results = self.prophet.train(monthly_df)
            self.mape_scores['prophet'] = prophet_results['mape']
            self.rmse_scores['prophet'] = prophet_results['rmse']
            training_results['prophet'] = prophet_results
            print(f"   ✅ Prophet MAPE: {prophet_results['mape']:.2f}%")
        except Exception as e:
            print(f"   ❌ Prophet training failed: {e}")
            self.mape_scores['prophet'] = float('inf')
            training_results['prophet'] = {'error': str(e)}
        
        # Calculate dynamic weights
        self.calculate_dynamic_weights()
        
        print(f"\n📊 Final Ensemble Weights:")
        print(f"   ARIMA (Primary): {self.weights['arima']:.1%}")
        print(f"   XGBoost (Secondary): {self.weights['xgboost']:.1%}")
        print(f"   Prophet (Tertiary): {self.weights['prophet']:.1%}")
        
        # Store metadata
        self.training_metadata = {
            'training_date': datetime.now().isoformat(),
            'samples': len(monthly_df),
            'date_range': {
                'start': monthly_df['Date'].min().isoformat() if 'Date' in monthly_df.columns else None,
                'end': monthly_df['Date'].max().isoformat() if 'Date' in monthly_df.columns else None
            },
            'individual_results': training_results
        }
        
        return {
            'weights': self.weights,
            'mape_scores': self.mape_scores,
            'rmse_scores': self.rmse_scores,
            'metadata': self.training_metadata
        }
    
    def _default_feature_engineering(self, monthly_df):
        """
        Default feature engineering for XGBoost if none provided
        """
        try:
            df = monthly_df.copy()
            
            # Lag features
            for lag in [1, 2, 3, 6, 12]:
                df[f'lag_{lag}m'] = df['Units Sold'].shift(lag)
            
            # Rolling statistics
            for window in [3, 6, 12]:
                df[f'rolling_mean_{window}m'] = df['Units Sold'].shift(1).rolling(window=window).mean()
                df[f'rolling_std_{window}m'] = df['Units Sold'].shift(1).rolling(window=window).std()
            
            # Seasonal features
            if 'month' in df.columns:
                df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12)
                df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12)
            
            # Feature columns
            feature_cols = [col for col in df.columns if 'lag_' in col or 'rolling_' in col or 'month_' in col]
            if 'Inventory Level' in df.columns:
                feature_cols.append('Inventory Level')
            if 'Price' in df.columns:
                feature_cols.append('Price')
            
            X = df[feature_cols].ffill().fillna(0)
            y = df['Units Sold']
            
            return X, y
        except Exception as e:
            print(f"Feature engineering error: {e}")
            return None, None
    
    def predict(self, months_ahead=48, X_future=None):
        """
        Generate ensemble forecast by combining all three models
        """
        if not self.is_fitted:
            raise ValueError("Models not trained. Call train() first.")
        
        predictions = {
            'arima': None,
            'xgboost': None,
            'prophet': None
        }
        confidence = {
            'arima': None,
            'xgboost': None,
            'prophet': None
        }
        future_dates = None
        
        # 1. ARIMA Prediction
        if self.arima is not None and self.mape_scores.get('arima') != float('inf'):
            try:
                arima_pred, arima_conf = self.arima.predict(months_ahead)
                predictions['arima'] = arima_pred
                confidence['arima'] = arima_conf
            except Exception as e:
                print(f"ARIMA prediction error: {e}")
        
        # 2. XGBoost Prediction
        if self.xgb is not None and self.mape_scores.get('xgboost') != float('inf'):
            try:
                if X_future is not None:
                    xgb_pred, xgb_conf = self.xgb.predict(X_future)
                else:
                    # Generate future features
                    xgb_pred = self._generate_xgb_forecast(months_ahead)
                    xgb_conf = [(p * 0.8, p * 1.2) for p in xgb_pred]
                
                predictions['xgboost'] = xgb_pred
                confidence['xgboost'] = xgb_conf
            except Exception as e:
                print(f"XGBoost prediction error: {e}")
        
        # 3. Prophet Prediction
        if self.prophet is not None and self.mape_scores.get('prophet') != float('inf'):
            try:
                prophet_pred, prophet_conf, prophet_dates = self.prophet.predict(months_ahead)
                predictions['prophet'] = prophet_pred
                confidence['prophet'] = prophet_conf
                future_dates = prophet_dates
            except Exception as e:
                print(f"Prophet prediction error: {e}")
        
        # Combine predictions using weights
        ensemble_pred = []
        ensemble_conf = []
        
        for i in range(months_ahead):
            # Collect all valid predictions for this month
            valid_preds = []
            valid_weights = []
            valid_confs = []
            
            for model_name in ['arima', 'xgboost', 'prophet']:
                pred_list = predictions[model_name]
                conf_list = confidence[model_name]
                
                # FIXED: Check if list is not None and is a list/array with elements
                if pred_list is not None and isinstance(pred_list, (list, np.ndarray)) and len(pred_list) > i:
                    pred_val = pred_list[i] if isinstance(pred_list, list) else pred_list[i]
                    weight = self.weights.get(model_name, 0)
                    
                    # FIXED: Check if confidence list is valid and has elements
                    if conf_list is not None and isinstance(conf_list, (list, np.ndarray)) and len(conf_list) > i:
                        conf_val = conf_list[i]
                    else:
                        conf_val = (pred_val * 0.8, pred_val * 1.2)
                    
                    valid_preds.append(float(pred_val))
                    valid_weights.append(float(weight))
                    valid_confs.append(conf_val)
            
            if len(valid_preds) > 0 and sum(valid_weights) > 0:
                # Weighted average
                total_weight = sum(valid_weights)
                weighted_pred = sum(p * w for p, w in zip(valid_preds, valid_weights)) / total_weight
                ensemble_pred.append(max(0, weighted_pred))
                
                # Confidence interval: weighted average of individual bounds
                lower_bounds = [float(c[0]) for c in valid_confs]
                upper_bounds = [float(c[1]) for c in valid_confs]
                
                weighted_lower = sum(l * w for l, w in zip(lower_bounds, valid_weights)) / total_weight
                weighted_upper = sum(u * w for u, w in zip(upper_bounds, valid_weights)) / total_weight
                
                # Add some uncertainty based on model disagreement
                pred_std = np.std(valid_preds) if len(valid_preds) > 1 else 0
                weighted_lower = max(0, weighted_lower - pred_std * 0.5)
                weighted_upper = weighted_upper + pred_std * 0.5
                
                ensemble_conf.append([weighted_lower, weighted_upper])
            else:
                # Fallback: use historical average with trend
                if self.monthly_history is not None and len(self.monthly_history) > 0:
                    hist_avg = float(self.monthly_history['Units Sold'].mean())
                    # Add slight trend
                    trend_factor = 1 + (i * 0.01)
                    fallback_val = hist_avg * trend_factor
                else:
                    fallback_val = 100.0
                
                ensemble_pred.append(fallback_val)
                ensemble_conf.append([fallback_val * 0.7, fallback_val * 1.3])
        
        # If Prophet didn't provide dates, generate them
        if future_dates is None and self.monthly_history is not None:
            from dateutil.relativedelta import relativedelta
            last_date = pd.to_datetime(self.monthly_history['Date'].max())
            future_dates = [last_date + relativedelta(months=i+1) for i in range(months_ahead)]
        
        return np.array(ensemble_pred), ensemble_conf, future_dates, predictions
    
    def _generate_xgb_forecast(self, months_ahead):
        """
        Generate XGBoost forecast for future months using recursive prediction
        """
        if self.xgb is None:
            return np.zeros(months_ahead)
        
        # Use historical sales to build future features
        recent_sales = self.monthly_history['Units Sold'].tail(12).tolist()
        predictions = []
        
        for i in range(months_ahead):
            # Build feature vector (simplified)
            features = {
                'lag_1m': recent_sales[-1] if len(recent_sales) >= 1 else 0,
                'lag_2m': recent_sales[-2] if len(recent_sales) >= 2 else recent_sales[-1] if recent_sales else 0,
                'lag_3m': recent_sales[-3] if len(recent_sales) >= 3 else recent_sales[-1] if recent_sales else 0,
                'lag_6m': recent_sales[-6] if len(recent_sales) >= 6 else recent_sales[-1] if recent_sales else 0,
                'lag_12m': recent_sales[-12] if len(recent_sales) >= 12 else recent_sales[-1] if recent_sales else 0,
                'rolling_mean_3m': np.mean(recent_sales[-3:]) if len(recent_sales) >= 3 else np.mean(recent_sales) if recent_sales else 0,
                'rolling_mean_6m': np.mean(recent_sales[-6:]) if len(recent_sales) >= 6 else np.mean(recent_sales) if recent_sales else 0,
                'rolling_mean_12m': np.mean(recent_sales[-12:]) if len(recent_sales) >= 12 else np.mean(recent_sales) if recent_sales else 0,
                'rolling_std_3m': np.std(recent_sales[-3:]) if len(recent_sales) >= 3 else 0,
                'rolling_std_6m': np.std(recent_sales[-6:]) if len(recent_sales) >= 6 else 0,
                'rolling_std_12m': np.std(recent_sales[-12:]) if len(recent_sales) >= 12 else 0,
            }
            
            # Create DataFrame with correct column order
            import pandas as pd
            X_pred = pd.DataFrame([features])
            
            # Ensure all feature columns exist
            if hasattr(self.xgb, 'feature_cols'):
                for col in self.xgb.feature_cols:
                    if col not in X_pred.columns:
                        X_pred[col] = 0
                X_pred = X_pred[self.xgb.feature_cols]
            
            try:
                pred = self.xgb.model.predict(X_pred)[0]
                pred = max(0, pred)
            except:
                pred = np.mean(recent_sales) if recent_sales else 0
            
            predictions.append(pred)
            recent_sales.append(pred)
        
        return np.array(predictions)
    
    def get_model_contributions(self):
        """
        Get the contribution of each model to the ensemble
        """
        return {
            'weights': self.weights,
            'mape_scores': self.mape_scores,
            'performance': {
                'arima': 'active' if self.mape_scores.get('arima') != float('inf') else 'failed',
                'xgboost': 'active' if self.mape_scores.get('xgboost') != float('inf') else 'failed',
                'prophet': 'active' if self.mape_scores.get('prophet') != float('inf') else 'failed'
            }
        }


# Backwards compatibility - keep old class name but use new implementation
class EnsembleForecaster(TripleEnsembleForecaster):
    """
    Backwards compatible name for TripleEnsembleForecaster
    """
    pass