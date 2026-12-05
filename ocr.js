async function scanTicket(file) {
  if (!file) return;

  const status = document.getElementById("ocrStatus");

  try {
    status.textContent = "Analizando fotografía...";

    const result = await Tesseract.recognize(
      file,
      "eng",
      {
        logger: m => {
          if (m.status === "recognizing text") {
            status.textContent =
              "Escaneando: " +
              Math.round(m.progress * 100) + "%";
          }
        }
      }
    );

    const text = result.data.text;
    extractTicket(text);

    status.textContent =
      "Escaneo terminado. Revisa los datos.";

  } catch (error) {
    status.textContent =
      "Error de escaneo. Intenta otra fotografía.";
    console.error(error);
  }
}

function extractTicket(text) {
  const clean = text.toUpperCase();

  const lines = clean.split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  const set = (id, value) => {
    if (value) {
      document.getElementById(id).value =
        value.trim();
    }
  };

  const order = clean.match(
    /SALES\s*ORDER[^\n]*\n[^\n]*\b(\d{6})\b/
  );

  if (order) {
    set("salesOrder", order[1]);
  }

  const coIndex = lines.findIndex(line =>
    /\bC\s*\/\s*O\s*:/.test(line)
  );

  if (coIndex >= 0) {
    const company = lines[coIndex]
      .split(/C\s*\/\s*O\s*:/)[1];

    set("company", company);
    set("address", lines[coIndex + 1]);
    set("city", lines[coIndex + 2]);
  }

  const markIndex = lines.findIndex(line =>
    /^MARKS?\s*:?$/.test(line)
  );

  if (markIndex >= 0) {
    const marks = lines.slice(
      markIndex + 1,
      markIndex + 4
    );

    set("marks", marks.join("\n"));
    set("destination", marks[2]);
  }

  if (/\bOUR\s+TRUCK\b/.test(clean)) {
    set("carrier", "OUR TRUCK");
  }
}
