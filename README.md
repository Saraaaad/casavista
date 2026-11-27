# CasaVista

CasaVista is a small static real estate website built for university Software Testing and Quality Assurance coursework. It provides deterministic pages, fixed data and stable HTML locators so that Selenium WebDriver 4 tests can be written with JUnit 5, Cucumber BDD, the Page Object Model, parallel execution and CSV data-driven testing.

The site is an educational simulation only. There is no backend, database, real authentication, email delivery or third-party API. Login state and favorites are stored in browser `localStorage`.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Static JSON data
- `localStorage` for simulated authentication and favorites

No build step, package manager, framework or server-side runtime is required.

## Folder structure

```text
casavista/
├── index.html
├── properties.html
├── property.html
├── login.html
├── favorites.html
├── css/
│   └── styles.css
├── js/
│   ├── common.js
│   ├── home.js
│   ├── properties.js
│   ├── property.js
│   ├── auth.js
│   └── favorites.js
├── data/
│   └── properties.json
├── docs/
│   ├── requirements.md
│   ├── test-data.md
│   └── locators.md
├── .nojekyll
└── README.md
```

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Search form, autocomplete and featured properties |
| `properties.html` | Results, filters, sorting and pagination |
| `property.html` | Property details and contact-agent modal |
| `login.html` | Simulated login |
| `favorites.html` | Saved properties for authenticated users |

All links and asset paths are relative, so the site works from a GitHub Pages project path such as `https://USERNAME.github.io/casavista/`.

## Demo credentials

| Field | Value |
|---|---|
| Email | `test@casavista.example` |
| Password | `Test123!` |
| Display name | `Test User` |

Email matching is case-insensitive. Password matching is case-sensitive.

## Documentation

- [Functional requirements and BDD scenarios](docs/requirements.md)
- [Property dataset and expected results](docs/test-data.md)
- [Selenium locator reference](docs/locators.md)

## Local execution

Run a static file server from the project root:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

Opening an HTML file directly with `file://` is not recommended because browsers usually block `fetch()` of `data/properties.json` from local files. If JSON loading fails, property lists will be empty or show an error message.

## GitHub Pages deployment

1. Push the complete `casavista` folder to a GitHub repository.
2. In the repository, open **Settings** > **Pages**.
3. Set **Source** to **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder.
5. Save and wait for GitHub Pages to publish.
6. Visit `https://USERNAME.github.io/casavista/` (replace `USERNAME` with your GitHub username).

The empty `.nojekyll` file disables Jekyll processing so all static files are served unchanged.

## Storage and reset

CasaVista uses only these `localStorage` keys:

- `casavista:auth`
- `casavista:favorites`

The **Reset Demo Data** button in the footer asks for confirmation, removes only keys beginning with `casavista:` and returns to the homepage. **Logout** performs the same reset without confirmation, so it clears both authentication and favorites. Neither action calls `localStorage.clear()`.

Each browser profile or isolated Selenium session keeps its own state. The property dataset in `data/properties.json` is read-only at runtime.

## Known limitations

- Authentication is simulated in the browser and is not secure.
- Favorites are local to the current browser profile and are not synchronized.
- Property photos are intentionally replaced by CSS placeholders.
- The contact form does not send email and stores nothing.
- Browser compatibility has not been verified in this repository; run the tests in the target Chrome and Edge versions.
- No Selenium framework, test runner or automated browser verification is included.
