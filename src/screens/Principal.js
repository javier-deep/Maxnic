import React, { useEffect, useState, useRef } from 'react';
import ConfettiCannon from 'react-native-confetti-cannon';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform,
  Alert,
  Linking,
  ActivityIndicator,
  Modal
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Animatable from 'react-native-animatable';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
// ...existing code...
import { useAuth } from '../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';


const openYouTubeChannel = () => {
  const url = 'https://www.youtube.com/@CentroUniversitarioDIPAAC';
  Linking.openURL(url).catch(err => console.error("No se pudo abrir el enlace:", err));
};

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isSmallScreen = screenWidth < 350;
// Responsive functions with platform-specific adjustments
const wp = (percentage) => (percentage * screenWidth) / 100;
const hp = (percentage) => (percentage * screenHeight) / 100;

const getFontSize = (size) => {
  // Base scale factor for different screen sizes
  const baseScale = screenWidth / 375; // iPhone X as reference
  
  // Platform-specific adjustments
  const platformScale = Platform.OS === 'android' ? 0.95 : 1;
  
  const newSize = size * baseScale * platformScale;
  return Math.max(Platform.OS === 'android' ? 12 : 10, Math.min(newSize, Platform.OS === 'android' ? 30 : 28));
};

const getIconSize = (size) => {
  const baseScale = screenWidth / 375;
  const platformScale = Platform.OS === 'android' ? 1.1 : 1;
  
  const newSize = size * baseScale * platformScale;
  return Math.max(Platform.OS === 'android' ? 14 : 12, Math.min(newSize, Platform.OS === 'android' ? 35 : 32));
};

// Safe area helper for consistent spacing
const getSafeAreaPadding = (insets) => {
  return {
    paddingTop: Platform.OS === 'android' 
      ? (StatusBar.currentHeight || 0) + hp(0.5) 
      : insets.top,
    paddingBottom: Platform.OS === 'android' 
      ? hp(1) 
      : insets.bottom,
  };

};

