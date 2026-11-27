(function () {
  "use strict";

  const C = window.CasaVista;
  let allProperties = [];

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    if (!C.isAuthenticated()) {
      window.location.replace("login.html");
      return;
    }

    document.addEventListener("casavista:favorites-changed", renderFavorites);
    C.loadProperties().then(function (properties) {
      if (!C.isAuthenticated()) {
        return;
      }
      allProperties = properties;
      renderFavorites();
    }).catch(function () {
      C.byId("favorites-summary").textContent = "Unable to load favorites.";
    });
  }

  function renderFavorites() {
    const ids = C.getFavorites();
    const saved = allProperties.filter(function (property) {
      return ids.indexOf(property.id) !== -1;
    });

    C.byId("favorites-summary").textContent = "Saved properties: " + saved.length;
    C.byId("favorites-empty-message").hidden = saved.length !== 0;

    const list = C.byId("favorites-list");
    list.replaceChildren();
    saved.forEach(function (property) {
      list.appendChild(C.renderPropertyCard(property));
    });
    C.updateFavoritesCount();
  }
}());
