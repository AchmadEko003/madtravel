# MadTravel — Travelpayouts API Documentation (Bruno Collection)

Koleksi dokumentasi API untuk **MadTravel** berdasarkan katalog `Daftar Endpoint API Travelpayouts - MadTravel` (**Marker ID: `804514`**) dalam format **Bruno** (`.bru`).

## Cara Membuka di Bruno
1. Buka aplikasi **Bruno**.
2. Klik **Open Collection** dan pilih folder `D:\Project\madtravel\reference-api`.
3. Pilih environment **MadTravel** di pojok kanan atas, lalu isi variable rahasia:
   - `accessToken`: API Token Travelpayouts untuk header `X-Access-Token`
   - `signature`: MD5 signature khusus (hanya diperlukan untuk endpoint `#15 Real-Time Flight Search`)

## Daftar Kategori & Endpoint (21 Layanan)

### 1. `01-data-master-statis/` (8 Endpoint)
Public JSON (tanpa token, gzip) + Places Autocomplete:
1. `01-list-airports.bru` — `GET /data/en/airports.json`
2. `02-list-cities.bru` — `GET /data/en/cities.json`
3. `03-list-airlines.bru` — `GET /data/en/airlines.json`
4. `04-list-alliances.bru` — `GET /data/en/alliances.json`
5. `05-list-planes.bru` — `GET /data/en/planes.json`
6. `06-list-countries.bru` — `GET /data/en/countries.json`
7. `07-list-routes.bru` — `GET /data/routes.json`
8. `08-autocomplete-places.bru` — `GET https://autocomplete.travelpayouts.com/places2` *(Prioritas Tinggi)*

### 2. `02-harga-dan-kalender/` (6 Endpoint)
Memerlukan header `X-Access-Token`:
9. `09-prices-for-dates-v3.bru` — `GET /aviasales/v3/prices_for_dates` *(Prioritas Tinggi)*
10. `10-get-latest-prices-v3.bru` — `GET /aviasales/v3/get_latest_prices` *(Prioritas Tinggi)*
11. `11-grouped-prices-v3.bru` — `GET /aviasales/v3/grouped_prices`
12. `12-prices-cheap-v1.bru` — `GET /v1/prices/cheap`
13. `13-prices-calendar-v1.bru` — `GET /v1/prices/calendar`
14. `14-special-offers-v3.bru` — `GET /aviasales/v3/get_special_offers`

### 3. `03-jadwal-dan-real-time/` (4 Endpoint)
15. `15-flight-search-init.bru` — `POST /v1/flight_search` *(Dalam Pengembangan, butuh >= 50.000 MAU)*
16. `16-flight-search-results-polling.bru` — `GET /v1/flight_search_results` *(Dalam Pengembangan)*
17. `17-static-routes-check.bru` — `GET /data/routes.json`
18. `18-live-schedule-amadeus-duffel.bru` — Alternatif Amadeus / Duffel *(Alternatif Aktif)*

### 4. `04-voucher-dan-afiliasi/` (3 Layanan)
19. `19-partner-links-create.bru` — `POST /links/v1/create` *(Prioritas Tinggi)*
20. `20-voucher-promo-codes-feed.bru` — Feed CSV/XML dari `Dashboard Travelpayouts -> Tools -> Promo Codes`
21. `21-affiliate-statistics-execute-query.bru` — `POST /statistics/v1/execute_query`

## Catatan Arsitektur Integrasi
1. **Keamanan Kredensial**: Simpan `X-Access-Token` di backend/secrets manager MadTravel; jangan ekspos di browser/client.
2. **Strategi Caching**: Cache Data Master Statis (`airports.json`, `cities.json`, `airlines.json`) 1x sehari di Redis/PostgreSQL lokal.
3. **Akses Live Jadwal**: Gunakan Data API v3 untuk harga + Amadeus/Duffel untuk jadwal live sebelum mencapai 50.000 MAU.
4. **Tracking Afiliasi**: Selalu sertakan `marker: 804514` dan `sub_id` unik pengguna pada Partner Links API.
