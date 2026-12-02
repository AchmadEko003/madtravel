use std::env;

use api::{db::Database, routes, sync_locations};
use migration::{Migrator, MigratorTrait};
use tower_http::{cors::CorsLayer, trace::TraceLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();

    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "api=info,tower_http=info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let database_url =
        env::var("DATABASE_URL").expect("DATABASE_URL must be set in environment or .env");
    let addr = env::var("API_ADDR").unwrap_or_else(|_| "0.0.0.0:8080".to_string());
    let base_url = env::var("TRAVELPAYOUTS_BASE_URL").ok();

    let db = Database::connect(&database_url).await?;
    tracing::info!("Connected to PostgreSQL via sqlx & SeaORM.");

    Migrator::up(&db.orm, None).await?;
    tracing::info!("Database migrations are up to date.");

    let report = sync_locations::sync_travelpayouts_locations(&db.orm, base_url.as_deref()).await?;
    tracing::info!(
        "Synced {} countries, {} cities, and {} airports from Travelpayouts.",
        report.countries_synced,
        report.cities_synced,
        report.airports_synced
    );

    let app = routes::create_router(db)
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http());

    let listener = tokio::net::TcpListener::bind(&addr).await?;
    tracing::info!("Axum server listening on http://{addr}");
    axum::serve(listener, app).await?;

    Ok(())
}
