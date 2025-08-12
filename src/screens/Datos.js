import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  ScrollView,
  SafeAreaView
} from 'react-native';
import { Image } from "expo-image";

const API_URL = 'https://api-dipa.onrender.com/api/auth';
const { width, height } = Dimensions.get('window');

export default function Datos({ navigation, route }) {
  const [userData, setUserData] = useState({
    nombres: '',
    primer_apellido: '',
    segundo_apellido: '',
    sede: '',
    matricula: '',
    academia: '',
    no_generacion: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { matricula } = route.params;

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Obteniendo datos para matrícula:', matricula);
      
      const response = await fetch(`${API_URL}/user/${matricula}`);
      const data = await response.json();

      console.log('Respuesta del servidor:', data);

      if (!response.ok) {
        throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
      }

      if (!data.user) {
        throw new Error('No se encontraron datos del usuario');
      }

      setUserData({
        nombres: data.user.nombres || 'No disponible',
        primer_apellido: data.user.app || 'No disponible',
        segundo_apellido: data.user.apm || 'No disponible',
        sede: data.user.sede || 'No disponible',
        matricula: data.user.matricula || matricula,
        academia: data.user.academia || 'No disponible',
        gen: data.user.gen || 'No disponible'
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
      
      // Manejo específico de errores
      if (error.name === 'TypeError' && error.message.includes('Network request failed')) {
        setError('No se pudo conectar al servidor. Verifica tu conexión a internet.');
      } else if (error.message.includes('404')) {
        setError('Usuario no encontrado. Verifica tu matrícula.');
      } else if (error.message.includes('500')) {
        setError('Error del servidor. Intenta más tarde.');
      } else {
        setError(error.message || 'Error desconocido al obtener los datos');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [matricula]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Image
            source={require('../../assets/Datos.gif')}
            style={styles.loadingImage}
            contentFit="contain"
          />
          <ActivityIndicator size="large" color="#274BAB" style={styles.loadingIndicator} />
          <Text style={styles.loadingText}>Cargando tus datos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchUserData}
            activeOpacity={0.8}
          >
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const nombreCompleto = `${userData.nombres} ${userData.primer_apellido} ${userData.segundo_apellido}`.trim();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Barra de progreso */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: '60%' }]} />
        </View>

        {/* Bienvenida */}
        <View style={styles.dialogContainer}>
          <Text style={styles.dialogText}>
            ¡Bienvenido a tu manada, {userData.nombres} {userData.primer_apellido}!
          </Text>
        </View>

        {/* Imagen del león */}
        <Image
          source={require('../../assets/Datos.gif')}
          style={styles.image}
          contentFit="contain"
        />

        {/* Contenedor de datos */}
        <View style={styles.dataContainer}>
          {/* Nombre completo */}
          <View style={styles.nameCard}>
            <Text style={styles.nameText}>{nombreCompleto}</Text>
          </View>

          {/* Academia y Generación */}
          <View style={styles.row}>
            <View style={styles.infoCard}>
              <Text style={styles.infoText}>{userData.academia}</Text>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoText}>Generación {userData.gen}</Text>
            </View>
          </View>

          {/* Matrícula */}
          <View style={styles.matriculaCard}>
            <Text style={styles.matriculaText}>{userData.matricula}</Text>
          </View>

          {/* Sede */}
          <View style={styles.sedeCard}>
            <Text style={styles.sedeText}>Sede: {userData.sede}</Text>
          </View>
        </View>

        {/* Botón CONTINUAR */}
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => navigation.navigate('Avatar', { matricula: userData.matricula })}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>CONTINUAR</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: width * 0.05, // 5% del ancho de pantalla
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 20 : 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width * 0.1,
  },
  loadingImage: {
    width: Math.min(width * 0.4, 160),
    height: Math.min(width * 0.4, 160),
    marginBottom: 20,
  },
  loadingIndicator: {
    marginVertical: 20,
  },
  loadingText: {
    fontSize: width > 400 ? 18 : 16,
    color: '#274BAB',
    textAlign: 'center',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width * 0.1,
  },
  errorText: {
    fontSize: width > 400 ? 16 : 14,
    color: '#ff4444',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: width > 400 ? 22 : 20,
  },
  retryButton: {
    backgroundColor: '#274BAB',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: width > 400 ? 14 : 12,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    width: '100%',
    height: Platform.OS === 'ios' ? 8 : 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 70,
    marginTop: Platform.OS === 'ios' ? height * 0.01   : height * 0.06,
    marginBottom: height * 0.025,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#1a237e',
  },
  dialogContainer: {
    marginVertical: height * 0.025,
    backgroundColor: '#f0f0f0',
    padding: width * 0.04,
    borderRadius: 10,
    alignItems: 'center',
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dialogText: {
    fontSize: width > 400 ? 18 : 16,
    fontWeight: 'bold',
    color: '#274BAB',
    textAlign: 'center',
    lineHeight: width > 400 ? 24 : 22,
  },
  image: {
    width: Math.min(width * 0.40, 160),
    height: Math.min(width * 0.40, 160),
    marginVertical: height * 0.02,
  },
  dataContainer: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    marginTop: height * 0.01,
  },
  nameCard: {
    backgroundColor: '#E8E8E8',
    paddingVertical: height * 0.02,
    paddingHorizontal: width * 0.05,
    borderRadius: 15,
    marginVertical: height * 0.008,
    width: '85%',
    alignItems: 'center',
  },
  nameText: {
    fontSize: width > 400 ? 18 : 16,
    fontWeight: '600',
    color: '#333333',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '85%',
    marginVertical: height * 0.008,
  },
  infoCard: {
    backgroundColor: '#E8E8E8',
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.03,
    borderRadius: 15,
    width: '48%',
    alignItems: 'center',
  },
  infoText: {
    fontSize: width > 400 ? 14 : 13,
    fontWeight: '500',
    color: '#333333',
    textAlign: 'center',
  },
  matriculaCard: {
    backgroundColor: '#E8E8E8',
    paddingVertical: height * 0.02,
    paddingHorizontal: width * 0.05,
    borderRadius: 15,
    marginVertical: height * 0.008,
    width: '85%',
    alignItems: 'center',
  },
  matriculaText: {
    fontSize: width > 400 ? 20 : 18,
    fontWeight: '600',
    color: '#333333',
    textAlign: 'center',
    letterSpacing: 2,
  },
  sedeCard: {
    backgroundColor: '#E8E8E8',
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.05,
    borderRadius: 15,
    marginVertical: height * 0.008,
    width: '85%',
    alignItems: 'center',
  },
  sedeText: {
    fontSize: width > 400 ? 14 : 13,
    fontWeight: '500',
    color: '#333333',
    textAlign: 'center',
  },
  continueButton: {
    width: '80%',
    maxWidth: 320,
    marginTop: height * 0.04,
    height: Platform.OS === 'ios' ? 50 : 48,
    backgroundColor: '#274BAB',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  continueButtonText: {
    fontSize: width > 400 ? 16 : 14,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
});