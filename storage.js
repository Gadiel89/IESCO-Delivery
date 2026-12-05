const deliveryDB = new Promise((resolve, reject) => {
  const request = indexedDB.open("IESCO_Delivery", 1);

  request.onupgradeneeded = () => {
    const db = request.result;

    if (!db.objectStoreNames.contains("deliveries")) {
      db.createObjectStore("deliveries", {
        keyPath: "id"
      });
    }
  };

  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function saveDelivery(record) {
  const db = await deliveryDB;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(
      "deliveries", "readwrite"
    );

    tx.objectStore("deliveries").put(record);

    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function getDeliveries() {
  const db = await deliveryDB;

  return new Promise((resolve, reject) => {
    const request = db.transaction(
      "deliveries", "readonly"
    ).objectStore("deliveries").getAll();

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => reject(request.error);
  });
}

async function deleteDelivery(id) {
  const db = await deliveryDB;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(
      "deliveries", "readwrite"
    );

    tx.objectStore("deliveries").delete(id);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
