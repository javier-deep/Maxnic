import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import AvatarDisplay from '../screens/AvatarDisplay'; // Asegúrate de que la ruta sea correcta

const RegistroC = ({ navigation }) => {
  return (
    <View style={styles.container}>
      {/* Barra de progreso con estrella */}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: '100%' }]} />
      </View>

      {/* Globo de diálogo */}
      <View style={styles.dialogBox}>
        <Text style={styles.dialogText}>¡Ya eres un rugidor oficial!</Text>
      </View>

      {/* Muestra el avatar personalizado */}
      <View style={styles.avatarContainer}>
        <AvatarDisplay size={800} />
      </View>

      {/* Botón para finalizar */}
      <TouchableOpacity
        style={styles.finishButton}
        onPress={() => navigation.navigate('Inicio')}
      >
        <Text style={styles.finishButtonText}>FINALIZAR</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 40,
  },
  progressBarContainer: {
      width: '90%',
      height: 10,
      backgroundColor: '#e0e0e0',
      borderRadius: 70,
      marginTop:10,
      marginBottom: 30,
      overflow: 'hidden',
    },
    progressBar: {
      height: '90%',
      backgroundColor: '#1a237e',
    },
  dialogBox: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 150,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  dialogText: {
    fontSize: 20,
    color: '#2E4B9C',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  avatarContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    marginLeft: 1
  },
  
  finishButton: {
    backgroundColor: '#1a237e',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 55,
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  finishButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    textTransform: 'uppercase',
  },
});

export default RegistroC;