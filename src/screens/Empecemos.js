import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  Platform,
  StatusBar 
} from 'react-native';
import { Image } from "expo-image";

// Obtener dimensiones de la pantalla
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Función para escalar basada en el ancho de pantalla
const scale = (size) => (screenWidth / 375) * size; // 375 es el ancho base (iPhone X)

// Función para escalar verticalmente
const verticalScale = (size) => (screenHeight / 812) * size; // 812 es la altura base (iPhone X)

// Función para escalar moderadamente (para fuentes principalmente)
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

export default function Empecemos({ navigation }) {
  const [displayText, setDisplayText] = useState('');
  const [pressedButton, setPressedButton] = useState(null);
  const fullText = "¡Hola! Yo soy Maxnic.";
  
  useEffect(() => {
    // Efecto de escritura
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < fullText.length) {
        setDisplayText(fullText.substring(0, i + 1));
        i++;
      } else {
        clearInterval(typingInterval);
      }
    }, 80); // Velocidad de escritura (ms por caracter)
    
    return () => clearInterval(typingInterval);
  }, []);
  
  return (
    <View style={styles.container}>
      {/* StatusBar para mejor control en diferentes dispositivos */}
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="transparent" 
        translucent={true} 
      />
      
      {/* GIF de fondo */}
      <Image
        source={require('../../assets/empecemos.gif')}
        style={styles.backgroundImage}
        contentFit="cover"
      />
      
      {/* Capa semitransparente para mejorar legibilidad */}
      <View style={styles.overlay} />
      
      {/* Contenido */}
      <View style={styles.dialogContainer}>
        <Text style={styles.speechBubble}>
          {displayText}
          {displayText === fullText ? '' : ''} {/* Cursor que desaparece al completar */}
        </Text>
      </View>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            {
              backgroundColor: pressedButton === 'continuar' ? '#09072E' : '#1A3077',
              borderWidth: pressedButton === 'continuar' ? 0 : 1,
              borderColor: pressedButton === 'continuar' ? '#09072E' : '#1A3077'
            }
          ]}
          onPressIn={() => setPressedButton('continuar')}
          onPressOut={() => setPressedButton(null)}
          onPress={() => navigation.navigate('Continuar')}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>CONTINUAR</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    paddingTop: Platform.OS === 'ios' ? 0 : StatusBar.currentHeight || 0,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0)',
    marginHorizontal: scale(20), // Márgenes responsivos
  },
  dialogContainer: {
    marginTop: verticalScale(120), // Margen superior responsivo
    backgroundColor: 'rgb(240, 240, 240)',
    padding: scale(15),
    borderRadius: scale(15),
    alignItems: 'center',
    maxWidth: screenWidth * 0.8, // 80% del ancho de pantalla
    minWidth: screenWidth * 0.6, // Mínimo 60% del ancho
    alignSelf: 'flex-end',
    marginRight: scale(20), // Margen derecho responsivo
    shadowColor: '#000',
    shadowOffset: { 
      width: 0, 
      height: Platform.OS === 'ios' ? scale(2) : scale(4) 
    },
    shadowOpacity: Platform.OS === 'ios' ? 0.2 : 0.3,
    shadowRadius: Platform.OS === 'ios' ? scale(3) : scale(5),
    elevation: Platform.OS === 'android' ? 8 : 0, // Sombra para Android
  },
  speechBubble: {
    fontSize: moderateScale(18), // Fuente responsiva
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    lineHeight: moderateScale(24), // Altura de línea responsiva
  },
  buttonContainer: {
    position: 'absolute',
    bottom: verticalScale(80), // Posición inferior responsiva
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: scale(20),
  },
  continueButton: {
    backgroundColor: '#1A3077',
    paddingVertical: verticalScale(15),
    paddingHorizontal: scale(15),
    borderRadius: scale(30),
    minWidth: screenWidth * 0.6, // Mínimo 60% del ancho de pantalla
    maxWidth: screenWidth * 0.8, // Máximo 80% del ancho de pantalla
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { 
      width: 0, 
      height: Platform.OS === 'ios' ? scale(2) : scale(4) 
    },
    shadowOpacity: Platform.OS === 'ios' ? 0.3 : 0.4,
    shadowRadius: Platform.OS === 'ios' ? scale(3) : scale(5),
    elevation: Platform.OS === 'android' ? 5 : 0, // Sombra para Android
  },
  continueButtonText: {
    fontSize: moderateScale(16), // Fuente responsiva
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: scale(1),
    textAlign: 'center',
  },
});