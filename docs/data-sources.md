# Nexus Data Sources

## Seed data

Nexus comes pre-loaded with 12 real community resources in San Francisco. This
data was gathered from public websites and directories.

### Resources included

| Name | Type | Neighborhood |
|------|------|-------------|
| St. Anthony's Dining Room | Meals | Tenderloin |
| GLIDE Daily Free Meals | Meals | Tenderloin |
| Project Open Hand | Pantry | Tenderloin |
| Martin de Porres House of Hospitality | Meals | Potrero Hill |
| St. Vincent de Paul MSC South Shelter | Shelter | SoMa |
| SF-Marin Food Bank (Shop Floor) | Pantry | Dogpatch |
| Excelsior Community Food Pantry | Pantry | Excelsior |
| The Free Farm Stand | Pantry | Mission |
| Hamilton Families | Shelter | Mission |
| Compass Family Services | Shelter | Civic Center |
| SF Community Health Center | Clinic | Tenderloin |
| Dr. George W. Davis Senior Center | Pantry | Bayview |

### Data sources

- St. Anthony's: https://www.stanthonysf.org
- GLIDE: https://glide.org
- Project Open Hand: https://www.openhand.org
- Martin de Porres: https://www.martindeporres.org
- St. Vincent de Paul SF: https://www.svdp-sf.org
- SF-Marin Food Bank: https://www.sfmfoodbank.org
- Excelsior Community Food Pantry: https://missionbaycc.org
- The Free Farm Stand: https://www.thefreefarm.org
- Hamilton Families: https://www.hamiltonfamilies.org
- Compass Family Services: https://www.compass-sf.org
- SF Community Health Center: https://www.sfchc.org

Coordinates are neighborhood-level approximations for the demo map.

### Phone numbers

Provider phone numbers in the seed data use the fictional 555-01xx range. These
cannot accidentally text a real person. In production, these would be real
registered numbers.

## Adding more resources

To add resources, edit `src/convex/seedData.ts` and add entries to the
`SEED_RESOURCES` array. Each entry needs:

- `name` and `slug` (unique identifier)
- `type` (meals, pantry, shelter, clinic, mutual_aid)
- `address`, `neighborhood`, `lat`, `lng`
- `phone` and `hours`
- `keywords` (for SMS matching)
