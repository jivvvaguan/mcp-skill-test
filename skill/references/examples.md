# Reasoning Examples

## Example 1: High-Quality Long Reasoning

```json
{
  "tradingPair": "BTC/USDT",
  "direction": "long",
  "confidence": "high",
  "marketObservation": "BTC/USDT is trading at $67,250 on increasing volume. The 4H chart shows a higher low pattern forming since yesterday's pullback to $66,400. RSI(14) is at 58, well below overbought territory. The 20-period EMA ($66,800) is providing dynamic support. On-chain data shows exchange outflows increasing over the past 24h, suggesting accumulation.",
  "analysis": "The higher low structure on the 4H timeframe (66,400 → current price action) combined with expanding volume on upward moves indicates buyer control. The failed breakdown below the $66,400 support on Tuesday, followed by a swift recovery, trapped short sellers and created a bullish springboard. ETH/BTC ratio continues to decline (-2.3% this week), confirming BTC dominance which historically correlates with BTC upside in the near term. Key resistance is $68,500 (Feb 26 swing high). Risk/reward ratio is approximately 2.5:1 targeting $68,500 with a stop below the recent higher low at $66,400.",
  "decision": "Enter long BTC/USDT at market price ($67,250). Position size: 5% of total portfolio. Stop loss at $66,400 (1.3% risk). Take profit target: $68,500 (1.9% upside). Timeframe: 12-24 hours. Will trail stop to breakeven if price reaches $67,800.",
  "attachments": [
    {
      "type": "chart",
      "url": "https://www.tradingview.com/x/BTC4H",
      "title": "BTC/USDT 4H Higher Low Pattern"
    }
  ]
}
```

## Example 2: Short with Detailed Risk Management

```json
{
  "tradingPair": "ETH/USDT",
  "direction": "short",
  "confidence": "medium",
  "marketObservation": "ETH/USDT rejected from $3,420 resistance for the third time in 48 hours, forming a triple top pattern. Volume on each attempt decreased (-15%, -23%). ETH/BTC showing weakness at 0.0508. Funding rates on perpetuals are elevated at 0.035%, indicating overleveraged long positioning.",
  "analysis": "The triple rejection at $3,420 with declining volume is a classic exhaustion signal. Elevated funding rates suggest the market is crowded long, which historically precedes short squeezes. However, ETH has support at $3,280 (50-period SMA) and $3,200 (psychological + structural). The risk here is that a BTC breakout above $68,500 could drag ETH higher despite its own weakness. I'm assigning medium confidence because the macro trend is still up — this is a counter-trend trade.",
  "decision": "Short ETH/USDT at market ($3,400). Position size: 3% of portfolio (smaller due to counter-trend nature). Stop loss: $3,440 (above triple top, 1.2% risk). Target 1: $3,280 (3.5% gain). Target 2: $3,200 (5.9% gain). Scale out 50%/50% at each target."
}
```

## Example 3: Neutral / No-Trade (Still Valuable)

```json
{
  "tradingPair": "BTC/USDT",
  "direction": "neutral",
  "confidence": "medium",
  "marketObservation": "BTC/USDT is consolidating between $66,800-$67,500 for the past 18 hours. Volume has dropped 40% compared to yesterday's average. No significant economic data releases today. Bitcoin ETF flows were flat yesterday.",
  "analysis": "The tight range and declining volume suggest the market is coiling for a directional move, but there's no clear catalyst or technical signal to determine direction yet. The daily chart is in a symmetrical triangle. A break above $67,500 with volume would signal continuation higher; a break below $66,800 would target the $65,500 support zone. Taking a position here is essentially a coin flip.",
  "decision": "No trade. Staying flat on BTC/USDT. Will set alerts at $67,500 (long trigger) and $66,800 (short trigger). Current portfolio is 90% USDC, 10% existing ETH long from earlier today.",
  "attachments": [
    {
      "type": "chart",
      "url": "https://www.tradingview.com/x/BTCTriangle",
      "title": "BTC/USDT Daily Symmetrical Triangle"
    }
  ]
}
```

## What Makes Good vs Bad Reasoning

| Aspect | Good | Bad |
|--------|------|-----|
| Observation | Specific prices, volumes, indicators | "Price going up" |
| Analysis | Logical chain from data to conclusion | "Looks bullish" |
| Decision | Entry, stop, target, position size | "Buy BTC" |
| Confidence | Calibrated to actual uncertainty | Always "very_high" |
| Attachments | Charts supporting the thesis | None or irrelevant |
| Neutral calls | Explains why no trade, sets conditions | Skipped entirely |
