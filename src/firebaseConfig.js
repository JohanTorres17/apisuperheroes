// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAGk2HZGtfdikmy5IjyHt1Ht_LO9rrv9h4",
  authDomain: "apisuper-18476.firebaseapp.com",
  projectId: "apisuper-18476",
  storageBucket: "apisuper-18476.firebasestorage.app",
  messagingSenderId: "688320270325",
  appId: "1:688320270325:web:e9f78481441b192aa51abc"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export initialized auth instance for use in the app
export const auth = getAuth(app);

export default app;
