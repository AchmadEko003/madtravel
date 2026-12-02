use sea_orm_migration::{prelude::*, schema::*};

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Countries::Table)
                    .if_not_exists()
                    .col(string_len(Countries::Code, 4).primary_key())
                    .col(string_len(Countries::Name, 255))
                    .col(
                        json_binary(Countries::NameTranslations)
                            .default(Expr::cust("'{}'::jsonb")),
                    )
                    .col(string_len_null(Countries::Currency, 8))
                    .col(
                        timestamp_with_time_zone(Countries::CreatedAt)
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        timestamp_with_time_zone(Countries::UpdatedAt)
                            .default(Expr::current_timestamp()),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .if_not_exists()
                    .name("idx_countries_currency")
                    .table(Countries::Table)
                    .col(Countries::Currency)
                    .to_owned(),
            )
            .await?;

        let db = manager.get_connection();
        db.execute_unprepared(
            "CREATE INDEX IF NOT EXISTS idx_countries_name_trgm ON countries USING GIN (name gin_trgm_ops);",
        )
        .await?;

        db.execute_unprepared(
            "CREATE INDEX IF NOT EXISTS idx_countries_name_translations_gin ON countries USING GIN (name_translations);",
        )
        .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Countries::Table).to_owned())
            .await
    }
}

#[derive(DeriveIden)]
enum Countries {
    Table,
    Code,
    Name,
    NameTranslations,
    Currency,
    CreatedAt,
    UpdatedAt,
}
