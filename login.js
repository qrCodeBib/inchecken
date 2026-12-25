(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  if (params.get("error") === "1") {
    var error = document.getElementById("login-error");
    error.hidden = false;
    document.getElementById("username").focus();
  }
}());
