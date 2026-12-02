use sea_orm::entity::prelude::*;

#[derive(Clone, Debug, PartialEq, DeriveEntityModel)]
#[sea_orm(table_name = "airports")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = false)]
    pub code: String,
    pub name: String,
    #[sea_orm(column_type = "JsonBinary")]
    pub name_translations: Json,
    pub city_code: Option<String>,
    pub country_code: Option<String>,
    pub iata_type: Option<String>,
    pub time_zone: Option<String>,
    pub lat: Option<f64>,
    pub lon: Option<f64>,
    pub flightable: bool,
    pub created_at: DateTimeWithTimeZone,
    pub updated_at: DateTimeWithTimeZone,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {
    #[sea_orm(
        belongs_to = "super::cities::Entity",
        from = "Column::CityCode",
        to = "super::cities::Column::Code",
        on_update = "NoAction",
        on_delete = "SetNull"
    )]
    Cities,
}

impl Related<super::cities::Entity> for Entity {
    fn to() -> RelationDef {
        Relation::Cities.def()
    }
}

impl ActiveModelBehavior for ActiveModel {}
