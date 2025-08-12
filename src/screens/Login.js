import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  Platform,
  StatusBar,
  KeyboardAvoidingView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Funciones de escalado responsivo
const scale = (size) => (screenWidth / 375) * size;
const verticalScale = (size) => (screenHeight / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

export default function Login({ navigation }) {
  const [showPassword, setShowPassword] = useState(false);
  const [matricula, setMatricula] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState(0);
  const [hasRated, setHasRated] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const { login } = useAuth();
  const insets = useSafeAreaInsets();

  // Dimensiones responsivas solo para teléfonos
  const horizontalPadding = scale(20);
  const inputWidth = '90%';
  const fontSize = moderateScale(16);
  const titleFontSize = moderateScale(18);
  const brandFontSize = moderateScale(28);

  const handleLogin = async () => {
    if (!matricula || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('https://api-dipa.onrender.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ matricula, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al iniciar sesión');
      }

      // Usar el AuthContext para manejar el login
      await login(data.user, data.token);

      navigation.navigate('Principal');
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Función para manejar el rating
  const handleStarPress = (starNumber) => {
    if (hasRated) return; // No permitir cambiar rating después de enviado
    
    setRating(starNumber);
    
    // Simular envío de rating
    setTimeout(() => {
      setHasRated(true);
      
      let message = '';
      let title = 'Calificación enviada';
      
      switch(starNumber) {
        case 1:
          message = '¡Gracias por tu honestidad! Trabajaremos para mejorar tu experiencia.';
          break;
        case 2:
          message = '¡Gracias por tu feedback! Nos esforzaremos por hacer que disfrutes más la app.';
          break;
        case 3:
          message = '¡Gracias por tu calificación! Seguiremos mejorando para ti.';
          break;
        case 4:
          message = '¡Genial! Me alegra que estés disfrutando de mi compañía.';
          break;
        case 5:
          message = '¡Excelente! ¡Me emociona saber que amas nuestra experiencia juntos!';
          title = '¡Increíble calificación!';
          break;
        default:
          message = '¡Gracias por tu feedback!';
      }
      
      Alert.alert(
        title, 
        message,
        [
          { 
            text: 'OK', 
            onPress: () => {
              console.log('Rating enviado:', starNumber);
            }
          }
        ]
      );
    }, 500);
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#fff" 
        translucent={false} 
      />
      
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Modal de Términos y Condiciones - CORREGIDO PARA APK */}
        <Modal
          visible={modalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
          statusBarTranslucent={false}
        >
          {/* SafeAreaView dentro del modal para manejar áreas seguras */}
          <SafeAreaView style={styles.modalSafeArea}>
            <StatusBar backgroundColor="rgba(0,0,0,0.5)" barStyle="light-content" />
            <View style={styles.modalOverlay}>
              <View style={[styles.modalContent, {
                // Usar dimensiones absolutas para evitar problemas
                width: screenWidth * 0.9,
                height: screenHeight * 0.8,
                maxHeight: screenHeight - 100, // Margen mínimo
                maxWidth: screenWidth - 40,    // Margen mínimo
              }]}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    Términos y Políticas de Privacidad
                  </Text>
                  <TouchableOpacity 
                    style={styles.closeIconButton}
                    onPress={() => setModalVisible(false)}
                    hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                  >
                    <Ionicons name="close" size={24} color="#666" />
                  </TouchableOpacity>
                </View>
                
                <ScrollView 
                  style={styles.modalScrollView}
                  contentContainerStyle={styles.modalScrollContent}
                  showsVerticalScrollIndicator={true}
                  bounces={false}
                  persistentScrollbar={true}
                >
                  <Text style={styles.modalText}>
                    Centro Universitario DIPA A.C. reconoce la importancia de la protección de los datos y de la privacidad, y se compromete a proteger la información personal, incluso relacionada con la salud. 
                    {"\n\n"}¿Quiénes somos?
                    {"\n\n"}Centro Universitario DIPA A.C., con domicilio en Calz. Federalismo Norte 260, Col. Centro, C.P. 44100 Guadalajara, Jal. Maxnic , es el responsabel del uso y protección de sus datos personales con base en la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, su Reglamento y los lineamienos de los avisos de privacidad correspondiente, y al respecto le informamos lo siguiente:
                    {"\n\n"}¿Con quién y para qué fines utilizaremos sus datos personales?
                    {"\n\n"}Le informamos que sus datos personales son compartidos dentro de los departamentos existentes del Centro Universitario DIPA A.C. Compartiendo información a los niveles directivos, académicos y operativos.
                    {"\n\n"}Utilizaremos su información personal para las siguientes finalidades:
                    {"\n\n"}{"\u2022"} Informarle sobre las actividades académicas del Centro Universitario DIPA A.C.
                    {"\n\n"}{"\u2022"} Proveer los servicios y productos que presta el Centro Universitario DIPA A.C.
                    {"\n\n"}Adicionalmente, utilizaremos su información personal con fines mercadotécnicos, publicitarios o comerciales. En caso de que no desee que sus datos personales sean tratados para estos fines, desde este momento usted nos lo puede comunicar a través de nuestro sitio web www.cudipa.mx en el apartado de: Mantente informado.
                    {"\n\n"}La negativa para el uso de sus datos personales para estas finalidades no podrá ser un motivo para que le neguemos los servicios y productos que solicita o contrata con nosotros.
                    {"\n"}Para llevar a cabod las finalidades descritas en el presente aviso de privacidad, utilizaremos los siguientes datos personales: nombre completo, edad; sexo; domicilio; teléfono y correo electrónico particulares, CURP, fotografías y redes sociales.
                    {"\n\n"}¿Cómo puede acceder, rectificar o cancelar sus datos personales, u oponerse al uso que les damos ?
                    {"\n\n"}Usted tiene derecho a conocer qué datos personales tenemos de usted, para qué los utilizamos y las condiciones del uso que les damos (Acceso). Asimismo, es su derecho solicitar la corrección de su información personal en caso de que esté desactualizada, sea inexacta o incompleta (Rectificación); que la eliminemos de nuestros registros o bases de datos cuando considere que la misma no está siendo utilizada conforme a los principios, deberes y obligaciones previstas en la normativa (Cancelación); así como oponerse al uso de sus datos personales para fines específicos (Oposición). Estos derechos se conocen como derechos ARCO.
                    {"\n"}Para el ejercicio de cualquiera de los derechos ARCO, usted deberá presentar la solicitud respectiva al correo electrónico centrouniversitariodipa@gmail.com. En donde le atenderemos para hacer valer cualquiera de sus derechos ARCO.
                    {"\n"}Con objeto de que usted pueda limitar el uso y divulgación de su información personal, le ofrecemos los siguientes medios:
                    {"\n"}Su inscripción en el Registro Público para Evitar Publicidad, que está a cargo de la Procuraduría Federal del Consumidor, con la finalidad de que sus datos personales no sean utilizados para recibir publicidad o promociones de empresas de bienes o servicios.
                    {"\n"}Para más información sobre este registro, usted puede consultar el portal de Internet de la PROFECO, o bien ponerse en contacto directo con ésta.
                    {"\n\n"}{"\u2022"} El presente aviso de privacidad puede sufrir modificaciones, cambios o actualizaciones derivadas de nuevos requerimientos legales; de nuestras propias necesidades por los productos o servicios que ofrecemos; de nuestras prácticas de privacidad o por otras causas.
                    {"\n"}{"\u2022"} Nos comprometemos a mantenerlo informado sobre los cambios que pueda sufrir el presente aviso de privacidad, a través de nuestro sitio web.
                    {"\n"}{"\u2022"} Le informamos que es de nuestro especial interés cuidar la información personal de los menores de edad y personas en estado de interdicción y con discapacidad en términos de las leyes aplicables.
                    {"\n\n"}Si usted considera que su derecho a la protección de sus datos personales ha sido lesionado por alguna conducta u omisión de nuestra parte, o presume alguna violación a las disposiciones previstas en la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, su Reglamento y demás ordenamientos aplicables, podrá interponer su inconformidad o denuncia ante el Instituto Nacional de Transparencia, Acceso a la Información y Protección de Datos Personales (INAI).
                    {"\n\n"}Para más información, le sugerimos visitar su página oficial de Internet www.inai.org.mx
                  </Text>
                </ScrollView>
                
                <View style={styles.modalFooter}>
                  <TouchableOpacity 
                    style={styles.closeButton} 
                    onPress={() => setModalVisible(false)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.closeButtonText}>
                      Aceptar y Cerrar
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </SafeAreaView>
        </Modal>

        <ScrollView 
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: horizontalPadding }
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity 
            style={[
              styles.backButton,
              { marginBottom: verticalScale(10) }
            ]} 
            onPress={() => navigation.goBack()}
          >
            <Ionicons 
              name="arrow-back-outline" 
              size={moderateScale(24)} 
              color="#000" 
            />
          </TouchableOpacity>

          <Text style={[
            styles.title,
            { 
              fontSize: titleFontSize,
              marginBottom: verticalScale(20)
            }
          ]}>
            Ingresa tus datos
          </Text>

          <View style={[
            styles.inputContainer,
            { marginBottom: verticalScale(20) }
          ]}>
            {/* Campo de matrícula */}
            <TextInput
              style={[
                styles.input,
                { 
                  width: inputWidth,
                  fontSize: fontSize,
                  padding: moderateScale(12)
                }
              ]}
              placeholder="Número de matrícula"
              value={matricula}
              onChangeText={setMatricula}
              autoCapitalize="characters"
              textContentType="username"
              autoCorrect={false}
            />
            <View style={[
              styles.passwordContainer,
              { 
                width: inputWidth,
                paddingHorizontal: moderateScale(12)
              }
            ]}>
              <TextInput
                style={[
                  styles.inputPassword,
                  { 
                    fontSize: fontSize,
                    paddingVertical: moderateScale(12)
                  }
                ]}
                placeholder="Contraseña"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={moderateScale(22)}
                  color="#999"
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.loginButton,
              { 
                width: inputWidth,
                padding: moderateScale(15),
                marginTop: verticalScale(20)
              }
            ]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size={moderateScale(20)} />
            ) : (
              <Text style={[
                styles.loginText,
                { fontSize: fontSize }
              ]}>
                INGRESAR
              </Text>
            )}
          </TouchableOpacity>

          <View style={[
            styles.feedbackContainer,
            { marginTop: verticalScale(40) }
          ]}>
            <Text style={[
              styles.brand,
              { fontSize: brandFontSize }
            ]}>
              Maxnic
            </Text>
            <Text style={[
              styles.feedbackText,
              { 
                fontSize: moderateScale(14),
                marginVertical: verticalScale(10)
              }
            ]}>
              {hasRated 
                ? '¡Gracias por tomarte el tiempo de calificarme!' 
                : '¿Estás disfrutando de mi compañía en la app?'
              }
            </Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((starNumber) => (
                <TouchableOpacity
                  key={starNumber}
                  onPress={() => handleStarPress(starNumber)}
                  disabled={hasRated}
                  activeOpacity={0.7}
                  style={[
                    styles.starButton,
                    {
                      padding: moderateScale(4),
                      marginHorizontal: moderateScale(2)
                    }
                  ]}
                >
                  <Ionicons
                    name={starNumber <= rating ? "star" : "star-outline"}
                    size={moderateScale(28)}
                    color={hasRated ? "#FFD700" : "#00bfff"}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Indicador de rating seleccionado */}
            {rating > 0 && !hasRated && (
              <Text style={[
                styles.ratingPreview,
                {
                  fontSize: moderateScale(12),
                  marginTop: verticalScale(8),
                  color: '#00bfff'
                }
              ]}>
                {rating} estrella{rating !== 1 ? 's' : ''} seleccionada{rating !== 1 ? 's' : ''}
              </Text>
            )}

            {/* Confirmación después de calificar */}
            {hasRated && (
              <View style={[
                styles.confirmationContainer,
                { marginTop: verticalScale(8) }
              ]}>
                <Text style={[
                  styles.ratingConfirmation,
                  {
                    fontSize: moderateScale(12),
                    marginBottom: verticalScale(8),
                    color: '#28a745',
                    fontWeight: Platform.OS === 'ios' ? '500' : 'normal'
                  }
                ]}>
                  ✓ Tu calificación: {rating} estrella{rating !== 1 ? 's' : ''}
                </Text>
                
                {/* Botón para calificar de nuevo */}
                <TouchableOpacity
                  style={[
                    styles.resetButton,
                    {
                      paddingVertical: verticalScale(6),
                      paddingHorizontal: scale(12),
                      marginTop: verticalScale(5)
                    }
                  ]}
                  onPress={() => {
                    setRating(0);
                    setHasRated(false);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[
                    styles.resetButtonText,
                    { fontSize: moderateScale(10) }
                  ]}>
                    Cambiar calificación
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <Text style={[
            styles.footerText,
            { 
              fontSize: moderateScale(12),
              marginTop: verticalScale(30),
              marginBottom: verticalScale(20)
            }
          ]}>
            Al registrarte en Maxnic, aceptas nuestros{' '}
            <Text 
              style={styles.termsLink} 
              onPress={() => setModalVisible(true)}
            >
              Términos y Políticas de privacidad.
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  keyboardView: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20
  },
  backButton: { 
    alignSelf: 'flex-start'
  },
  title: { 
    textAlign: 'center', 
    color: '#999',
    fontWeight: Platform.OS === 'ios' ? '500' : 'normal'
  },
  inputContainer: { 
    gap: verticalScale(12),
    alignItems: 'center',
  },
  input: {
    backgroundColor: '#f0f0f0',
    borderRadius: moderateScale(10),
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
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: moderateScale(10),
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
  inputPassword: { 
    flex: 1
  },
  loginButton: {
    backgroundColor: '#132257',
    borderRadius: moderateScale(10),
    alignItems: 'center',
    alignSelf: 'center',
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
  loginText: { 
    color: '#fff', 
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold'
  },
  link: {
    color: '#00bfff',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  feedbackContainer: {
    alignItems: 'center',
  },
  brand: {
    fontWeight: Platform.OS === 'ios' ? '700' : 'bold',
    color: '#000',
  },
  feedbackText: {
    color: '#00bfff',
    textAlign: 'center',
  },
  stars: {
    flexDirection: 'row',
    gap: scale(6),
  },
  starButton: {
    borderRadius: moderateScale(20),
  },
  ratingPreview: {
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '500' : 'normal',
  },
  ratingConfirmation: {
    textAlign: 'center',
  },
  confirmationContainer: {
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: moderateScale(6),
    borderWidth: 1,
    borderColor: '#e0e0e0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  resetButtonText: {
    color: '#666',
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '400' : 'normal',
  },
  footerText: {
    textAlign: 'center',
    color: '#999',
    paddingHorizontal: scale(10)
  },
  termsLink: {
    textDecorationLine: 'underline',
    color: '#000',
  },
  
  // ESTILOS CORREGIDOS PARA EL MODAL EN APK
  modalSafeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 50, // Margen superior e inferior
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    overflow: 'hidden', // Importante para que el borderRadius funcione correctamente
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
      },
      android: {
        elevation: 25,
      },
    }),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  modalTitle: {
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    color: '#333',
    fontSize: 16,
    flex: 1,
    textAlign: 'center',
    marginRight: 24,
  },
  closeIconButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
  },
  modalScrollView: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalScrollContent: {
    padding: 20,
    paddingBottom: 30,
  },
  modalText: {
    color: '#333',
    textAlign: 'justify',
    lineHeight: 20,
    fontSize: 13,
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  closeButton: {
    backgroundColor: '#2E3870',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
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
  closeButtonText: {
    color: '#fff',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    fontSize: 14,
  },
});