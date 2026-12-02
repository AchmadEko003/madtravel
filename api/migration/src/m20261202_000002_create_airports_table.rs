use sea_orm_migration::{prelude::*, schema::*};

use crate::m20261202_000001_create_cities_table::Cities;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Airports::Table)
                    .if_not_exists()
                    .col(string_len(Airports::Code, 8).primary_key())
                    .col(string_len(Airports::Name, 255))
                    .col(
                        json_binary(Airports::NameTranslations)
                            .default(Expr::cust("'{}'::jsonb")),
                    )
                    .col(string_len_null(Airports::CityCode, 8))
                    .col(string_len_null(Airports::CountryCode, 4))
                    .col(string_len_null(Airports::IataType, 32))
                    .col(string_len_null(Airports::TimeZone, 64))
                    .col(double_null(Airports::Lat))
                    .col(double_null(Airports::Lon))
                    .col(boolean(Airports::Flightable).default(true))
                    .col(
                        timestamp_with_time_zone(Airports::CreatedAt)
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        timestamp_with_time_zone(Airports::UpdatedAt)
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_airports_city")
                            .from(Airports::Table, Airports::CityCode)
                            .to(Cities::Table, Cities::Code)
                            .on_delete(ForeignKeyAction::SetNull),
                    )
                    .to_owned(),
            )
            .await?;

        for (name, col) in [
            ("idx_airports_city_code", Airports::CityCode),
            ("idx_airports_country_code", Airports::CountryCode),
            ("idx_airports_flightable", Airports::Flightable),
        ] {
            manager
                .create_index(
                    Index::create()
                        .if_not_exists()
                        .name(name)
                        .table(Airports::Table)
                        .col(col)
                        .to_owned(),
                )
                .await?;
        }

        let db = manager.get_connection();
        db.execute_unprepared(
            "CREATE INDEX IF NOT EXISTS idx_airports_name_trgm ON airports USING GIN (name gin_trgm_ops);",
        )
        .await?;

        db.execute_unprepared(
            "CREATE INDEX IF NOT EXISTS idx_airports_name_translations_gin ON airports USING GIN (name_translations);",
        )
        .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Airports::Table).to_owned())
            .await
    }
}

#[derive(DeriveIden)]
enum Airports {
    Table,
    Code,
    Name,
    NameTranslations,
    CityCode,
    CountryCode,
    IataType,
    TimeZone,
    Lat,
    Lon,
    Flightable,
    CreatedAt,
    UpdatedAt,
}
