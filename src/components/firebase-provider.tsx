"use client";

import { useEffect } from "react";
import { firebaseApp } from "@/lib/firebase";

/**
 * Initializes the Firebase client app in the browser. Rendered once in the root
 * layout. Keeps the Firebase SDK wired into the app lifecycle so products
 * (Analytics, Firestore, Auth, …) can be added without further plumbing.
 */
export function FirebaseProvider() {
  useEffect(() => {
    // Touch the singleton so the app is initialized on the client.
    void firebaseApp.name;
  }, []);
  return null;
}
