use sea_orm_migration::{prelude::*, schema::*};

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let db = manager.get_connection();
        db.execute_unprepared("CREATE EXTENSION IF NOT EXISTS pg_trgm;")
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(Cities::Table)
                    .if_not_exists()
                    .col(string_len(Cities::Code, 8).primary_key())
                    .col(string_len(Cities::Name, 255))
                    .col(json_binary(Cities::NameTranslations).default(Expr::cust("'{}'::jsonb")))
                    .col(string_len_null(Cities::CountryCode, 4))
                    .col(string_len_null(Cities::TimeZone, 64))
                    .col(double_null(Cities::Lat))
                    .col(double_null(Cities::Lon))
                    .col(boolean(Cities::HasFlightableAirport).default(true))
                    .col(
                        timestamp_with_time_zone(Cities::CreatedAt)
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        timestamp_with_time_zone(Cities::UpdatedAt)
                            .default(Expr::current_timestamp()),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .if_not_exists()
                    .name("idx_cities_country_code")
                    .table(Cities::Table)
                    .col(Cities::CountryCode)
                    .to_owned(),
            )
            .await?;

        db.execute_unprepared(
            "CREATE INDEX IF NOT EXISTS idx_cities_name_trgm ON cities USING GIN (name gin_trgm_ops);",
        )
        .await?;

        db.execute_unprepared(
            "CREATE INDEX IF NOT EXISTS idx_cities_name_translations_gin ON cities USING GIN (name_translations);",
        )
        .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Cities::Table).to_owned())
            .await
    }
}

#[derive(DeriveIden)]
pub enum Cities {
    Table,
    Code,
    Name,
    NameTranslations,
    CountryCode,
    TimeZone,
    Lat,
    Lon,
    HasFlightableAirport,
    CreatedAt,
    UpdatedAt,
}
