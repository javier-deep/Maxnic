import { createStackNavigator } from '@react-navigation/stack';
import { Animated, Easing } from 'react-native';
import SplashScreen from '../screens/SplashScreen';
import Empecemos from '../screens/Empecemos';
import Continuar from '../screens/Continuar';
import Inicio from '../screens/Inicio';
import Datos from '../screens/Datos';
import Avatar from '../screens/Avatar';
import RegistroC from '../screens/RegistroC';
import Login from '../screens/Login';
import Cursos from '../screens/Cursos';
import Principal from '../screens/Principal';
import Perfil from '../screens/Perfil';

const Stack = createStackNavigator();
const opacityTransition = {
  gestureDirection: 'vertical',
  transitionSpec: {
    open: {
      animation: 'timing',
      config: {
        duration: 700,
        easing: Easing.out(Easing.poly(4)),
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 500,
        easing: Easing.in(Easing.poly(4)),
      },
    },
  },
  cardStyleInterpolator: ({ current }) => ({
    cardStyle: {
      opacity: current.progress,
    },
  }),
};

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        ...opacityTransition,
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Inicio" component={Inicio} />
      <Stack.Screen name="Empecemos" component={Empecemos} />
      <Stack.Screen name="Continuar" component={Continuar} />
      <Stack.Screen name="Datos" component={Datos} />
      <Stack.Screen name="Avatar" component={Avatar}/>
      <Stack.Screen name="RegistroC" component={RegistroC}/>
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Cursos" component={Cursos}/>
      <Stack.Screen name="Perfil" component={Perfil}/>
      <Stack.Screen name="Principal" component={Principal}/>
    </Stack.Navigator>
  );
}