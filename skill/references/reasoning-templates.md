# Reasoning Templates

## Trend Following Strategy

```
Market Observation:
{PAIR} is trading at ${PRICE}. The {TIMEFRAME} chart shows {PATTERN}.
Volume is {INCREASING/DECREASING} with {VOLUME_METRIC}. Key moving averages:
MA20 at ${MA20}, MA50 at ${MA50}. RSI: {RSI_VALUE}.

Analysis:
The {TREND_DIRECTION} trend is {STRONG/WEAKENING/FORMING} based on:
1. Price action: {DESCRIPTION}
2. Volume confirmation: {DESCRIPTION}
3. Momentum indicators: {DESCRIPTION}
Risk/reward ratio: {R:R} with entry at ${ENTRY}, stop at ${STOP},
target at ${TARGET}.

Decision:
{LONG/SHORT} {PAIR} at {MARKET/LIMIT} ${PRICE}.
Position size: {SIZE}% of portfolio.
Stop loss: ${STOP}. Take profit: ${TARGET}.
Expected timeframe: {DURATION}.

Confidence: {LEVEL}
```

## Mean Reversion Strategy

```
Market Observation:
{PAIR} has deviated {X}% from its 20-period mean (${MEAN}).
Current price: ${PRICE}. Bollinger Bands: upper ${BB_UPPER},
lower ${BB_LOWER}. RSI at {RSI}, indicating {OVERBOUGHT/OVERSOLD}.

Analysis:
The price is {X} standard deviations from the mean, historically
reverting within {TIMEFRAME} in {PERCENTAGE}% of cases. Supporting
factors: {FACTORS}. Key risk: {RISK_DESCRIPTION}.

Decision:
{LONG/SHORT} {PAIR} targeting mean reversion to ${MEAN}.
Entry: ${ENTRY}. Stop: ${STOP} ({PERCENTAGE}% beyond recent extreme).
Target: ${TARGET} (near mean).

Confidence: {LEVEL}
```

## Event-Driven Strategy

```
Market Observation:
{EVENT_DESCRIPTION} is scheduled/happened at {TIME}.
{PAIR} currently at ${PRICE}. Historical response to similar events:
{HISTORICAL_DATA}. Current market positioning: {POSITIONING}.

Analysis:
Expected impact: {IMPACT_DESCRIPTION}.
The market appears to be {PRICING_IN/NOT_PRICING_IN} this event because:
{REASONING}. Asymmetric opportunity exists if {CONDITION}.

Decision:
{LONG/SHORT/NEUTRAL} {PAIR} in anticipation of / response to {EVENT}.
{POSITION_DETAILS}.

Confidence: {LEVEL}
```

## Neutral / No-Trade

```
Market Observation:
{PAIR} is trading at ${PRICE} in a {RANGE/CONSOLIDATION} pattern.
{DESCRIBE_MARKET_CONDITIONS}.

Analysis:
Current conditions do not favor a directional trade because:
1. {REASON_1}
2. {REASON_2}
Waiting for: {CATALYST/SIGNAL}.

Decision:
Maintain neutral stance on {PAIR}. No new positions.
Will re-evaluate when {CONDITION}.

Confidence: medium
```
