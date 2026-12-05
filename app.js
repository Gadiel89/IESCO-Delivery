const $ = id => document.getElementById(id);
const val = id => $(id).value.trim();

function setDate() {
  const d = new Date();
  $("date").value = [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

function calculateCube() {
  const ids = ["length", "width", "height"];
  if (ids.some(id => !val(id))) {
    $("cube").value = "";
    return;
  }
  const volume =
    Number(val("length")) *
    Number(val("width")) *
    Number(val("height")) *
    Number(val("quantity")) / 1728;

  $("cube").value = volume.toFixed(2);
}

["length", "width", "height", "quantity"]
  .forEach(id => {
    $(id).addEventListener("input", calculateCube);
  });

setDate();

$("receiptForm").addEventListener("reset", () => {
  setTimeout(() => {
    setDate();
    calculateCube();
  }, 0);
});

function generateDeliveryPDF() {

  if (!window.jspdf) {
    alert("No se pudo cargar el generador PDF.");
    return;
  }

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "letter"
  });

  function receipt(offset, copy) {
    const y = n => n + offset;

    function txt(t, x, pos, size = 8,
                 bold = false, align = "left") {
      pdf.setFont("helvetica",
        bold ? "bold" : "normal");
      pdf.setFontSize(size);
      pdf.setTextColor(0);
      pdf.text(String(t), x, y(pos), { align });
    }

    function line(x1, p1, x2, p2) {
      pdf.line(x1, y(p1), x2, y(p2));
    }

    function box(x, p, w, h) {
      pdf.roundedRect(x, y(p), w, h, 2, 2);
    }

    function fit(t, x, p, w, size = 9) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(size);
      while (pdf.getTextWidth(t) > w && size > 4) {
        size -= 0.25;
        pdf.setFontSize(size);
      }
      if (pdf.getTextWidth(t) > w) {
        throw new Error("Texto demasiado largo.");
      }
      txt(t, x, p, size, true);
    }

    function wrapped(t, x, p, w, maxLines) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8);
      const lines = pdf.splitTextToSize(t, w);
      if (lines.length > maxLines) {
        throw new Error("Reduce el texto de la descripción.");
      }
      lines.forEach((s, i) =>
        txt(s, x, p + i * 4, 8, true));
    }

    pdf.setLineWidth(0.25);
    pdf.setDrawColor(40);

    txt("IESCO", 9, 12, 29, true);

    txt("INTERNATIONAL ELECTRICAL SALES CORP.",
      102, 5, 8, true, "center");

    txt("7540 N.W. 66th STREET, MIAMI FL 33166",
      102, 8.5, 7, false, "center");

    txt("PHONE: (305) 591-8390 FAX: (305) 591-3294",
      102, 12, 7, false, "center");

    txt("TELEX: 51-9354",
      102, 15.5, 7, false, "center");

    pdf.setFillColor(65);
    pdf.roundedRect(149, y(6), 57, 8, 3, 3, "F");
    pdf.setTextColor(255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.text("DELIVERY RECEIPT",
      177.5, y(11.5), { align: "center" });

    box(9, 19, 125, 27);

    pdf.setFillColor(65);
    pdf.roundedRect(9, y(19), 15, 27, 3, 3, "F");

    pdf.setTextColor(255);
    pdf.setFontSize(7);
    pdf.text(["DELIVERY", "TO"],
      16.5, y(31), { align: "center" });

    fit(val("company"), 27, 25, 103);
    fit(val("address"), 27, 33, 103);
    fit(val("city"), 27, 41, 103);

    [26.5, 34.5, 42.5].forEach(p =>
      line(27, p, 130, p));

    box(165, 19, 41, 10);
    txt("DATE", 185.5, 21.5, 6, true, "center");
    line(165, 23, 206, 23);
    line(178.7, 23, 178.7, 29);
    line(192.4, 23, 192.4, 29);

    const [year, month, day] = val("date").split("-");

    txt(month, 171.8, 26, 8, true, "center");
    txt(day, 185.5, 26, 8, true, "center");
    txt(year, 199.2, 26, 8, true, "center");

    txt("MONTH", 171.8, 28.3, 4.5, false, "center");
    txt("DAY", 185.5, 28.3, 4.5, false, "center");
    txt("YEAR", 199.2, 28.3, 4.5, false, "center");

    box(138, 30, 68, 8);
    txt("CARRIER", 172, 32.5, 6, true, "center");
    line(138, 33.5, 206, 33.5);
    fit(val("carrier"), 141, 36.8, 62, 9);

    box(138, 39, 68, 8);
    txt("REFERENCE", 172, 41.5, 6, true, "center");
    line(138, 42.5, 206, 42.5);
    txt(val("salesOrder"), 172, 46, 10, true, "center");

    txt("DESTINATION:", 9, 51, 7);
    fit(val("destination"), 31, 51, 103);
    line(31, 52, 134, 52);

    box(9, 54, 197, 55);
    line(9, 60, 206, 60);

    [41, 90, 128].forEach(x =>
      line(x, 54, x, 109));

    txt("NUMBER OF PIECES", 25, 58, 6.5, true, "center");
    txt("WEIGHT / CUBE", 65.5, 58, 7, true, "center");
    txt("BOOKING INFORMATION", 109, 58, 6.5, true, "center");
    txt("MARKS & DESCRIPTION", 167, 58, 7, true, "center");

    
    const totals = getPackageTotals();
    const grouped = {};

    packingItems.forEach(item => {
      grouped[item.type] =
        (grouped[item.type] || 0) +
        item.quantity;
    });

    Object.entries(grouped)
      .forEach(([type, qty], index) => {
        const plural = qty > 1
          ? (type === "BOX" ? "ES" : "S")
          : "";

        txt(
          qty + " " + type + plural,
          25, 68 + index * 7,
          10, true, "center"
        );
      });

    txt(
      totals.weight.toFixed(2) + " LB",
      65.5, 68, 11, true, "center"
    );

    txt(
      totals.cube.toFixed(2) + " FT³",
      65.5, 76, 10, true, "center"
    );

    txt(
      "TOTAL: " + totals.quantity,
      25, 104, 8, true, "center"
    );


    wrapped(val("booking"), 93, 66, 32, 10);
    wrapped(val("marks"), 132, 66, 70, 10);

    ["CARGO", "CARGO & DOCUMENTS", "DOCUMENTS"]
      .forEach((label, i) => {
        const p = 113 + i * 4.5;
        pdf.rect(12, y(p), 3, 3);
        txt(label, 17, p + 2.5, 7);
      });

    box(116, 113, 90, 18);
    txt("RECEIVED IN GOOD ORDER",
      161, 116.5, 8, true, "center");

    line(116, 118, 206, 118);

    txt("BY", 119, 128, 7);
    line(125, 128.5, 164, 128.5);

    txt("TIME", 167, 122.5, 6);
    line(177, 123, 196, 123);

    txt("A.M.", 198, 121.5, 5);
    txt("P.M.", 198, 124, 5);

    txt("DATE", 167, 128, 6);
    line(177, 128.5, 202, 128.5);
const signature = getSignature();
const receiver = val("receiverName");

if (signature) {
  pdf.addImage(
    signature, "PNG",
    130, y(118.5), 25, 8.75
  );

  if (receiver) {
    fit(receiver, 125, 130.5, 39, 5);
  }

  const now = signatureTime || new Date();

  const hour = now.getHours();
  const minutes = String(
    now.getMinutes()
  ).padStart(2, "0");

  const time =
    (hour % 12 || 12) + ":" + minutes;

  txt(time, 178, 122.5, 7);

  txt("X", 196,
    hour < 12 ? 121.5 : 124,
    6, true
  );

  txt(
    now.toLocaleDateString("en-US"),
    178, 128, 6
  );
}

    txt(copy, 108, 135.5, 8, true, "center");
  }

  try {
    receipt(0, "DRIVER COPY");

    pdf.setLineDashPattern([2, 1], 0);
    pdf.line(9, 139, 206, 139);
    pdf.setLineDashPattern([], 0);

    receipt(140, "RECEIVER COPY");

    const filename =
  "IESCO_Delivery_Receipt_" +
  val("salesOrder").replace(/[^a-zA-Z0-9_-]/g, "_") +
  ".pdf";


    const blob = pdf.output("blob");

    return {
      blob: blob,
      filename: filename
    };

  } catch (error) {
    throw new Error("ERROR PDF: " + error.message);
  }
}

$("receiptForm").addEventListener("submit", e => {
  e.preventDefault();

  try {
    const result = generateDeliveryPDF();

    if (!result || !result.blob) {
      throw new Error("No se pudo generar el PDF.");
    }

    const url = URL.createObjectURL(result.blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = result.filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);

  } catch (error) {
    alert(error.message);
  }
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .catch(console.warn);
}
