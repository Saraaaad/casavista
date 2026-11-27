# CasaVista Functional Requirements

## Project overview

CasaVista is a static real estate website for practicing Selenium WebDriver automation. It has five pages, one fixed JSON dataset and deterministic UI messages. The application intentionally avoids production features so tests remain stable.

## General requirements

- The site must work as static files with no backend or database.
- All navigation, CSS, JavaScript and JSON references must use relative paths.
- Property data must come only from `data/properties.json`.
- Property images must not be downloaded or generated; CSS placeholders are used.
- All important interactive elements must have stable, unique IDs.
- Repeated property cards must expose the documented `data-testid` attributes.
- All messages must be rendered as visible text by JavaScript and must not depend on browser-native validation bubbles.
- Each browser profile keeps its own state through `localStorage` keys prefixed with `casavista:`.
- The footer **Reset Demo Data** button must confirm before clearing only CasaVista keys and returning to `index.html`.

## Homepage requirements

- Navigation contains Home, Buy, Rent, Favorites and Login or Logout.
- Authenticated users see their display name and a Logout button.
- The search form contains Buy/Rent radios, City input, property-type dropdown and Search button.
- Supported cities are Bethlehem, Hebron, Ramallah, Nablus and Jerusalem.
- Property types are All, Apartment, House, Villa and Studio.
- City matching during search is case-insensitive and trims leading/trailing spaces.
- Autocomplete suggestions appear exactly 400 ms after typing and can be selected with a click.
- Empty city input shows `Please enter a city.`
- Unsupported cities lead to a results page with no matching properties.
- A successful search navigates to `properties.html` with `purpose`, `city` and `type` query parameters.
- A small selection of featured properties is displayed below the search form.

## Search results requirements

- Each result card shows ID, title, CSS placeholder, price, city, type, bedrooms, area, favorite button and details link.
- Purchase prices are shown in USD; rental prices are shown in USD per month.
- The total number of matching properties is displayed.
- Filters: city, minimum price, maximum price, property type, minimum bedrooms, furnished and parking.
- The city filter can change the city after the initial search. An empty city filter means all cities.
- Price boundaries are inclusive. Empty price fields mean no restriction.
- Negative or non-numeric prices are invalid. Minimum price cannot exceed maximum price.
- Invalid filters show a visible error and do not change the current results.
- Reset Filters restores the original search criteria and clears all filter controls.
- Sorting options are Default, Price: Low to High, Price: High to Low and Area: Largest First.
- Numeric sorting uses the property ID as a tie-breaker.
- Four properties are shown per page with Previous and Next buttons.
- Changing filters or sorting returns to page one.
- No matches show `No properties found.`
- Initial results loading and valid filter application show a loading indicator for exactly 600 ms before rendering.
- Stale asynchronous operations may not overwrite newer results.

## Property details requirements

- The page opens a property by ID, for example `property.html?id=P001`.
- Details include title, price, city, type, purpose, bedrooms, bathrooms, area, description, furnished status and parking status.
- The page includes Add to Favorites, Contact Agent and Back to Results controls.
- An invalid ID displays `Property not found.`
- Contact Agent opens a modal with Name, Email, Message, Send and Close.
- Name and Email are required. Email must be in a valid format. Message must contain at least 10 characters.
- Validation errors are shown as visible text.
- Valid submission shows a loading indicator for 800 ms, then `Your message has been sent successfully.`
- No email is actually sent.

## Login requirements

- Demo account: `test@casavista.example` / `Test123!`; display name `Test User`.
- The page clearly states that authentication is an educational simulation.
- Email, Password, Show/Hide Password and Login controls are provided.
- Empty email shows `Email is required.`
- Empty password shows `Password is required.`
- Invalid email format shows `Please enter a valid email address.`
- Wrong credentials show `Invalid email or password.`
- Email matching is case-insensitive; password matching is case-sensitive.
- Login takes exactly 500 ms and shows a loading indicator.
- Successful login stores state in `localStorage` and redirects to `index.html`.
- Logout clears all CasaVista storage (authentication and favorites), shows a favorites count of 0 and redirects to `index.html`.

## Favorites requirements

- Only authenticated users can save properties or open `favorites.html`.
- Unauthenticated users are redirected to `login.html`.
- Favorites use permanent property IDs and cannot be duplicated.
- Favorites persist after refresh.
- The navigation shows the favorites count.
- Adding or removing a favorite shows a success notification.
- An empty favorites list shows `You have no favorite properties yet.`

## Asynchronous behavior

| Action | Delay | Indicator |
|---|---|---|
| Autocomplete suggestions | 400 ms | None required |
| Search results / filtering | 600 ms | `loading-spinner` |
| Login | 500 ms | `login-spinner` |
| Contact submission | 800 ms | `contact-spinner` |

