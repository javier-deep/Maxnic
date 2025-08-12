import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  Platform,
  StatusBar 
} from 'react-native';
import { Image } from 'expo-image';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Función para escalar responsivamente
const scale = (size) => (screenWidth / 375) * size; // Base: iPhone X width
const verticalScale = (size) => (screenHeight / 812) * size; // Base: iPhone X height
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

export default function Inicio({ navigation }) {
  const insets = useSafeAreaInsets();
  
  // Detectar si es tablet
  const isTablet = screenWidth >= 768;
  
  // Calcular dimensiones responsivas
  const horizontalMargin = isTablet ? scale(80) : scale(40);
  const buttonMaxWidth = isTablet ? 350 : Math.min(screenWidth * 0.8, 300);
  const buttonHeight = moderateScale(50);
  const fontSize = moderateScale(16);
  const [pressedButton, setPressedButton] = useState(null);

  
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Status Bar */}
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="transparent" 
        translucent={true} 
      />
      
      {/* Contenedor del GIF de fondo con márgenes laterales */}
      <View style={[
        styles.backgroundContainer,
        { 
          left: horizontalMargin,
          right: horizontalMargin 
        }
      ]}>
        <Image 
          source={require('../../assets/inicio.gif')}
          style={styles.backgroundImage}
          contentFit="cover"
        />
      </View>
      
      {/* Capa semitransparente con los mismos márgenes */}
      <View style={[
        styles.overlay,
        { 
          left: horizontalMargin,
          right: horizontalMargin 
        }
      ]} />
      
      {/* Contenido principal */}
      <View style={[
        styles.content,
        { 
          paddingHorizontal: horizontalMargin,
          paddingBottom: insets.bottom + verticalScale(20)
        }
      ]}>
        <View style={styles.spacer} />
        
        <View style={[
          styles.buttonContainer,
          { marginBottom: verticalScale(80) }
        ]}>
         <TouchableOpacity             
  style={[               
    styles.button,               
    {                  
      maxWidth: buttonMaxWidth,                 
      height: buttonHeight,
      backgroundColor: pressedButton === 'empecemos' ? '#09072E' : '#1A3077', // Color base transparente
      borderWidth: pressedButton === 'empecemos' ? 0 : 2,
      borderColor: pressedButton === 'empecemos' ? '#09072E' : '#1A3077'
    }             
  ]}             
  onPressIn={() => setPressedButton('empecemos')}
  onPressOut={() => setPressedButton(null)}
  onPress={() => navigation.navigate('Empecemos')}             
  activeOpacity={0.8}           
>             
  <Text style={[styles.buttonText, { fontSize }]}>               
    EMPECEMOS             
  </Text>           
</TouchableOpacity>                      

<TouchableOpacity              
  style={[               
    styles.button,               
    {                  
      maxWidth: buttonMaxWidth,                 
      height: buttonHeight,
      backgroundColor: pressedButton === 'login' ? '#09072E' : '#1A3077', // Color base transparente
      borderWidth: pressedButton === 'login' ? 0 : 2,
      borderColor: pressedButton === 'login' ? '#09072E' : '#1A3077'
    }             
  ]}             
  onPressIn={() => setPressedButton('login')}
  onPressOut={() => setPressedButton(null)}
  onPress={() => navigation.navigate('Login')}             
  activeOpacity={0.8}           
>             
  <Text style={[styles.buttonText, { fontSize }]}>               
    YA TENGO UNA CUENTA             
  </Text>           
</TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#fff',
  },
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    overflow: 'hidden',
    borderRadius: Platform.OS === 'ios' ? 12 : 8,
  },
  backgroundImage: {
    width: '100%',
    height: '85%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0)',
    borderRadius: Platform.OS === 'ios' ? 12 : 8,
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  spacer: {
    flex: 1,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    gap: verticalScale(15),
  },
   button: {
    width: '100%',
    backgroundColor: '#1A3077', // Color base transparente
    borderRadius: moderateScale(25),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1A3077',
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
  buttonText: {
    color: '#fff',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold',
    textAlign: 'center',
  },
});