// ============================================================
// APP.JS — Aarogya Thali
// Renders all conditions, meal plans, recipes, quantities
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  renderConditionGrid();
  initBackButton();
  initScrollFade();
});

// ---- Sticky header shadow ----
function initHeader() {
  const header = document.getElementById("header");
  const hamburger = document.getElementById("hamburger");
  const nav = document.getElementById("nav");

  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 20);
  });

  hamburger.addEventListener("click", () => nav.classList.toggle("open"));
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
}

// ---- Render condition cards ----
function renderConditionGrid() {
  const grid = document.getElementById("condGrid");
  CONDITIONS.forEach(cond => {
    const card = document.createElement("div");
    card.className = "cond-card fade-in";
    card.style.setProperty("--card-color", cond.color);
    card.innerHTML = `
      <div class="card-icon">${cond.icon}</div>
      <div class="card-name">${cond.name}</div>
      <div class="card-tag">${cond.tag}</div>
      <span class="card-badge">${cond.badge}</span>
    `;
    card.addEventListener("click", () => openPlan(cond.id));
    grid.appendChild(card);
  });
}

// ---- Open meal plan for a condition ----
function openPlan(id) {
  const cond = CONDITIONS.find(c => c.id === id);
  if (!cond) return;

  // Hide selector, show plan
  document.getElementById("select").style.display = "none";
  const planSection = document.getElementById("planSection");
  planSection.style.display = "block";

  // Render Banner
  document.getElementById("planBanner").innerHTML = `
    <h2>${cond.icon} ${cond.name}</h2>
    <p>${cond.about}</p>
  `;

  // Render Food Rules
  document.getElementById("foodRules").innerHTML = `
    <div class="food-box include">
      <div class="food-box-title">✅ Foods to Include Daily</div>
      <div class="food-chips">${cond.include.map(f => `<span class="chip chip-include">${f}</span>`).join("")}</div>
    </div>
    <div class="food-box avoid">
      <div class="food-box-title">❌ Foods to Strictly Avoid</div>
      <div class="food-chips">${cond.avoid.map(f => `<span class="chip chip-avoid">${f}</span>`).join("")}</div>
    </div>
  `;

  // Render Day Tabs
  const tabsEl = document.getElementById("dayTabs");
  tabsEl.innerHTML = DAYS.map((day, i) =>
    `<button class="day-tab${i === 0 ? " active" : ""}" data-idx="${i}">${day}</button>`
  ).join("");

  tabsEl.querySelectorAll(".day-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      tabsEl.querySelectorAll(".day-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderDayPlan(cond, parseInt(btn.dataset.idx));
    });
  });

  // Render first day
  renderDayPlan(cond, 0);

  // Scroll
  planSection.scrollIntoView({ behavior: "smooth" });
}

// ---- Render one day's meal plan ----
function renderDayPlan(cond, dayIdx) {
  const day = cond.plan[dayIdx];
  const container = document.getElementById("dailyPlan");
  container.innerHTML = "";

  // Quantity guide strip
  const strip = document.createElement("div");
  strip.className = "qty-strip";
  strip.innerHTML = `<span>📏</span> <span>Quantities: 1 katori = 150ml bowl &nbsp;|&nbsp; 1 tbsp = 15ml &nbsp;|&nbsp; 1 tsp = 5ml &nbsp;|&nbsp; Roti = one medium 6-inch &nbsp;|&nbsp; 1 glass = 250ml</span>`;
  container.appendChild(strip);

  SLOTS.forEach(slot => {
    const recipes = day[slot.key];
    if (!recipes || recipes.length === 0) return;

    const card = document.createElement("div");
    card.className = "meal-card";
    card.style.setProperty("--meal-color", slot.color);

    // Header
    const header = document.createElement("div");
    header.className = "meal-header";
    header.innerHTML = `
      <div class="meal-header-left">
        <div class="meal-time-icon">${slot.icon}</div>
        <div class="meal-title-wrap">
          <div class="meal-name">${slot.name}</div>
          <div class="meal-time">⏰ ${slot.time}</div>
        </div>
      </div>
      <div class="meal-toggle">▼</div>
    `;
    card.appendChild(header);

    // Body
    const body = document.createElement("div");
    body.className = "meal-body";

    recipes.forEach((recipe, ri) => {
      if (ri > 0) {
        const hr = document.createElement("hr");
        hr.className = "recipe-divider";
        body.appendChild(hr);
      }
      body.appendChild(buildRecipeBlock(recipe));
    });

    card.appendChild(body);

    // Toggle expand/collapse
    header.addEventListener("click", () => {
      card.classList.toggle("open");
    });

    // Auto-open first card
    if (slot.key === "earlyMorn") card.classList.add("open");

    container.appendChild(card);
  });
}

// ---- Build one recipe block ----
function buildRecipeBlock(recipe) {
  const block = document.createElement("div");
  block.className = "recipe-block";

  // Recipe name
  const nameEl = document.createElement("div");
  nameEl.className = "recipe-name";
  nameEl.innerHTML = `<span>${recipe.emoji || "🍽️"}</span> ${recipe.name}`;
  block.appendChild(nameEl);

  // Two-column grid: quantities + method
  const grid = document.createElement("div");
  grid.className = "recipe-grid";

  // Ingredients / Quantities column
  const qtyBlock = document.createElement("div");
  qtyBlock.className = "qty-block";
  qtyBlock.innerHTML = `
    <h5>📊 Ingredients & Quantities</h5>
    <ul class="qty-list">
      ${recipe.ingredients.map(ing =>
        `<li>
          <span class="ing">${ing.ing}</span>
          <span class="qty">${ing.qty}</span>
        </li>`
      ).join("")}
    </ul>
  `;

  // Method / Steps column
  const methodBlock = document.createElement("div");
  methodBlock.className = "method-block";
  methodBlock.innerHTML = `
    <h5>👨‍🍳 Step-by-Step Method</h5>
    <ol class="method-steps">
      ${recipe.method.map(step => `<li>${step}</li>`).join("")}
    </ol>
  `;

  grid.appendChild(qtyBlock);
  grid.appendChild(methodBlock);
  block.appendChild(grid);

  // Health note
  if (recipe.note) {
    const note = document.createElement("div");
    note.className = "health-note";
    note.innerHTML = `<strong>💡 Why this food?</strong> ${recipe.note}`;
    block.appendChild(note);
  }

  return block;
}

// ---- Back Button ----
function initBackButton() {
  document.getElementById("backBtn").addEventListener("click", () => {
    document.getElementById("planSection").style.display = "none";
    document.getElementById("select").style.display = "block";
    document.getElementById("select").scrollIntoView({ behavior: "smooth" });
    // Clear plan content
    document.getElementById("dailyPlan").innerHTML = "";
  });
}

// ---- Scroll Fade In ----
function initScrollFade() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll(".fade-in, .tip-item, .cond-card").forEach(el => {
    observer.observe(el);
  });
}
