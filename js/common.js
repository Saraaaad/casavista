(function () {
  "use strict";

  const STORAGE_PREFIX = "casavista:";
  const KEYS = {
    auth: STORAGE_PREFIX + "auth",
    favorites: STORAGE_PREFIX + "favorites"
  };
  const CITIES = ["Bethlehem", "Hebron", "Ramallah", "Nablus", "Jerusalem"];
  const PROPERTY_TYPES = ["All", "Apartment", "House", "Villa", "Studio"];
  const DEMO_USER = {
    email: "test@casavista.example",
    password: "Test123!",
    name: "Test User"
  };
  const numberFormatter = new Intl.NumberFormat("en-US");

  let commonInitialized = false;

  function byId(id) {
    return document.getElementById(id);
  }

  function delay(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  function loadProperties() {
    return fetch("data/properties.json").then(function (response) {
      if (!response.ok) {
        throw new Error("Unable to load property data.");
      }
      return response.json();
    }).then(function (data) {
      if (!data || !Array.isArray(data.properties)) {
        throw new Error("Invalid property data.");
      }
      return data.properties;
    });
  }

  function formatPrice(property) {
    const amount = numberFormatter.format(property.price);
    if (property.purpose === "Rent") {
      return "USD " + amount + " per month";
    }
    return "USD " + amount;
  }

  function normalizeCity(value) {
    return String(value || "").trim().toLowerCase();
  }

  function isValidCity(value) {
    const normalized = normalizeCity(value);
    return CITIES.some(function (city) {
      return city.toLowerCase() === normalized;
    });
  }

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name) || "";
  }

  function buildResultsUrl(criteria) {
    const params = new URLSearchParams();
    params.set("purpose", criteria.purpose || "Buy");
    params.set("city", criteria.city || "");
    params.set("type", criteria.type || "All");
    return "properties.html?" + params.toString();
  }

  function readJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  function getAuthUser() {
    const user = readJSON(KEYS.auth, null);
    return user && user.email ? user : null;
  }

  function isAuthenticated() {
    return getAuthUser() !== null;
  }

  function setAuthUser(email) {
    writeJSON(KEYS.auth, {
      email: DEMO_USER.email,
      name: DEMO_USER.name
    });
  }

  function clearAuth() {
    window.localStorage.removeItem(KEYS.auth);
  }

  function getFavorites() {
    const favorites = readJSON(KEYS.favorites, []);
    return Array.isArray(favorites) ? favorites.filter(function (id) {
      return typeof id === "string";
    }) : [];
  }

  function saveFavorites(favorites) {
    writeJSON(KEYS.favorites, favorites);
  }

  function hasFavorite(id) {
    return getFavorites().indexOf(id) !== -1;
  }

  function addFavorite(id) {
    const favorites = getFavorites();
    if (favorites.indexOf(id) === -1) {
      favorites.push(id);
      saveFavorites(favorites);
    }
  }

  function removeFavorite(id) {
    saveFavorites(getFavorites().filter(function (favoriteId) {
      return favoriteId !== id;
    }));
  }

  function resetDemoData() {
    Object.keys(window.localStorage).forEach(function (key) {
      if (key.indexOf(STORAGE_PREFIX) === 0) {
        window.localStorage.removeItem(key);
      }
    });
  }

  function updateFavoritesCount() {
    const countElement = byId("favorites-count");
    if (countElement) {
      countElement.textContent = String(getFavorites().length);
    }
  }

  function updateAuthNavigation() {
    const user = getAuthUser();
    const loginLink = byId("login-link");
    const logoutButton = byId("logout-button");
    const userName = byId("user-display-name");

    if (loginLink) {
      loginLink.hidden = user !== null;
    }
    if (logoutButton) {
      logoutButton.hidden = user === null;
    }
    if (userName) {
      userName.hidden = user === null;
      userName.textContent = user ? user.name : "";
    }
  }

  function notifyFavorite(message) {
    const notification = byId("favorite-notification");
    if (notification) {
      notification.textContent = message;
      notification.className = "success";
      notification.hidden = false;
    }
  }

  function updateFavoriteButtons(id) {
    const favorite = hasFavorite(id);
    const buttons = document.querySelectorAll('[data-testid="favorite-button"][data-property-id="' + id + '"]');
    buttons.forEach(function (button) {
      button.textContent = favorite ? "Remove from Favorites" : "Add to Favorites";
      button.setAttribute("aria-pressed", favorite ? "true" : "false");
      button.classList.toggle("is-favorite", favorite);
    });
  }

  function renderPropertyCard(property) {
    const card = document.createElement("article");
    card.className = "property-card";
    card.setAttribute("data-testid", "property-card");
    card.setAttribute("data-property-id", property.id);

    const placeholder = document.createElement("div");
    placeholder.className = "property-placeholder";
    placeholder.innerHTML = '<span class="house-icon" aria-hidden="true">&#8962;</span>' +
      '<span class="property-type-label"></span>';
    placeholder.querySelector(".property-type-label").textContent = property.type;

    const content = document.createElement("div");
    content.className = "card-content";

    const idLine = document.createElement("div");
    idLine.className = "property-id";
    idLine.textContent = "ID: " + property.id;

    const title = document.createElement("h3");
    title.textContent = property.title;

    const price = document.createElement("div");
    price.className = "property-price";
    price.setAttribute("data-testid", "property-price");
    price.textContent = formatPrice(property);

    const city = document.createElement("div");
    city.setAttribute("data-testid", "property-city");
    city.textContent = property.city;

    const meta = document.createElement("p");
    meta.className = "property-meta";
    meta.textContent = property.type + " | " + property.bedrooms + " bedrooms | " + property.area + " m²";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.className = "favorite-button";
    favoriteButton.setAttribute("data-testid", "favorite-button");
    favoriteButton.setAttribute("data-property-id", property.id);
    favoriteButton.textContent = hasFavorite(property.id) ? "Remove from Favorites" : "Add to Favorites";
    favoriteButton.setAttribute("aria-pressed", hasFavorite(property.id) ? "true" : "false");
    if (hasFavorite(property.id)) {
      favoriteButton.classList.add("is-favorite");
    }

    const detailsLink = document.createElement("a");
    detailsLink.className = "button";
    detailsLink.setAttribute("data-testid", "view-details");
    detailsLink.href = "property.html?id=" + encodeURIComponent(property.id);
    detailsLink.textContent = "View Details";

    actions.appendChild(favoriteButton);
    actions.appendChild(detailsLink);
    content.appendChild(idLine);
    content.appendChild(title);
    content.appendChild(price);
    content.appendChild(city);
    content.appendChild(meta);
    content.appendChild(actions);
    card.appendChild(placeholder);
    card.appendChild(content);
    return card;
  }

  function getResultsReferrer() {
    const fallback = "properties.html?purpose=Buy";
    if (!document.referrer) {
      return fallback;
    }
    try {
      const referrer = new URL(document.referrer, window.location.href);
      if (referrer.pathname.indexOf("properties.html") === -1) {
        return fallback;
      }
      return "properties.html" + referrer.search;
    } catch (error) {
      return fallback;
    }
  }

  function initCommon() {
    if (commonInitialized) {
      return;
    }
    commonInitialized = true;

    updateAuthNavigation();
    updateFavoritesCount();

    const logoutButton = byId("logout-button");
    if (logoutButton) {
      logoutButton.addEventListener("click", function () {
        resetDemoData();
        window.location.href = "index.html";
      });
    }

    const resetButton = byId("reset-demo-button");
    if (resetButton) {
      resetButton.addEventListener("click", function () {
        const confirmed = window.confirm("Reset all CasaVista demo data? This clears your login and favorites.");
        if (confirmed) {
          resetDemoData();
          window.location.href = "index.html";
        }
      });
    }

    document.addEventListener("click", function (event) {
      const button = event.target.closest('[data-testid="favorite-button"]');
      if (!button) {
        return;
      }
      event.preventDefault();
      const id = button.getAttribute("data-property-id");
      if (!id) {
        return;
      }
      if (!isAuthenticated()) {
        window.location.href = "login.html";
        return;
      }
      const wasFavorite = hasFavorite(id);
      if (wasFavorite) {
        removeFavorite(id);
      } else {
        addFavorite(id);
      }
      updateFavoriteButtons(id);
      updateFavoritesCount();
      notifyFavorite(id + (wasFavorite ? " removed from favorites." : " added to favorites."));
      document.dispatchEvent(new CustomEvent("casavista:favorites-changed", {
        detail: { id: id, added: !wasFavorite }
      }));
    });
  }

  window.CasaVista = {
    CITIES: CITIES,
    PROPERTY_TYPES: PROPERTY_TYPES,
    DEMO_USER: DEMO_USER,
    KEYS: KEYS,
    byId: byId,
    delay: delay,
    loadProperties: loadProperties,
    formatPrice: formatPrice,
    normalizeCity: normalizeCity,
    isValidCity: isValidCity,
    getQueryParam: getQueryParam,
    buildResultsUrl: buildResultsUrl,
    getAuthUser: getAuthUser,
    isAuthenticated: isAuthenticated,
    setAuthUser: setAuthUser,
    clearAuth: clearAuth,
    getFavorites: getFavorites,
    hasFavorite: hasFavorite,
    addFavorite: addFavorite,
    removeFavorite: removeFavorite,
    resetDemoData: resetDemoData,
    updateAuthNavigation: updateAuthNavigation,
    updateFavoritesCount: updateFavoritesCount,
    updateFavoriteButtons: updateFavoriteButtons,
    notifyFavorite: notifyFavorite,
    renderPropertyCard: renderPropertyCard,
    getResultsReferrer: getResultsReferrer
  };

  document.addEventListener("DOMContentLoaded", initCommon);
}());
