# total inflow whale - VERSI BENERIN
# JANGAN PAKE API, ISI MANUAL DARI SCREENSHOT BINANCE
# Angka yang dipake: Inflow Besar, BUKAN Total Aliran Uang

data = [
    # Dari screenshot Binance user 26 Des 2026:
    # PIXEL: Inflow Besar 24 jam terakhir 25,21 M, Inflow Besar 5 hari 43,30 M, harga +2,51%
    {"koin": "PIXEL", "hari_ini": 1310000, "lima_hari": 52980000, "naik": 2.51, "gede": False},
    # ENSO: Inflow Besar 24 jam terakhir 110.976,54, Inflow Besar 5 hari 125.707,52, harga -3,20%
    {"koin": "ENSO", "hari_ini": 110976.54, "lima_hari": 125707.52, "naik": -3.20, "gede": False},
]

hasil = []

for d in data:
    total = d["lima_hari"]  # 5 Hari sudah termasuk Hari Ini
    rata = d["lima_hari"] / 5 if d["lima_hari"] != 0 else 0
    ratio = d["hari_ini"] / rata if rata > 0 else 0

    if total < 0:
        label = "SKIP"
    elif (d["gede"] and d["naik"] > 5) or (not d["gede"] and d["naik"] > 10):
        label = "PUMP SESAT"
    elif ratio < 0.3:
        label = "WHALE BERHENTI"
    elif ratio >= 3:
        label = "MANTUL DOANG"
    elif 0.8 <= ratio <= 2.5:
        label = "AKUMULASI SEHAT"
    else:
        label = "AKUMULASI SEHAT"

    warning = "udah telat, tunggu koreksi" if ratio >= 3 else ""
    hasil.append((total, d, ratio, label, warning))

hasil.sort(key=lambda x: x[0], reverse=True)

for total, d, ratio, label, warning in hasil:
    print(f"{d['koin']} | Total: {total:,.0f} token | {label}")
    print(f"Hari ini: {d['hari_ini']:,.0f} token | 5 Hari: {d['lima_hari']:,.0f} token | Ratio: {ratio:.2f}x")
    if warning:
        print(warning)
    print()
