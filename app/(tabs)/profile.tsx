import { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, Text } from 'react-native';
import { Card } from '../../components/ui';
import { myReservations } from '../../lib/api/sb-queries';

export default function Profile() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { myReservations().then(setItems).catch(()=>{}); }, []);
  return (
    <SafeAreaView style={{ flex:1, padding:16 }}>
      <Text style={{ fontSize:22, fontWeight:'700', marginBottom:8 }}>My Reservations</Text>
      <ScrollView>
        {items.length === 0 ? <Text>No reservations yet</Text> : items.map((r) => (
          <Card key={r.id}>
            <Text style={{ fontWeight:'700' }}>{r.club_name}</Text>
            <Text>{r.ticket_type.toUpperCase()} × {r.tickets}</Text>
            <Text>Total: ${(r.total_amount*1000).toLocaleString()}</Text>
            <Text>{new Date(r.reservation_date).toLocaleString()}</Text>
            <Text>Status: {r.status}{r.checked_in ? ' • Checked-in' : ''}</Text>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}