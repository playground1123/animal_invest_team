"""
주식 데이터 수집 스크립트 (API 키 불필요, yfinance 사용)

사용법:
    python scripts/fetch_data.py NVDA
    python scripts/fetch_data.py 005930.KS        # 삼성전자 (코스피: .KS / 코스닥: .KQ)
    python scripts/fetch_data.py AAPL --period 6mo
    python scripts/fetch_data.py NVDA --fundamentals   # 재무 정보만

출력: 사람이 읽기 쉬운 텍스트 (에이전트가 그대로 읽고 분석)
"""
import argparse
import sys

try:
    import pandas as pd
    import yfinance as yf
except ImportError:
    print("필요한 패키지가 없습니다. 먼저 실행하세요:  pip install yfinance pandas")
    sys.exit(1)


def rsi(close: pd.Series, period: int = 14) -> pd.Series:
    delta = close.diff()
    gain = delta.clip(lower=0).ewm(alpha=1 / period, adjust=False).mean()
    loss = (-delta.clip(upper=0)).ewm(alpha=1 / period, adjust=False).mean()
    rs = gain / loss.replace(0, float("nan"))
    return 100 - (100 / (1 + rs))


def macd(close: pd.Series):
    ema12 = close.ewm(span=12, adjust=False).mean()
    ema26 = close.ewm(span=26, adjust=False).mean()
    line = ema12 - ema26
    signal = line.ewm(span=9, adjust=False).mean()
    return line, signal, line - signal


def fmt(v, digits=2):
    if v is None or (isinstance(v, float) and pd.isna(v)):
        return "N/A"
    if isinstance(v, (int, float)):
        if abs(v) >= 1e12:
            return f"{v / 1e12:.2f}T"
        if abs(v) >= 1e9:
            return f"{v / 1e9:.2f}B"
        if abs(v) >= 1e6:
            return f"{v / 1e6:.2f}M"
        return f"{v:,.{digits}f}"
    return str(v)


def technicals(ticker: str, period: str):
    df = yf.Ticker(ticker).history(period=period, auto_adjust=True)
    if df.empty:
        print(f"[오류] {ticker} 시세를 가져오지 못했습니다. 티커를 확인하세요 (한국 주식은 005930.KS 형식).")
        return
    close = df["Close"]
    df["MA20"] = close.rolling(20).mean()
    df["MA50"] = close.rolling(50).mean()
    df["MA200"] = close.rolling(200).mean()
    df["RSI14"] = rsi(close)
    df["MACD"], df["MACD_SIG"], df["MACD_HIST"] = macd(close)
    mid = close.rolling(20).mean()
    std = close.rolling(20).std()
    df["BB_UP"], df["BB_LOW"] = mid + 2 * std, mid - 2 * std

    last = df.iloc[-1]
    print(f"=== {ticker} 기술적 지표 (기준일 {df.index[-1].date()}, 기간 {period}) ===")
    print(f"종가: {fmt(last['Close'])}")
    for label, n in [("1주", 5), ("1개월", 21), ("3개월", 63)]:
        if len(close) > n:
            chg = (close.iloc[-1] / close.iloc[-1 - n] - 1) * 100
            print(f"{label} 수익률: {chg:+.2f}%")
    print(f"기간 최고/최저: {fmt(close.max())} / {fmt(close.min())}")
    print(f"MA20 / MA50 / MA200: {fmt(last['MA20'])} / {fmt(last['MA50'])} / {fmt(last['MA200'])}")
    print(f"RSI(14): {fmt(last['RSI14'])}  (70↑ 과매수, 30↓ 과매도)")
    print(f"MACD / 시그널 / 히스토그램: {fmt(last['MACD'])} / {fmt(last['MACD_SIG'])} / {fmt(last['MACD_HIST'])}")
    print(f"볼린저밴드 상단/하단: {fmt(last['BB_UP'])} / {fmt(last['BB_LOW'])}")
    vol20 = df["Volume"].rolling(20).mean().iloc[-1]
    print(f"거래량(최근) / 20일 평균: {fmt(last['Volume'], 0)} / {fmt(vol20, 0)}")
    daily_vol = close.pct_change().std() * (252 ** 0.5) * 100
    print(f"연환산 변동성: {daily_vol:.1f}%")
    print("\n최근 10거래일:")
    print(df[["Close", "Volume", "RSI14", "MACD_HIST"]].tail(10).round(2).to_string())


def fundamentals(ticker: str):
    info = yf.Ticker(ticker).info or {}
    if not info:
        print(f"[알림] {ticker} 재무 정보를 가져오지 못했습니다. 웹 검색으로 보완하세요.")
        return
    print(f"\n=== {ticker} 재무 / 밸류에이션 ===")
    fields = [
        ("회사명", "longName"), ("섹터", "sector"), ("산업", "industry"), ("통화", "currency"),
        ("시가총액", "marketCap"), ("PER(TTM)", "trailingPE"), ("PER(예상)", "forwardPE"),
        ("PBR", "priceToBook"), ("PSR", "priceToSalesTrailing12Months"), ("EPS(TTM)", "trailingEps"),
        ("매출(TTM)", "totalRevenue"), ("매출성장률", "revenueGrowth"), ("이익성장률", "earningsGrowth"),
        ("영업이익률", "operatingMargins"), ("순이익률", "profitMargins"), ("ROE", "returnOnEquity"),
        ("부채비율(D/E)", "debtToEquity"), ("유동비율", "currentRatio"), ("잉여현금흐름", "freeCashflow"),
        ("배당수익률", "dividendYield"), ("베타", "beta"), ("52주 최고", "fiftyTwoWeekHigh"),
        ("52주 최저", "fiftyTwoWeekLow"), ("애널리스트 목표가(평균)", "targetMeanPrice"),
        ("애널리스트 의견", "recommendationKey"),
    ]
    for label, key in fields:
        print(f"{label}: {fmt(info.get(key))}")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("ticker")
    p.add_argument("--period", default="1y")
    p.add_argument("--fundamentals", action="store_true", help="재무 정보만 출력")
    p.add_argument("--technicals", action="store_true", help="기술적 지표만 출력")
    a = p.parse_args()
    if not a.fundamentals:
        try:
            technicals(a.ticker, a.period)
        except Exception as e:
            print(f"[데이터 수집 실패] 시세: {type(e).__name__}. 웹 검색으로 최신 시세를 보완하세요.")
    if not a.technicals:
        try:
            fundamentals(a.ticker)
        except Exception as e:
            print(f"[데이터 수집 실패] 재무: {type(e).__name__}. 웹 검색으로 재무 정보를 보완하세요.")


if __name__ == "__main__":
    main()
