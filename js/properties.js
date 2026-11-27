(function () {
  "use strict";

  const C = window.CasaVista;
  const PAGE_SIZE = 4;
  const SORT_LABELS = {
    "default": "Default",
    "price-asc": "Price: Low to High",
    "price-desc": "Price: High to Low",
    "area-desc": "Area: Largest First"
  };

  let propertiesPromise = null;
  let allProperties = [];
  let currentResults = [];
  let originalCriteria = { purpose: "Buy", city: "", type: "All" };
  let currentCriteria = { purpose: "Buy", city: "", type: "All" };
  let currentPage = 1;
  let loadToken = 0;
  let processing = false;

  document.addEventListener("DOMContentLoaded", init);

  function copyCriteria(criteria) {
    return {
      purpose: criteria.purpose,
      city: criteria.city,
      type: criteria.type
    };
  }

  function canonicalCity(value) {
    const trimmed = String(value || "").trim();
    const match = C.CITIES.find(function (city) {
      return city.toLowerCase() === trimmed.toLowerCase();
    });
    return match || trimmed;
  }

  function init() {
    originalCriteria = {
      purpose: C.getQueryParam("purpose") || "Buy",
      city: canonicalCity(C.getQueryParam("city")),
      type: C.getQueryParam("type") || "All"
    };
    currentCriteria = copyCriteria(originalCriteria);

    C.byId("city-filter").value = originalCriteria.city;
    if (C.PROPERTY_TYPES.indexOf(originalCriteria.type) !== -1) {
      C.byId("property-type-filter").value = originalCriteria.type;
    } else {
      C.byId("property-type-filter").value = "All";
    }

    bindEvents();
    updateSummary(readFilters());
    propertiesPromise = C.loadProperties();
    loadInitial();
  }

  function buildSummary(criteria, filters, sortMode) {
    const cityText = criteria.city.trim() ? criteria.city.trim() : "all cities";
    const typeText = filters && !filters.error && filters.type !== "All" ? filters.type : criteria.type;
    const parts = [criteria.purpose + " properties in " + cityText, "Type: " + typeText];

    if (filters && !filters.error) {
      if (filters.minPrice !== null || filters.maxPrice !== null) {
        const minimum = filters.minPrice === null ? "any" : String(filters.minPrice);
        const maximum = filters.maxPrice === null ? "any" : String(filters.maxPrice);
        parts.push("Price: " + minimum + " to " + maximum);
      }
      if (filters.bedrooms > 0) {
        parts.push("Bedrooms: " + filters.bedrooms + "+");
      }
      if (filters.furnished) {
        parts.push("Furnished");
      }
      if (filters.parking) {
        parts.push("Parking");
      }
    }

    parts.push("Sort: " + (SORT_LABELS[sortMode] || SORT_LABELS.default));
    return parts.join(" | ");
  }

  function updateSummary(filters) {
    C.byId("search-summary").textContent = buildSummary(
      currentCriteria,
      filters,
      C.byId("sort-dropdown").value
    );
  }

  function bindEvents() {
    C.byId("filter-form").addEventListener("submit", function (event) {
      event.preventDefault();
      applyFilters();
    });
    C.byId("reset-filters-button").addEventListener("click", resetFilters);
    C.byId("sort-dropdown").addEventListener("change", changeSort);
    C.byId("previous-page-button").addEventListener("click", function () {
      if (currentPage > 1) {
        currentPage -= 1;
        renderResults(currentResults);
      }
    });
    C.byId("next-page-button").addEventListener("click", function () {
      const pages = totalPages(currentResults.length);
      if (currentPage < pages) {
        currentPage += 1;
        renderResults(currentResults);
      }
    });

    ["city-filter", "min-price", "max-price", "property-type-filter", "bedrooms-filter", "furnished-checkbox", "parking-checkbox"].forEach(function (id) {
      C.byId(id).addEventListener("input", hideFilterError);
      C.byId(id).addEventListener("change", hideFilterError);
    });
  }

  function showFilterError(message) {
    const error = C.byId("filter-error");
    error.textContent = message;
    error.hidden = false;
  }

  function hideFilterError() {
    C.byId("filter-error").hidden = true;
    C.byId("filter-error").textContent = "";
  }

  function parsePrice(id, label) {
    const raw = C.byId(id).value.trim();
    if (raw === "") {
      return { value: null };
    }
    if (!/^\d+(\.\d+)?$/.test(raw)) {
      return { error: label + " must be a valid non-negative number." };
    }
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0) {
      return { error: label + " cannot be negative." };
    }
    return { value: value };
  }

  function readFilters() {
    const minimum = parsePrice("min-price", "Minimum price");
    if (minimum.error) {
      return { error: "Minimum price must be a valid non-negative number." };
    }
    const maximum = parsePrice("max-price", "Maximum price");
    if (maximum.error) {
      return { error: "Maximum price must be a valid non-negative number." };
    }
    if (minimum.value !== null && maximum.value !== null && minimum.value > maximum.value) {
      return { error: "Minimum price cannot exceed maximum price." };
    }
    return {
      minPrice: minimum.value,
      maxPrice: maximum.value,
      type: C.byId("property-type-filter").value,
      bedrooms: Number(C.byId("bedrooms-filter").value),
      furnished: C.byId("furnished-checkbox").checked,
      parking: C.byId("parking-checkbox").checked
    };
  }

  function matchesSearch(property, criteria) {
    const cityMatch = !criteria.city ||
      C.normalizeCity(property.city) === C.normalizeCity(criteria.city);
    const purposeMatch = !criteria.purpose || property.purpose === criteria.purpose;
    const typeMatch = criteria.type === "All" || property.type === criteria.type;
    return cityMatch && purposeMatch && typeMatch;
  }

  function matchesFilters(property, filters) {
    if (filters.minPrice !== null && property.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== null && property.price > filters.maxPrice) {
      return false;
    }
    if (filters.type !== "All" && property.type !== filters.type) {
      return false;
    }
    if (property.bedrooms < filters.bedrooms) {
      return false;
    }
    if (filters.furnished && !property.furnished) {
      return false;
    }
    if (filters.parking && !property.parking) {
      return false;
    }
    return true;
  }

  function compareById(a, b) {
    return a.id.localeCompare(b.id);
  }

  function sortProperties(properties, mode) {
    const sortMode = mode || C.byId("sort-dropdown").value;
    const result = properties.slice();
    if (sortMode === "price-asc") {
      result.sort(function (a, b) {
        return a.price - b.price || compareById(a, b);
      });
    } else if (sortMode === "price-desc") {
      result.sort(function (a, b) {
        return b.price - a.price || compareById(a, b);
      });
    } else if (sortMode === "area-desc") {
      result.sort(function (a, b) {
        return b.area - a.area || compareById(a, b);
      });
    }
    return result;
  }

  function computeResults(filters, sortMode, criteria) {
    const activeFilters = filters || readFilters();
    const activeCriteria = criteria || currentCriteria;
    if (activeFilters.error) {
      return sortProperties(allProperties.filter(function (property) {
        return matchesSearch(property, activeCriteria);
      }), sortMode);
    }
    return sortProperties(allProperties.filter(function (property) {
      return matchesSearch(property, activeCriteria) && matchesFilters(property, activeFilters);
    }), sortMode);
  }

  function totalPages(count) {
    return Math.max(1, Math.ceil(count / PAGE_SIZE));
  }

  function renderResults(properties) {
    currentResults = properties.slice();
    const pages = totalPages(properties.length);
    if (currentPage > pages) {
      currentPage = pages;
    }

    const container = C.byId("results-container");
    const noResults = C.byId("no-results-message");
    container.replaceChildren();
    properties.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).forEach(function (property) {
      container.appendChild(C.renderPropertyCard(property));
    });

    const noun = properties.length === 1 ? "property" : "properties";
    C.byId("results-count").textContent = properties.length + " " + noun + " found.";
    noResults.hidden = properties.length !== 0;
    container.hidden = properties.length === 0;
    C.byId("current-page").textContent = "Page " + currentPage + " of " + pages;
    C.byId("previous-page-button").disabled = currentPage === 1;
    C.byId("next-page-button").disabled = currentPage === pages;
  }

  function setProcessing(value) {
    processing = value;
    C.byId("apply-filters-button").disabled = value;
    C.byId("reset-filters-button").disabled = value;
    C.byId("loading-spinner").hidden = !value;
    C.byId("results-container").hidden = value || currentResults.length === 0;
    C.byId("no-results-message").hidden = value || currentResults.length !== 0;
  }

  function finishLoading(token) {
    if (token !== loadToken) {
      return;
    }
    C.byId("loading-spinner").hidden = true;
    setProcessing(false);
  }

  function loadInitial() {
    const token = ++loadToken;
    const filters = readFilters();
    const sortMode = C.byId("sort-dropdown").value;
    const criteria = copyCriteria(currentCriteria);
    setProcessing(true);
    Promise.all([propertiesPromise, C.delay(600)]).then(function (results) {
      if (token !== loadToken) {
        return;
      }
      allProperties = results[0];
      renderResults(computeResults(filters, sortMode, criteria));
      finishLoading(token);
    }).catch(function () {
      if (token === loadToken) {
        C.byId("results-count").textContent = "Unable to load properties.";
        finishLoading(token);
      }
    });
  }

  function loadFiltered(filters, sortMode, criteria) {
    const token = ++loadToken;
    setProcessing(true);
    Promise.all([propertiesPromise, C.delay(600)]).then(function (results) {
      if (token !== loadToken) {
        return;
      }
      allProperties = results[0];
      renderResults(computeResults(filters, sortMode, criteria));
      finishLoading(token);
    }).catch(function () {
      if (token === loadToken) {
        showFilterError("Unable to load properties.");
        finishLoading(token);
      }
    });
  }

  function applyFilters() {
    const filters = readFilters();
    if (filters.error) {
      showFilterError(filters.error);
      return;
    }

    currentCriteria.city = canonicalCity(C.byId("city-filter").value);
    C.byId("city-filter").value = currentCriteria.city;
    hideFilterError();
    updateSummary(filters);
    currentPage = 1;
    loadFiltered(filters, C.byId("sort-dropdown").value, copyCriteria(currentCriteria));
  }

  function resetFilters() {
    currentCriteria = copyCriteria(originalCriteria);
    C.byId("city-filter").value = originalCriteria.city;
    C.byId("min-price").value = "";
    C.byId("max-price").value = "";
    C.byId("property-type-filter").value = C.PROPERTY_TYPES.indexOf(originalCriteria.type) !== -1 ? originalCriteria.type : "All";
    C.byId("bedrooms-filter").value = "0";
    C.byId("furnished-checkbox").checked = false;
    C.byId("parking-checkbox").checked = false;

    const filters = readFilters();
    hideFilterError();
    updateSummary(filters);
    currentPage = 1;
    loadFiltered(filters, C.byId("sort-dropdown").value, copyCriteria(currentCriteria));
  }

  function changeSort() {
    const sortMode = C.byId("sort-dropdown").value;
    hideFilterError();
    updateSummary(readFilters());
    loadToken += 1;
    if (processing) {
      setProcessing(false);
    }
    C.byId("loading-spinner").hidden = true;
    currentPage = 1;
    if (!allProperties.length) {
      loadInitial();
      return;
    }
    renderResults(sortProperties(currentResults, sortMode));
  }
}());
