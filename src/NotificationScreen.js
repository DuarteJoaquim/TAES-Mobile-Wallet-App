import {
  StyleSheet,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Text,
} from "react-native";
import { Table, Row } from "react-native-table-component";
import {
  getDoc,
  doc,
  query,
  where,
  collection,
  getDocs,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import firestore from "./firebase_setup/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { useState, useEffect } from "react";

const NotificationScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const phoneNumber = await AsyncStorage.getItem("phoneNumber");

      const notificationsCollectionRef = collection(firestore, "notifications");
      const notificationsSnapshot = await getDocs(notificationsCollectionRef);
      const fetchedNotifications = [];

      notificationsSnapshot.forEach((doc) => {
        const notificationData = doc.data();

        // Verifica se o phoneNumberWhoReceived é igual ao número do AsyncStorage
        if (notificationData.phoneNumberWhoReceived === phoneNumber) {
          fetchedNotifications.push({ id: doc.id, ...notificationData });
        }
      });

      // Ordenar as notificações por data (do mais recente para o mais antigo)
    fetchedNotifications.sort((a, b) => b.date - a.date);

      setNotifications(fetchedNotifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };


  const markAsRead = async (id) => {
    try {
      const notificationRef = doc(firestore, "notifications", id);
      await updateDoc(notificationRef, { readed: true });

      const updatedNotifications = notifications.map((notification) =>
        notification.id === id
          ? { ...notification, readed: true }
          : notification
      );

      setNotifications(updatedNotifications);
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };


  const handleCancel = () => {
    navigation.navigate("DashboardScreen");
  };

  return (
    <View style={styles.container}>
      
      <Text style={styles.label}>Notificações</Text>

      <ScrollView style={styles.listContainer}>
        {notifications.map((notification, index) => (
          <View key={index} style={styles.notificationContainer}>
            <View style={styles.notificationContent}>
              <Text style={styles.notificationTitle}>{notification.title}</Text>
              <Text style={styles.notificationMessage}>
                {notification.message}
              </Text>
              <Text style={styles.notificationDescription}>
                {notification.description}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => markAsRead(notification.id)}
              style={[
                styles.readButton,
                { backgroundColor: notification.readed ? "green" : "red" },
              ]}
            >
              <Text style={styles.buttonText}>
                {notification.readed ? "Lida" : "Não lida"}
              </Text>
            </TouchableOpacity>
          </View >
        ))}
        <View style={{ height: 60 }} />
      </ScrollView>

      <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
        <Text style={styles.buttonLabel}>Voltar</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 30,
    backgroundColor: "#222",
    position: "relative",
    flex: 1,
  },
  label: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
  },
  listContainer: {
    flex: 1,
    marginTop: 10,
  },
  notificationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#444",
    borderRadius: 5,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
  },
  notificationMessage: {
    position: "relative",
    fontSize: 14,
    color: "#fff",
  },
  readButton: {
    width: 80,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
  },
  buttonText: {
    color: "#fff",
  },
  cancelButton: {
    opacity: 0.9,
    position: "sticky",
    bottom: 20,
    backgroundColor: "#636366",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  sendNotificationButton: {
    backgroundColor: "#2E86C1",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginTop: 20,
    marginBottom: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonLabel: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  notificationDescription: {
    marginTop: 10,
    color: "#ccc",
  },
});

export default NotificationScreen;
