import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  StatusBar,
  Animated,
  Easing,
  Modal,
  Alert,
  TextInput,
  Keyboard
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
const { width } = Dimensions.get('window');
import FlamaGif from '../../assets/flama-1.gif';
import { useAuth } from '../context/AuthContext';
import { Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Componente para manejar las frases del león
const LionPhrasesManager = ({ children }) => {
  const [currentPhrase, setCurrentPhrase] = useState('');

  const lionPhrases = [
    "¡Ruge con conocimiento! Un león bien capacitado siempre está un paso adelante.",
    "El aprendizaje es mi territorio, y lo defiendo con pasión.",
    "Cada curso que completas me hace más fuerte. ¡Sigue así!",
    "En la jungla del conocimiento, el león que aprende es el rey.",
    "No te detengas, la sabiduría es la mejor presa que puedes cazar.",
    "Un rugido de sabiduría puede cambiar tu destino.",
    "El coraje de aprender es lo que separa a los leones de las gacelas."
  ];

  useEffect(() => {
    const changePhrase = () => {
      const randomIndex = Math.floor(Math.random() * lionPhrases.length);
      setCurrentPhrase(lionPhrases[randomIndex]);
    };

    changePhrase(); // Cambiar frase inmediatamente al montar

    const interval = setInterval(changePhrase, 10000); // Cambiar cada 10 segundos

    return () => clearInterval(interval);
  }, []);

  return children(currentPhrase);
};

const FlipCard = React.memo(({ course, onPress, onDetailsPress }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [flipped, setFlipped] = useState(false);

  const frontInterpolate = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg']
  });

  const backInterpolate = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg']
  });

  const flipCard = () => {
    if (flipped) {
      Animated.spring(animatedValue, {
        toValue: 0,
        friction: 8,
        tension: 10,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(animatedValue, {
        toValue: 180,
        friction: 8,
        tension: 10,
        useNativeDriver: true,
      }).start();
    }
    setFlipped(!flipped);
  };

  const handlePress = () => {
    flipCard();
    if (typeof onPress === 'function') {
      onPress();
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      style={[
        styles.card,
        course.id === 1 && styles.highlightedCard,
        course.completed && styles.completedCard
      ]}
    >
      <Animated.View style={[
        styles.flipCard,
        { transform: [{ rotateY: frontInterpolate }] },
        { backgroundColor: course.color }
      ]}>
        <View style={styles.cardContent}>
          <Text style={styles.cardIcon}>{course.icon}</Text>
          <Text style={styles.cardTitle}>{course.title}</Text>
          {course.completed && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={24} color="white" />
            </View>
          )}
          <Text style={styles.cardHint}>Toca para voltear</Text>
        </View>
      </Animated.View>

      <Animated.View style={[
        styles.flipCard,
        styles.flipCardBack,
        { transform: [{ rotateY: backInterpolate }] }
      ]}>
        <View style={styles.cardBackContent}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: course.color }]}
            onPress={onDetailsPress}
          >
            <Ionicons name="information-circle-outline" size={24} color="#fff" />
            <Text style={styles.actionButtonText}>
              {course.details.callToAction}
            </Text>
          </TouchableOpacity>
      

      {course.completed && (
        <View style={styles.completedTextContainer}>
          <Ionicons name="checkmark-circle" size={16} color="green" />
          <Text style={styles.completedText}>Curso completado</Text>
        </View>
      )}
    </View>
      </Animated.View >
    </TouchableOpacity >
  );
});

