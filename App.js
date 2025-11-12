import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, TextInput, Button, FlatList, Image, Alert, ActivityIndicator } from 'react-native';
import { auth } from './src/firebaseConfig';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';

// All functionality is implemented in this single file per request.

// Sample dataset of heroes (since user asked no token). We'll expand this into many
// items so the list feels populated without external API calls.
const SAMPLE_HEROES = [
  { id: 1, name: 'Superman', biography: { 'full-name': 'Clark Kent' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Superman' }, powerstats: { intelligence: 94, strength: 100, speed: 100 } },
  { id: 2, name: 'Batman', biography: { 'full-name': 'Bruce Wayne' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Batman' }, powerstats: { intelligence: 100, strength: 26, speed: 29 } },
  { id: 3, name: 'Wonder Woman', biography: { 'full-name': 'Diana Prince' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Wonder+Woman' }, powerstats: { intelligence: 88, strength: 100, speed: 79 } },
  { id: 4, name: 'Spider-Man', biography: { 'full-name': 'Peter Parker' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Spidey' }, powerstats: { intelligence: 90, strength: 55, speed: 67 } },
  { id: 5, name: 'Iron Man', biography: { 'full-name': 'Tony Stark' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Iron+Man' }, powerstats: { intelligence: 100, strength: 85, speed: 58 } },
  { id: 6, name: 'Hulk', biography: { 'full-name': 'Bruce Banner' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Hulk' }, powerstats: { intelligence: 88, strength: 100, speed: 63 } },
  { id: 7, name: 'Thor', biography: { 'full-name': 'Thor Odinson' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Thor' }, powerstats: { intelligence: 69, strength: 100, speed: 83 } },
  { id: 8, name: 'Flash', biography: { 'full-name': 'Barry Allen' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Flash' }, powerstats: { intelligence: 88, strength: 10, speed: 100 } },
  { id: 9, name: 'Green Lantern', biography: { 'full-name': 'Hal Jordan' }, image: { url: 'https://via.placeholder.com/100x100.png?text=GL' }, powerstats: { intelligence: 80, strength: 90, speed: 80 } },
  { id: 10, name: 'Aquaman', biography: { 'full-name': 'Arthur Curry' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Aquaman' }, powerstats: { intelligence: 81, strength: 85, speed: 79 } },
  { id: 11, name: 'Captain America', biography: { 'full-name': 'Steve Rogers' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Cap' }, powerstats: { intelligence: 69, strength: 19, speed: 38 } },
  { id: 12, name: 'Wolverine', biography: { 'full-name': 'Logan' }, image: { url: 'https://via.placeholder.com/100x100.png?text=Wolverine' }, powerstats: { intelligence: 63, strength: 50, speed: 42 } }
];

// Generate an expanded list by cloning sample heroes and varying names/stats slightly.
function generateMany(base, count = 300) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const src = base[i % base.length];
    const idx = i + 1;
    // Slightly vary powerstats to feel different
    const variance = (i % 7) - 3; // -3..3
    const powerstats = {
      intelligence: Math.max(1, Math.min(100, src.powerstats.intelligence + variance * 2)),
      strength: Math.max(1, Math.min(100, src.powerstats.strength + variance * 3)),
      speed: Math.max(1, Math.min(100, src.powerstats.speed + variance * 2)),
    };
    out.push({
      id: 1000 + idx,
      name: `${src.name} ${idx}`,
      biography: { 'full-name': `${src.biography['full-name']} ${idx}` },
      image: { url: src.image.url.replace('100x100', '200x200') },
      powerstats,
    });
  }
  return out;
}

const EXPANDED_HEROES = generateMany(SAMPLE_HEROES, 300);

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('list'); // 'list' | 'original' | 'profile'
  const [showAuth, setShowAuth] = useState('login'); // 'login' | 'register'

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser({ uid: user.uid, email: user.email });
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsub();
  }, []);

  const handleLogin = (user) => {
    // `onAuthStateChanged` will update currentUser, but keep this helper for compatibility
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
    } catch (e) {
      Alert.alert('Error', 'No se pudo cerrar sesión');
    }
  };

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.container}>
        {showAuth === 'login' ? (
          <LoginForm onLogin={handleLogin} onSwitch={() => setShowAuth('register')} />
        ) : (
          <RegisterForm onRegister={handleLogin} onSwitch={() => setShowAuth('login')} />
        )}
        <StatusBar style="auto" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Superheroes App - Hola {currentUser?.email}</Text>
      </View>
      <View style={styles.content}>
        {view === 'list' && <ListScreen />}
        {view === 'original' && <OriginalScreen />}
        {view === 'profile' && <ProfileScreen user={currentUser} onLogout={handleLogout} />}
      </View>
      <InlineBottomMenu active={view} onChange={setView} />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6200ee',
  },
  headerText: {
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
});

// --- Inline components implemented in this file ---

function InlineBottomMenu({ active, onChange }) {
  return (
    <View style={menuStyles.container}>
      <TouchableOpacity style={menuStyles.item} onPress={() => onChange('list')}>
        <Text style={active === 'list' ? menuStyles.activeText : menuStyles.text}>🧾 Lista</Text>
      </TouchableOpacity>
      <TouchableOpacity style={menuStyles.item} onPress={() => onChange('original')}>
        <Text style={active === 'original' ? menuStyles.activeText : menuStyles.text}>⚔️ Duelo</Text>
      </TouchableOpacity>
      <TouchableOpacity style={menuStyles.item} onPress={() => onChange('profile')}>
        <Text style={active === 'profile' ? menuStyles.activeText : menuStyles.text}>👤 Perfil</Text>
      </TouchableOpacity>
    </View>
  );
}

const menuStyles = StyleSheet.create({
  container: { height: 60, flexDirection: 'row', borderTopWidth: 1, borderColor: '#ddd' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { color: '#444' },
  activeText: { color: '#6200ee', fontWeight: '700' }
});

function RegisterForm({ onRegister, onSwitch }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    if (!email || !password) return Alert.alert('Error', 'Ingrese correo y contraseña');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const u = userCredential.user;
      onRegister({ uid: u.uid, email: u.email });
    } catch (e) {
      Alert.alert('Error', e.message || 'No se pudo registrar');
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, justifyContent: 'center' }}>
      <Text style={{ fontSize: 24, marginBottom: 12, textAlign: 'center' }}>Registro</Text>
      <TextInput placeholder="Correo" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" style={inputStyles.input} />
      <TextInput placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry style={inputStyles.input} />
      <Button title="Registrarme" onPress={handleRegister} />
      <View style={{ height: 12 }} />
      <Button title="Ir a Login" onPress={onSwitch} />
    </View>
  );
}

function LoginForm({ onLogin, onSwitch }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const u = userCredential.user;
      onLogin({ uid: u.uid, email: u.email });
    } catch (e) {
      Alert.alert('Error', e.message || 'Credenciales inválidas');
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, justifyContent: 'center' }}>
      <Text style={{ fontSize: 24, marginBottom: 12, textAlign: 'center' }}>Login</Text>
      <TextInput placeholder="Correo" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" style={inputStyles.input} />
      <TextInput placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry style={inputStyles.input} />
      <Button title="Entrar" onPress={handleLogin} />
      <View style={{ height: 12 }} />
      <Button title="Crear cuenta" onPress={onSwitch} />
    </View>
  );
}

const inputStyles = StyleSheet.create({
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 8, borderRadius: 6 }
});

function ListScreen() {
  // Show the expanded heroes list (locally generated)
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [data, setData] = useState(EXPANDED_HEROES);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // simple client-side filter
    if (!query) return setData(EXPANDED_HEROES);
    const q = query.toLowerCase();
    setData(EXPANDED_HEROES.filter(h => h.name.toLowerCase().includes(q) || (h.biography && h.biography['full-name'].toLowerCase().includes(q))));
  }, [query]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setData(EXPANDED_HEROES);
      setRefreshing(false);
    }, 600);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={listHeaderStyles.container}>
        <Text style={listHeaderStyles.title}>Héroes</Text>
        <Text style={listHeaderStyles.subtitle}>Explora una lista generada localmente</Text>
        <TextInput placeholder="Buscar por nombre..." value={query} onChangeText={setQuery} style={listHeaderStyles.search} />
      </View>
      {loading && <ActivityIndicator style={{ margin: 8 }} />}
      <FlatList
        data={data}
        keyExtractor={(item) => String(item.id)}
        initialNumToRender={12}
        maxToRenderPerBatch={20}
        onRefresh={onRefresh}
        refreshing={refreshing}
        renderItem={({ item }) => (
          <View style={cardStyles.card}>
            {item.image && item.image.url ? <Image source={{ uri: item.image.url }} style={cardStyles.image} /> : null}
            <View style={{ flex: 1, paddingLeft: 12 }}>
              <Text style={cardStyles.name}>{item.name}</Text>
              <Text style={cardStyles.sub}>{item.biography && item.biography['full-name']}</Text>
              <View style={cardStyles.stats}>
                <Text style={cardStyles.stat}>💡 {item.powerstats.intelligence}</Text>
                <Text style={cardStyles.stat}>💪 {item.powerstats.strength}</Text>
                <Text style={cardStyles.stat}>⚡ {item.powerstats.speed}</Text>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const listStyles = StyleSheet.create({
  row: { flexDirection: 'row', padding: 10, borderBottomWidth: 1, borderColor: '#eee', alignItems: 'center' },
  thumb: { width: 64, height: 64, marginRight: 10, borderRadius: 6 },
  name: { fontWeight: '700' },
  sub: { color: '#555' }
});

const listHeaderStyles = StyleSheet.create({
  container: { padding: 12, backgroundColor: '#f6f7fb' },
  title: { fontSize: 22, fontWeight: '800', color: '#222' },
  subtitle: { color: '#666', marginBottom: 8 },
  search: { borderWidth: 1, borderColor: '#ddd', padding: 8, borderRadius: 8, backgroundColor: '#fff' }
});

const cardStyles = StyleSheet.create({
  card: { flexDirection: 'row', padding: 12, marginHorizontal: 12, marginVertical: 6, backgroundColor: '#fff', borderRadius: 10, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  image: { width: 80, height: 80, borderRadius: 8 },
  name: { fontWeight: '800', fontSize: 16, color: '#111' },
  sub: { color: '#666', marginTop: 4 },
  stats: { flexDirection: 'row', marginTop: 8 },
  stat: { marginRight: 12, color: '#444', fontWeight: '700' }
});

function OriginalScreen() {
  const [loading, setLoading] = useState(false);
  const [pair, setPair] = useState(null);

  const pickTwo = () => {
    const a = Math.floor(Math.random() * SAMPLE_HEROES.length);
    let b = Math.floor(Math.random() * SAMPLE_HEROES.length);
    while (b === a) b = Math.floor(Math.random() * SAMPLE_HEROES.length);
    return [SAMPLE_HEROES[a], SAMPLE_HEROES[b]];
  };

  const fetchPair = async () => {
    setLoading(true);
    setTimeout(() => {
      const [a, b] = pickTwo();
      setPair({ a, b });
      setLoading(false);
    }, 400);
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 8 }}>Duelo aleatorio de héroes</Text>
      <Text style={{ marginBottom: 8 }}>Genera dos héroes aleatorios y compara sus powerstats.</Text>
      <Button title="Generar duelo" onPress={fetchPair} />
      {loading && <ActivityIndicator style={{ marginTop: 8 }} />}
      {pair && (
        <View style={{ marginTop: 12 }}>
          <View style={origStyles.card}>
            {pair.a.image && <Image source={{ uri: pair.a.image.url }} style={origStyles.image} />}
            <Text style={origStyles.heroName}>{pair.a.name}</Text>
            <Text>Inteligencia: {pair.a.powerstats.intelligence}</Text>
            <Text>Fuerza: {pair.a.powerstats.strength}</Text>
            <Text>Velocidad: {pair.a.powerstats.speed}</Text>
          </View>

          <View style={origStyles.vs}><Text style={{ fontWeight: '700' }}>VS</Text></View>

          <View style={origStyles.card}>
            {pair.b.image && <Image source={{ uri: pair.b.image.url }} style={origStyles.image} />}
            <Text style={origStyles.heroName}>{pair.b.name}</Text>
            <Text>Inteligencia: {pair.b.powerstats.intelligence}</Text>
            <Text>Fuerza: {pair.b.powerstats.strength}</Text>
            <Text>Velocidad: {pair.b.powerstats.speed}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const origStyles = StyleSheet.create({
  card: { padding: 12, borderWidth: 1, borderColor: '#eee', borderRadius: 8, marginBottom: 8, alignItems: 'center' },
  image: { width: 120, height: 120, borderRadius: 8, marginBottom: 8 },
  heroName: { fontWeight: '700', marginBottom: 6 },
  vs: { alignItems: 'center', marginVertical: 6 }
});

function ProfileScreen({ user, onLogout }) {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: '700', marginBottom: 12 }}>Perfil</Text>
      <Text>Correo: {user?.email}</Text>
      <View style={{ height: 12 }} />
      <Text style={{ color: '#555' }}>Sesión gestionada por Firebase Auth.</Text>
      <View style={{ height: 16 }} />
      <Button title="Cerrar sesión" color="#d00" onPress={onLogout} />
    </View>
  );
}
