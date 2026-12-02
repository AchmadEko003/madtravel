use std::collections::{HashMap, HashSet};

use chrono::Utc;
use sea_orm::{
    ActiveValue::Set, DatabaseConnection, EntityTrait, sea_query::OnConflict,
};
use serde::{Deserialize, de::DeserializeOwned};

use crate::entities::{airports, cities, countries};

const DEFAULT_BASE_URL: &str = "https://api.travelpayouts.com";
const BATCH_SIZE: usize = 500;

#[derive(Debug, Deserialize)]
struct Coordinates {
    lat: Option<f64>,
    lon: Option<f64>,
}

#[derive(Debug, Deserialize)]
struct TravelpayoutsCountry {
    code: String,
    name: Option<String>,
    name_translations: Option<serde_json::Value>,
    currency: Option<String>,
}

#[derive(Debug, Deserialize)]
struct TravelpayoutsCity {
    code: String,
    name: Option<String>,
    name_translations: Option<serde_json::Value>,
    country_code: Option<String>,
    time_zone: Option<String>,
    coordinates: Option<Coordinates>,
    has_flightable_airport: Option<bool>,
}

#[derive(Debug, Deserialize)]
struct TravelpayoutsAirport {
    code: String,
    name: Option<String>,
    name_translations: Option<serde_json::Value>,
    city_code: Option<String>,
    country_code: Option<String>,
    iata_type: Option<String>,
    time_zone: Option<String>,
    coordinates: Option<Coordinates>,
    flightable: Option<bool>,
}

#[derive(Debug)]
pub struct SyncReport {
    pub countries_synced: usize,
    pub cities_synced: usize,
    pub airports_synced: usize,
}

async fn fetch_json<T: DeserializeOwned>(
    client: &reqwest::Client,
    url: &str,
) -> Result<Vec<T>, reqwest::Error> {
    client
        .get(url)
        .send()
        .await?
        .error_for_status()?
        .json::<Vec<T>>()
        .await
}

fn normalize_name(name: Option<String>, fallback_code: &str) -> String {
    name.filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| fallback_code.to_string())
}

