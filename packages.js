let packingItems = [];

function addPackage() {
  packingItems.push({
    id: crypto.randomUUID(),
    type: "SKID",
    quantity: 1,
    weight: 0,
    length: 0,
    width: 0,
    height: 0
  });

  renderPackages();
}

function removePackage(id) {
  packingItems = packingItems.filter(
    item => item.id !== id
  );

  renderPackages();
}

function updatePackage(id, field, value) {
  const item = packingItems.find(
    p => p.id === id
  );

  if (!item) return;

  item[field] = field === "type"
    ? value
    : Math.max(0, Number(value) || 0);

  updatePackageTotals();
}

function getPackageTotals() {
  return packingItems.reduce((total, item) => {
    total.quantity += item.quantity;
    total.weight += item.weight;

    total.cube += (
      item.quantity *
      item.length *
      item.width *
      item.height
    ) / 1728;

    return total;
  }, {
    quantity: 0,
    weight: 0,
    cube: 0
  });
}

function updatePackageTotals() {
  const totals = getPackageTotals();

  document.getElementById(
    "packageTotals"
  ).textContent =
    "TOTAL: " + totals.quantity +
    " PACKAGES | " +
    totals.weight.toFixed(2) +
    " LB | " +
    totals.cube.toFixed(2) +
    " FT³";
}

function renderPackages() {
  const container =
    document.getElementById("packageList");

  container.replaceChildren();

  packingItems.forEach((item, index) => {
    const card = document.createElement("div");

    card.style.cssText =
      "border:1px solid #ccc;" +
      "padding:12px;margin:10px 0;" +
      "border-radius:8px;";

    card.innerHTML = `
      <strong>PACKAGE ${index + 1}</strong>

      <label>Package Type</label>

      <select onchange="updatePackage(
        '${item.id}', 'type', this.value)">
        ${["SKID", "BOX", "CRATE",
           "BUNDLE", "PIECE"].map(type =>
          `<option ${type === item.type
            ? "selected" : ""}>
            ${type}
          </option>`
        ).join("")}
      </select>

      ${[
        ["quantity", "Quantity"],
        ["weight", "Total Weight (LB)"],
        ["length", "Length (IN)"],
        ["width", "Width (IN)"],
        ["height", "Height (IN)"]
      ].map(([field, label]) => `
        <label>${label}</label>
        <input type="number"
          min="0"
          step="${field === "quantity" ? 1 : "any"}"
          value="${item[field]}"
          oninput="updatePackage(
            '${item.id}',
            '${field}',
            this.value
          )">
      `).join("")}

      <button type="button"
        onclick="removePackage('${item.id}')">
        REMOVE PACKAGE
      </button>
    `;

    container.appendChild(card);
  });

  updatePackageTotals();
}
