import React, { useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { analyzeSymptoms } from '../../services/triageService';
import { hasRedFlag } from '../../utils/redFlags';
import { EMERGENCY_NUMBER } from '../../constants/config';
import { COLORS } from '../../constants/theme';

const HELLO = { role: 'assistant', content: 'Bonjour 👋 Je suis l’assistant IA de médecine générale de MedCare. Je ne remplace pas un médecin. Qu’est-ce qui vous amène ?' };

export default function AiChatScreen({ navigation }) {
  const [messages, setMessages] = useState([HELLO]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const list = useRef(null);

  async function send() {
    const content = text.trim();
    if (!content || typing) return;
    const history = [...messages, { role: 'user', content }];
    setMessages(history);
    setText('');
    if (hasRedFlag(content)) setUrgent(true);
    setTyping(true);
    let reply;
    try {
      try {
        const { data } = await api.post('/ai/chat', { messages: history.slice(1) }, { timeout: 45000 });
        reply = data.reply;
        if (data.emergency) setUrgent(true);
      } catch (err) {
        if (err.response?.status !== 404) throw err;
        const symptoms = history.filter((m) => m.role === 'user').map((m) => m.content).join('. ');
        const data = await analyzeSymptoms({ symptoms });
        reply = [data.summary, data.advice, data.specialty && `Spécialité conseillée : ${data.specialty}`].filter(Boolean).join('\n\n');
        if (data.emergency || data.urgency === 'emergency') setUrgent(true);
      }
    } catch {
      reply = 'Je ne parviens pas à répondre pour le moment. Si vos symptômes vous inquiètent, consultez un médecin sans attendre.';
    }
    setMessages([...history, { role: 'assistant', content: reply }]);
    setTyping(false);
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      {urgent ? (
        <TouchableOpacity style={styles.urgent} onPress={() => Linking.openURL(`tel:${EMERGENCY_NUMBER}`)}>
          <Text style={styles.urgentText}>Signes d’urgence possibles : appelez le {EMERGENCY_NUMBER} ou allez aux urgences.</Text>
        </TouchableOpacity>
      ) : null}
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: 16 }}
        onContentSizeChange={() => list.current?.scrollToEnd()}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' && styles.mine]}>
            <Text style={[styles.text, item.role === 'user' && { color: '#fff' }]}>{item.content}</Text>
          </View>
        )}
        ListFooterComponent={typing ? <Text style={styles.typing}>L’assistant écrit…</Text> : null}
      />
      <TouchableOpacity onPress={() => navigation.navigate('TriageForm')}>
        <Text style={styles.link}>Trouver un médecin et prendre rendez-vous</Text>
      </TouchableOpacity>
      <View style={styles.composer}>
        <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="Écrivez votre message…" multiline />
        <TouchableOpacity accessibilityLabel="Envoyer" onPress={send} style={styles.send}>
          <Ionicons name="send" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  urgent: { backgroundColor: COLORS.dangerBg, padding: 12 },
  urgentText: { color: COLORS.danger, fontWeight: '800', fontSize: 13 },
  bubble: { alignSelf: 'flex-start', maxWidth: '84%', backgroundColor: '#fff', borderRadius: 18, padding: 13, marginBottom: 10 },
  mine: { alignSelf: 'flex-end', backgroundColor: COLORS.primary },
  text: { color: COLORS.text, fontSize: 14, lineHeight: 20 },
  typing: { color: COLORS.textLight, fontSize: 12 },
  link: { color: COLORS.primary, textAlign: 'center', fontWeight: '700', padding: 8 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10, backgroundColor: '#fff' },
  input: { flex: 1, maxHeight: 110, backgroundColor: COLORS.bg, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 11, color: COLORS.text },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
});
