# CasaVista Test Data

## Fixed property dataset

The application reads all properties from `data/properties.json`. The dataset is fixed and must not be changed at runtime.

| ID | City | Purpose | Type | Price | Bedrooms | Bathrooms | Area (m²) | Furnished | Parking |
|---|---|---|---|---:|---:|---:|---:|---|---|
| P001 | Bethlehem | Buy | Apartment | 75000 | 2 | 1 | 90 | true | false |
| P002 | Bethlehem | Buy | Apartment | 100000 | 3 | 2 | 120 | false | true |
| P003 | Bethlehem | Buy | House | 150000 | 4 | 3 | 180 | true | true |
| P004 | Bethlehem | Buy | Villa | 250000 | 5 | 4 | 300 | true | true |
| P005 | Bethlehem | Buy | Studio | 50000 | 1 | 1 | 45 | true | false |
| P006 | Bethlehem | Buy | Apartment | 125000 | 3 | 2 | 140 | true | true |
| P007 | Bethlehem | Rent | Apartment | 500 | 2 | 1 | 90 | true | false |
| P008 | Bethlehem | Rent | House | 800 | 3 | 2 | 150 | false | true |
| P009 | Hebron | Buy | Apartment | 85000 | 2 | 2 | 100 | false | true |
| P010 | Hebron | Rent | Studio | 300 | 1 | 1 | 40 | true | false |
| P011 | Ramallah | Buy | Apartment | 120000 | 3 | 2 | 130 | true | true |
| P012 | Ramallah | Rent | Apartment | 650 | 2 | 2 | 100 | true | true |
| P013 | Nablus | Buy | House | 110000 | 3 | 2 | 150 | false | true |
| P014 | Nablus | Rent | Apartment | 400 | 2 | 1 | 85 | false | false |
| P015 | Jerusalem | Buy | Villa | 300000 | 5 | 4 | 320 | true | true |
| P016 | Jerusalem | Rent | Apartment | 1000 | 3 | 2 | 140 | true | true |

Prices are numeric values in USD. Buy listings are displayed as `USD amount`; Rent listings are displayed as `USD amount per month`.

## Expected search results

| Search / filter | Expected count | Expected IDs |
|---|---:|---|
| Bethlehem Buy | 6 | P001, P002, P003, P004, P005, P006 |
| Bethlehem Rent | 2 | P007, P008 |
| Bethlehem Buy Apartment | 3 | P001, P002, P006 |
| Bethlehem Buy price 75000 to 125000 inclusive | 3 | P001, P002, P006 |
| Bethlehem Buy Apartment with at least 3 bedrooms | 2 | P002, P006 |
| Bethlehem Buy Apartment with parking | 2 | P002, P006 |
| Bethlehem Buy with furnished only | 5 | P001, P003, P004, P005, P006 |
| Bethlehem Buy maximum price 49999 | 0 | none |
| Jerusalem Rent | 1 | P016 |
| Hebron Buy | 1 | P009 |
| Unsupported city | 0 | none |

## Expected sorting results

| Search | Sort option | Expected ID order |
|---|---|---|
| Bethlehem Buy | Default | P001, P002, P003, P004, P005, P006 |
| Bethlehem Buy | Price: Low to High | P005, P001, P002, P006, P003, P004 |
| Bethlehem Buy | Price: High to Low | P004, P003, P006, P002, P001, P005 |
| Bethlehem Buy | Area: Largest First | P004, P003, P006, P002, P001, P005 |

Tie-breaks use property ID ascending. For example, no two Bethlehem Buy properties share the same price or area, so the tie-breaker is exercised only if the dataset is extended or other searches contain equal values.

## Expected pagination

For Bethlehem Buy:

- Page 1: P001, P002, P003, P004
- Page 2: P005, P006
- Current page reads `Page 1 of 2` then `Page 2 of 2`
- Previous is disabled on page 1; Next is disabled on page 2

## Demo account

| Field | Value |
|---|---|
| Email | `test@casavista.example` |
| Password | `Test123!` |
| Display name | `Test User` |

Case-insensitive email examples that should succeed: `TEST@CASAVISTA.EXAMPLE`, `Test@CasaVista.Example`.

Case-sensitive password examples that should fail: `test123!`, `TEST123!`, `Test123`.

## Storage keys

| Key | Value type | Purpose |
|---|---|---|
| `casavista:auth` | JSON object | Simulated login state and display name |
| `casavista:favorites` | JSON array of property ID strings | Saved property IDs |

Tests should isolate each browser session/profile to avoid shared state during parallel execution.
