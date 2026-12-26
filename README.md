# Inflow CEX Binance

Scanner aliran uang Binance spot: net inflow hari ini, net inflow 5 hari, volume 24 jam, inflow besar/kecil.

## Skor gabungan
- 40% net inflow hari ini
- 40% net inflow 5 hari
- 20% volume 24 jam

Normalisasi log bertanda antar kandidat. Volume di bawah $500rb dibuang. Stablecoin, fiat, dan token leverage dibuang.

## Metode
- Net inflow = `2 * takerBuyQuoteVolume - quoteVolume` dari candle harian UTC Binance spot (`data-api.binance.vision`).
- Inflow besar/kecil = sampel 1.000 aggTrades terakhir; besar adalah trade >= $5.000, kecil di bawahnya. Ini sampel terbaru, bukan total 24 jam.
- Status: AKUMULASI SEHAT, PUMP SESAT, MANTUL DOANG, SKIP.

## Jalanin
```bash
node inflow.mjs
```

Bukan sinyal entry. Cek chart dan pasang SL sendiri.