Submission buttons are disabled while processing. Messages remain visible until the next relevant user action.

## Proposed BDD scenarios

1. **Successful Buy search from homepage**  
   Given I am on the homepage When I select Buy, enter `bethlehem` and choose Apartment And I click Search Then I am on the results page with 3 properties.

2. **Search trims city spaces**  
   Given I am on the homepage When I enter `  Ramallah  ` and search Then results contain only Ramallah properties.

3. **Empty city validation**  
   Given I am on the homepage When I clear the city input and click Search Then `Please enter a city.` is displayed.

4. **Autocomplete suggestion selection**  
   Given I am on the homepage When I type `Hebr` and wait 400 ms Then `Hebron` is suggested When I select the suggestion Then the city input contains `Hebron`.

5. **Unsupported city search**  
   Given I search for `Unknown City` Then `No properties found.` is displayed.

6. **Rent navigation**  
   Given I am on any page When I click Rent Then the results page shows Rent properties.

7. **Minimum and maximum price filter**  
   Given I search Bethlehem Buy When I filter price from 75000 to 125000 and apply Then 3 properties are shown.

8. **Furnished and parking combination**  
   Given I search Bethlehem Buy Apartment When I enable Furnished only and Parking only Then P002 and P006 are shown.

9. **Minimum bedrooms filter**  
   Given I search Bethlehem Buy Apartment When I choose at least 3 bedrooms Then P002 and P006 are shown.

10. **Invalid negative price**  
    Given I search Bethlehem Buy When I enter `-1` as minimum price and apply Then a visible filter error is shown and the original results remain.

11. **Invalid non-numeric price**  
    Given I search Bethlehem Buy When I enter `abc` as maximum price and apply Then a visible filter error is shown.

12. **Minimum greater than maximum**  
    Given I search Bethlehem Buy When minimum price is greater than maximum price and I apply Then `Minimum price cannot exceed maximum price.` is shown.

13. **Reset filters**  
    Given I applied a filter on Bethlehem Buy When I click Reset Filters Then all 6 original properties are shown on page one.

14. **Price ascending sort**  
    Given I search Bethlehem Buy When I sort by Price: Low to High Then IDs appear as P005, P001, P002, P006, P003, P004.

15. **Area descending sort**  
    Given I search Bethlehem Buy When I sort by Area: Largest First Then the largest-area property appears first.

16. **Pagination**  
    Given I search Bethlehem Buy Then page one contains 4 cards When I click Next Then page two contains 2 cards.

17. **Sorting returns to first page**  
    Given I am on page two of Bethlehem Buy When I change sorting Then Page 1 is displayed.

18. **Property details**  
    Given I open `property.html?id=P003` Then the title, price, city, bedrooms and area are displayed.

19. **Invalid property ID**  
    Given I open `property.html?id=INVALID` Then `Property not found.` is displayed.

20. **Contact modal validation**  
    Given I open property P001 and click Contact Agent When I submit empty fields Then validation errors are displayed.

21. **Short contact message**  
    Given the contact modal is open When I enter a 9-character message and send Then a minimum-length error is displayed.

22. **Successful contact submission**  
    Given I fill valid contact fields When I click Send And I wait 800 ms Then `Your message has been sent successfully.` is displayed.

23. **Successful login**  
    Given I am on the login page When I enter the demo credentials and click Login Then I am redirected to the homepage And `Test User` is displayed.

24. **Case-insensitive email login**  
    Given I am on the login page When I enter `TEST@CASAVISTA.EXAMPLE` and the correct password Then login succeeds.

25. **Incorrect credentials**  
    Given I am on the login page When I enter a wrong password Then `Invalid email or password.` is displayed.

26. **Show and hide password**  
    Given the password field is masked When I click Show Password Then the field is text When I click Hide Password Then the field is password again.

27. **Favorite requires login**  
    Given I am not authenticated When I click Add to Favorites on a card Then I am redirected to `login.html`.

28. **Add and persist favorite**  
    Given I am authenticated When I add P011 to favorites And I refresh the favorites page Then P011 is still listed.

29. **Remove favorite**  
    Given P011 is in my favorites When I remove it from the favorites page Then P011 is no longer listed And a success notification is displayed.

30. **Unauthenticated favorites access**  
    Given I am not authenticated When I open `favorites.html` Then I am redirected to `login.html`.

31. **Reset demo data**  
    Given I have favorites and an authenticated session When I click Reset Demo Data and confirm Then CasaVista storage keys are cleared And I am redirected to the homepage.

32. **Logout clears favorites**  
    Given I am authenticated with saved favorites When I click Logout Then I am redirected to the homepage And `casavista:auth` and `casavista:favorites` no longer exist And the favorites count is 0.
