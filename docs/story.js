/* Scroll story for the locked URP 535 map.
   Class 3: a test is on file and does not say whether a child should play.
   Class 4: in the collections opened here, no public test was found.
   Pins are not parcel lines. Edit the sentences in index.html. */
(function () {
  "use strict";

  var CHAPTERS = {
    1: "1 · Boundary and legend",
    2: "2 · The places",
    3: "3 · What a parent can open",
    4: "4 · Where a safety claim cannot be made",
    5: "5 · Where else could a child play?"
  };

  /* Kiwanis uses the opened Part 201 point for Lower Ecorse Creek.
     North Drive stays beside it so the neighborhood pin is visible.
     Lions uses the opened Proposed Lions Park point.
     Beaver stays on the park. The Goddard and River Road rows are not that pin. */
  var PLACES = {
    kiwanis: {
      name: "Kiwanis",
      city: "Wyandotte",
      lngLat: [-83.15964057, 42.23390993],
      label: "right",
      classId: "3"
    },
    beaver: {
      name: "Beaver",
      city: "Wyandotte",
      lngLat: [-83.16717, 42.22381],
      label: "right",
      classId: "4"
    },
    lions: {
      name: "Lions",
      city: "Lincoln Park",
      lngLat: [-83.16569399, 42.22767263],
      label: "left",
      classId: "3"
    },
    pepper: {
      name: "Pepper",
      city: "Ecorse",
      lngLat: [-83.15754, 42.24923],
      label: "right",
      classId: "4"
    },
    council: {
      name: "Council Point",
      city: "Lincoln Park",
      lngLat: [-83.16194, 42.23556],
      label: "right",
      classId: "4"
    },
    "north-drive": {
      name: "North Drive",
      city: "Wyandotte",
      lngLat: [-83.1652, 42.2326],
      label: "left",
      classId: "3"
    }
  };

  var CLASS_LINE = {
    3: "A test is on file. It does not say whether a child should play here.",
    4: "In the collections opened here, no public test was found."
  };

  var FRAME = {
    type: "Feature",
    properties: { name: "Locked study frame" },
    geometry: {
      type: "Polygon",
      coordinates: [[
        [-83.176, 42.216],
        [-83.148, 42.216],
        [-83.148, 42.258],
        [-83.176, 42.258],
        [-83.176, 42.216]
      ]]
    }
  };

  var FRAME_BOUNDS = [[-83.176, 42.216], [-83.148, 42.258]];

  var statusEl = document.getElementById("map-status");
  var captionEl = document.getElementById("map-caption");
  var chapterNow = document.getElementById("chapter-now");
  var legendEl = document.querySelector(".legend");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!window.maplibregl || !window.scrollama) {
    statusEl.hidden = false;
    statusEl.textContent = "The map library did not load. The five chapters are still in the text.";
    return;
  }

  var map = new maplibregl.Map({
    container: "map",
    style: "https://tiles.openfreemap.org/styles/positron",
    center: [-83.162, 42.234],
    zoom: 12,
    cooperativeGestures: true,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    maxPitch: 0,
    attributionControl: false
  });

  map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");

  var ready = false;
  var pendingStep = null;
  var markers = {};

  map.on("load", function () {
    ready = true;
    statusEl.hidden = true;
    map.addSource("frame", { type: "geojson", data: FRAME });
    map.addLayer({
      id: "frame-fill",
      type: "fill",
      source: "frame",
      paint: { "fill-color": "#2c4a57", "fill-opacity": 0.07 }
    });
    map.addLayer({
      id: "frame-line",
      type: "line",
      source: "frame",
      paint: {
        "line-color": "#1d3c4a",
        "line-width": 2.5,
        "line-dasharray": [2, 1.4]
      }
    });
    addMarkers();
    map.resize();
    if (pendingStep) apply(pendingStep);
    else showFrame();
  });

  window.setTimeout(function () {
    if (!ready) {
      statusEl.hidden = false;
      statusEl.textContent = "The basemap is still loading. If the map stays blank, check the network and reload. The chapters still scroll.";
    }
  }, 8000);

  function addMarkers() {
    Object.keys(PLACES).forEach(function (id) {
      var place = PLACES[id];
      var el = document.createElement("div");
      el.className = "marker class-" + place.classId + (place.label === "left" ? " label-left" : "");
      el.dataset.place = id;
      el.setAttribute("role", "button");
      el.tabIndex = 0;
      el.setAttribute("aria-label", place.name + ", " + place.city + ". " + CLASS_LINE[place.classId]);
      el.innerHTML =
        '<span class="pin-shape pin-' + place.classId + '" aria-hidden="true"></span>' +
        '<span class="pin-name">' + place.name + "</span>";
      el.addEventListener("click", function () { scrollToPlace(id); });
      el.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          scrollToPlace(id);
        }
      });
      markers[id] = new maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat(place.lngLat)
        .addTo(map);
    });
  }

  function scrollToPlace(id) {
    var step = document.querySelector('.step[data-place="' + id + '"]');
    if (!step) return;
    step.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }

  function cameraPadding() {
    var canvas = map.getCanvas();
    var narrow = window.innerWidth <= 860 || canvas.width < 720;
    if (narrow) return { top: 12, bottom: 48, left: 12, right: 12 };
    return { top: 16, bottom: 48, left: 280, right: 72 };
  }

  function showFrame() {
    map.fitBounds(FRAME_BOUNDS, {
      padding: cameraPadding(),
      maxZoom: 13.6,
      duration: reduceMotion ? 0 : 900,
      essential: true
    });
  }

  function showPlace(id) {
    var place = PLACES[id];
    if (!place) return;
    var view = {
      center: place.lngLat,
      zoom: 15.2,
      padding: cameraPadding(),
      essential: true
    };
    if (reduceMotion) map.jumpTo(view);
    else map.flyTo(Object.assign({ duration: 1100 }, view));
  }

  function highlight(id, classId) {
    Object.keys(markers).forEach(function (key) {
      var el = markers[key].getElement();
      var on = id ? key === id : classId ? PLACES[key].classId === classId : false;
      var dim = id ? key !== id : classId ? PLACES[key].classId !== classId : false;
      el.classList.toggle("is-active", on);
      el.classList.toggle("is-dim", dim);
    });
  }

  function teachLegend(key) {
    var teaching = Boolean(key);
    legendEl.classList.toggle("is-teaching", teaching);
    legendEl.querySelectorAll(".legend-item").forEach(function (item) {
      item.classList.toggle("is-focus", teaching && item.dataset.class === key);
    });
  }

  function apply(step) {
    var chapter = step.dataset.chapter;
    document.querySelectorAll(".step").forEach(function (el) {
      el.classList.toggle("is-active", el === step);
    });
    document.querySelectorAll(".rail button").forEach(function (button) {
      button.classList.toggle("is-current", button.dataset.goto === chapter);
    });
    if (CHAPTERS[chapter]) chapterNow.textContent = CHAPTERS[chapter];
    if (step.dataset.caption) captionEl.textContent = step.dataset.caption;
    teachLegend(step.dataset.legend || "");
    if (!ready) {
      pendingStep = step;
      return;
    }
    if (step.dataset.view === "place") {
      highlight(step.dataset.place, null);
      showPlace(step.dataset.place);
    } else if (step.dataset.view === "class") {
      highlight(null, step.dataset.class);
      showFrame();
    } else {
      highlight(null, null);
      showFrame();
    }
  }

  function scrollOffset() {
    return window.innerWidth <= 860 ? 0.74 : 0.55;
  }

  var scroller = scrollama();
  scroller
    .setup({ step: "#scroller .step", offset: scrollOffset() })
    .onStepEnter(function (response) { apply(response.element); });

  document.querySelectorAll(".rail button").forEach(function (button) {
    button.addEventListener("click", function () {
      var step = document.querySelector('.step[data-chapter="' + button.dataset.goto + '"]');
      if (!step) return;
      step.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    });
  });

  map.on("zoom", function () {
    var close = map.getZoom() >= 14.2;
    Object.keys(markers).forEach(function (key) {
      markers[key].getElement().classList.toggle("is-close", close);
    });
  });

  window.addEventListener("resize", function () {
    scroller.offset(scrollOffset());
    scroller.resize();
    map.resize();
  });

  if (window.matchMedia("(max-width: 860px)").matches) {
    legendEl.open = false;
  }

  var first = document.querySelector("#scroller .step");
  if (first) apply(first);
})();
