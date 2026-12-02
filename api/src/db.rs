use std::time::Duration;

use sea_orm::{DatabaseConnection, SqlxPostgresConnector};
use sqlx::{PgPool, postgres::PgPoolOptions};

/// Holds both a SeaORM `DatabaseConnection` and the underlying `sqlx::PgPool`.
#[derive(Clone)]
pub struct Database {
    pub orm: DatabaseConnection,
    pub pool: PgPool,
}

impl Database {
    /// Connects to PostgreSQL using `sqlx::PgPoolOptions` and wraps the same pool
    /// in a SeaORM `DatabaseConnection` so both share one connection pool.
    pub async fn connect(database_url: &str) -> Result<Self, sqlx::Error> {
        let pool = PgPoolOptions::new()
            .max_connections(10)
            .min_connections(1)
            .acquire_timeout(Duration::from_secs(10))
            .connect(database_url)
            .await?;

        let orm = SqlxPostgresConnector::from_sqlx_postgres_pool(pool.clone());

        Ok(Self { orm, pool })
    }
}
