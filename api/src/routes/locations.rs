use axum::{
    Json, Router,
    extract::{Query, State},
    http::StatusCode,
    routing::get,
};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;

use crate::db::Database;

#[derive(Debug, Deserialize)]
pub struct SearchLocationsQuery {
    pub q: String,
    pub limit: Option<i64>,
    pub flightable: Option<bool>,
}

#[derive(Debug, Serialize, FromRow)]
pub struct AirportSearchResult {
    pub code: String,
    pub name: String,
    pub city_code: Option<String>,
    pub country_code: Option<String>,
    pub iata_type: Option<String>,
    pub time_zone: Option<String>,
    pub lat: Option<f64>,
    pub lon: Option<f64>,
    pub flightable: bool,
}

async fn search_locations(
    State(db): State<Database>,
    Query(params): Query<SearchLocationsQuery>,
) -> Result<Json<Vec<AirportSearchResult>>, StatusCode> {
    let q = params.q.trim();
    if q.is_empty() {
        return Ok(Json(vec![]));
    }

    let limit = params.limit.unwrap_or(15).clamp(1, 50);
    let flightable_only = params.flightable.unwrap_or(true);
    let pattern = format!("%{q}%");
    let upper_q = q.to_uppercase();

    let rows = sqlx::query_as::<_, AirportSearchResult>(
        r#"
        SELECT
            code,
            name,
            city_code,
            country_code,
            iata_type,
            time_zone,
            lat,
            lon,
            flightable
        FROM airports
        WHERE ($1 = false OR flightable = true)
          AND (
              code = $2
              OR city_code = $2
              OR name ILIKE $3
          )
        ORDER BY
            CASE WHEN code = $2 THEN 0 WHEN city_code = $2 THEN 1 ELSE 2 END,
            flightable DESC,
            name ASC
        LIMIT $4
        "#,
    )
    .bind(flightable_only)
    .bind(upper_q)
    .bind(pattern)
    .bind(limit)
    .fetch_all(&db.pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(rows))
}

pub fn router() -> Router<Database> {
    Router::new().route("/search", get(search_locations))
}
