pub use sea_orm_migration::prelude::*;

mod m20261202_000001_create_cities_table;
mod m20261202_000002_create_airports_table;
mod m20261202_000003_create_countries_table;

pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m20261202_000001_create_cities_table::Migration),
            Box::new(m20261202_000002_create_airports_table::Migration),
            Box::new(m20261202_000003_create_countries_table::Migration),
        ]
    }
}
