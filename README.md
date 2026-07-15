# TAES Mobile Wallet App 📱💸

[![React Native](https://img.shields.io/badge/React_Native-0.7x-61dafb?logo=react&logoColor=white)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-Supported-000000?logo=expo&logoColor=white)](https://expo.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-ffca28?logo=firebase&logoColor=white)](https://firebase.google.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-f7df1e?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

A cross-platform mobile banking and digital wallet application built using React Native and Expo, with Firebase integration for authentication and real-time data persistence. Developed for the **Tecnologias de Apoio e Engenharia de Software (TAES)** course.

---

## 📱 Key Screens & Flows

The application features a modern mobile banking flow consisting of:

- **Welcome, Login & Register:** Simple onboarding with secure Firebase Authentication.
- **PIN Verification:** Screen requiring a secure numerical PIN for sensitive actions.
- **Main Dashboard:** Dynamic summary displaying current balance, recent activity, and quick-action shortcuts.
- **Send Money & Funds Management:** Send money directly to other registered users, deposit funds, or withdraw funds.
- **Contact Directory:** Add, remove, and browse a list of contacts to easily initiate transfers.
- **Piggy Bank:** Goal-oriented savings feature to set aside funds into a virtual piggy bank.
- **Activity & Settings:** Detailed transaction logs and account preferences.

---

## ✨ Features

- **Real-Time Database:** Utilizes Google Firebase Firestore for instantly synchronized database transactions, ensuring account balances are updated immediately across devices.
- **Secure Transaction Handling:** Validates balance amounts and user accounts before processing money transfers.
- **Responsive Layouts:** Crafted utilizing native flexbox grids and customized styles optimized for both iOS and Android.
- **EAS (Expo Application Services) Configuration:** Configured with `eas.json` and `app.json` for cloud builds and deployments.

---

## 🛠️ Tech Stack

- **Framework:** React Native (managed workflow with Expo)
- **State & Navigation:** React Navigation (Stack / Tab Navigators)
- **Backend-as-a-Service:** Google Firebase (Authentication & Cloud Firestore)
- **Development Tooling:** Expo CLI, EAS Build

---

## 🚀 Installation & Local Execution

### Prerequisites
Make sure you have:
- Node.js >= 18 installed.
- **Expo Go** application installed on your physical mobile device (iOS/Android), or an active simulator.

### Setup Steps

#### 1. Clone the repository and install packages
```bash
git clone <your-repo-url>
cd TAES-Mobile-Wallet-App
npm install
```

#### 2. Configure Firebase
- Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
- Enable **Email/Password Authentication** and create a **Cloud Firestore** database.
- Create a web app in Firebase to copy your credentials.
- Navigate to `src/firebase_setup/` and update your config details if necessary (or set up a local environment config).

#### 3. Run the Development Server
```bash
npx expo start
```

#### 4. Test the App
- Scan the QR code displayed in your terminal using the **Expo Go** app (Android) or the native Camera app (iOS) to launch the application.
- Or, press `a` for Android emulator or `i` for iOS simulator.

---

## 👤 Author
- **Duarte Ferreira** - [2212500@my.ipleiria.pt](mailto:2212500@my.ipleiria.pt)
