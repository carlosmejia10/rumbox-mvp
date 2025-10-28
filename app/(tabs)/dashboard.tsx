import { useEffect, useState } from 'react';
import { SafeAreaView, Text, View } from 'react-native';
import { Button, Card } from '../../components/ui';
import { fetchVenues, upsertVenueStatus } from '../../lib/api/sb-queries';

export default function Dashboard() {
  const [venues, setVenues] = useState<any[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const statuses = ['Empty','Normal','Full','Very Full'] as const;

  useEffect(() => { fetchVenues().then(setVenues).catch(()=>{}); }, []);

  return (
    <SafeAreaView style={{ flex:1, padding:16 }}>
      <Text style={{ fontSize:22, fontWeight:'700', marginBottom:8 }}>Business Dashboard</Text>
      <Card>
        <Text style={{ fontWeight:'700', marginBottom:8 }}>Select your venue</Text>
        <View style={{ flexDirection:'row', flexWrap:'wrap', gap:8 }}>
          {venues.map(v => <Button key={v.id} variant={current===v.id?'primary':'secondary'} onPress={()=>setCurrent(v.id)}>{v.name}</Button>)}
        </View>
      </Card>
      {current && (
        <Card>
          <Text style={{ fontWeight:'700', marginBottom:8 }}>Update Capacity</Text>
          <View style={{ flexDirection:'row', flexWrap:'wrap', gap:8 }}>
            {statuses.map(s => <Button key={s} variant="secondary" onPress={()=>upsertVenueStatus(current, s)}>{s}</Button>)}
          </View>
        </Card>
      )}
    </SafeAreaView>
  );
}