# Rancangan Tabel Database: `cities` & `airports` (Travelpayouts)

Dokumen ini adalah rancangan final tabel PostgreSQL untuk menyimpan data master statis Travelpayouts (`cities.json` dan `airports.json`) pada backend MadTravel (`api/`).

---

## 1. Keputusan Desain

1. **Multi-bahasa:** Menggunakan kolom `name_translations JSONB` untuk fleksibilitas banyak bahasa.
2. **Relasi:** Menggunakan Foreign Key `airports.city_code -> cities.code` (`ON DELETE SET NULL`).
   - *Catatan sync:* `cities` harus di-sync lebih dulu sebelum `airports`. Jika ada baris di `airports.json` dengan `city_code` yang tidak ditemukan di `cities`, set `city_code = NULL` saat sync agar tidak gagal constraint.
3. **Penyimpanan Data:** Semua baris dari JSON disimpan ke DB (`flightable` dan `iata_type` disimpan apa adanya), lalu difilter di level query API sesuai kebutuhan.
4. **Pencarian Autocomplete:** Mengaktifkan extension `pg_trgm` dan index `GIN` pada kolom `name` (serta `GIN` pada `name_translations`) agar query `ILIKE '%...%'` dan fuzzy search berjalan cepat.

---

## 2. Relasi Antar Tabel

```text
cities (1) ──────< (N) airports
  code (PK) <───── city_code (FK -> cities.code, ON DELETE SET NULL)
```

---

## 3. Tabel `cities`

Sumber: `GET https://api.travelpayouts.com/data/en/cities.json`

| Kolom | Tipe PostgreSQL | Nullable | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `code` | `VARCHAR(8)` | `NOT NULL` (PK) | - | Kode IATA kota (contoh: `JKT`, `DPS`, `TYO`) |
| `name` | `VARCHAR(255)` | `NOT NULL` | - | Nama kota default (Inggris, contoh: `Jakarta`) |
| `name_translations` | `JSONB` | `NOT NULL` | `'{}'::jsonb` | Terjemahan nama kota (`{"en": "Jakarta", "id": "Jakarta"}`) |
| `country_code` | `VARCHAR(4)` | `NULL` | `NULL` | Kode negara ISO 2 huruf (contoh: `ID`, `JP`) |
| `time_zone` | `VARCHAR(64)` | `NULL` | `NULL` | Timezone IANA (contoh: `Asia/Jakarta`) |
| `lat` | `DOUBLE PRECISION` | `NULL` | `NULL` | Latitude koordinat pusat kota |
| `lon` | `DOUBLE PRECISION` | `NULL` | `NULL` | Longitude koordinat pusat kota |
| `has_flightable_airport` | `BOOLEAN` | `NOT NULL` | `true` | Penanda kota memiliki bandara komersial aktif |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Waktu record pertama kali dibuat |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Waktu terakhir data di-sync |

---

## 4. Tabel `airports`

Sumber: `GET https://api.travelpayouts.com/data/en/airports.json`

| Kolom | Tipe PostgreSQL | Nullable | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `code` | `VARCHAR(8)` | `NOT NULL` (PK) | - | Kode IATA bandara (contoh: `CGK`, `DPS`, `HND`) |
| `name` | `VARCHAR(255)` | `NOT NULL` | - | Nama bandara (contoh: `Soekarno-Hatta International Airport`) |
| `name_translations` | `JSONB` | `NOT NULL` | `'{}'::jsonb` | Terjemahan nama bandara (`en`, `id`, dll.) |
| `city_code` | `VARCHAR(8)` | `NULL` | `NULL` | FK ke `cities(code)` (`ON DELETE SET NULL`) |
| `country_code` | `VARCHAR(4)` | `NULL` | `NULL` | Kode negara ISO 2 huruf (contoh: `ID`) |
| `iata_type` | `VARCHAR(32)` | `NULL` | `NULL` | Tipe lokasi (`airport`, `heliport`, `railway`, dll.) |
| `time_zone` | `VARCHAR(64)` | `NULL` | `NULL` | Timezone IANA (contoh: `Asia/Jakarta`) |
| `lat` | `DOUBLE PRECISION` | `NULL` | `NULL` | Latitude koordinat bandara |
| `lon` | `DOUBLE PRECISION` | `NULL` | `NULL` | Longitude koordinat bandara |
| `flightable` | `BOOLEAN` | `NOT NULL` | `true` | `true` jika melayani penerbangan komersial |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Waktu record pertama kali dibuat |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Waktu terakhir data di-sync |

---

## 5. SQL DDL Lengkap

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS cities (
    code VARCHAR(8) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    name_translations JSONB NOT NULL DEFAULT '{}'::jsonb,
    country_code VARCHAR(4),
    time_zone VARCHAR(64),
    lat DOUBLE PRECISION,
    lon DOUBLE PRECISION,
    has_flightable_airport BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cities_country_code ON cities (country_code);
CREATE INDEX IF NOT EXISTS idx_cities_name_trgm ON cities USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_cities_name_translations_gin ON cities USING GIN (name_translations);

CREATE TABLE IF NOT EXISTS airports (
    code VARCHAR(8) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    name_translations JSONB NOT NULL DEFAULT '{}'::jsonb,
    city_code VARCHAR(8),
    country_code VARCHAR(4),
    iata_type VARCHAR(32),
    time_zone VARCHAR(64),
    lat DOUBLE PRECISION,
    lon DOUBLE PRECISION,
    flightable BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_airports_city
        FOREIGN KEY (city_code) REFERENCES cities(code)
        ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_airports_city_code ON airports (city_code);
CREATE INDEX IF NOT EXISTS idx_airports_country_code ON airports (country_code);
CREATE INDEX IF NOT EXISTS idx_airports_flightable ON airports (flightable);
CREATE INDEX IF NOT EXISTS idx_airports_name_trgm ON airports USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_airports_name_translations_gin ON airports USING GIN (name_translations);
```
