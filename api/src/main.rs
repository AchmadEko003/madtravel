mod db;

use std::env;

use db::Database;
use migration::{Migrator, MigratorTrait};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();

    let database_url =
        env::var("DATABASE_URL").expect("DATABASE_URL must be set in environment or .env");

    let db = Database::connect(&database_url).await?;
    println!("Connected to PostgreSQL via sqlx & SeaORM.");

    Migrator::up(&db.orm, None).await?;
    println!("Database migrations are up to date.");

    // Example sqlx query using the shared pool:
    let (version,): (String,) = sqlx::query_as("SELECT version()")
        .fetch_one(&db.pool)
        .await?;
    println!("PostgreSQL version: {version}");

    Ok(())
}