const Principal = () => {
  // Estados para animaciones de íconos
  const [micAnim, setMicAnim] = useState('bounceIn');
  const [flameAnim, setFlameAnim] = useState('bounceIn');
  const [pawAnim, setPawAnim] = useState('bounceIn');
  const [pawKey, setPawKey] = useState(0); // Para reiniciar animación
  const [showConfetti, setShowConfetti] = useState(false);
  const [animatedAchievementCount, setAnimatedAchievementCount] = useState(0);
  const navigation = useNavigation();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userData, setUserData] = useState(null);
  
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [achievements, setAchievements] = useState({
    dipaLover: false,
    instagramFollower: false,
    socialInfluencer: false
  });
  const [completedCourses, setCompletedCourses] = useState(0);
  const scrollViewRef = useRef(null);

  // Estado para el menú desplegable
  const [menuVisible, setMenuVisible] = useState(false);
  
  // Estado para el modal de logro
  const [showAchievementModal, setShowAchievementModal] = useState(false);

  const API_URL = 'https://api-dipa.onrender.com/api/banners';
  const USER_API_URL = 'https://api-dipa.onrender.com/api/auth/user';
  const INSTAGRAM_URL = 'https://www.instagram.com/dipa_oficial/';

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await axios.get(API_URL);
        setBanners(response.data);
        setLoading(false);
      } catch (err) {
        setError('Error al cargar los banners');
        setLoading(false);
        console.error('Error fetching banners:', err);
      }
    };

    const fetchUserData = async () => {
      if (user?.matricula) {
        try {
          const response = await axios.get(`${USER_API_URL}/${user.matricula}`);
          setUserData(response.data);
        } catch (err) {
          console.error('Error fetching user data:', err);
        }
      }
    };

    const loadCompletedCourses = async () => {
      if (user?.id) {
        try {
          const response = await fetch(`https://api-dipa.onrender.com/api/cursos/completados/${user.id}`);
          if (response.ok) {
            const data = await response.json();
            setCompletedCourses(data.length);
          }
        } catch (error) {
          console.error('Error al cargar cursos completados:', error);
        }
      }
    };

    fetchBanners();
    fetchUserData();
    loadAchievements();
    loadCompletedCourses();

    // Actualiza el contador automáticamente al volver a la pantalla principal
    const unsubscribe = navigation.addListener('focus', () => {
      loadCompletedCourses();
    });
    return unsubscribe;
  }, [user?.id, user?.matricula, navigation]);

  const loadAchievements = async () => {
    try {
      // Cargar logros personalizados por usuario
      if (user?.matricula) {
        try {
          const stored = await AsyncStorage.getItem(`achievements_${user.matricula}`);
          if (stored) {
            setAchievements(JSON.parse(stored));
          }
        } catch (error) {
          console.error('Error loading achievements:', error);
        }
      }
    } catch (error) {
      console.error('Error loading achievements:', error);
    }
  };

  const saveAchievements = async (newAchievements) => {
    try {
      if (user?.matricula) {
        await AsyncStorage.setItem(`achievements_${user.matricula}`, JSON.stringify(newAchievements));
      }
      setAchievements(newAchievements);
    } catch (error) {
      console.error('Error saving achievements:', error);
    }
  };

  // Función para obtener la fuente del avatar
  const getAvatarSource = () => {
    // Aquí puedes personalizar la lógica para el avatar
    return require('../../assets/maxx.png'); // Anbsegúrate de que esta ruta sea correcta
  };

  // Funciones del menú
  const toggleMenu = () => setMenuVisible(!menuVisible);
  
  const handlePerfil = () => {
    setMenuVisible(false);
    navigation.navigate('Perfil');
  };
  
  const handleLogout = () => {
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro de que quieres cerrar sesión?",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Sí, cerrar sesión",
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove([
                'nombres',
                'primer_apellido',
                'matricula',
                'token',
                'isLoggedIn',
                'userId',
              ]);
              setMenuVisible(false);
              navigation.reset({ index: 0, routes: [{ name: 'Inicio' }] });
              console.log('Sesión cerrada exitosamente');
            } catch (error) {
              console.error('Error al cerrar sesión:', error);
              Alert.alert('Error', 'Hubo un problema al cerrar la sesión');
            }
          }
        }
      ]
    );
  };

  const handleDipaLoverAchievement = () => {
    Alert.alert(
      "🐾 ¡Desbloquea DIPA LOVER!",
      "Sigue nuestra cuenta de Instagram para desbloquear este logro y demostrar que eres un verdadero DIPA LOVER",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Seguir en Instagram",
          onPress: () => openInstagram()
        }
      ]
    );
  };

  const openInstagram = async () => {
    try {
      const instagramApp = 'instagram://user?username=dipa_oficial';
      const canOpen = await Linking.canOpenURL(instagramApp);
      
      if (canOpen) {
        await Linking.openURL(instagramApp);
      } else {
        await Linking.openURL(INSTAGRAM_URL);
      }
      
      setTimeout(() => {
        showFollowConfirmation();
      }, 3000);
      
    } catch (error) {
      console.error('Error opening Instagram:', error);
      Alert.alert('Error', 'No se pudo abrir Instagram');
    }
  };

  const showFollowConfirmation = () => {
    Alert.alert(
      "¿Ya nos sigues?",
      "¿Has seguido nuestra cuenta de Instagram @dipa_oficial?",
      [
        {
          text: "No, ir de nuevo",
          onPress: () => openInstagram()
        },
        {
          text: "¡Sí, ya los sigo!",
          onPress: () => unlockDipaLoverAchievement()
        }
      ]
    );
  };

  const unlockDipaLoverAchievement = () => {
    const newAchievements = {
      ...achievements,
      dipaLover: true
    };
    
  saveAchievements(newAchievements);
  setShowAchievementModal(true);
  setShowConfetti(true);
  // Animación de conteo de logros
  useEffect(() => {
    let count = 0;
    const target = Object.values(achievements).filter(Boolean).length;
    if (target > 0) {
      setAnimatedAchievementCount(0);
      const interval = setInterval(() => {
        count++;
        setAnimatedAchievementCount(count);
        if (count >= target) clearInterval(interval);
      }, 120);
      return () => clearInterval(interval);
    } else {
      setAnimatedAchievementCount(0);
    }
  }, [achievements]);
  };

  useEffect(() => {
    if (banners.length > 1) {
      const interval = setInterval(() => {
        setCurrentBannerIndex((prevIndex) => {
          const nextIndex = (prevIndex + 1) % banners.length;
          scrollViewRef.current?.scrollTo({
            x: nextIndex * (screenWidth - 40),
            animated: true,
          });
          return nextIndex;
        });
      }, 4000);

      return () => clearInterval(interval);
    }
  }, [banners.length]);

  const handleBannerScroll = (event) => {
    const slideSize = screenWidth - 40;
    const index = Math.round(event.nativeEvent.contentOffset.x / slideSize);
    setCurrentBannerIndex(index);
  };

  const goToBanner = (index) => {
    setCurrentBannerIndex(index);
    scrollViewRef.current?.scrollTo({
      x: index * (screenWidth - 40),
      animated: true,
    });
  };

  const getFullName = () => {
    if (!userData) return 'Usuario';
    
    // Usa los datos del contexto de autenticación si userData no está disponible
    const nombres = userData.nombres || user?.nombres || '';
    const primer_apellido = userData.primer_apellido || user?.primer_apellido || '';
    const segundo_apellido = userData.segundo_apellido || user?.segundo_apellido || '';
    
    return `${nombres} ${primer_apellido} ${segundo_apellido}`.trim();
  };

  // Padding top dinámico para respetar status bar (Android) y safe area (iOS)
  const safeAreaPadding = getSafeAreaPadding(insets);
  const isTablet = screenWidth > 768;

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1e3a8a" />
        <Text style={styles.loadingText}>Cargando contenido...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Icon name="exclamation-triangle" size={40} color="#ff4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => {
            setLoading(true);
            setError(null);
            useEffect(() => fetchBanners(), []);
          }}
        >
          <Text style={styles.retryText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderBannerCarousel = () => {
    if (banners.length === 0) {
      return (
        <View style={[styles.bannerContainer, styles.placeholderBanner]}>
          <Text style={styles.placeholderText}>No hay banners disponibles</Text>
        </View>
      );
    }

    return (
      <View style={styles.carouselContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleBannerScroll}
          style={styles.carouselScrollView}
        >
          {banners.map((banner, index) => (
            <View key={index} style={styles.bannerSlide}>
              <Image
                source={{ uri: `data:image/jpeg;base64,${banner.imagen}` }}
                style={styles.banner}
                resizeMode="cover"
              />
              <View style={styles.bannerOverlay}>
                <Text style={styles.bannerText}>
                  {banner.titulo || ''}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
        
        {banners.length > 1 && (
          <View style={styles.pageIndicator}>
            {banners.map((_, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dot,
                  index === currentBannerIndex ? styles.activeDot : styles.inactiveDot
                ]}
                onPress={() => goToBanner(index)}
              />
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <>
      <SafeAreaView style={[styles.safeArea, safeAreaPadding]}>
        <ScrollView 
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: safeAreaPadding.paddingBottom + hp(2) }
          ]} 
          showsVerticalScrollIndicator={false}
        >
          {/* Header con menú */}
          <View style={[
            styles.headerContainer, 
            { 
              paddingTop: safeAreaPadding.paddingTop,
              paddingHorizontal: isTablet ? wp(8) : wp(5)
            }
          ]}>
            <View style={[styles.iconGroup, { marginHorizontal: isTablet ? wp(8) : wp(5) }]}> 
              <TouchableOpacity onPress={() => { setMicAnim('tada'); setTimeout(() => setMicAnim('bounceIn'), 700); openYouTubeChannel(); }}> 
                <Animatable.View animation={micAnim} duration={700} style={styles.headerStatItem}> 
                  <View style={[styles.headerStatIcon, { backgroundColor: '#6ab04c' }]}> 
                    <Ionicons name="mic" size={getIconSize(14)} color="white" /> 
                  </View> 
                  <Text style={styles.headerStatValue}>1</Text> 
                </Animatable.View> 
              </TouchableOpacity> 
              <TouchableOpacity onPress={() => { setFlameAnim('tada'); setTimeout(() => setFlameAnim('bounceIn'), 700); }}> 
                <Animatable.View animation={flameAnim} duration={700} style={styles.headerStatItem}> 
                  <View style={[styles.headerStatIcon, { backgroundColor: '#e17055' }]}> 
                    <Ionicons name="flame" size={getIconSize(14)} color="white" /> 
                  </View> 
                  <Text style={styles.headerStatValue}>{completedCourses}</Text> 
                </Animatable.View> 
              </TouchableOpacity> 
              <TouchableOpacity onPress={() => { setPawAnim('tada'); setPawKey(prev => prev + 1); setTimeout(() => setPawAnim('bounceIn'), 700); }}> 
                <Animatable.View key={pawKey} animation={pawAnim} duration={700} style={styles.headerStatItem}> 
                  <View style={[styles.headerStatIcon, { backgroundColor: '#6c5ce7' }]}> 
                    <Icon name="paw" size={getIconSize(14)} color="white" /> 
                  </View> 
                  <Text style={styles.headerStatValue}> 
                    {Object.values(achievements).filter(Boolean).length} 
                  </Text> 
                </Animatable.View> 
              </TouchableOpacity>
            </View>

            <View style={{ position: 'relative' }}>
              <TouchableWithoutFeedback onPress={toggleMenu}>
                <View style={{ padding: Platform.OS === 'android' ? hp(1) : hp(0) }}>
                  <Ionicons name="settings-outline" size={getIconSize(25)} color="#999" />
                </View>
              </TouchableWithoutFeedback>
            </View>

            {menuVisible && (
              <View style={[
                styles.dropdownMenu,
                {
                  right: isTablet ? wp(8) : wp(5),
                  minWidth: isTablet ? wp(20) : wp(30)
                }
              ]}>
                <TouchableWithoutFeedback onPress={handlePerfil}>
                  <Text style={styles.menuItem}>Perfil</Text>
                </TouchableWithoutFeedback>
                <TouchableWithoutFeedback onPress={handleLogout}>
                  <Text style={styles.menuItem}>Cerrar sesión</Text>
                </TouchableWithoutFeedback>
              </View>
            )}
          </View>

          {/* Perfil */}
          <View style={[
            styles.profileSection,
            {
              paddingHorizontal: isTablet ? wp(8) : wp(5),
              gap: isTablet ? wp(6) : wp(4),
              marginBottom: isSmallScreen ? hp(-2) : hp(-3),
              paddingVertical: isSmallScreen ? hp(1) : hp(2)
            }
          ]}>
            <Image 
              source={getAvatarSource()}
              style={[
                styles.avatar,
                {
                  width: isTablet ? wp(25) : isSmallScreen ? wp(28) : wp(30),
                  height: isTablet ? hp(22) : isSmallScreen ? hp(18) : hp(22)
                }
              ]} 
            />
            <View style={styles.profileInfo}>
              <Text style={[
                styles.name,
                { fontSize: isTablet ? getFontSize(22) : getFontSize(18) }
              ]}>
                {getFullName()}
              </Text>
              <Text style={[
                styles.university,
                { fontSize: isTablet ? getFontSize(16) : getFontSize(14) }
              ]}>
                Centro Universitario DIPA
              </Text>
            </View>
          </View>

          {/* DIPA Estudio */}
          <View style={[
            styles.badgeContainer,
            {
              marginRight: isTablet ? wp(10) : wp(8),
              marginBottom: isSmallScreen ? hp(1) : hp(1.5),
              marginTop: isSmallScreen ? hp(0.5) : hp(1)
            }
          ]}>
            <Text style={[
              styles.badgeGreen,
              {
                fontSize: isTablet ? getFontSize(24) : isSmallScreen ? getFontSize(18) : getFontSize(20),
                paddingHorizontal: isTablet ? wp(4) : wp(3)
              }
            ]}>
              DIPA ESTUDIO
            </Text>
            <TouchableOpacity onPress={openYouTubeChannel}>
              <View style={[
                styles.badgeBlackContainer,
                { paddingHorizontal: isTablet ? wp(4) : wp(3) }
              ]}>
                <Icon
                  name="podcast"
                  size={getIconSize(12)}
                  color="white"
                  style={styles.podcastIcon}
                />
                <Text style={[
                  styles.badgeBlack,
                  { fontSize: isTablet ? getFontSize(18) : isSmallScreen ? getFontSize(13) : getFontSize(15) }]}>
                  Ver cap.
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Cursos y Talleres */}
          <TouchableOpacity 
            style={[
              styles.card,
              {
                marginHorizontal: isTablet ? wp(8) : wp(5),
                paddingVertical: isTablet ? hp(3) : isSmallScreen ? hp(1.5) : hp(2),
                marginBottom: isSmallScreen ? hp(1.5) : hp(2)
              }
            ]} 
            onPress={() => navigation.navigate('Cursos')}
          >
            <Text style={[
              styles.cardTitle,
              { fontSize: isTablet ? getFontSize(20) : getFontSize(16) }
            ]}>
              Cursos y Talleres
            </Text>
          </TouchableOpacity>

          {/* Logros */}
          <View style={[
            styles.section,
            { 
              paddingHorizontal: isTablet ? wp(8) : wp(5),
              marginTop: isSmallScreen ? hp(0.5) : hp(1)
            }
          ]}>
            <Text style={[
              styles.sectionTitle,
              { fontSize: isTablet ? getFontSize(20) : getFontSize(16) }
            ]}>
              Logros
            </Text>
            <View style={[
              styles.achievements,
              { gap: isTablet ? wp(3) : wp(2) }
            ]}>
              <TouchableOpacity 
                style={[
                  styles.achievementCard,
                  achievements.dipaLover && styles.achievementUnlocked,
                  {
                    width: isTablet ? (screenWidth - wp(24)) / 3 : (screenWidth - wp(20)) / 3,
                    height: isTablet ? hp(15) : isSmallScreen ? hp(8) : hp(10)
                  }
                ]}
                onPress={!achievements.dipaLover ? handleDipaLoverAchievement : null}
              >
                <Text style={[
                  styles.nuevoLabel,
                  {
                    fontSize: isTablet ? getFontSize(12) : isSmallScreen ? getFontSize(8) : getFontSize(10),
                    paddingHorizontal: isTablet ? wp(1.5) : wp(1)
                  }
                ]}>
                  NUEVO
                </Text>
                <Icon 
                  name="paw" 
                  size={isTablet ? getIconSize(40) : isSmallScreen ? getIconSize(20) : getIconSize(25)} 
                  color={achievements.dipaLover ? "#8A2BE2" : "#ccc"} 
                />
                <Text style={[
                  styles.achievementText,
                  { 
                    color: achievements.dipaLover ? "#8A2BE2" : "#333",
                    fontSize: isTablet ? getFontSize(14) : isSmallScreen ? getFontSize(9) : getFontSize(11)
                  }
                ]}>
                  DIPA{'\n'}LOVER
                </Text>
                {!achievements.dipaLover && (
                  <View style={[
                    styles.lockOverlay,
                    {
                      bottom: isTablet ? hp(1) : hp(0.3),
                      right: isTablet ? wp(1.5) : wp(0.5)
                    }
                  ]}>
                    <Icon name="lock" size={getIconSize(8)} color="#666" />
                  </View>
                )}
              </TouchableOpacity>

              <View style={[
                styles.achievementCardEmpty,
                {
                  width: isTablet ? (screenWidth - wp(24)) / 3 : (screenWidth - wp(20)) / 3,
                  height: isTablet ? hp(15) : isSmallScreen ? hp(8) : hp(10)
                }
              ]}>
                <Text style={[
                  styles.nuevoLabelEmpty,
                  {
                    fontSize: isTablet ? getFontSize(12) : isSmallScreen ? getFontSize(6) : getFontSize(8),
                    paddingHorizontal: isTablet ? wp(1.5) : wp(1)
                  }
                ]}>
                  NUEVO
                </Text>
                <Icon 
                  name="question" 
                  size={isTablet ? getIconSize(40) : isSmallScreen ? getIconSize(20) : getIconSize(25)} 
                  color="#ccc" 
                />
                <Text style={[
                  styles.achievementText, 
                  { 
                    color: '#ccc',
                    fontSize: isTablet ? getFontSize(14) : isSmallScreen ? getFontSize(9) : getFontSize(11)
                  }
                ]}>
                  MISTERIO{'\n'}???
                </Text>
              </View>

              <View style={[
                styles.achievementCardEmpty,
                {
                  width: isTablet ? (screenWidth - wp(24)) / 3 : (screenWidth - wp(20)) / 3,
                  height: isTablet ? hp(15) : isSmallScreen ? hp(8) : hp(10)
                }
              ]}>
                <Text style={[
                  styles.nuevoLabelEmpty,
                  {
                    fontSize: isTablet ? getFontSize(12) : isSmallScreen ? getFontSize(6) : getFontSize(8),
                    paddingHorizontal: isTablet ? wp(1.5) : wp(1)
                  }
                ]}>
                  NUEVO
                </Text>
                <Icon 
                  name="question" 
                  size={isTablet ? getIconSize(40) : isSmallScreen ? getIconSize(20) : getIconSize(25)} 
                  color="#ccc" 
                />
                <Text style={[
                  styles.achievementText, 
                  { 
                    color: '#ccc',
                    fontSize: isTablet ? getFontSize(14) : isSmallScreen ? getFontSize(9) : getFontSize(11)
                  }
                ]}>
                  MISTERIO{'\n'}???
                </Text>
              </View>
            </View>
          </View>

          <Text style={[
            styles.subText,
            {
              fontSize: isTablet ? getFontSize(14) : isSmallScreen ? getFontSize(9) : getFontSize(11),
              marginHorizontal: isTablet ? wp(8) : wp(5),
              marginVertical: isSmallScreen ? hp(0.5) : hp(1)
            }
          ]}>
            Navega conmigo, cumple los retos que te dejo y gana logros exclusivos.
          </Text>

          {renderBannerCarousel()}
        </ScrollView>
      </SafeAreaView>

      {/* Modal de logro desbloqueado */}
      <Modal
        animationType="fade"
        transparent={false}
        visible={showAchievementModal}
        onRequestClose={() => setShowAchievementModal(false)}
      >
        <View style={styles.achievementModalContainer}>
          <Image
            source={require('../../assets/logro.gif')}
            style={styles.achievementGif}
            resizeMode="contain"
          />

          <Text style={styles.achievementTitle}>¡Felicidades!</Text>
          <Text style={styles.achievementSubtitle}>Ahora sí, ruge con orgullo,</Text>
          <Text style={styles.achievementSubtitle}>eres un verdadero DIPA lover.</Text>

          <View style={styles.achievementButtons}>
            <TouchableOpacity
              style={[styles.achievementButton, styles.shareButton]}
              onPress={() => {
                Alert.alert("Compartir", "Próximamente podrás compartir este logro");
              }}
            >
              <Text style={styles.buttonText}>COMPARTIR LOGRO</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.achievementButton, styles.continueButton]}
              onPress={() => setShowAchievementModal(false)}
            >
              <Text style={styles.buttonText}>CONTINUAR</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({

   instagramButton: {
    backgroundColor: '#E1306C',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
    shadowColor: '#E1306C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  instagramButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingBottom: 12,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 20,
    fontSize: getFontSize(16),
    color: '#333',
  },
  errorText: {
    marginTop: 10,
    fontSize: getFontSize(16),
    color: '#ff4444',
    textAlign: 'center',
    marginHorizontal: 20,
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#1e3a8a',
    paddingVertical: hp(1),
    paddingHorizontal: wp(5),
    borderRadius: 8,
  },
  retryText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: getFontSize(14),
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: -25,
    paddingHorizontal: wp(5),
    paddingBottom: hp(-1),
    position: 'relative',
  },
  iconGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'space-evenly',
    marginHorizontal: wp(5),
  },
  headerStatItem: {
    alignItems: 'center',
  },
  headerStatIcon: {
    width: wp(7),
    height: wp(7),
    borderRadius: wp(3.5),
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 26,
    minHeight: 26,
  },
  headerStatValue: {
    fontSize: getFontSize(16),
    fontWeight: 'bold',
    color: '#333',
    alignItems: 'center',
    textAlign: 'center',
  },
  dropdownMenu: {
    position: 'absolute',
    top: '200%',
    right: wp(5),
    backgroundColor: '#fff',
    borderRadius: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    paddingVertical: hp(1),
    minWidth: wp(30),
    zIndex: 1000,
  },
  menuItem: {
    paddingVertical: hp(1.2),
    paddingHorizontal: wp(4),
    fontSize: getFontSize(14),
    color: '#333',
  },
  profileSection: {
    flexDirection: 'row',
    padding: wp(5),
    alignItems: 'center',
    gap: wp(4),
    marginBottom: hp(-11),
  },
  avatar: {
    width: wp(40),
    height: hp(25),
    borderRadius: 10,
    backgroundColor: '#fff',
    minWidth: 120,
    minHeight: 220,
  },
  profileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: getFontSize(18),
    fontWeight: 'bold',
    marginBottom: hp(0.5),
  },
  university: {
    fontSize: getFontSize(14),
    color: '#666',
  },
  badgeContainer: {
    flexDirection: 'column',
    gap: hp(0.2),
    marginTop: hp(1),
    alignItems: 'flex-end',
    marginRight: wp(8),
    marginBottom: hp(5),
  },
  badgeGreen: {
    backgroundColor: '#2ecc71',
    color: 'white',
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.5),
    borderRadius: 4,
    fontWeight: 'bold',
    fontSize: getFontSize(20),
    textAlign: 'center',
  },
  badgeBlackContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.5),
    borderRadius: 4,
  },
  podcastIcon: {
    marginRight: wp(1),
  },
  badgeBlack: {
    color: 'white',
    fontSize: getFontSize(15),
    fontWeight: 'bold',
  },
  card: {
    marginHorizontal: wp(5),
    backgroundColor: '#2E3870',
    borderRadius: 12,
    paddingVertical: hp(2),
    marginBottom: hp(2),
    alignItems: 'center',
  },
  cardTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: getFontSize(16),
  },
  section: {
    paddingHorizontal: wp(5),
    marginTop: hp(1),
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: getFontSize(16),
    marginBottom: hp(1),
  },
  achievements: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: wp(2),
  },
  achievementCard: {
    width: (screenWidth - wp(20)) / 3,
    height: hp(12),
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    minHeight: 100,
    backgroundColor: '#fff',
  },
  achievementCardEmpty: {
    width: (screenWidth - wp(20)) / 3,
    height: hp(12),
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    minHeight: 100,
    backgroundColor: '#f8f9fa',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementUnlocked: {
    borderColor: '#4CAF50',
    borderWidth: 2,
    backgroundColor: '#f8fff8',
  },
  lockOverlay: {
    position: 'absolute',
    bottom: hp(0.5),
    right: wp(1),
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: wp(0.5),
  },
  nuevoLabel: {
    position: 'absolute',
    top: hp(0.5),
    left: wp(1),
    fontSize: getFontSize(10),
    backgroundColor: 'red',
    color: '#fff',
    paddingHorizontal: wp(1),
    borderRadius: 4,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  nuevoLabelEmpty: {
    position: 'absolute',
    top: hp(0.5),
    right: wp(1),
    fontSize: getFontSize(8),
    backgroundColor: '#ff4444',
    color: '#fff',
    paddingHorizontal: wp(1),
    paddingVertical: hp(0.1),
    borderRadius: 3,
    fontWeight: 'bold',
  },
  achievementText: {
    fontSize: getFontSize(12),
    marginTop: hp(0.5),
    textAlign: 'center',
  },
  subText: {
    fontSize: getFontSize(11),
    color: '#555',
    textAlign: 'center',
    marginVertical: hp(1.5),
  },
  carouselContainer: {
    marginHorizontal: wp(5),
    marginBottom: hp(2),
    marginTop: hp(-1),
  },
  carouselScrollView: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  bannerSlide: {
    width: screenWidth - wp(10),
    height: isSmallScreen ? hp(15) : Platform.OS === 'android' ? hp(18) : hp(16),
    position: 'relative',
  },
  banner: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: wp(2.5),
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  bannerText: {
    color: '#fff',
    fontSize: getFontSize(14),
    textAlign: 'center',
    fontWeight: 'bold',
  },
  pageIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp(1),
  },
  dot: {
    width: Platform.OS === 'android' ? wp(2.5) : wp(2),
    height: Platform.OS === 'android' ? wp(2.5) : wp(2),
    borderRadius: Platform.OS === 'android' ? wp(1.25) : wp(1),
    marginHorizontal: wp(1),
  },
  activeDot: {
    backgroundColor: '#1e3a8a',
  },
  inactiveDot: {
    backgroundColor: '#ddd',
  },
  bannerContainer: {
    marginHorizontal: wp(5),
    marginBottom: hp(2),
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    height: hp(12),
  },
  placeholderBanner: {
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#666',
    fontSize: getFontSize(14),
  },
  achievementModalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  achievementGif: {
    width: '100%',
    height: '50%',
    marginBottom: 30,
  },
  achievementTitle: {
    color: '#080808ff',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: 'Roboto',
  },
  achievementSubtitle: {
    color: '#000',
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 5,
    fontFamily: 'Roboto',
  },
  achievementButtons: {
    flexDirection: 'row',
    marginTop: 40,
    justifyContent: 'space-between',
    width: '100%',
  },
  achievementButton: {
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareButton: {
    backgroundColor: '#1E3A8A',
    marginRight: 10,
  },
  continueButton: {
    backgroundColor: '#4CAF50',
    marginLeft: 10,
  },
  buttonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});


export default Principal;