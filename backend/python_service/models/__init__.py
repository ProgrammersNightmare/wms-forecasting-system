"""
Forecasting Models Module
Includes: ARIMA (Primary), XGBoost (Secondary), Prophet (Tertiary)
"""

from .arima_trainer import ARIMAForecaster
from .xgboost_trainer import XGBoostForecaster
from .prophet_trainer import ProphetForecaster
from .ensemble import TripleEnsembleForecaster, EnsembleForecaster

__all__ = [
    'ARIMAForecaster',      # Primary model - ARIMA
    'XGBoostForecaster',    # Secondary model - XGBoost
    'ProphetForecaster',    # Tertiary model - Prophet
    'TripleEnsembleForecaster',  # Combined ensemble (new name)
    'EnsembleForecaster'    # Backwards compatibility
]