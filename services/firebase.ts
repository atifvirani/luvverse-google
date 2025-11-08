import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// IMPORTANT: This is your actual Firebase project configuration.
const firebaseConfig = {
  apiKey: "AIzaSyAWEF4LSFr13X5OS961keqH5P5CcBPgJJA",
  authDomain: "tictactoe-atif.firebaseapp.com",
  projectId: "tictactoe-atif",
  storageBucket: "tictactoe-atif.firebasestorage.app",
  messagingSenderId: "558212678463",
  appId: "1:558212678463:web:fbf32e3519a68562be498a"
};

// Safety check to ensure Firebase config is set
if (firebaseConfig.apiKey === "YOUR_API_KEY") {
  // In a real app, you might render a specific error page.
  // For this context, throwing an error is the clearest way to halt execution
  // and inform the developer of the required action.
  throw new Error("Firebase config is not set. Please update services/firebase.ts with your project credentials.");
}


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);
