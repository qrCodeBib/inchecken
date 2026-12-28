(function () {
  "use strict";

  var config = window.BIB_ACTIONS;
  var view = document.getElementById("view");
  var title = document.getElementById("section-title");
  var kicker = document.getElementById("section-kicker");
  var announcement = document.getElementById("announcement");

  function makeElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function setSection(heading, label, amount, singularUnit, pluralUnit) {
    title.textContent = heading;
    kicker.textContent = label;
  }

  function safeUrl(action) {
    if (!action || action.type !== "url" || typeof action.value !== "string") {
      return null;
    }

    try {
      var url = new URL(action.value);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (error) {
      return null;
    }
  }

  function getBasePath() {
    var path = window.location.pathname;
    var locationRoute = path.match(/^(.*\/)(?:hoboken|bist)\/?$/);

    if (locationRoute) {
      return locationRoute[1];
    }
    if (path.slice(-10) === "index.html") {
      return path.slice(0, -10);
    }
    return path.charAt(path.length - 1) === "/" ? path : path + "/";
  }

  var basePath = getBasePath();

  function getCurrentCategory() {
    var pathParts = window.location.pathname.split("/").filter(Boolean);
    var locationId = new URLSearchParams(window.location.search).get("loc") || pathParts[pathParts.length - 1];
    return config.categories.find(function (category) {
      return category.id === locationId;
    });
  }

  function renderCurrentPage() {
    var category = getCurrentCategory();
    if (category) {
      renderActions(category);
    } else {
      renderCategories();
    }
  }

  function renderCategories() {
    view.replaceChildren();
    setSection("Kies een bibliotheek", "BIBLIOTHEEKLOCATIES", config.categories.length, "bibliotheek", "bibliotheken");

    var grid = makeElement("div", "category-grid");
    config.categories.forEach(function (category, index) {
      var button = makeElement("button", "category-card");
      button.type = "button";
      button.setAttribute("aria-label", category.name);
      button.style.setProperty("--card-index", index);

      var top = makeElement("span", "category-card-top");
      top.append(
        makeElement("span", "location-mark", category.id === "hoboken" ? "H" : "B"),
        makeElement("span", "card-arrow", "↗")
      );

      var bottom = makeElement("span", "category-card-bottom");
      var details = makeElement("span", "category-details");
      details.append(
        makeElement("span", "category-name", category.name),
        makeElement("span", "category-description", category.description)
      );
      bottom.append(details);

      button.append(top, bottom);
      button.addEventListener("click", function () {
        window.history.pushState({ library: category.id }, "", basePath + category.id);
        renderActions(category);
      });
      grid.appendChild(button);
    });

    view.appendChild(grid);
  }

  function renderActions(category) {
    view.replaceChildren();
    setSection(category.name, "GESELECTEERDE BIBLIOTHEEK", category.actions.length, "actie", "acties");

    var back = makeElement("button", "back-button");
    back.type = "button";
    back.append(makeElement("span", "back-arrow", "←"), document.createTextNode(" Alle bibliotheken"));
    back.addEventListener("click", function () {
      window.history.back();
    });
    view.appendChild(back);

    if (category.actions.length === 0) {
      var empty = makeElement("div", "empty-state");
      empty.append(
        makeElement("span", "empty-mark", "✳"),
        makeElement("h3", "", "Binnenkort meer acties"),
        makeElement("p", "", "Er zijn nog geen tik-om-te-openen codes voor deze bibliotheek.")
      );
      view.appendChild(empty);
      announcement.textContent = category.name + " heeft nog geen acties.";
      return;
    }

    var filters = Array.isArray(category.filters) ? category.filters : [];
    var activeFilter = "all";
    var filterButtons = [];
    var filterBar;

    if (filters.length > 0) {
      filterBar = makeElement("div", "seat-filters");
      filterBar.setAttribute("role", "group");
      filterBar.setAttribute("aria-label", "Filter plaatsen van " + category.name);

      var filterOptions = [{ id: "all", label: "Alle plaatsen" }].concat(filters);
      filterOptions.forEach(function (filter) {
        var button = makeElement("button", "seat-filter", filter.label);
        button.type = "button";
        button.setAttribute("aria-pressed", filter.id === activeFilter ? "true" : "false");
        button.addEventListener("click", function () {
          activeFilter = filter.id;
          filterButtons.forEach(function (filterButton, index) {
            filterButton.setAttribute("aria-pressed", filterOptions[index].id === activeFilter ? "true" : "false");
          });
          renderActionGrid();
        });
        filterButtons.push(button);
        filterBar.appendChild(button);
      });

      view.appendChild(filterBar);
    }

    var grid = makeElement("div", "action-grid");
    view.appendChild(grid);

    function renderActionGrid() {
      var visibleActions = category.actions.filter(function (item) {
        return activeFilter === "all" || item.filter === activeFilter;
      });

      grid.replaceChildren();
      setSection(category.name, "GESELECTEERDE BIBLIOTHEEK", visibleActions.length, "actie", "acties");

      visibleActions.forEach(function (item, index) {
        var url = safeUrl(item.action);
        var actionPending = !item.action;
        var tile = makeElement(url ? "a" : "button", "action-card");
        tile.style.setProperty("--card-index", index);

        if (url) {
          tile.href = url;
          tile.target = "_blank";
          tile.rel = "noopener noreferrer";
          tile.addEventListener("click", function () {
            tile.classList.add("is-opening");
            announcement.textContent = item.id + " wordt geopend.";
          });
        } else {
          tile.type = "button";
          tile.classList.add("action-card-unavailable");
          tile.setAttribute("aria-describedby", (actionPending ? "pending-" : "unsupported-") + item.id);
          tile.addEventListener("click", function () {
            announcement.textContent = actionPending
              ? "De check-inlink voor " + item.id + " is nog niet ingesteld."
              : "De actie voor " + item.id + " is ongeldig of wordt niet ondersteund.";
          });
        }

        var code = makeElement("span", "action-code", item.id);
        var detail = makeElement("span", "action-card-bottom");
        detail.append(
          makeElement("span", "action-hint", url ? "TIK OM TE OPENEN" : actionPending ? "LINK MOET NOG WORDEN INGESTELD" : "ACTIE NIET BESCHIKBAAR"),
          makeElement("span", "action-arrow", url ? "↗" : "!")
        );
        tile.append(code, detail);

        if (!url) {
          tile.disabled = true;
          var explanation = makeElement(
            "span",
            "sr-only",
            actionPending
              ? "De check-inlink voor " + item.id + " is nog niet ingesteld."
              : "Deze QR-actie is ongeldig of wordt niet ondersteund."
          );
          explanation.id = (actionPending ? "pending-" : "unsupported-") + item.id;
          tile.appendChild(explanation);
        }

        grid.appendChild(tile);
      });

      announcement.textContent = category.name + ", " + visibleActions.length + (visibleActions.length === 1 ? " actie beschikbaar." : " acties beschikbaar.");
    }

    renderActionGrid();
  }

  if (!config || !Array.isArray(config.categories)) {
    setSection("Acties konden niet worden geladen", "PROBEER HET OPNIEUW", 0, "actie", "acties");
    view.appendChild(makeElement("p", "load-error", "De actielijst kon niet worden geladen."));
    announcement.textContent = "De actielijst kon niet worden geladen.";
    return;
  }

  var initialCategory = getCurrentCategory();
  window.history.replaceState({ page: "locations" }, "", basePath);
  if (initialCategory) {
    window.history.pushState({ library: initialCategory.id }, "", basePath + initialCategory.id);
  }
  window.addEventListener("popstate", renderCurrentPage);
  renderCurrentPage();
}());
