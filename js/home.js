(function () {
  "use strict";

  const C = window.CasaVista;
  let suggestionTimer = null;

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    C.byId("city-input").addEventListener("input", handleCityInput);
    C.byId("search-form").addEventListener("submit", handleSearch);
    loadFeatured();
  }

  function hideSuggestions() {
    const list = C.byId("city-suggestions");
    list.replaceChildren();
    list.hidden = true;
  }

  function showCityError(message) {
    const error = C.byId("city-error");
    error.textContent = message;
    error.hidden = false;
  }

  function hideCityError() {
    const error = C.byId("city-error");
    error.textContent = "";
    error.hidden = true;
  }

  function handleCityInput() {
    window.clearTimeout(suggestionTimer);
    hideSuggestions();
    hideCityError();

    const value = C.byId("city-input").value.trim();
    if (!value) {
      return;
    }

    suggestionTimer = window.setTimeout(function () {
      const normalized = value.toLowerCase();
      const matches = C.CITIES.filter(function (city) {
        return city.toLowerCase().indexOf(normalized) !== -1;
      });

      if (!matches.length) {
        hideSuggestions();
        return;
      }

      const list = C.byId("city-suggestions");
      list.replaceChildren();
      matches.forEach(function (city) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = city;
        button.addEventListener("click", function () {
          C.byId("city-input").value = city;
          hideSuggestions();
          hideCityError();
          C.byId("city-input").focus();
        });
        item.appendChild(button);
        list.appendChild(item);
      });
      list.hidden = false;
    }, 400);
  }

  function handleSearch(event) {
    event.preventDefault();
    window.clearTimeout(suggestionTimer);
    hideSuggestions();

    const city = C.byId("city-input").value.trim();
    if (!city) {
      showCityError("Please enter a city.");
      return;
    }

    hideCityError();
    const purpose = C.byId("buy-radio").checked ? "Buy" : "Rent";
    const type = C.byId("property-type").value;
    C.byId("search-button").disabled = true;
    window.location.href = C.buildResultsUrl({ purpose: purpose, city: city, type: type });
  }

  function loadFeatured() {
    C.loadProperties().then(function (properties) {
      const container = C.byId("featured-properties");
      container.replaceChildren();
      properties.slice(0, 4).forEach(function (property) {
        container.appendChild(C.renderPropertyCard(property));
      });
    }).catch(function () {
      C.byId("featured-properties").textContent = "Unable to load featured properties.";
    });
  }
}());
