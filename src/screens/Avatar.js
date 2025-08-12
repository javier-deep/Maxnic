import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Dimensions,
  Platform,
  StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ViewShot from 'react-native-view-shot';
import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Dimensiones y escalado responsivo
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

const API_URL = 'https://api-dipa.onrender.com/api/avatar';

// Componente Avatar Simple - Responsivo
const SimpleAvatar = ({ selectedAccessory, style }) => {
  const getAvatarGif = () => {
    switch (selectedAccessory) {
      case 'glasses': return require('../../assets/avatar/avatarLentes.gif');
      case 'hat': return require('../../assets/avatar/avatarGorra.gif');
      case 'book': return require('../../assets/avatar/avatarLibro.gif');
      default: return require('../../assets/avatar/avatar.gif');
    }
  };

  return (
    <Image 
      source={getAvatarGif()} 
      style={[styles.avatar, style]}
      resizeMode="contain"
    />
  );
};

export default function AvatarScreen({ navigation, route }) {
  const [selectedAccessory, setSelectedAccessory] = useState('default');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistrationComplete, setIsRegistrationComplete] = useState(false);
  const [userMatricula, setUserMatricula] = useState('');
  const [avatarData, setAvatarData] = useState(null);
  const avatarRef = useRef();
  const insets = useSafeAreaInsets();

  // Obtener la imagen PNG correspondiente al GIF seleccionado
 const convertAssetToBase64 = async (accessory) => {
  try {
    let assetModule;
    switch (accessory) {
      case 'glasses': 
        assetModule = require('../../assets/avatar/LeonLentes.png'); 
        break;
      case 'hat': 
        assetModule = require('../../assets/avatar/LeonGorra.png'); 
        break;
      case 'book': 
        assetModule = require('../../assets/avatar/LeonLibro.png'); 
        break;
      default: 
        assetModule = require('../../assets/avatar/LeonSimple.png'); 
        break;
    }

    console.log('Asset module obtenido:', assetModule);

    const asset = Asset.fromModule(assetModule);
    console.log('Asset creado:', asset);

    if (!asset) {
      throw new Error('No se pudo crear el asset');
    }

    // Descargar el asset
    await asset.downloadAsync();
    console.log('Asset descargado, URI local:', asset.localUri);

    if (!asset.localUri) {
      throw new Error('No se pudo obtener la URI local del asset');
    }

    // Leer el archivo como base64
    const base64 = await FileSystem.readAsStringAsync(asset.localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log('Base64 generado, longitud:', base64.length);

    if (!base64 || base64.length === 0) {
      throw new Error('El archivo base64 está vacío');
    }

    return base64;

  } catch (error) {
    console.error('Error detallado en convertAssetToBase64:', error);
    console.error('Accessory:', accessory);
    
    // Intentar método alternativo
    try {
      console.log('Intentando método alternativo...');
      return await convertAssetToBase64Alternative(accessory);
    } catch (altError) {
      console.error('Error en método alternativo:', altError);
      return null;
    }
  }
};

// Método alternativo usando expo-asset directamente
const convertAssetToBase64Alternative = async (accessory) => {
  try {
    let assetModule;
    switch (accessory) {
      case 'glasses': assetModule = require('../../assets/avatar/LeonLentes.png'); break;
      case 'hat': assetModule = require('../../assets/avatar/LeonGorra.png'); break;
      case 'book': assetModule = require('../../assets/avatar/LeonLibro.png'); break;
      default: assetModule = require('../../assets/avatar/LeonSimple.png'); break;
    }

    // Método directo con FileSystem
    const assetUri = Asset.fromModule(assetModule).uri;
    console.log('URI del asset:', assetUri);
    
    // Si es una URI local, leer directamente
    const base64 = await FileSystem.readAsStringAsync(assetUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return base64;
  } catch (error) {
    console.error('Error en método alternativo:', error);
    throw error;
  }
};

  const getNombreImagen = (accessory) => {
    switch (accessory) {
      case 'glasses': return 'LeonLentes.png';
      case 'hat': return 'LeonGorra.png';
      case 'book': return 'LeonLibro.png';
      default: return 'LeonSimple.png';
    }
  };

  // Guardar avatar en el servidor
  const saveAvatarToServer = async (matricula, accessory) => {
    try {
      const imagen_base64 = await convertAssetToBase64(accessory);
      const nombre_imagen = getNombreImagen(accessory);

      if (!imagen_base64) {
        throw new Error('No se pudo generar la imagen del avatar');
      }

      console.log('Enviando datos del avatar:', {
        matricula: matricula.trim().toUpperCase(),
        nombre_imagen,
        accessory
      });

      const response = await fetch(`${API_URL}/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          matricula: matricula.trim().toUpperCase(),
          avatarConfig: { accessory },
          imagen_png: imagen_base64,
          nombre_imagen
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al guardar el avatar');
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error al guardar avatar:', error);
      throw error;
    }
  };

  // Cargar avatar existente desde la BD
  const loadAvatarFromServer = async (matricula) => {
    try {
      const response = await fetch(`${API_URL}/auth/user/${matricula}`);
      if (!response.ok) return null;
      
      const result = await response.json();
      
      if (result.success && result.user?.hasAvatar) {
        return {
          success: true,
          data: result.user.avatarData,
          avatarConfig: { accessory: result.user.avatarData?.accessory || 'default' }
        };
      }
      return null;
    } catch (error) {
      console.error('Error al cargar avatar:', error);
      return null;
    }
  };

  // Verificar si el usuario ya tiene un registro completo
  const checkRegistrationStatus = async () => {
    try {
      const matricula = await AsyncStorage.getItem('userMatricula');
      if (!matricula) return false;

      setUserMatricula(matricula);
      
      const serverAvatar = await loadAvatarFromServer(matricula);
      
      if (serverAvatar?.success) {
        setAvatarData(serverAvatar.data);
        setSelectedAccessory(serverAvatar.avatarConfig?.accessory || 'default');
        setIsRegistrationComplete(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error verificando registro:', error);
      return false;
    }
  };

  useEffect(() => {
    const initializeScreen = async () => {
      try {
        const tempMatricula = await AsyncStorage.getItem('tempMatricula');
        const registrationStep = await AsyncStorage.getItem('registrationStep');
        
        if (tempMatricula && registrationStep === 'password_created') {
          setUserMatricula(tempMatricula);
          setIsRegistrationComplete(false);
          return;
        }

        const completedMatricula = await AsyncStorage.getItem('userMatricula');
        if (completedMatricula) {
          const isComplete = await checkRegistrationStatus();
          if (isComplete) {
            setUserMatricula(completedMatricula);
            setIsRegistrationComplete(true);
          }
        }

        if (route.params?.matricula) {
          setUserMatricula(route.params.matricula);
          await AsyncStorage.setItem('tempMatricula', route.params.matricula);
          if (route.params?.password) {
            await AsyncStorage.multiSet([
              ['tempPassword', route.params.password],
              ['registrationStep', 'password_created']
            ]);
          }
        }
      } catch (error) {
        console.error('Error inicializando pantalla:', error);
      }
    };

    initializeScreen();
  }, [route.params]);

  const handleAccessorySelect = (accessoryId) => {
    if (isRegistrationComplete) {
      Alert.alert(
        'Avatar ya creado',
        'Tu avatar ya fue creado durante el registro y no se puede modificar.'
      );
      return;
    }
    setSelectedAccessory(accessoryId);
  };

  const completeRegistration = async () => {
    try {
      const tempMatricula = await AsyncStorage.getItem('tempMatricula');
      const tempPassword = await AsyncStorage.getItem('tempPassword');
      
      if (!tempMatricula || !tempPassword) {
        throw new Error('No se encontraron los datos de registro temporales');
      }

      setIsLoading(true);

      console.log('Guardando avatar primero...');
      const avatarResult = await saveAvatarToServer(tempMatricula, selectedAccessory);

      if (!avatarResult.success) {
        throw new Error('Error al guardar el avatar');
      }

      console.log('Avatar guardado, registrando contraseña...');
      const registerResponse = await fetch(`https://api-dipa.onrender.com/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          matricula: tempMatricula, 
          password: tempPassword 
        }),
      });

      if (!registerResponse.ok) {
        const errorData = await registerResponse.json();
        throw new Error(errorData.message || 'Error al crear el usuario');
      }

      await AsyncStorage.multiRemove(['tempMatricula', 'tempPassword', 'registrationStep']);
      
      await AsyncStorage.multiSet([
        ['userMatricula', tempMatricula],
        ['selectedAccessory', selectedAccessory],
        ['registrationComplete', 'true'],
        ['avatarCreated', 'true']
      ]);

      setIsRegistrationComplete(true);
      setAvatarData(avatarResult.data);
      setUserMatricula(tempMatricula);

      const accessoryNames = {
        default: 'sin accesorios',
        glasses: 'con lentes',
        hat: 'con gorra',
        book: 'con libro'
      };

      Alert.alert(
        '¡Registro completado!',
        `Tu cuenta y avatar ${accessoryNames[selectedAccessory]} han sido creados exitosamente`,
        [{ 
          text: 'Continuar', 
          onPress: () => navigation.navigate('RegistroC') 
        }]
      );

    } catch (error) {
      console.error('Error en registro completo:', error);
      
      Alert.alert(
        'Error al completar registro',
        error.message,
        [
          { 
            text: 'Volver al inicio', 
            onPress: () => {
              AsyncStorage.multiRemove(['tempMatricula', 'tempPassword', 'registrationStep']);
              navigation.navigate('Continuar');
            }
          },
          { 
            text: 'Reintentar', 
            onPress: () => completeRegistration() 
          }
        ]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const renderCompletedMessage = () => (
    <View style={styles.completedMessageContainer}>
      <Text style={styles.completedMessageText}>
        ✅ Tu registro está completo y tu avatar ya fue creado
      </Text>
      <Text style={styles.completedMessageSubtext}>
        Matrícula: {userMatricula}
      </Text>
      {avatarData?.accessory && (
        <Text style={styles.completedMessageSubtext}>
          Accesorio: {avatarData.accessory}
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#f5f5f5" 
        translucent={false} 
      />
      
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[
            styles.progressFill, 
            { width: isRegistrationComplete ? '100%' : '80%' }
          ]} />
        </View>
      </View>

      {/* Completed Message */}
      {isRegistrationComplete && renderCompletedMessage()}

      {/* Speech Bubble */}
   {!isRegistrationComplete && (
  <View style={styles.questionContainer}>
    <View style={styles.speechBubble}>
      <Text style={styles.questionText}>¡Ya casi terminamos!</Text>
      <Text style={styles.questionText}>¿Cuál accesorio me queda mejor?</Text>
      <Text style={styles.questionSubtext}>Matrícula: {userMatricula}</Text>
    </View>
  </View>
)}

      {/* Main Content */}
      <View style={styles.mainContent}>
        <View style={styles.contentWrapper}>
          {/* Avatar Container */}
          <ViewShot 
            ref={avatarRef} 
            options={{ 
              format: "png", 
              quality: 0.9,
              backgroundColor: 'transparent'
            }}
            style={styles.avatarContainer}
          >
            <SimpleAvatar 
              selectedAccessory={selectedAccessory}
              style={styles.avatarImage}
            />
          </ViewShot>

          {/* Accessories Container */}
          {!isRegistrationComplete && (
            <View style={styles.accessoriesContainer}>
              <TouchableOpacity 
                style={[
                  styles.accessoryItem,
                  selectedAccessory === 'glasses' && styles.accessorySelected
                ]}
                onPress={() => handleAccessorySelect('glasses')}
                disabled={isLoading}
              >
                <Image 
                  source={require('../../assets/gafas.png')}
                  style={styles.accessoryIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.accessoryItem,
                  selectedAccessory === 'book' && styles.accessorySelected
                ]}
                onPress={() => handleAccessorySelect('book')}
                disabled={isLoading}
              >
                <Image 
                  source={require('../../assets/cuaderno.png')}
                  style={styles.accessoryIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.accessoryItem,
                  selectedAccessory === 'hat' && styles.accessorySelected
                ]}
                onPress={() => handleAccessorySelect('hat')}
                disabled={isLoading}
              >
                <Image 
                  source={require('../../assets/gorra.png')}
                  style={styles.accessoryIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.accessoryItem,
                  selectedAccessory === 'default' && styles.accessorySelected
                ]}
                onPress={() => handleAccessorySelect('default')}
                disabled={isLoading}
              >
                <Ionicons name="person" size={moderateScale(24)} color="#666" />
                <Text style={styles.accessoryText}>Sin accesorio</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.startButton, isLoading && styles.buttonDisabled]}
          onPress={isRegistrationComplete ? () => navigation.navigate('Inicio') : completeRegistration}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size={moderateScale(20)} />
          ) : (
            <Text style={styles.startButtonText}>
              {isRegistrationComplete ? '¡Continuar!' : '¡EMPECEMOS A RUGIR!'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
   container: {
    flex: 1,
    backgroundColor: 'white',
  },
  progressContainer: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(15),
    paddingBottom: verticalScale(15),
  },
  progressBar: {
    height: verticalScale(8),
    backgroundColor: '#e0e0e0',
    borderRadius: moderateScale(3),
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1a237e',
    borderRadius: moderateScale(3),
  },
  completedMessageContainer: {
    backgroundColor: '#e8f5e8',
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(12),
    marginHorizontal: scale(20),
    marginBottom: verticalScale(15),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: '#4caf50',
  },
  completedMessageText: {
    color: '#2e7d32',
    fontSize: moderateScale(14),
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '500' : 'normal',
  },
  completedMessageSubtext: {
    color: '#2e7d32',
    fontSize: moderateScale(12),
    textAlign: 'center',
    marginTop: verticalScale(4),
    fontWeight: Platform.OS === 'ios' ? '400' : 'normal',
  },
  questionContainer: {
    paddingHorizontal: scale(20),
    marginBottom: verticalScale(30),
  },
  welcomeContainer: {
    paddingHorizontal: scale(20),
    marginBottom: verticalScale(20),
  },
  speechBubble: {
    backgroundColor: '#fff',
    borderRadius: moderateScale(20),
    padding: scale(15),
    borderWidth: 1,
    borderColor: '#e0e0e0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  welcomeBubble: {
    backgroundColor: '#e3f2fd',
    borderRadius: moderateScale(20),
    padding: scale(15),
    borderWidth: 1,
    borderColor: '#1976d2',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  questionText: {
    fontSize: moderateScale(16),
    color: '#333',
    textAlign: 'center',
    lineHeight: moderateScale(22),
    fontWeight: Platform.OS === 'ios' ? '500' : 'normal',
  },
  questionSubtext: {
    fontSize: moderateScale(12),
    color: '#666',
    textAlign: 'center',
    marginTop: verticalScale(8),
    fontStyle: 'italic',
  },
  welcomeText: {
    fontSize: moderateScale(16),
    color: '#1565c0',
    textAlign: 'center',
    lineHeight: moderateScale(22),
    fontWeight: Platform.OS === 'ios' ? '500' : 'normal',
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: verticalScale(10),
  },
  contentWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(20),
  },
  avatarContainer: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: scale(20),
  },
  avatar: {
    width: scale(300),
    height: scale(300) * 1.6,
    maxWidth: screenWidth * 0.4,
    maxHeight: screenHeight * 0.50,
  },
  avatarImage: {
    width: scale(800), // Avatar más grande
    height: scale(800) * 1.6,
    maxWidth: screenWidth * 1.1,
    maxHeight: screenHeight * 0.65,
    marginLeft:-108
  },
  accessoriesContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: scale(10),
    gap: verticalScale(15), // Espaciado entre botones
  },
  accessoryItem: {
    width: scale(60),
    height: scale(60),
    backgroundColor: '#fff',
    borderRadius: scale(30),
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  accessorySelected: {
    backgroundColor: '#e3f2fd',
    borderWidth: 2,
    borderColor: '#1976d2',
  },
  accessoryIcon: {
    width: scale(30),
    height: scale(30),
  },
  accessoryText: {
    fontSize: moderateScale(8),
    color: '#666',
    textAlign: 'center',
    marginTop: verticalScale(2),
    fontWeight: Platform.OS === 'ios' ? '400' : 'normal',
  },
  buttonContainer: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(30),
    paddingTop: verticalScale(10),
  },
  startButton: {
    backgroundColor: '#1a237e',
    borderRadius: moderateScale(25),
    paddingVertical: verticalScale(15),
    paddingHorizontal: scale(40),
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  startButtonText: {
    color: '#fff',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    fontSize: moderateScale(16),
    textAlign: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});