import type { Attempt, WrongEntry } from "../types"

const DB_NAME = "ktlt-onthi"
const DB_VERSION = 1

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Trình duyệt không hỗ trợ IndexedDB"))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains("attempts")) db.createObjectStore("attempts", { keyPath: "id" })
      if (!db.objectStoreNames.contains("wrong")) db.createObjectStore("wrong", { keyPath: "questionId" })
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta", { keyPath: "key" })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error("Không mở được IndexedDB"))
  })
}

async function withStore<T>(
  storeName: "attempts" | "wrong" | "meta",
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<any>,
): Promise<T> {
  const db = await openDB()
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(storeName, mode)
    const store = tx.objectStore(storeName)
    const request = fn(store)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error("Lỗi truy cập dữ liệu"))
    tx.oncomplete = () => db.close()
    tx.onerror = () => {
      db.close()
      reject(tx.error ?? new Error("Lỗi giao dịch"))
    }
  })
}

export async function getAllAttempts(): Promise<Attempt[]> {
  const rows = await withStore<Attempt[]>("attempts", "readonly", (store) => store.getAll() as IDBRequest<Attempt[]>)
  return rows.sort((a, b) => b.createdAt - a.createdAt)
}

export async function getAttempt(id: string): Promise<Attempt | null> {
  const row = await withStore<Attempt | undefined>("attempts", "readonly", (store) => store.get(id) as IDBRequest<Attempt | undefined>)
  return row ?? null
}

export async function saveAttempt(attempt: Attempt): Promise<void> {
  await withStore<void>("attempts", "readwrite", (store) => store.put(attempt))
}

export async function deleteAttempt(id: string): Promise<void> {
  await withStore<void>("attempts", "readwrite", (store) => store.delete(id))
}

export async function getAllWrong(): Promise<WrongEntry[]> {
  const rows = await withStore<WrongEntry[]>("wrong", "readonly", (store) => store.getAll())
  return rows.sort((a, b) => b.lastSeen - a.lastSeen)
}

export async function saveWrong(entry: WrongEntry): Promise<void> {
  await withStore<void>("wrong", "readwrite", (store) => store.put(entry))
}

export async function deleteWrong(questionId: string): Promise<void> {
  await withStore<void>("wrong", "readwrite", (store) => store.delete(questionId))
}

export async function clearWrong(): Promise<void> {
  await withStore<void>("wrong", "readwrite", (store) => store.clear())
}

export async function getMeta<T>(key: string): Promise<T | null> {
  const rows = await withStore<{ key: string; value: T }[]>("meta", "readonly", (store) => store.getAll())
  const row = rows.find((r) => r.key === key)
  return row ? row.value : null
}

export async function setMeta<T>(key: string, value: T): Promise<void> {
  await withStore<void>("meta", "readwrite", (store) => store.put({ key, value }))
}

export async function clearAllData(): Promise<void> {
  const db = await openDB()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(["attempts", "wrong", "meta"], "readwrite")
    tx.objectStore("attempts").clear()
    tx.objectStore("wrong").clear()
    tx.objectStore("meta").clear()
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error ?? new Error("Lỗi xóa dữ liệu"))
    }
  })
}
