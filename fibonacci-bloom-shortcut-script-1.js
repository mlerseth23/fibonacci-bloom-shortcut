"use strict";

    // ===== Prototype data =====
    // Website shortcuts can open links. Other shortcuts create simulated windows.
    const shortcuts = [
      { name: "Email", icon: "✉️", url: "https://outlook.live.com/" },
      { name: "Settings", icon: "⚙️" },
      { name: "Copilot", icon: "✨", url: "https://copilot.microsoft.com/" },
      { name: "Photos", icon: "🖼️" },
      { name: "Phone", icon: "📞" },
      { name: "Browser", icon: "🌐" }
    ];

    let activeWindows = [
      { name: "Browser", icon: "🌐" },
      { name: "Notes", icon: "📝" },
      { name: "Music", icon: "🎵" }
    ];

    const MAX_SHORTCUTS = 16;
    const PETALS_PER_LAYER = 8;
    let currentMode = "shortcuts";
    const element = (id) => document.getElementById(id);

    const ui = {
      panel: element("panel"),
      flower: element("flower"),
      status: element("status"),
      launcher: element("launcherButton"),
      shortcutsMode: element("shortcutsMode"),
      activeMode: element("activeMode"),
      editor: element("shortcutEditor"),
      name: element("shortcutName"),
      url: element("shortcutUrl"),
      demoArea: element("demoWindowArea")
    };

    // ===== Launcher controls =====
    function setStatus(message) {
      ui.status.textContent = message;
    }

    function showFlower(isOpen) {
      ui.panel.hidden = !isOpen;
      ui.launcher.setAttribute("aria-expanded", String(isOpen));
    }

    function switchMode(mode) {
      currentMode = mode;
      renderFlower();
    }

    // ===== Rendering =====
    function makePetal(item, index, count) {
      // First eight slots stay fixed; later petals extend outward between them.
      const isOuterLayer = index >= PETALS_PER_LAYER;
      const slot = index % PETALS_PER_LAYER;
      const angle = slot * 45 + (isOuterLayer ? 22.5 : 0);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `petal ${currentMode === "active" ? "petal--active" : ""} ${isOuterLayer ? "petal--outer" : ""}`;
      button.style.transform = `rotate(${angle}deg)`;
      // Earlier petals are stacked above later petals.
      button.style.zIndex = String(20 - index);
      button.style.setProperty("--petal-angle", `${angle}deg`);
      button.title = item.name;
      button.setAttribute("aria-label", item.name);

      // CSS counter-rotates the icon and label together, keeping both upright.
      const content = document.createElement("span");
      content.className = "petal-content";

      const icon = document.createElement("span");
      icon.className = "petal-icon";
      icon.textContent = item.icon;

      const label = document.createElement("span");
      label.className = "petal-name";
      label.textContent = item.name;

      content.append(icon, label);
      button.append(content);
      button.addEventListener("click", () => selectPetal(item));
      return button;
    }

    function renderFlower() {
      ui.flower.querySelectorAll(".petal").forEach((petal) => petal.remove());

      const showingShortcuts = currentMode === "shortcuts";
      const items = showingShortcuts ? shortcuts : activeWindows;

      ui.shortcutsMode.setAttribute("aria-pressed", String(showingShortcuts));
      ui.activeMode.setAttribute("aria-pressed", String(!showingShortcuts));
      ui.editor.hidden = !showingShortcuts;

      items.forEach((item, index) => {
        ui.flower.append(makePetal(item, index, items.length));
      });

      setStatus(`${items.length} ${showingShortcuts ? "shortcuts" : "demo windows"} visible`);
    }

    // ===== Petal actions =====
    function selectPetal(item) {
      if (currentMode === "shortcuts") {
        if (item.url) {
          // Opening a website is the only real external action in this prototype.
          window.open(item.url, "_blank", "noopener,noreferrer");
          setStatus(`Requested website: ${item.name}`);
        } else {
          activeWindows.push({ name: item.name, icon: item.icon });
          switchMode("active");
          setStatus(`${item.name} added as a simulated active window`);
        }
        return;
      }

      showDemoWindow(item);
    }

    function showDemoWindow(item) {
      ui.demoArea.replaceChildren();

      const windowBox = document.createElement("section");
      windowBox.className = "demo-window";

      const title = document.createElement("h2");
      title.textContent = `${item.icon} ${item.name}`;

      const description = document.createElement("p");
      description.textContent = "This is a simulated window. Real desktop application switching comes later.";

      const close = document.createElement("button");
      close.className = "control-button";
      close.type = "button";
      close.textContent = "Close demo window";
      close.addEventListener("click", () => {
        activeWindows = activeWindows.filter((windowItem) => windowItem !== item);
        ui.demoArea.replaceChildren();
        renderFlower();
      });

      windowBox.append(title, description, close);
      ui.demoArea.append(windowBox);
      setStatus(`Selected ${item.name}`);
    }

    // ===== Shortcut editing =====
    function addShortcut() {
      const name = ui.name.value.trim();
      const url = ui.url.value.trim();

      if (!name) return setStatus("Enter a shortcut name first.");
      if (shortcuts.length >= MAX_SHORTCUTS) return setStatus("Prototype limit: 16 leaves.");
      if (url && !/^https?:\/\//i.test(url)) {
        return setStatus("Website address must begin with https:// or http://");
      }

      shortcuts.push({ name, icon: "🔖", url });
      ui.name.value = "";
      ui.url.value = "";
      renderFlower();
      setStatus(`Added ${name}`);
    }

    function removeLastShortcut() {
      if (!shortcuts.length) return setStatus("No shortcuts to remove.");
      const removed = shortcuts.pop();
      renderFlower();
      setStatus(`Removed ${removed.name}`);
    }

    // ===== Event listeners =====
    ui.launcher.addEventListener("click", () => {
      showFlower(ui.panel.hidden);
      renderFlower();
    });
    element("closeFlower").addEventListener("click", () => showFlower(false));
    ui.shortcutsMode.addEventListener("click", () => switchMode("shortcuts"));
    ui.activeMode.addEventListener("click", () => switchMode("active"));
    element("addShortcut").addEventListener("click", addShortcut);
    element("removeShortcut").addEventListener("click", removeLastShortcut);

    renderFlower();
