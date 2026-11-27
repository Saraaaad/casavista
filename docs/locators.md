# CasaVista Selenium Locator Reference

All locators below are stable and unique within a page. Repeated property cards use `data-testid` attributes instead of IDs.

## Navigation (all pages)

| Element | ID | Type |
|---|---|---|
| Home link | `home-link` | `<a>` |
| Buy link | `buy-link` | `<a>` |
| Rent link | `rent-link` | `<a>` |
| Favorites link | `favorites-link` | `<a>` |
| Favorites count | `favorites-count` | `<span>` |
| Login link | `login-link` | `<a>`, hidden when authenticated |
| Logout button | `logout-button` | `<button>`, hidden when unauthenticated |
| User display name | `user-display-name` | `<span>`, hidden when unauthenticated |
| Reset Demo Data | `reset-demo-button` | `<button>` |

## Homepage (`index.html`)

| Element | ID |
|---|---|
| City input | `city-input` |
| Autocomplete suggestions | `city-suggestions` |
| City error | `city-error` |
| Buy radio | `buy-radio` |
| Rent radio | `rent-radio` |
| Property type dropdown | `property-type` |
| Search button | `search-button` |
| Featured container | `featured-properties` |

Suggestions are `<button>` elements inside `#city-suggestions`.

## Search results (`properties.html`)

| Element | ID |
|---|---|
| City filter | `city-filter` |
| Minimum price | `min-price` |
| Maximum price | `max-price` |
| Property type filter | `property-type-filter` |
| Minimum bedrooms | `bedrooms-filter` |
| Furnished checkbox | `furnished-checkbox` |
| Parking checkbox | `parking-checkbox` |
| Apply Filters button | `apply-filters-button` |
| Reset Filters button | `reset-filters-button` |
| Filter error | `filter-error` |
| Sort dropdown | `sort-dropdown` |
| Results count | `results-count` |
| Results container | `results-container` |
| Loading spinner | `loading-spinner` |
| No results message | `no-results-message` |
| Next page button | `next-page-button` |
| Previous page button | `previous-page-button` |
| Current page | `current-page` |

Sort values: `default`, `price-asc`, `price-desc`, `area-desc`.

## Property details (`property.html`)

| Element | ID |
|---|---|
| Property title | `property-title` |
| Property price | `property-price` |
| Property city | `property-city` |
| Property area | `property-area` |
| Property bedrooms | `property-bedrooms` |
| Add to Favorites button | `add-favorite-button` |
| Contact Agent button | `contact-agent-button` |
| Back to Results link | `back-to-results` |
| Property not found message | `property-not-found` |

Additional detail IDs: `property-bathrooms`, `property-purpose`, `property-type-detail`, `property-furnished`, `property-parking`, `property-description`.

## Login (`login.html`)

| Element | ID |
|---|---|
| Email input | `login-email` |
| Password input | `login-password` |
| Login button | `login-button` |
| General login error | `login-error` |
| Email error | `login-email-error` |
| Password error | `login-password-error` |
| Login spinner | `login-spinner` |
| Show/Hide Password button | `show-password-button` |

## Contact modal (`property.html`)

| Element | ID |
|---|---|
| Modal container | `contact-modal` |
| Name input | `contact-name` |
| Email input | `contact-email` |
| Message textarea | `contact-message` |
| Send button | `send-message-button` |
| Close button | `close-modal-button` |
| Spinner | `contact-spinner` |
| Success message | `contact-success` |

Validation error IDs: `contact-name-error`, `contact-email-error`, `contact-message-error`.

## Favorites (`favorites.html`)

| Element | ID |
|---|---|
| Favorites list | `favorites-list` |
| Empty message | `favorites-empty-message` |
| Notification | `favorite-notification` |
| Summary | `favorites-summary` |

`favorite-notification` also exists on other pages so add/remove feedback is observable wherever a favorite button appears.

## Repeated property cards

Every rendered card uses:

```html
<article data-testid="property-card" data-property-id="P001"> ... </article>
```

Inside each card:

| Element | Attribute |
|---|---|
| Price | `data-testid="property-price"` |
| City | `data-testid="property-city"` |
| Favorite button | `data-testid="favorite-button"` and `data-property-id="P001"` |
| View Details link | `data-testid="view-details"` |

The favorite button is a native `<button>`; View Details is a native `<a>`.

## Visible messages

| Message | Where |
|---|---|
| `Please enter a city.` | `#city-error` |
| `No properties found.` | `#no-results-message` |
| `Property not found.` | `#property-title`, `#property-not-found` |
| `Your message has been sent successfully.` | `#contact-success` |
| `Invalid email or password.` | `#login-error` |
| `Email is required.` | `#login-email-error` |
| `Password is required.` | `#login-password-error` |
| `Please enter a valid email address.` | `#login-email-error`, `#contact-email-error` |
| `You have no favorite properties yet.` | `#favorites-empty-message` |

## Waiting guidance

Use explicit waits for these observable states:

- `#city-suggestions` visible after 400 ms
- `#loading-spinner` visible, then hidden after 600 ms
- `#login-spinner` visible, then hidden after 500 ms
- `#contact-spinner` visible, then hidden after 800 ms
- `#favorite-notification` visible after a favorite action
- `data-testid="property-card"` count changes after rendering