const CourseDetailsModal = React.memo(({ course, onClose, onCodeInputShow }) => {
  if (!course) return null;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={!!course}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={[styles.modalHeader, { backgroundColor: course.color }]}>
             <Text style={[styles.modalTitle, { textAlign: 'center' }]}>{course.title}</Text>


            {course.completed && (
              <View style={styles.modalCompletedBadge}>
                <Ionicons name="checkmark-circle" size={20} color="white" />
                <Text style={styles.modalCompletedText}>Completado</Text>
              </View>
            )}
          </View>

          <ScrollView style={styles.modalBody}>
            <Text style={styles.modalDescription}>
              {course.details.description}
            </Text>

            <View style={styles.modalFeatures}>
              <View style={[styles.modalFeatureBox, { backgroundColor: course.color }]}>
                <Ionicons name="school-outline" size={18} color="#fff" />
                <Text style={styles.modalFeatureText}>{course.details.modality}</Text>
              </View>
              <View style={[styles.modalFeatureBox, { backgroundColor: course.color }]}>
                <Ionicons name="time-outline" size={18} color="#fff" />
                <Text style={styles.modalFeatureText}>{course.details.duration}</Text>
              </View>
            </View>

            <View style={styles.modalInfoItem}>
              <Ionicons name="location-outline" size={20} color="#555" />
              <Text style={styles.modalInfoText}>{course.details.location}</Text>
            </View>

            <View style={styles.modalInfoItem}>
              <Ionicons name="time-outline" size={20} color="#555" />
              <Text style={styles.modalInfoText}>{course.details.schedule}</Text>
            </View>

            <View style={styles.modalInfoItem}>
              <Ionicons name="alert-circle-outline" size={20} color="#555" />
              <Text style={styles.modalInfoText}>Requisitos: {course.details.requirements}</Text>
            </View>

            {!course.completed && (
              <View>
                <TouchableOpacity
                  style={[
                    styles.scanQrButton,
                    { backgroundColor: '#1a397c' }
                  ]}
                  onPress={onCodeInputShow}
                >
                  <Ionicons name="pencil-outline" size={20} color="white" />
                  <Text style={styles.scanQrButtonText}>
                    Ingresar código de finalización
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    backgroundColor: '#25D366',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: 10,
                    borderRadius: 25,
                    marginTop: 15,
                    marginBottom: 5,
                    alignSelf: 'center',
                    paddingHorizontal: 24,
                    elevation: 2,
                  }}
                  onPress={() => {
                    Linking.openURL('https://api.whatsapp.com/send?phone=3315857228');
                  }}
                >
                  <Ionicons name="logo-whatsapp" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 15 }}>
                    Quiero inscribirme
                  </Text>
                </TouchableOpacity>

                <Text style={styles.codeHintText}>
                  El instructor te proporcionará un código al finalizar el curso
                </Text>
              </View>
            )}

            {course.completed && (
              <View style={styles.completedCourseInfo}>
                <Ionicons name="checkmark-circle" size={30} color="green" />
                <Text style={styles.completedCourseText}>
                  Este curso ha sido completado exitosamente
                </Text>
              </View>
            )}
          </ScrollView>

            <TouchableOpacity
            style={[styles.modalCloseButton, { backgroundColor: course.color }]}
            onPress={onClose}
          >
            <Text style={styles.modalCloseText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});

