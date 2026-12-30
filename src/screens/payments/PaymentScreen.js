import React, { useState } from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import api from '../../services/api';
import { COLORS } from '../../constants/theme';

const OPERATORS = [{ id: 'orange', label: 'Orange Money', color: '#FF7900' }, { id: 'mtn', label: 'MTN MoMo', color: '#FFCC00' }];

/** Le téléphone demande le paiement ; seul le serveur peut le déclarer réussi. */
export default function PaymentScreen({ route }) {
  const { appointment } = route.params;
  const [operator, setOperator] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentId, setPaymentId] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function run(request) {
    setError('');
    setLoading(true);
    try {
      const { data } = await request();
      setPaymentId(data.paymentId);
      setStatus(data.status);
    } catch (err) {
      setError(err.response?.status === 404 ? 'Le paiement n’est pas encore activé sur le serveur. Aucun montant n’a été débité.' : err.response?.data?.message || 'Impossible de joindre le serveur de paiement. Vérifiez votre téléphone avant de réessayer.');
    } finally {
      setLoading(false);
    }
  }

  function pay() {
    const number = phone.replace(/\s/g, '').replace(/^(\+?237)/, '');
    if (!operator) return setError('Choisissez Orange Money ou MTN MoMo.');
    if (!/^6\d{8}$/.test(number)) return setError('Saisissez un numéro à 9 chiffres commençant par 6.');
    return run(() => api.post('/payments', { appointmentId: appointment.id, operator, phone: number }));
  }

  return (
    <Screen error={error} success={status === 'successful' ? 'Paiement confirmé. Votre consultation est validée.' : ''}>
      <Card>
        <Text style={styles.title}>Consultation avec {appointment.doctor_name}</Text>
        <Text style={styles.text}>{appointment.appointment_date} à {appointment.appointment_time}</Text>
        <Text style={styles.text}>Le montant s’affiche dans la demande de votre opérateur. Vérifiez-le avant de saisir votre code.</Text>
      </Card>
      {OPERATORS.map((o) => (
        <TouchableOpacity key={o.id} onPress={() => setOperator(o.id)} style={[styles.operator, operator === o.id && styles.selected]}>
          <Ionicons name="phone-portrait" size={24} color={o.color} />
          <Text style={styles.title}>{o.label}</Text>
        </TouchableOpacity>
      ))}
      <Input label="Numéro Mobile Money" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      {status === 'pending' ? (
        <>
          <Text style={styles.text}>Confirmez sur votre téléphone, puis vérifiez le paiement.</Text>
          <Button title="Vérifier le paiement" loading={loading} onPress={() => run(() => api.get(`/payments/${paymentId}`))} />
        </>
      ) : status !== 'successful' ? (
        <Button title="Payer" loading={loading} onPress={pay} />
      ) : null}
      {status === 'failed' ? <Text style={styles.text}>Le paiement a échoué. Vous pouvez réessayer.</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  text: { fontSize: 13, color: COLORS.textLight, marginVertical: 6 },
  operator: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, marginBottom: 12, borderRadius: 16, borderWidth: 2, borderColor: COLORS.border, backgroundColor: '#fff' },
  selected: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
});
