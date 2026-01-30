import { openDB } from "idb";

const DB_NAME = "family-tree-builder";
const DB_VERSION = 1;

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("images")) db.createObjectStore("images");
    },
  });
}

export async function saveImage(key, blob) {
  const db = await getDB();
  await db.put("images", blob, key);
}

export async function loadImage(key) {
  const db = await getDB();
  return db.get("images", key);
}

export async function deleteImage(key) {
  const db = await getDB();
  await db.delete("images", key);
}
