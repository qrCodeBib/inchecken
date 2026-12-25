(function () {
  "use strict";

  var config = window.BIB_ACTIONS;
  var view = document.getElementById("view");
  var title = document.getElementById("section-title");
  var kicker = document.getElementById("section-kicker");
  var count = document.getElementById("section-count");
  var announcement = document.getElementById("announcement");

  function makeElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function setSection(heading, label, amount) {
    title.textContent = heading;
    kicker.textContent = label;
    count.textContent = String(amount).padStart(2, "0");
    count.setAttribute("aria-label", amount + (amount === 1 ? " item" : " items"));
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

  function renderCategories() {
    view.replaceChildren();
    setSection("Choose a library", "LIBRARY LOCATIONS", config.categories.length);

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
        renderActions(category);
      });
      grid.appendChild(button);
    });

    view.appendChild(grid);
  }

  function renderActions(category) {
    view.replaceChildren();
    setSection(category.name, "SELECTED LIBRARY", category.actions.length);

    var back = makeElement("button", "back-button");
    back.type = "button";
    back.append(makeElement("span", "back-arrow", "←"), document.createTextNode(" All libraries"));
    back.addEventListener("click", renderCategories);
    view.appendChild(back);

    if (category.actions.length === 0) {
      var empty = makeElement("div", "empty-state");
      empty.append(
        makeElement("span", "empty-mark", "✳"),
        makeElement("h3", "", "More actions on the way"),
        makeElement("p", "", "There aren't any tap-to-open codes for this library just yet.")
      );
      view.appendChild(empty);
      announcement.textContent = category.name + " has no actions yet.";
      return;
    }

    var filters = Array.isArray(category.filters) ? category.filters : [];
    var activeFilter = "all";
    var filterButtons = [];
    var filterBar;

    if (filters.length > 0) {
      filterBar = makeElement("div", "seat-filters");
      filterBar.setAttribute("role", "group");
      filterBar.setAttribute("aria-label", "Filter " + category.name + " seats");

      var filterOptions = [{ id: "all", label: "All seats" }].concat(filters);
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
      setSection(category.name, "SELECTED LIBRARY", visibleActions.length);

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
            announcement.textContent = "Opening " + item.id + ".";
          });
        } else {
          tile.type = "button";
          tile.classList.add("action-card-unavailable");
          tile.setAttribute("aria-describedby", (actionPending ? "pending-" : "unsupported-") + item.id);
          tile.addEventListener("click", function () {
            announcement.textContent = actionPending
              ? "The check-in link for " + item.id + " has not been configured yet."
              : "The action for " + item.id + " is invalid or unsupported.";
          });
        }

        var code = makeElement("span", "action-code", item.id);
        var detail = makeElement("span", "action-card-bottom");
        detail.append(
          makeElement("span", "action-hint", url ? "TAP TO OPEN" : actionPending ? "LINK TO BE CONFIGURED" : "ACTION UNAVAILABLE"),
          makeElement("span", "action-arrow", url ? "↗" : "!")
        );
        tile.append(code, detail);

        if (!url) {
          tile.disabled = true;
          var explanation = makeElement(
            "span",
            "sr-only",
            actionPending
              ? "The check-in link for " + item.id + " has not been configured yet."
              : "This QR action is invalid or unsupported."
          );
          explanation.id = (actionPending ? "pending-" : "unsupported-") + item.id;
          tile.appendChild(explanation);
        }

        grid.appendChild(tile);
      });

      announcement.textContent = category.name + ", " + visibleActions.length + (visibleActions.length === 1 ? " action available." : " actions available.");
    }

    renderActionGrid();
  }

  if (!config || !Array.isArray(config.categories)) {
    setSection("Unable to load actions", "PLEASE TRY AGAIN", 0);
    view.appendChild(makeElement("p", "load-error", "The action list could not be loaded."));
    announcement.textContent = "The action list could not be loaded.";
    return;
  }

  renderCategories();
}());
