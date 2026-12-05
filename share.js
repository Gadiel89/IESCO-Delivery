async function shareDeliveryPDF(blob, filename) {
  const file = new File(
    [blob],
    filename,
    { type: "application/pdf" }
  );

  const shareData = {
    files: [file],
    title: "IESCO Delivery Receipt"
  };

  try {
    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare(shareData)
    ) {
      await navigator.share(shareData);
    } else {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 30000);
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      alert("Error al compartir: " + error.message);
    }
  }
}
