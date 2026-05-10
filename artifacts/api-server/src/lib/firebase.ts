import { initializeApp, getApps, cert, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { logger } from "./logger";

let app: App | null = null;
let db: Firestore | null = null;
let initialized = false;

function initFirebase() {
  if (initialized) return;
  initialized = true;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId) {
    logger.warn("Firebase not configured — FIREBASE_PROJECT_ID missing. Running in mock mode.");
    return;
  }

  try {
    if (getApps().length === 0) {
      if (clientEmail && privateKey) {
        app = initializeApp({
          credential: cert({ projectId, clientEmail, privateKey }),
          projectId,
        });
      } else {
        app = initializeApp({ projectId });
      }
    } else {
      app = getApps()[0]!;
    }
    db = getFirestore(app);
    logger.info({ projectId }, "Firebase Admin initialized");
  } catch (err) {
    logger.error({ err }, "Firebase Admin initialization failed");
  }
}

export function getDb(): Firestore | null {
  if (!initialized) initFirebase();
  return db;
}

initFirebase();
