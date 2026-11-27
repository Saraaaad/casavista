(function () {
  "use strict";

  const C = window.CasaVista;
  let currentPropertyId = "";
  let sending = false;

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    C.byId("back-to-results").href = C.getResultsReferrer();
    bindContactModal();
    loadProperty(C.getQueryParam("id").trim());
  }

  function loadProperty(id) {
    C.loadProperties().then(function (properties) {
      const property = properties.find(function (item) {
        return item.id === id;
      });
      if (!property) {
        showNotFound();
        return;
      }
      showProperty(property);
    }).catch(function () {
      showNotFound();
    });
  }

  function showNotFound() {
    C.byId("property-title").textContent = "Property not found.";
    C.byId("property-not-found").hidden = false;
    C.byId("property-details").hidden = true;
    C.byId("contact-modal").hidden = true;
  }

  function setText(id, value) {
    C.byId(id).textContent = String(value);
  }

  function showProperty(property) {
    currentPropertyId = property.id;
    C.byId("property-title").textContent = property.title;
    C.byId("property-not-found").hidden = true;
    C.byId("property-details").hidden = false;

    C.byId("property-type-placeholder").textContent = property.type;
    setText("property-price", C.formatPrice(property));
    setText("property-city", property.city);
    setText("property-type-detail", property.type);
    setText("property-purpose", property.purpose);
    setText("property-bedrooms", property.bedrooms);
    setText("property-bathrooms", property.bathrooms);
    setText("property-area", property.area + " m²");
    setText("property-furnished", property.furnished ? "Yes" : "No");
    setText("property-parking", property.parking ? "Yes" : "No");
    setText("property-description", property.description);

    const favoriteButton = C.byId("add-favorite-button");
    favoriteButton.setAttribute("data-property-id", property.id);
    C.updateFavoriteButtons(property.id);
  }

  function setError(id, message) {
    const element = C.byId(id);
    element.textContent = message;
    element.hidden = false;
  }

  function clearError(id) {
    const element = C.byId(id);
    element.textContent = "";
    element.hidden = true;
  }

  function clearContactErrors() {
    clearError("contact-name-error");
    clearError("contact-email-error");
    clearError("contact-message-error");
    C.byId("contact-success").hidden = true;
  }

  function setSending(value) {
    sending = value;
    C.byId("send-message-button").disabled = value;
    C.byId("contact-spinner").hidden = !value;
  }

  function bindContactModal() {
    C.byId("contact-agent-button").addEventListener("click", function () {
      if (!currentPropertyId) {
        return;
      }
      clearContactErrors();
      C.byId("contact-modal").hidden = false;
      C.byId("contact-name").focus();
    });

    C.byId("close-modal-button").addEventListener("click", function () {
      C.byId("contact-modal").hidden = true;
    });

    ["contact-name", "contact-email", "contact-message"].forEach(function (id) {
      C.byId(id).addEventListener("input", function () {
        clearError(id + "-error");
      });
    });

    C.byId("contact-form").addEventListener("submit", function (event) {
      event.preventDefault();
      if (sending) {
        return;
      }
      clearContactErrors();

      const name = C.byId("contact-name").value.trim();
      const email = C.byId("contact-email").value.trim();
      const message = C.byId("contact-message").value.trim();
      let valid = true;

      if (!name) {
        setError("contact-name-error", "Name is required.");
        valid = false;
      }
      if (!email) {
        setError("contact-email-error", "Email is required.");
        valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("contact-email-error", "Please enter a valid email address.");
        valid = false;
      }
      if (!message) {
        setError("contact-message-error", "Message is required.");
        valid = false;
      } else if (message.length < 10) {
        setError("contact-message-error", "Message must contain at least 10 characters.");
        valid = false;
      }

      if (!valid) {
        return;
      }

      setSending(true);
      C.delay(800).then(function () {
        C.byId("contact-success").hidden = false;
        setSending(false);
      });
    });
  }
}());
