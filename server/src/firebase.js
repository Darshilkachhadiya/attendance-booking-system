import admin from "firebase-admin";
import fs from "fs";

const keyPath = new URL("../serviceAccountKey.json", import.meta.url);
const hasKey = fs.existsSync(keyPath);

if (!admin.apps.length) {
  if (!hasKey) {
    console.warn("⚠️ Missing serviceAccountKey.json in /server. Firebase Admin will not work.");
  } else {
    const serviceAccount = JSON.parse(fs.readFileSync(keyPath, "utf8"));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id
    });
  }
}

export { admin };
export const firestore = admin.apps.length ? admin.firestore() : null;
