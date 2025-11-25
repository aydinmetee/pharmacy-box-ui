import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, TextInput, Button, Card } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { loginUser, registerUser } from '../services/api';

export const LoginScreen = () => {
  const { login } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true); // Giriş mi Kayıt mı?
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!username || !password) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    setLoading(true);
    try {
      let response;
      if (isLoginMode) {
        response = await loginUser({ username, password });
      } else {
        response = await registerUser({ username, password });
      }

      if (response.token) {
        await login(response.token);
      }
    } catch (error) {
      Alert.alert("Hata", "İşlem başarısız. Bilgilerinizi kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title={isLoginMode ? "Giriş Yap" : "Kayıt Ol"} subtitle="Ecza Dolabım" />
        <Card.Content>
          <TextInput
            label="Kullanıcı Adı"
            value={username}
            onChangeText={setUsername}
            mode="outlined"
            style={styles.input}
            autoCapitalize="none"
          />
          <TextInput
            label="Şifre"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry
            style={styles.input}
          />
          
          <Button 
            mode="contained" 
            onPress={handleAuth} 
            loading={loading} 
            style={styles.button}
          >
            {isLoginMode ? "Giriş Yap" : "Kayıt Ol"}
          </Button>

          <Button 
            mode="text" 
            onPress={() => setIsLoginMode(!isLoginMode)} 
            style={{ marginTop: 10 }}
          >
            {isLoginMode ? "Hesabın yok mu? Kayıt Ol" : "Zaten üye misin? Giriş Yap"}
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  card: { padding: 10 },
  input: { marginBottom: 15 },
  button: { marginTop: 10, padding: 5 }
});