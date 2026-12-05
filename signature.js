const signatureCanvas =
  document.getElementById("signatureCanvas");

const signatureCtx =
  signatureCanvas.getContext("2d");

signatureCanvas.width = 1000;
signatureCanvas.height = 350;

signatureCanvas.style.touchAction = "none";

signatureCtx.strokeStyle = "#000000";
signatureCtx.lineWidth = 4;
signatureCtx.lineCap = "round";
signatureCtx.lineJoin = "round";

let drawingSignature = false;
let hasSignature = false;
let signatureTime = null;

function signaturePoint(e) {
  const r = signatureCanvas.getBoundingClientRect();

  return {
    x: (e.clientX - r.left) *
      signatureCanvas.width / r.width,
    y: (e.clientY - r.top) *
      signatureCanvas.height / r.height
  };
}

signatureCanvas.addEventListener(
  "pointerdown", e => {
    e.preventDefault();

    drawingSignature = true;
    signatureCanvas.setPointerCapture(e.pointerId);

    const p = signaturePoint(e);

    signatureCtx.beginPath();
    signatureCtx.moveTo(p.x, p.y);
  }
);

signatureCanvas.addEventListener(
  "pointermove", e => {
    if (!drawingSignature) return;

    e.preventDefault();

    const p = signaturePoint(e);

    signatureCtx.lineTo(p.x, p.y);
    signatureCtx.stroke();

    hasSignature = true;
    signatureTime = new Date();
  }
);

function stopSignature() {
  drawingSignature = false;
}

signatureCanvas.addEventListener(
  "pointerup", stopSignature
);

signatureCanvas.addEventListener(
  "pointercancel", stopSignature
);

function clearSignature() {
  signatureCtx.clearRect(
    0, 0,
    signatureCanvas.width,
    signatureCanvas.height
  );

  hasSignature = false;
  signatureTime = null;
  drawingSignature = false;
}

function getSignature() {
  return hasSignature
    ? signatureCanvas.toDataURL("image/png")
    : null;
}

document.getElementById("receiptForm")
  .addEventListener("reset", clearSignature);
