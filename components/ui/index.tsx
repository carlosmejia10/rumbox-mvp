import React from 'react';
import { Text, TouchableOpacity, View, ViewProps } from 'react-native';

export const Card = ({ children, style }: ViewProps & { children?: any }) => (
  <View style={[{ backgroundColor:'#fff', borderRadius:16, padding:16, marginVertical:8, shadowColor:'#000', shadowOpacity:0.06, shadowRadius:8, elevation:2 }, style]}>
    {children}
  </View>
);

export const Button = ({ children, onPress, variant='primary', disabled=false }: { children: React.ReactNode; onPress:()=>void; variant?: 'primary'|'secondary'; disabled?: boolean }) => (
  <TouchableOpacity onPress={onPress} disabled={disabled}
    style={{ backgroundColor: disabled ? '#bbb' : variant==='primary' ? '#111827' : '#e5e7eb', padding:12, borderRadius:12, marginVertical:6 }}>
    <Text style={{ color: variant==='primary' ? '#fff' : '#111827', textAlign:'center', fontWeight:'600' }}>{children}</Text>
  </TouchableOpacity>
);