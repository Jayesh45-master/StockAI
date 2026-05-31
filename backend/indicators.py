import pandas as pd
import numpy as np

def add_technical_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """
    Computes technical indicators and appends them as columns to the dataframe.
    Required columns: 'open', 'high', 'low', 'close', 'volume' (case-insensitive, handled within).
    """
    # Normalize column names to lowercase
    df = df.copy()
    original_cols = df.columns
    df.columns = [col.lower() for col in df.columns]

    # Ensure necessary columns are present
    required = ['open', 'high', 'low', 'close', 'volume']
    for req in required:
        if req not in df.columns:
            # Fallback if names are different
            raise ValueError(f"Missing required column: {req}")

    # 1. Simple Moving Averages (SMA 20, 50)
    df['sma_20'] = df['close'].rolling(window=20).mean()
    df['sma_50'] = df['close'].rolling(window=50).mean()

    # Fill NaNs for SMA with close price if length is too short
    df['sma_20'] = df['sma_20'].fillna(df['close'])
    df['sma_50'] = df['sma_50'].fillna(df['close'])

    # 2. Exponential Moving Averages (EMA 9, 21)
    df['ema_9'] = df['close'].ewm(span=9, adjust=False).mean()
    df['ema_21'] = df['close'].ewm(span=21, adjust=False).mean()

    # 3. Bollinger Bands (20 periods, 2 standard deviations)
    sma_bb = df['close'].rolling(window=20).mean()
    std_bb = df['close'].rolling(window=20).std()
    df['bb_middle'] = sma_bb.fillna(df['close'])
    df['bb_upper'] = (sma_bb + 2 * std_bb).fillna(df['close'])
    df['bb_lower'] = (sma_bb - 2 * std_bb).fillna(df['close'])

    # 4. Relative Strength Index (RSI 14)
    delta = df['close'].diff()
    gain = delta.clip(lower=0)
    loss = -delta.clip(upper=0)
    avg_gain = gain.ewm(alpha=1/14, adjust=False).mean()
    avg_loss = loss.ewm(alpha=1/14, adjust=False).mean()
    rs = avg_gain / (avg_loss + 1e-10)
    df['rsi_14'] = 100 - (100 / (1 + rs))
    df['rsi_14'] = df['rsi_14'].fillna(50)  # Default to neutral RSI

    # 5. Moving Average Convergence Divergence (MACD 12, 26, 9)
    ema_12 = df['close'].ewm(span=12, adjust=False).mean()
    ema_26 = df['close'].ewm(span=26, adjust=False).mean()
    df['macd_line'] = ema_12 - ema_26
    df['macd_signal'] = df['macd_line'].ewm(span=9, adjust=False).mean()
    df['macd_hist'] = df['macd_line'] - df['macd_signal']

    # 6. Average True Range (ATR 14)
    high_low = df['high'] - df['low']
    high_close = (df['high'] - df['close'].shift()).abs()
    low_close = (df['low'] - df['close'].shift()).abs()
    tr = pd.concat([high_low, high_close, low_close], axis=1).max(axis=1)
    df['atr_14'] = tr.rolling(window=14).mean()
    df['atr_14'] = df['atr_14'].fillna(df['high'] - df['low'])
    df['atr_14'] = df['atr_14'].replace(0, 0.01) # Avoid zero ATR

    # Restore original column casing if needed, but we keep our new lowercased indicator cols
    return df
