import React, { useState, useRef, useEffect } from 'react';
import * as Animatable from 'react-native-animatable';
import { 
  View, 
  Text, 
  Image, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Modal, 
  Alert,
  Dimensions,
  Platform,
  StatusBar
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Linking } from 'react-native';
import QRCode from 'react-native-qrcode-svg'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import ViewShot from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { useAuth } from '../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';



const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Funciones de escalado responsivo
const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

const getAvatarPNG = (accessory) => {
  switch (accessory) {
    case 'glasses':
      return require('../../assets/avatar/LeonLentes.png');
    case 'hat':
      return require('../../assets/avatar/LeonGorra.png');
    case 'book':
      return require('../../assets/avatar/LeonLibro.png');
    default:
      return require('../../assets/avatar/LeonSimple.png');
  }
};

export default function Perfil() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedAccessory, setSelectedAccessory] = useState('default');
  const viewShotRef = useRef();
  const [userData, setUserData] = useState({
    nombres: '',
    primer_apellido: '',
    matricula: '',
    academia: '',
    sede: '',
    accessory: 'default',
  });
  const [streakCount, setStreakCount] = useState(0);
  const [totalCompleted, setTotalCompleted] = useState(0);
  const [completedRounds, setCompletedRounds] = useState(0);
  const [customAvatar, setCustomAvatar] = useState(null);
  const [avatarData, setAvatarData] = useState(null);
  const [isLoadingAvatar, setIsLoadingAvatar] = useState(false);

  // Detectar si es tablet
  const isTablet = screenWidth >= 768;
  
  // Dimensiones responsivas
  const horizontalPadding = isTablet ? scale(40) : scale(16);
  const avatarSize = isTablet ? moderateScale(250) : moderateScale(200);
  const cardAvatarSize = isTablet ? moderateScale(140) : moderateScale(120);

  // Función para cargar avatar personalizado desde la API
  const loadCustomAvatar = async (userId) => {
    console.log('🚀 INICIANDO loadCustomAvatar con userId:', userId);

    if (!userId) {
      console.log('❌ No hay userId para cargar avatar');
      return;
    }

    console.log('=== DEBUG loadCustomAvatar ===');
    console.log('🔍 Intentando cargar avatar para userId:', userId);
    
    setIsLoadingAvatar(true);
    
    try {
      const url = `https://api-dipa.onrender.com/api/avatar/${userId}`;
      console.log('📡 URL de la API:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log('📡 Response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        
        // LOG FILTRADO - NO imprimir datos binarios completos
        const filteredResult = {
          success: result.success,
          data: result.data ? {
            accessory: result.data.accessory,
            nombreImagen: result.data.nombreImagen,
            imagenPng: result.data.imagenPng ? `[BASE64_DATA_${result.data.imagenPng.length}_CHARS]` : null
          } : null
        };
        console.log('📡 Response data (filtrada):', JSON.stringify(filteredResult, null, 2));
        
        if (result.success && result.data) {
          const { imagenPng, accessory, nombreImagen } = result.data;
          
          console.log('✅ Avatar encontrado en API:');
          console.log('  - accessory desde BD:', accessory);
          console.log('  - nombreImagen:', nombreImagen);
          console.log('  - imagenPng tipo:', typeof imagenPng);
          console.log('  - imagenPng existe:', imagenPng !== null && imagenPng !== undefined);
          console.log('  - imagenPng longitud:', imagenPng ? imagenPng.length : 0);
          
          // Validar y establecer accessory
          const finalAccessory = accessory || 'default';
          console.log('🎨 Actualizando accessory desde BD a:', finalAccessory);
          
          setSelectedAccessory(finalAccessory);
          setUserData(prev => ({
            ...prev,
            accessory: finalAccessory 
          }));
          console.log('✅ Accessory actualizado en userData desde BD');
          
          // Validar y procesar imagen solo si existe y es válida
          if (imagenPng && 
              typeof imagenPng === 'string' && 
              imagenPng.trim() !== '' && 
              imagenPng !== 'null' && 
              imagenPng !== 'undefined') {
            
            let processedImage = imagenPng;
            
            // Solo agregar prefix si no lo tiene
            if (!imagenPng.startsWith('data:image')) {
              processedImage = `data:image/png;base64,${imagenPng}`;
            }
            
            console.log('🖼️ Imagen procesada - longitud:', processedImage.length);
            console.log('🖼️ Imagen preview:', processedImage.substring(0, 50) + '...');
            
            // Guardar el avatar personalizado
            setCustomAvatar(processedImage);
            setAvatarData(result.data);
            
            console.log('✅ CustomAvatar establecido desde API');
          } else {
            console.log('⚠️ No hay imagen personalizada válida, pero sí accessory desde BD');
            // Limpiar avatar personalizado pero mantener accessory
            setCustomAvatar(null);
            setAvatarData(null);
          }
          
          console.log('✅ Datos del avatar cargados desde BD exitosamente');
        } else {
          console.log('⚠️ No se encontró avatar en BD - usando default');
          setSelectedAccessory('default');
          setUserData(prev => ({
            ...prev,
            accessory: 'default' 
          }));
          setCustomAvatar(null);
          setAvatarData(null);
        }
      } else if (response.status === 404) {
        console.log('⚠️ Usuario no tiene avatar en BD - usando default');
        setSelectedAccessory('default');
        setUserData(prev => ({
          ...prev,
          accessory: 'default' 
        }));
        setCustomAvatar(null);
        setAvatarData(null);
      } else {
        console.error('❌ Error al obtener avatar - status:', response.status);
        const errorText = await response.text().catch(() => 'No se pudo leer el error');
        console.error('❌ Error response:', errorText);
        
        // En caso de error, usar default
        setSelectedAccessory('default');
        setUserData(prev => ({
          ...prev,
          accessory: 'default' 
        }));
        setCustomAvatar(null);
        setAvatarData(null);
      }
    } catch (error) {
      console.error('❌ Error al cargar avatar personalizado:', error);
      console.error('❌ Error stack:', error.stack);
      
      // En caso de error, usar default
      setSelectedAccessory('default');
      setUserData(prev => ({
        ...prev,
        accessory: 'default' 
      }));
      setCustomAvatar(null);
      setAvatarData(null);
    } finally {
      setIsLoadingAvatar(false);
    }
  };

  // Función para cargar datos del usuario
  const loadUserData = async () => {
    try {
      if (user) {
        console.log('=== DEBUG loadUserData ===');
        
        // LOG FILTRADO - No imprimir todo el objeto user
        const filteredUser = {
          id: user.id,
          id_alumno: user.id_alumno,
          nombres: user.nombres,
          primer_apellido: user.primer_apellido,
          matricula: user.matricula,
          academia: user.academia,
          sede: user.sede
        };
        console.log('Usuario filtrado desde auth:', JSON.stringify(filteredUser, null, 2));
        console.log('user.id:', user.id);
        console.log('user.id_alumno (si existe):', user.id_alumno);
        
        // INICIALIZAR userData con valores por defecto
        setUserData({
          nombres: user.nombres || '',
          primer_apellido: user.primer_apellido || '',
          matricula: user.matricula || '',
          academia: user.academia || '',
          sede: user.sede || '',
          accessory: 'default', // Valor por defecto inicial
        });
        
        // Inicializar selectedAccessory con valor por defecto
        setSelectedAccessory('default');
        
        // Cargar datos desde AsyncStorage si existen
        try {
          const storedNombre = await AsyncStorage.getItem('nombres');
          const storedApellido = await AsyncStorage.getItem('primer_apellido');
          const storedMatricula = await AsyncStorage.getItem('matricula');
          
          if (storedNombre && storedApellido && storedMatricula) {
            setUserData(prev => ({
              ...prev,
              nombres: storedNombre,
              primer_apellido: storedApellido,
              matricula: storedMatricula
            }));
          }
        } catch (storageError) {
          console.log('Error loading from AsyncStorage:', storageError);
        }

        // Usar user.id para cargar avatar
        const userIdToUse = user.id;
        console.log('ID que se usará para cargar avatar desde BD:', userIdToUse);
        
        if (userIdToUse) {
          // Cargar avatar personalizado y accessory desde la BD
          await loadCustomAvatar(userIdToUse);
        } else {
          console.error('❌ No se encontró ID de usuario válido para cargar avatar');
        }
      }
    } catch (error) {
      console.log('Error loading user data:', error);
      // En caso de error, establecer valores por defecto
      setUserData(prev => ({
        ...prev,
        accessory: 'default' 
      }));
      setSelectedAccessory('default');
      setCustomAvatar(null);
      setAvatarData(null);
    }
  };

  // Función para cargar cursos completados
  const loadCompletedCourses = async () => {
    if (user?.id) {
      try {
        const response = await fetch(`https://api-dipa.onrender.com/api/cursos/completados/${user.id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setTotalCompleted(data.length);
          const currentStreak = data.length % 10;
          setStreakCount(currentStreak);
          setCompletedRounds(Math.floor(data.length / 10));
        }
      } catch (error) {
        console.error('Error al cargar cursos completados:', error);
      }
    }
  };
    
  const getAvatarSource = () => {
    console.log('=== DEBUG getAvatarSource ===');
    console.log('customAvatar existe:', !!customAvatar);
    console.log('userData.accessory:', userData.accessory);
    console.log('selectedAccessory:', selectedAccessory);
    
    // PRIORIDAD:
    // 1. customAvatar (imagen personalizada desde BD/API)
    // 2. accessory desde userData (extraído de BD)
    // 3. selectedAccessory (fallback)
    // 4. default
    
    if (customAvatar && 
        typeof customAvatar === 'string' && 
        customAvatar.trim() !== '' && 
        customAvatar !== 'null') {
      console.log('✅ Usando customAvatar (imagen personalizada desde BD)');
      return { uri: customAvatar };
    } 
    else if (userData.accessory && 
             userData.accessory !== '' && 
             userData.accessory !== 'default') {
      console.log('✅ Usando accessory desde userData:', userData.accessory);
      return getAvatarPNG(userData.accessory);
    } 
    else if (selectedAccessory && 
             selectedAccessory !== '' && 
             selectedAccessory !== 'default') {
      console.log('✅ Usando selectedAccessory:', selectedAccessory);
      return getAvatarPNG(selectedAccessory);
    }
    else {
      console.log('✅ Usando avatar por defecto');
      return getAvatarPNG('default');
    }
  };

  // Hook principal para cargar datos
  useEffect(() => {
    loadUserData();
    loadCompletedCourses();
  }, [user]);

  // Hook para recargar cuando la pantalla recibe foco
  useFocusEffect(
    React.useCallback(() => {
      if (user?.id) {
        loadCustomAvatar(user.id);
      }
    }, [user?.id])
  );

  // Función para generar datos del QR
  const generateQRData = () => {
    const profileData = {
      nombre: `${userData.nombres} ${userData.primer_apellido}`,
      matricula: userData.matricula,
      academia: userData.academia,
      sede: userData.sede,
      centro: "Centro Universitario DIPA",
      username: "Maxnic",
      whatsapp: "3315857228",
      instagram: "dipa_oficial",
      facebook: "CUDipa"
    };
    return JSON.stringify(profileData);
  };

  // Función para guardar imagen en la galería
  const saveImageToGallery = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Error', 'Se necesitan permisos para guardar la imagen');
        return;
      }

      const uri = await viewShotRef.current.capture({
        format: 'png',
        quality: 1.0,
      });

      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('DIPA Cards', asset, false);
      
      Alert.alert('Éxito', 'Imagen guardada en la galería');
    } catch (error) {
      console.error('Error al guardar imagen:', error);
      Alert.alert('Error', 'No se pudo guardar la imagen');
    }
  };

  // Función para manejar errores de carga de imagen
  const handleImageError = (error) => {
    console.log('Error cargando avatar:', error);
    // En caso de error, limpiar el avatar personalizado y usar el predeterminado
    setCustomAvatar(null);
    setAvatarData(null);
  };

  return (
    <ScrollView style={[styles.container, { paddingHorizontal: horizontalPadding }]}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#fff" 
        translucent={false} 
      />
      
      <View style={[
        styles.header,
        { 
          marginTop: insets.top + verticalScale(20),
          marginBottom: verticalScale(20)
        }
      ]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons 
            name="arrow-back-outline" 
            size={moderateScale(24)} 
            color="#000"
          />
        </TouchableOpacity>
      </View>

      <View style={[
        styles.speechBubble,
        { 
          marginVertical: verticalScale(10),
          padding: moderateScale(10)
        }
      ]}>
        <Text style={[
          styles.speechText,
          { fontSize: moderateScale(12) }
        ]}>
          ¡Un león disciplinado nunca se detiene!
        </Text>
      </View>

      <View style={[
        styles.avatarContainer,
        { marginVertical: verticalScale(10) }
      ]}>
        {isLoadingAvatar ? (
          <View style={[
            styles.avatar,
            { 
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: '#f0f0f0'
            }
          ]}>
            <Text>Cargando...</Text>
          </View>
        ) : (
          <Image 
            source={getAvatarSource()}
            style={[
              styles.avatar,
              { 
                width: avatarSize,
                height: avatarSize,
                borderRadius: avatarSize / 2
              }
            ]}
            resizeMode="contain"
            onError={handleImageError}
          />
        )}
      </View>

      <Text style={[
        styles.name,
        { 
          fontSize: moderateScale(22),
          marginTop: verticalScale(8)
        }
      ]}>
        {userData.nombres} {userData.primer_apellido}
      </Text>
      <Text style={[
        styles.school,
        { fontSize: moderateScale(14) }
      ]}>
        {userData.academia}
      </Text>
      <Text style={[
        styles.code,
        { 
          fontSize: moderateScale(13),
          marginBottom: verticalScale(16)
        }
      ]}>
        {userData.matricula}
      </Text>

      <View style={[
        styles.statsContainer,
        { 
          padding: moderateScale(10),
          marginBottom: verticalScale(10)
        }
      ]}>
        <View style={styles.statBox}>
          <Text style={[
            styles.statLabel,
            { fontSize: moderateScale(12) }
          ]}>
            Sede
          </Text>
          <Text style={[
            styles.statValue,
            { fontSize: moderateScale(14) }
          ]}>
            {userData.sede}
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[
            styles.statLabel,
            { fontSize: moderateScale(12) }
          ]}>
          </Text>
        </View>
      </View>

      <Text style={[
        styles.streakText,
        { 
          fontSize: moderateScale(15),
          marginTop: verticalScale(10)
        }
      ]}>
        ¡No pierdas la racha, rugidor!
      </Text>
      <Text style={[
        styles.streakSubtext,
        { 
          fontSize: moderateScale(12),
          marginBottom: verticalScale(8)
        }
      ]}>
        ¡Junta 10 y reclama un taller totalmente gratis!
      </Text>
      <Text style={[
        styles.totalCompletedText,
        { 
          fontSize: moderateScale(12),
          marginBottom: verticalScale(4)
        }
      ]}>
        Total completados: {totalCompleted}
      </Text>
      <Text style={[
        styles.completedRoundsText,
        { 
          fontSize: moderateScale(12),
          marginBottom: verticalScale(8)
        }
      ]}>
        Rachas completadas: {completedRounds}
      </Text>

      <View style={[
        styles.streakIcons,
        { marginVertical: verticalScale(10) }
      ]}>
        {[...Array(10)].map((_, index) => (
          <View key={index} style={{ alignItems: 'center', justifyContent: 'center', width: moderateScale(32), position: 'relative' }}>
            {/* Humo animado */}
            {index < streakCount && (
              <>
                {[0, 1, 2].map(smokeIdx => (
                  <Animatable.View
                    key={smokeIdx}
                    animation="fadeInUp"
                    iterationCount="infinite"
                    duration={1200 + smokeIdx * 400 + index * 80}
                    delay={smokeIdx * 300}
                    style={{
                      position: 'absolute',
                      top: -moderateScale(18 + smokeIdx * 7),
                      left: moderateScale(7 + smokeIdx * 2),
                      zIndex: 1,
                      opacity: 0.5 - smokeIdx * 0.15,
                    }}
                  >
                    <View
                      style={{
                        width: moderateScale(7 + smokeIdx * 2),
                        height: moderateScale(7 + smokeIdx * 2),
                        borderRadius: moderateScale(4 + smokeIdx * 2),
                        backgroundColor: '#b0b0b0',
                        opacity: 0.5 - smokeIdx * 0.15,
                      }}
                    />
                  </Animatable.View>
                ))}
                {/* Chispas/destellos animados */}
                {[0, 1, 2, 3].map(sparkIdx => (
                  <Animatable.View
                    key={sparkIdx}
                    animation="pulse"
                    iterationCount="infinite"
                    duration={800 + sparkIdx * 200}
                    delay={sparkIdx * 250}
                    style={{
                      position: 'absolute',
                      top: -moderateScale(10 + sparkIdx * 2),
                      left: moderateScale(12 + sparkIdx * 3),
                      zIndex: 2,
                      opacity: 0.7 - sparkIdx * 0.15,
                    }}
                  >
                    <View
                      style={{
                        width: moderateScale(4 + sparkIdx),
                        height: moderateScale(4 + sparkIdx),
                        borderRadius: moderateScale(2 + sparkIdx),
                        backgroundColor: '#fff200',
                        opacity: 0.7 - sparkIdx * 0.15,
                        shadowColor: '#fff200',
                        shadowOpacity: 0.7,
                        shadowRadius: 4,
                      }}
                    />
                  </Animatable.View>
                ))}
              </>
            )}
            {/* Flama animada con brillo y movimiento */}
            <Animatable.View
              animation={index < streakCount ? "swing" : undefined}
              iterationCount={index < streakCount ? "infinite" : 1}
              duration={1200 + index * 100}
              style={{ alignItems: 'center', justifyContent: 'center' }}
            >
              <Animatable.View
                animation={index < streakCount ? "pulse" : undefined}
                iterationCount={index < streakCount ? "infinite" : 1}
                duration={900}
                style={{ alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons
                  name={index < streakCount ? "flame" : "flame-outline"}
                  size={moderateScale(24)}
                  color={index < streakCount ? "#ff6600" : "#ccc"}
                  style={styles.flameIcon}
                />
              </Animatable.View>
            </Animatable.View>
          </View>
        ))}
      </View>

      {streakCount === 0 && totalCompleted > 0 && (
        <Text style={[
          styles.streakCompleteText,
          { 
            fontSize: moderateScale(12),
            marginTop: verticalScale(5),
            marginBottom: verticalScale(10)
          }
        ]}>
          ¡Racha completada! ¡Sigue así!
        </Text>
      )}

      <TouchableOpacity 
        style={[
          styles.shareButton,
          { 
            paddingVertical: verticalScale(10),
            marginTop: verticalScale(10),
            marginBottom: verticalScale(20)
          }
        ]} 
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="share-social-outline" size={moderateScale(20)} color="#fff" />
        <Text style={[
          styles.shareText,
          { fontSize: moderateScale(14) }
        ]}>
          COMPARTIR PERFIL
        </Text>
      </TouchableOpacity>

      <Modal 
        visible={modalVisible}
        animationType="fade"
        transparent={false}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={[
          customModal.container,
          { 
            padding: horizontalPadding,
            paddingTop: insets.top + verticalScale(40)
          }
        ]}>
          <TouchableOpacity 
            style={[
              customModal.backButton,
              { 
                top: insets.top + verticalScale(10),
                left: horizontalPadding
              }
            ]} 
            onPress={() => setModalVisible(false)}
          >
          
          </TouchableOpacity>

          <ViewShot ref={viewShotRef} options={{ format: "png", quality: 1.0 }}>
            <View style={[
              customModal.card,
              { 
                width: isTablet ? '80%' : '90%',
                padding: moderateScale(30),
                marginTop: verticalScale(30)
              }
            ]}>
              <View style={[
                customModal.cardHeader,
                { marginBottom: verticalScale(20) }
              ]}>
                <Image 
                  source={getAvatarSource()}
                  style={[
                    customModal.cardImage,
                    { 
                      width: 250,
                      height: 200,
                      borderRadius: cardAvatarSize / 2,
                      marginBottom: verticalScale(20)
                    }
                  ]}
                  resizeMode="contain"
                  onError={handleImageError}
                />
              </View>
              
              <View style={[
                customModal.infoContainer,
                { marginBottom: verticalScale(30) }
              ]}>
                <View style={customModal.leftInfo}>
                  <Text style={[
                    customModal.name,
                    { 
                      fontSize: moderateScale(22),
                      marginBottom: verticalScale(8)
                    }
                  ]}>
                    {userData.nombres} {userData.primer_apellido}
                  </Text>
                  <Text style={[
                    customModal.center,
                    { 
                      fontSize: moderateScale(13),
                      marginBottom: verticalScale(8)
                    }
                  ]}>
                    Centro Universitario DIPA
                  </Text>
                  <Text style={[
                    customModal.username,
                    { fontSize: moderateScale(18) }
                  ]}>
                    Maxnic
                  </Text>
                </View>
                <View style={customModal.qrContainer}>
                  <QRCode
                    value={generateQRData()}
                    size={isTablet ? 100 : 80}
                    color="#000000"
                    backgroundColor="#FFFFFF"
                  />
                </View>
              </View>
            </View>
          </ViewShot>

          <Text style={[
            customModal.shareText,
            { 
              fontSize: moderateScale(12),
              marginBottom: verticalScale(20),
              marginTop: verticalScale(30)
            }
          ]}>
            ¡SÍGUENOS EN REDES SOCIALES!
          </Text>

          <View style={[
            customModal.socialIcons,
            { 
              paddingHorizontal: scale(40),
              marginBottom: verticalScale(30)
            }
          ]}>
            <View style={customModal.iconColumn}>
              <TouchableOpacity 
                style={[
                  customModal.socialIcon, 
                  customModal.whatsappIcon,
                  { 
                    width: moderateScale(45),
                    height: moderateScale(45),
                    borderRadius: moderateScale(22.5),
                    marginBottom: verticalScale(8)
                  }
                ]}
                onPress={() => Linking.openURL('https://api.whatsapp.com/send?phone=3315857228')}
              >
                <FontAwesome name="whatsapp" size={moderateScale(24)} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={[
                customModal.iconLabel,
                { fontSize: moderateScale(10) }
              ]}>
                WhatsApp
              </Text>
            </View>
            
            <View style={customModal.iconColumn}>
              <TouchableOpacity 
                style={[
                  customModal.socialIcon, 
                  customModal.instagramIcon,
                  { 
                    width: moderateScale(45),
                    height: moderateScale(45),
                    borderRadius: moderateScale(22.5),
                    marginBottom: verticalScale(8)
                  }
                ]}
                onPress={() => Linking.openURL('https://www.instagram.com/dipa_oficial?igsh=MXAwOWZ2eHl1Nzl5cw==')}
              >
                <FontAwesome name="instagram" size={moderateScale(24)} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={[
                customModal.iconLabel,
                { fontSize: moderateScale(10) }
              ]}>
                Instagram
              </Text>
            </View>
            
            <View style={customModal.iconColumn}>
              <TouchableOpacity 
                style={[
                  customModal.socialIcon, 
                  customModal.facebookIcon,
                  { 
                    width: moderateScale(45),
                    height: moderateScale(45),
                    borderRadius: moderateScale(22.5),
                    marginBottom: verticalScale(8)
                  }
                ]}
                onPress={() => Linking.openURL('https://www.facebook.com/share/19rsjhG4zP/?mibextid=wwXIfr')}
              >
                <FontAwesome name="facebook" size={moderateScale(24)} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={[
                customModal.iconLabel,
                { fontSize: moderateScale(10) }
              ]}>
                Facebook
              </Text>
            </View>

            <View style={customModal.iconColumn}>
              <TouchableOpacity 
                style={[
                  customModal.socialIcon, 
                  customModal.tiktokIcon,
                  { 
                    width: moderateScale(45),
                    height: moderateScale(45),
                    borderRadius: moderateScale(22.5),
                    marginBottom: verticalScale(8)
                  }
                ]} 
                onPress={() => Linking.openURL('https://www.tiktok.com/@dipaoficial?_t=ZS-8xtXJKJhXKU&_r=1')}
              >
                <Image 
                  source={require('../../assets/tiktok.png')} 
                  style={{ 
                    width: moderateScale(24), 
                    height: moderateScale(24) 
                  }} 
                  resizeMode="contain" 
                />
              </TouchableOpacity>
              <Text style={[
                customModal.iconLabel,
                { fontSize: moderateScale(10) }
              ]}>
                Tiktok
              </Text>
            </View>
          </View>

          <View style={[
            customModal.bottomOptions,
            { 
              paddingHorizontal: scale(20),
              paddingTop: verticalScale(20)
            }
          ]}>
            <TouchableOpacity 
              style={customModal.option} 
              onPress={saveImageToGallery}
            >
              <Ionicons name="download-outline" size={moderateScale(24)} color="#000" />
              <Text style={[
                customModal.optionText,
                { fontSize: moderateScale(11) }
              ]}>
                Guardar imagen
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={customModal.option} 
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={moderateScale(24)} color="#000" />
              <Text style={[
                customModal.optionText,
                { fontSize: moderateScale(11) }
              ]}>
                Cerrar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  speechBubble: {
    backgroundColor: '#fff',
    borderRadius: moderateScale(12),
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  speechText: {
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
  },
  avatarContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    resizeMode: 'contain',
  },
  name: { 
    textAlign: 'center', 
    fontWeight: Platform.OS === 'ios' ? '700' : 'bold',
  },
  school: { 
    textAlign: 'center', 
    color: '#555' 
  },
  code: { 
    textAlign: 'center', 
    letterSpacing: 2, 
    color: '#000'
  },
  statBox: { 
    flex: 1, 
    alignItems: 'center' 
  },
  statLabel: { 
    color: '#777' 
  },
  statValue: { 
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold'
  },
  streakText: {
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    color: '#001F54',
  },
  streakSubtext: {
    textAlign: 'center',
    color: '#666',
  },
  totalCompletedText: {
    textAlign: 'center',
    color: '#666',
  },
  completedRoundsText: {
    textAlign: 'center',
    color: '#666',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
  },
  streakIcons: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    flexWrap: 'wrap',
  },
  flameIcon: {
    marginHorizontal: 2,
  },
  streakCompleteText: {
    textAlign: 'center',
    color: '#4CAF50',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
  },
  shareButton: {
    flexDirection: 'row',
    backgroundColor: '#001F54',
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  shareText: {
    color: '#fff',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    marginLeft: scale(8),
  },
});

const customModal = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: moderateScale(20),
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 8,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  cardHeader: {
    alignItems: 'center',
    width: '100%',
  },
  cardImage: {
    width: 150,
    height: 150,
  },
  infoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
  },
  leftInfo: {
    flex: 1,
    paddingRight: scale(20),
  },
  name: {
    fontWeight: Platform.OS === 'ios' ? '700' : 'bold',
    color: '#000',
    textAlign: 'left',
  },
  center: {
    color: '#666',
    textAlign: 'left',
  },
  username: {
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    color: '#00BFFF',
    textAlign: 'left',
  },
  qrContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareText: {
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    color: '#999',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  socialIcons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  iconColumn: {
    alignItems: 'center',
    flex: 1,
  },
  socialIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  whatsappIcon: {
    backgroundColor: '#25D366',
  },
  tiktokIcon: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#000',
  },
  instagramIcon: {
    backgroundColor: '#E4405F',
  },
  facebookIcon: {
    backgroundColor: '#1877F2',
  },
  iconLabel: {
    color: '#666',
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '500' : 'normal',
  },
  bottomOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  option: {
    alignItems: 'center',
    flex: 1,
  },
  optionText: {
    color: '#666',
    textAlign: 'center',
  },
});