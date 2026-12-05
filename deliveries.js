let currentDeliveryId = null;

function collectDelivery() {
  const data = {};

  document.querySelectorAll(
    "#receiptForm input, #receiptForm select, #receiptForm textarea"
  ).forEach(el => {
    if (el.id && el.type !== "file") {
      data[el.id] = el.value;
    }
  });
data.packages = JSON.parse(
  JSON.stringify(packingItems)
);

  return data;
}

function buildDeliveryPDF() {
  const result = generateDeliveryPDF();

  if (!result ||
      !(result.blob instanceof Blob) ||
      result.blob.size === 0) {
    throw new Error(
      "No se pudo generar el PDF. La entrega sigue pendiente."
    );
  }

  return result;
}

async function savePendingDelivery() {
  try {
    const data = collectDelivery();

    if (!data.salesOrder.trim()) {
      alert("Ingresa el Sales Order.");
      return;
    }

    if (getSignature()) {
      alert("Borra la firma antes de guardar como pendiente.");
      return;
    }

    data.receiverName = "";

    const id = currentDeliveryId || crypto.randomUUID();

    await saveDelivery({
      id: id,
      status: "pending",
      data: data,
      updated: new Date().toISOString()
    });

    currentDeliveryId = id;

    alert("Orden pendiente guardada.");

    await showDeliveries("pending");

  } catch (error) {
    alert(error.message);
  }
}


async function finalizeDelivery() {
  try {
    const data = collectDelivery();

    if (!data.salesOrder.trim()) {
      alert("Ingresa el Sales Order.");
      return;
    }

    if (!getSignature()) {
      alert("Falta la firma del cliente.");
      return;
    }

    if (!data.receiverName.trim()) {
      alert("Ingresa el nombre de quien recibe.");
      return;
    }

    const documentPDF = buildDeliveryPDF();

    const id = currentDeliveryId || crypto.randomUUID();

    await saveDelivery({
      id: id,
      status: "completed",
      data: data,
      pdf: documentPDF.blob,
      filename: documentPDF.filename,
      updated: new Date().toISOString()
    });

    const records = await getDeliveries();

    const saved = records.find(r =>
      r.id === id &&
      r.status === "completed" &&
      r.pdf instanceof Blob &&
      r.pdf.size > 0
    );

    if (!saved) {
      throw new Error(
        "No se pudo verificar el PDF guardado."
      );
    }

    currentDeliveryId = null;

    document.getElementById("receiptForm").reset();

    clearSignature();

    packingItems = [];
    addPackage();

    await showDeliveries("completed");

    alert("Entrega finalizada. PDF firmado y guardado correctamente.");

  } catch (error) {
    alert(error.message);
  }
}


async function sendDelivery() {
  if (!getSignature()) {
    alert("Falta la firma del cliente.");
    return;
  }

  if (!collectDelivery().receiverName.trim()) {
    alert("Ingresa el nombre de quien recibe.");
    return;
  }

  const documentPDF = buildDeliveryPDF();

  if (documentPDF) {
    await shareDeliveryPDF(
      documentPDF.blob,
      documentPDF.filename
    );
  }
}

async function showDeliveries(status) {
  try {
    const records = await getDeliveries();

    const container =
      document.getElementById("deliveryList");

    container.replaceChildren();

    const filtered = records
      .filter(r => r.status === status)
      .sort((a, b) =>
        b.updated.localeCompare(a.updated)
      );

    if (!filtered.length) {
      container.textContent = "No hay entregas.";
      return;
    }

    filtered.forEach(record => {
      const card = document.createElement("div");

      card.style.cssText =
        "border:1px solid #ccc;padding:12px;" +
        "margin-top:10px;border-radius:8px;";

      const title = document.createElement("strong");

      title.textContent =
        "SO: " + record.data.salesOrder;

      const customer = document.createElement("p");

      customer.textContent =
        record.data.company || "";

      const button = document.createElement("button");

      button.type = "button";

      if (status === "pending") {
        button.textContent = "ABRIR ORDEN";

        button.onclick = () => {
          if (!confirm("¿Cargar esta orden?")) return;

          clearSignature();

          Object.entries(record.data)
            .forEach(([id, value]) => {
              const el = document.getElementById(id);
              if (el) el.value = value;
            });
packingItems = Array.isArray(record.data.packages)
  ? JSON.parse(JSON.stringify(record.data.packages))
  : [{
      id: crypto.randomUUID(),
      type: record.data.packageType || "SKID",
      quantity: Number(record.data.quantity) || 1,
      weight: Number(record.data.weight) || 0,
      length: Number(record.data.length) || 0,
      width: Number(record.data.width) || 0,
      height: Number(record.data.height) || 0
    }];

renderPackages();

          currentDeliveryId = record.id;

          window.scrollTo(0, 0);
        };
      } else {
        button.textContent = "COMPARTIR PDF";

        button.onclick = () =>
          shareDeliveryPDF(
            record.pdf,
            record.filename
          );
      }

      
      const deleteButton = document.createElement("button");

      deleteButton.type = "button";
      deleteButton.textContent = "ELIMINAR ORDEN";
      deleteButton.style.backgroundColor = "#b91c1c";

      deleteButton.onclick = async () => {
        const confirmed = confirm(
          "¿Deseas eliminar permanentemente la orden " +
          record.data.salesOrder + "?"
        );

        if (!confirmed) return;

        try {
          await deleteDelivery(record.id);

          if (currentDeliveryId === record.id) {
            document.getElementById("receiptForm").reset();
            currentDeliveryId = null;
            packingItems = [];
            addPackage();
          }

          await showDeliveries(status);

          alert("Orden eliminada correctamente.");

        } catch (error) {
          alert("Error al eliminar: " + error.message);
        }
      };

      card.append(title, customer, button, deleteButton);

      container.appendChild(card);
    });
  } catch (error) {
    alert(error.message);
  }
}

document.getElementById("receiptForm")
  .addEventListener("reset", () => {
    currentDeliveryId = null;
  });