/// Fetches `countries.json`, `cities.json`, and `airports.json` from Travelpayouts
/// and upserts them into PostgreSQL.
pub async fn sync_travelpayouts_locations(
    db: &DatabaseConnection,
    base_url: Option<&str>,
) -> Result<SyncReport, Box<dyn std::error::Error>> {
    let base = base_url.unwrap_or(DEFAULT_BASE_URL).trim_end_matches('/');
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(60))
        .build()?;

    let countries_url = format!("{base}/data/en/countries.json");
    let cities_url = format!("{base}/data/en/cities.json");
    let airports_url = format!("{base}/data/en/airports.json");

    let (raw_countries, raw_cities, raw_airports): (
        Vec<TravelpayoutsCountry>,
        Vec<TravelpayoutsCity>,
        Vec<TravelpayoutsAirport>,
    ) = tokio::try_join!(
        fetch_json(&client, &countries_url),
        fetch_json(&client, &cities_url),
        fetch_json(&client, &airports_url),
    )?;

    let now = Utc::now().fixed_offset();

    // 1. Countries
    let mut country_map: HashMap<String, countries::ActiveModel> =
        HashMap::with_capacity(raw_countries.len());
    for item in raw_countries {
        let code = item.code.trim().to_string();
        if code.is_empty() {
            continue;
        }
        let name = normalize_name(item.name, &code);
        country_map.insert(
            code.clone(),
            countries::ActiveModel {
                code: Set(code),
                name: Set(name),
                name_translations: Set(item.name_translations.unwrap_or_else(|| serde_json::json!({}))),
                currency: Set(item.currency),
                created_at: Set(now),
                updated_at: Set(now),
            },
        );
    }
    let country_models: Vec<countries::ActiveModel> = country_map.into_values().collect();
    let countries_synced = country_models.len();

    for chunk in country_models.chunks(BATCH_SIZE) {
        countries::Entity::insert_many(chunk.to_vec())
            .on_conflict(
                OnConflict::column(countries::Column::Code)
                    .update_columns([
                        countries::Column::Name,
                        countries::Column::NameTranslations,
                        countries::Column::Currency,
                        countries::Column::UpdatedAt,
                    ])
                    .to_owned(),
            )
            .exec(db)
            .await?;
    }

    // 2. Cities (deduplicated by `code` for safe ON CONFLICT batching)
    let mut city_map: HashMap<String, cities::ActiveModel> = HashMap::with_capacity(raw_cities.len());
    for item in raw_cities {
        let code = item.code.trim().to_string();
        if code.is_empty() {
            continue;
        }
        let name = normalize_name(item.name, &code);
        city_map.insert(
            code.clone(),
            cities::ActiveModel {
                code: Set(code),
                name: Set(name),
                name_translations: Set(item.name_translations.unwrap_or_else(|| serde_json::json!({}))),
                country_code: Set(item.country_code),
                time_zone: Set(item.time_zone),
                lat: Set(item.coordinates.as_ref().and_then(|c| c.lat)),
                lon: Set(item.coordinates.as_ref().and_then(|c| c.lon)),
                has_flightable_airport: Set(item.has_flightable_airport.unwrap_or(false)),
                created_at: Set(now),
                updated_at: Set(now),
            },
        );
    }

    let valid_city_codes: HashSet<String> = city_map.keys().cloned().collect();
    let city_models: Vec<cities::ActiveModel> = city_map.into_values().collect();
    let cities_synced = city_models.len();

    for chunk in city_models.chunks(BATCH_SIZE) {
        cities::Entity::insert_many(chunk.to_vec())
            .on_conflict(
                OnConflict::column(cities::Column::Code)
                    .update_columns([
                        cities::Column::Name,
                        cities::Column::NameTranslations,
                        cities::Column::CountryCode,
                        cities::Column::TimeZone,
                        cities::Column::Lat,
                        cities::Column::Lon,
                        cities::Column::HasFlightableAirport,
                        cities::Column::UpdatedAt,
                    ])
                    .to_owned(),
            )
            .exec(db)
            .await?;
    }

    // 3. Airports (with FK check against `valid_city_codes`)
    let mut airport_map: HashMap<String, airports::ActiveModel> =
        HashMap::with_capacity(raw_airports.len());
    for item in raw_airports {
        let code = item.code.trim().to_string();
        if code.is_empty() {
            continue;
        }
        let name = normalize_name(item.name, &code);
        let city_code = item
            .city_code
            .map(|c| c.trim().to_string())
            .filter(|c| !c.is_empty() && valid_city_codes.contains(c));

        airport_map.insert(
            code.clone(),
            airports::ActiveModel {
                code: Set(code),
                name: Set(name),
                name_translations: Set(item.name_translations.unwrap_or_else(|| serde_json::json!({}))),
                city_code: Set(city_code),
                country_code: Set(item.country_code),
                iata_type: Set(item.iata_type),
                time_zone: Set(item.time_zone),
                lat: Set(item.coordinates.as_ref().and_then(|c| c.lat)),
                lon: Set(item.coordinates.as_ref().and_then(|c| c.lon)),
                flightable: Set(item.flightable.unwrap_or(false)),
                created_at: Set(now),
                updated_at: Set(now),
            },
        );
    }

    let airport_models: Vec<airports::ActiveModel> = airport_map.into_values().collect();
    let airports_synced = airport_models.len();

    for chunk in airport_models.chunks(BATCH_SIZE) {
        airports::Entity::insert_many(chunk.to_vec())
            .on_conflict(
                OnConflict::column(airports::Column::Code)
                    .update_columns([
                        airports::Column::Name,
                        airports::Column::NameTranslations,
                        airports::Column::CityCode,
                        airports::Column::CountryCode,
                        airports::Column::IataType,
                        airports::Column::TimeZone,
                        airports::Column::Lat,
                        airports::Column::Lon,
                        airports::Column::Flightable,
                        airports::Column::UpdatedAt,
                    ])
                    .to_owned(),
            )
            .exec(db)
            .await?;
    }

    Ok(SyncReport {
        countries_synced,
        cities_synced,
        airports_synced,
    })
}