const CodeInputModal = React.memo(({
  visible,
  onClose,
  onSubmit,
  isBlocked,
  blockTimeLeft,
  attemptCount,
  isValidating
}) => {
  const [localCode, setLocalCode] = useState('');
  const textInputRef = useRef(null);

  useEffect(() => {
    if (visible && textInputRef.current) {
      const timer = setTimeout(() => {
        textInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  const handleCodeChange = (text) => {
    const cleanText = text.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 12);
    setLocalCode(cleanText);
  };

  const handleSubmit = () => {
    onSubmit(localCode);
  };

  if (!visible) return null;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalContainer}
        activeOpacity={1}
        onPress={Keyboard.dismiss}
      >
        <View style={styles.modalContent}>
          <View style={[styles.modalHeader, { backgroundColor: '#1a397c' }]}>
            <Text style={styles.modalTitle}>Código de Finalización</Text>
            <Text style={styles.modalSubtitle}>
              Ingresa el código proporcionado por tu instructor
            </Text>
            {isBlocked && (
              <Text style={styles.blockWarning}>
                Acceso bloqueado por {blockTimeLeft} segundos
              </Text>
            )}
          </View>

          <View style={styles.modalBody}>
            <Text style={styles.modalDescription}>
              Al finalizar el curso, el instructor te dará un código de 6-12 caracteres para validar tu asistencia.
            </Text>

            <View style={styles.codeInputContainer}>
              <TextInput
                ref={textInputRef}
                style={[
                  styles.codeInput,
                  isBlocked && styles.codeInputDisabled
                ]}
                placeholder="Ej: 20AS7Q"
                value={localCode}
                onChangeText={handleCodeChange}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholderTextColor="#999"
                keyboardType="default"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                editable={!isBlocked && !isValidating}
                maxLength={12}
                selectTextOnFocus={true}
              />
              <Text style={styles.characterCount}>
                {localCode.length}/12 caracteres
              </Text>
            </View>

            {attemptCount > 0 && !isBlocked && (
              <Text style={styles.warningText}>
                ⚠️ Intentos restantes: {3 - attemptCount}
              </Text>
            )}

            <View style={styles.codeInputButtons}>
              <TouchableOpacity
                style={[styles.codeInputButton, { backgroundColor: '#cccccc' }]}
                onPress={() => {
                  setLocalCode('');
                  onClose();
                  Keyboard.dismiss();
                }}
                disabled={isValidating}
              >
                <Text style={[styles.codeInputButtonText, { color: '#666' }]}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.codeInputButton,
                  {
                    backgroundColor: isBlocked || isValidating || !localCode.trim()
                      ? '#cccccc'
                      : '#1a397c'
                  }
                ]}
                onPress={handleSubmit}
                disabled={isBlocked || isValidating || !localCode.trim()}
              >
                <Text style={[
                  styles.codeInputButtonText,
                  { color: isBlocked || isValidating || !localCode.trim() ? '#666' : 'white' }
                ]}>
                  {isValidating ? 'Validando...' : 'Validar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
});

const CompletionCodeModal = React.memo(({ visible, completionData, onClose }) => {
  if (!visible) return null;

  const renderContent = () => {
    if (completionData.type === 'image') {
      return (
        <>
          <Image
            source={FlamaGif}
            style={styles.completionImage}
            contentFit="contain"
            transition={1000}
          />
          <Text style={styles.codeDisplayTitle}>
            {completionData.title}
          </Text>
          <Text style={styles.codeDisplayText}>
            Sigue así y no pierdas tu racha
          </Text>
        </>
      );
    } else {
      return (
        <>
          <Ionicons name="shield-checkmark" size={50} color="#2ecc71" />
          <Text style={styles.codeDisplayTitle}>Código de Completado</Text>
          <View style={styles.codeDisplayCodeContainer}>
            <Text style={styles.codeDisplayCode}>{completionData.code}</Text>
          </View>
          <Text style={styles.codeDisplayText}>
            Este código confirma que has completado el curso exitosamente.
            Guárdalo como comprobante de finalización.
          </Text>
        </>
      );
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.codeDisplayContainer}>
        <View style={styles.codeDisplayContent}>
          {renderContent()}
          <TouchableOpacity
            style={styles.codeDisplayButton}
            onPress={onClose}
          >
            <Text style={styles.codeDisplayButtonText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});

export default function App({ navigation }) {
  const { user } = useAuth();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [completedCourses, setCompletedCourses] = useState(0);
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [showCompletionCode, setShowCompletionCode] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockTimeLeft, setBlockTimeLeft] = useState(0);
  const [selectedSede, setSelectedSede] = useState('all');
  const [sedes, setSedes] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [completedCoursesList, setCompletedCoursesList] = useState([]);
  const [alertActive, setAlertActive] = useState(false);

  const blockTimerRef = useRef(null);

  const showAlert = (title, message, options = {}) => {
    if (alertActive) return;
    setAlertActive(true);
    Alert.alert(
      title,
      message,
      [
        {
          text: options.okText || 'OK',
          onPress: () => {
            setAlertActive(false);
            if (options.onOk) options.onOk();
          },
          style: options.okStyle || 'default'
        },
        ...(options.cancelText ? [
          {
            text: options.cancelText,
            onPress: () => {
              setAlertActive(false);
              if (options.onCancel) options.onCancel();
            },
            style: 'cancel'
          }
        ] : [])
      ],
      { cancelable: options.cancelable !== false }
    );
  };

  const hashCode = (code) => {
    let hash = 0;
    for (let i = 0; i < code.length; i++) {
      const char = code.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString();
  };

  const validateCodeFormat = (code) => {
    const codeRegex = /^[A-Z0-9]{6,12}$/;
    return codeRegex.test(code);
  };

  const generateSecureCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  useEffect(() => {
    fetchSedes();
    if (user?.id) {
      loadCompletedCourses();
    }
  }, [user?.id]);

  useEffect(() => {
    fetchCourses();
  }, [selectedSede, completedCoursesList]);

  const fetchCourses = () => {
    const sedeParam = selectedSede !== 'all' && !isNaN(selectedSede)
      ? `?sede=${parseInt(selectedSede, 10)}`
      : '';

    fetch(`https://api-dipa.onrender.com/api/cursos${sedeParam}`)
      .then(res => {
        if (!res.ok) throw new Error('Error en la respuesta del servidor');
        return res.json();
      })
      .then(data => {
        const formatted = data.map(curso => ({
          id: curso.id,
          title: curso.titulo,
          icon: "📘",
          color: "#1a397c",
          codeHash: curso.hash_codigo,
          completed: completedCoursesList.some(c => c.id === curso.id),
          details: {
            description: curso.descripcion,
            modality: curso.modalidad,
            duration: curso.duracion,
            location: curso.sede_nombre || `Sede ${curso.sede}`,
            callToAction: "Información del curso",
            schedule: `${curso.hora_inicio} - ${curso.hora_fin}`,
            requirements: curso.requisitos
          }
        }));
        setCoursesList(formatted);
      })
      .catch(err => {
        console.error('Error cargando cursos:', err);
        showAlert("Error", "No se pudieron cargar los cursos. Intenta más tarde.");
      });
  };

  const fetchSedes = () => {
    fetch('https://api-dipa.onrender.com/api/cursos/sedes')
      .then(res => {
        if (!res.ok) throw new Error('Error al cargar sedes');
        return res.json();
      })
      .then(data => {
        setSedes([
          { id: 'all', name: 'Todas las sedes' },
          ...data.map(sede => ({
            id: sede.id.toString(),
            name: sede.nombre
          }))
        ]);
      })
      .catch(err => {
        console.error('Error cargando sedes:', err);
        showAlert("Error", "No se pudieron cargar las sedes. Intenta más tarde.");
      });
  };

  const loadCompletedCourses = async () => {
    try {
      const response = await fetch(`https://api-dipa.onrender.com/api/cursos/completados/${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setCompletedCoursesList(data);
        setCompletedCourses(data.length);
        setCoursesList(prevCourses =>
          prevCourses.map(course => ({
            ...course,
            completed: data.some(completed => completed.id === course.id)
          }))
        );
      }
    } catch (error) {
      console.error('Error al cargar cursos completados:', error);
      showAlert("Error", "No se pudieron cargar los cursos completados.");
    }
  };

  useEffect(() => {
    if (isBlocked && blockTimeLeft > 0) {
      blockTimerRef.current = setTimeout(() => {
        setBlockTimeLeft(blockTimeLeft - 1);
      }, 1000);
    } else if (blockTimeLeft === 0 && isBlocked) {
      setIsBlocked(false);
      setAttemptCount(0);
    }

    return () => {
      if (blockTimerRef.current) {
        clearTimeout(blockTimerRef.current);
      }
    };
  }, [isBlocked, blockTimeLeft]);

  const showCodeInputModal = () => {
    setShowCodeInput(true);
  };

  const verifyManualCode = async (code) => {
    if (!user?.id) {
      showAlert("Error", "Debes iniciar sesión para validar cursos", {
        okText: "Entendido",
        okStyle: "destructive"
      });
      return;
    }

    if (isBlocked) {
      showAlert(
        "Acceso Bloqueado",
        `Esperá ${blockTimeLeft} segundos antes de intentar nuevamente.`,
        { okText: "OK" }
      );
      return;
    }

    const trimmedCode = code.trim();

    if (!trimmedCode) {
      showAlert("Error", "Por favor ingresa el código de finalización");
      return;
    }

    if (!validateCodeFormat(trimmedCode)) {
      showAlert(
        "Formato Incorrecto",
        "El código debe tener entre 6-12 caracteres alfanuméricos",
        { okText: "Entendido" }
      );
      return;
    }

    setIsValidating(true);

    try {
      const res = await fetch("https://api-dipa.onrender.com/api/cursos/validar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo: trimmedCode,
          alumnoId: user.id
        })
      });

      const data = await res.json();

      if (res.ok && data.valid) {
        await loadCompletedCourses();
        setAttemptCount(0);
        setShowCompletionCode({
          type: 'image',
          image: FlamaGif,
          title: `🔥 ¡Felicidades! Has completado el curso "${data.curso.titulo}" 🔥`
        });
      } else {
        throw new Error(data.message || "Código inválido");
      }
    } catch (err) {
      const newAttemptCount = attemptCount + 1;
      setAttemptCount(newAttemptCount);

      if (newAttemptCount >= 3) {
        setIsBlocked(true);
        setBlockTimeLeft(30);
        showAlert(
          "Demasiados Intentos",
          "Has superado el número máximo de intentos. Bloqueado por 30 segundos.",
          { okText: "Entendido" }
        );
      } else {
        showAlert(
          "Código incorrecto",
          `${err.message}. Intentos restantes: ${3 - newAttemptCount}`,
          { okText: "Intentar de nuevo" }
        );
      }
    } finally {
      setManualCode('');
      setShowCodeInput(false);
      setIsValidating(false);
    }
  };

  const SedeSelector = () => (
    <View style={styles.sedeSelectorContainer}>
      <Text style={styles.sedeSelectorLabel}>Filtrar por sede:</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sedeSelector}
      >
        {sedes.map(sede => (
                   // ...existing code...
          <TouchableOpacity
            key={sede.id}
            style={[
              styles.sedeOption,
              selectedSede === sede.id && styles.sedeOptionSelected
            ]}
            onPress={() => setSelectedSede(sede.id)}
          >
            <Ionicons name="location-outline" size={16} color="#1a397c" style={{ marginRight: 5 }} />
            <Text style={[
              styles.sedeOptionText,
              selectedSede === sede.id && styles.sedeOptionTextSelected
            ]}>
              {sede.name}
            </Text>
          </TouchableOpacity>
          // ...existing code...
        ))}
      </ScrollView>
    </View>
  );

  return (
    <LionPhrasesManager>
      {(currentPhrase) => (
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" />

          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.titleContainer}>
            <Text style={styles.title}>Cursos y Talleres</Text>
            <SedeSelector />
          </View>

          <View style={styles.mascotContainer}>
            <Image
              source={require('../../assets/cabeza-leon.png')}
              style={styles.mascotImage}
              contentFit="contain"
            />
            <View style={styles.speechBubble}>
              <Text style={styles.speechBubbleText}>
                {currentPhrase}
              </Text>
            </View>
          </View>

          <View style={styles.cardsContainer}>
            <ScrollView contentContainerStyle={styles.cardsGrid}>
              {coursesList.map((course) => (
                <FlipCard
                  key={course.id}
                  course={course}
                  onDetailsPress={() => setSelectedCourse(course)}
                />
              ))}
            </ScrollView>
          </View>

          <CourseDetailsModal
            course={selectedCourse}
            onClose={() => setSelectedCourse(null)}
            onCodeInputShow={showCodeInputModal}
          />

          <CodeInputModal
            visible={showCodeInput}
            onClose={() => setShowCodeInput(false)}
            onSubmit={verifyManualCode}
            isBlocked={isBlocked}
            blockTimeLeft={blockTimeLeft}
            attemptCount={attemptCount}
            isValidating={isValidating}
          />

          <CompletionCodeModal
            visible={!!showCompletionCode}
            completionData={showCompletionCode}
            onClose={() => setShowCompletionCode(null)}
          />
        </SafeAreaView>
      )}
    </LionPhrasesManager>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
  },
  backButton: {
    padding: 8,
  },
  titleContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },

mascotContainer: {
  flexDirection: 'row',
  paddingHorizontal: 22,
  marginBottom: 0, // Reducido para que las tarjetas suban más
  alignItems: 'flex-start',
  marginTop: 0,
},
mascotImage: {
  width: 100,
  height: 220, // Opcional: reduce el alto si quieres más espacio
  top: -65,
},

speechBubble: {
  flex: 1,
  backgroundColor: '#1a397c', // azul igual que las tarjetas
  borderRadius: 15,
  padding: 15,
  marginLeft: 10,
  marginTop: 10,
  borderWidth: 1,
  borderColor: '#003cffff',
  shadowColor: '#1900ffff',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.2,
  shadowRadius: 4,
  elevation: 2,
},
speechBubbleText: {
  color: '#fff', // texto blanco para mejor contraste
  fontSize: 15,
  fontWeight: 'bold',
  textAlign: 'center',
},
  cardsContainer: {
    flex: 1,
    paddingHorizontal: 5,
    marginTop:-50,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 10,
    paddingBottom: 20,
  },
  card: {
  width: (width - 40) / 1,
  height: (width - 40) * 0.65,
  borderRadius: 20,
  marginBottom: 20,
  shadowColor: '#03183fff',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.25,
  shadowRadius: 12,
  elevation: 10,
  borderWidth: 2,
  borderColor: '#e0e0e0',
  overflow: 'hidden',
},

  highlightedCard: {
    borderColor: '#1a397c',
    borderWidth: 2,
  },
  completedCard: {
    borderColor: 'green',
    borderWidth: 2,
  },
  completedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'green',
    borderRadius: 12,
    padding: 2,
  },
  completedTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  completedText: {
    color: 'green',
    fontSize: 12,
    marginLeft: 4,
  },
  flipCard: {
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  flipCardBack: {
    backgroundColor: 'white',
    backfaceVisibility: 'hidden',
  },
  cardContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginTop: 10,
  },
  cardIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  cardHint: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 10,
    textAlign: 'center',
  },
  cardBackContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'center',
  },
  detailCardDescription: {
    fontSize: 20,
    lineHeight: 16,
    color: '#333',
    marginBottom: 15,
  },
actionButton: {
  marginTop: 85,
  paddingVertical: 12,
  paddingHorizontal: 24,
  borderRadius: 20,
  alignItems: 'center',
  maxWidth: '90%',
  flexDirection: 'row',
  justifyContent: 'center',
  elevation: 3,
},
actionButtonText: {
  color: '#fff',
  fontSize: 20,
  fontWeight: 'bold',
  textAlign: 'center',
  marginLeft: 8,
},
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    maxHeight: '85%',
    backgroundColor: 'white',
    borderRadius: 15,
    overflow: 'hidden',
  },
  modalHeader: {
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
  },
  modalSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 5,
  },
  modalCompletedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 15,
    marginTop: 10,
  },
  modalCompletedText: {
    color: 'white',
    marginLeft: 5,
    fontWeight: 'bold',
  },
 modalBody: {
  padding: 12,
},
modalDescription: {
  fontSize: 15,
  lineHeight: 20,
  color: '#333',
  marginBottom: 12,
},
modalFeatures: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 10,
},
modalFeatureBox: {
  padding: 8,
  borderRadius: 8,
  width: '48%',
  alignItems: 'center',
  flexDirection: 'row',
  justifyContent: 'center',
},
modalFeatureText: {
  color: 'white',
  fontWeight: 'bold',
  marginLeft: 6,
},
  modalInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  modalInfoText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 10,
  },
  modalCloseButton: {
    padding: 15,
    alignItems: 'center',
  },
  modalCloseText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  scanQrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  scanQrButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  completedCourseInfo: {
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 200, 0, 0.1)',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  completedCourseText: {
    color: 'green',
    marginTop: 10,
    fontSize: 16,
    textAlign: 'center',
  },
  codeHintText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  warningText: {
    fontSize: 12,
    color: '#e74c3c',
    textAlign: 'center',
    marginTop: 10,
  },
  blockWarning: {
    fontSize: 12,
    color: '#fff',
    textAlign: 'center',
    marginTop: 5,
    fontWeight: 'bold',
  },
  codeInputContainer: {
    marginTop: 20,
    marginBottom: 10,
  },
  codeInput: {
    borderWidth: 2,
    borderColor: '#1a397c',
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#1a397c',
    backgroundColor: '#f8f9fa',
  },
  codeInputDisabled: {
    backgroundColor: '#eee',
    color: '#999',
  },
  codeInputButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  codeInputButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  codeInputButtonText: {
    fontWeight: 'bold',
  },
  characterCount: {
    textAlign: 'right',
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  showCodeButton: {
    marginTop: 15,
    padding: 10,
    borderWidth: 1,
    borderColor: '#1a397c',
    borderRadius: 8,
  },
  showCodeButtonText: {
    color: '#1a397c',
    fontWeight: 'bold',
  },
  codeDisplayContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  codeDisplayContent: {
    backgroundColor: 'white',
    padding: 25,
    borderRadius: 15,
    width: '80%',
    alignItems: 'center',
  },
  codeDisplayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#1a397c',
    textAlign: 'center',
  },
  codeDisplayCodeContainer: {
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginVertical: 15,
  },
  codeDisplayCode: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2ecc71',
    letterSpacing: 2,
  },
  codeDisplayText: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  codeDisplayButton: {
    padding: 12,
    backgroundColor: '#1a397c',
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  codeDisplayButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  completionImage: {
    width: 250,
    height: 250,
    marginBottom: 20,
  },
sedeSelectorContainer: {
  marginTop: 10,
  marginBottom: 15,
  width: '100%',
  flexDirection: 'row',
  alignItems: 'center',
},
sedeSelectorLabel: {
  fontSize: 14,
  color: '#666',
  marginBottom: 8,
  marginLeft: 15,
  marginRight: 8,
},
sedeSelector: {
  flexDirection: 'row',
  alignItems: 'center',
  paddingHorizontal: 10,
},
sedeOption: {
  flexDirection: 'row',
  alignItems: 'center',
  paddingVertical: 8,
  paddingHorizontal: 15,
  borderRadius: 20,
  borderWidth: 2,
  borderColor: '#e0e0e0', // gris para no seleccionadas
  marginRight: 10,
  backgroundColor: 'transparent',
  elevation: 0,
},
sedeOptionSelected: {
  borderColor: 'green', // verde solo para seleccionada
  backgroundColor: 'transparent',
},
sedeOptionText: {
  color: '#1a397c',
  fontSize: 14,
  fontWeight: 'bold',
},
sedeOptionTextSelected: {
  color: '#1a397c',
},
});