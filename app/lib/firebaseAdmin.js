import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

let services;

function getFirebaseServices() {
  if (services) return services;
  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!rawServiceAccount) {
    throw new Error("Firebase is not configured. Set FIREBASE_SERVICE_ACCOUNT_KEY on the server to enable account and synced-list features.");
  }

  let serviceAccount;
  try {
    serviceAccount = JSON.parse(rawServiceAccount);
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY must contain the Firebase service-account JSON.");
  }

  const app = getApps()[0] || initializeApp({ credential: cert(serviceAccount) });
  services = { auth: getAuth(app), db: getFirestore(app) };
  return services;
}

function lazyService(name) {
  return new Proxy({}, {
    get(_target, property) {
      const service = getFirebaseServices()[name];
      const value = service[property];
      return typeof value === "function" ? value.bind(service) : value;
    },
  });
}

export const auth = lazyService("auth");
export const db = lazyService("db");
