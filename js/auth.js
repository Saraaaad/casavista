(function () {
  "use strict";

  const C = window.CasaVista;
  let loggingIn = false;

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    C.byId("login-form").addEventListener("submit", handleLogin);
    C.byId("show-password-button").addEventListener("click", togglePassword);
    ["login-email", "login-password"].forEach(function (id) {
      C.byId(id).addEventListener("input", clearErrors);
    });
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

  function clearErrors() {
    clearError("login-email-error");
    clearError("login-password-error");
    clearError("login-error");
  }

  function togglePassword() {
    const password = C.byId("login-password");
    const button = C.byId("show-password-button");
    if (password.type === "password") {
      password.type = "text";
      button.textContent = "Hide Password";
    } else {
      password.type = "password";
      button.textContent = "Show Password";
    }
  }

  function setProcessing(value) {
    loggingIn = value;
    C.byId("login-button").disabled = value;
    C.byId("login-spinner").hidden = !value;
  }

  function handleLogin(event) {
    event.preventDefault();
    if (loggingIn) {
      return;
    }

    clearErrors();
    const email = C.byId("login-email").value.trim();
    const password = C.byId("login-password").value;
    let valid = true;

    if (!email) {
      setError("login-email-error", "Email is required.");
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("login-email-error", "Please enter a valid email address.");
      valid = false;
    }

    if (!password) {
      setError("login-password-error", "Password is required.");
      valid = false;
    }

    if (!valid) {
      return;
    }

    setProcessing(true);
    C.delay(500).then(function () {
      const emailMatches = email.toLowerCase() === C.DEMO_USER.email.toLowerCase();
      const passwordMatches = password === C.DEMO_USER.password;
      if (emailMatches && passwordMatches) {
        C.setAuthUser(email);
        C.updateAuthNavigation();
        window.location.href = "index.html";
      } else {
        setError("login-error", "Invalid email or password.");
        setProcessing(false);
      }
    });
  }
}());
