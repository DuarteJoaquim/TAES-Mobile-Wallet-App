// Importar os módulos necessários do Firebase
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Configuração do Firebase usando variáveis de ambiente
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAdXn3Xt13U87zH5vw0UaH-1WBSVvmmNIM",
  authDomain: "projetotaes-3e790.firebaseapp.com",
  databaseURL: "https://projetotaes-3e790-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "projetotaes-3e790",
  storageBucket: "projetotaes-3e790.appspot.com",
  messagingSenderId: "52348392581",
  appId: "1:52348392581:web:648330bf2d8bff2b6b45ec",
  measurementId: "G-3F6884PWEE"
};

// Inicializar o aplicativo Firebase
const app = initializeApp(firebaseConfig);

// Obter uma instância do Firestore associada ao aplicativo
const firestore = getFirestore(app);

export default firestore;