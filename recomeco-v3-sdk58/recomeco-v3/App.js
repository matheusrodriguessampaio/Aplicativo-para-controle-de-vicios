import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  SafeAreaView, View, Text, TouchableOpacity, ScrollView, TextInput,
  StatusBar, Alert, KeyboardAvoidingView, Platform, Linking, Switch, Animated, Easing
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { C } from './src/theme';
import { categories, generalTips, categoryGuides, dailyPrompts, achievements } from './src/data';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

const STORAGE_KEY = '@recomeco:data:v2';
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
const shiftDay = (key, amount) => {
  const d = new Date(`${key}T12:00:00`);
  d.setDate(d.getDate() + amount);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
const dayDiff = (a, b) => Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / 86400000);
const initialData = {
  setup: false, name: '', category: 'redes', customHabit: '',
  goal: 'Reduzir aos poucos', targetDays: 7, startDate: todayKey(),
  checkins: [], diary: [], pauseCount: 0, pauseNotes: [],
  notificationEnabled: false, trustedName: '', trustedPhone: '',
  reminderHour: 20, reminderMinute: 0
};

function Button({ title, onPress, secondary=false, danger=false, style={}, disabled=false }) {
  return <TouchableOpacity activeOpacity={0.82} onPress={onPress} disabled={disabled}
    style={[{ backgroundColor: danger ? '#482B2A' : secondary ? C.surface2 : C.primary, paddingVertical:14, paddingHorizontal:16, borderRadius:15, alignItems:'center', opacity:disabled?0.45:1 },style]}>
    <Text style={{ color: danger ? C.danger : secondary ? C.text : '#172014', fontSize:14, fontWeight:'900' }}>{title}</Text>
  </TouchableOpacity>;
}
function Card({ children, style={} }) {
  return <View style={[{ backgroundColor:C.surface, borderRadius:20, padding:16, borderWidth:1, borderColor:C.border, marginBottom:13 },style]}>{children}</View>;
}
function Label({ children, style={} }) {
  return <Text style={[{ color:C.muted, fontSize:11, fontWeight:'900', letterSpacing:1, marginBottom:9 },style]}>{children}</Text>;
}
function Heading({ title, subtitle }) {
  return <View style={{ marginBottom:20 }}>
    <Text style={{ color:C.text, fontSize:27, fontWeight:'900', letterSpacing:-0.5 }}>{title}</Text>
    {!!subtitle && <Text style={{ color:C.muted, fontSize:13, lineHeight:20, marginTop:6 }}>{subtitle}</Text>}
  </View>;
}
function Tab({ icon, label, active, onPress }) {
  return <TouchableOpacity onPress={onPress} style={{ flex:1, alignItems:'center', paddingVertical:9 }}>
    <Text style={{ color:active?C.primary:C.subtle, fontSize:19 }}>{icon}</Text>
    <Text style={{ color:active?C.primary:C.subtle, fontSize:9, fontWeight:'900', marginTop:3 }}>{label}</Text>
  </TouchableOpacity>;
}
const inputStyle = { backgroundColor:C.surface2, borderWidth:1, borderColor:C.border, borderRadius:13, color:C.text, paddingHorizontal:13, paddingVertical:12, fontSize:14 };
const choiceStyle = { flexDirection:'row', alignItems:'center', borderWidth:1, borderRadius:14, padding:12, marginTop:7 };

export default function App() {
  const [data,setData] = useState(initialData);
  const [loaded,setLoaded] = useState(false);
  const [tab,setTab] = useState('home');
  const [userName,setUserName] = useState('');
  const [selectedCategory,setSelectedCategory] = useState('redes');
  const [customName,setCustomName] = useState('');
  const [goal,setGoal] = useState('Reduzir aos poucos');
  const [targetDays,setTargetDays] = useState(7);
  const [diaryText,setDiaryText] = useState('');
  const [diaryMood,setDiaryMood] = useState('🙂');
  const [pauseVisible,setPauseVisible] = useState(false);
  const [pauseText,setPauseText] = useState('');
  const [trustedName,setTrustedName] = useState('');
  const [trustedPhone,setTrustedPhone] = useState('');
  const [reminderHour,setReminderHour] = useState('20');
  const [reminderMinute,setReminderMinute] = useState('00');
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const screenTranslate = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    screenOpacity.setValue(0);
    screenTranslate.setValue(10);
    Animated.parallel([
      Animated.timing(screenOpacity, { toValue:1, duration:220, easing:Easing.out(Easing.ease), useNativeDriver:true }),
      Animated.timing(screenTranslate, { toValue:0, duration:260, easing:Easing.out(Easing.cubic), useNativeDriver:true })
    ]).start();
  }, [tab, screenOpacity, screenTranslate]);


  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setData({ ...initialData, ...JSON.parse(raw) });
      } catch (e) {
        Alert.alert('Não foi possível carregar', 'Os dados locais não puderam ser lidos. Você pode continuar e criar novos registros.');
      } finally { setLoaded(true); }
    })();
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data,loaded]);

  useEffect(() => {
    setTrustedName(data.trustedName || '');
    setTrustedPhone(data.trustedPhone || '');
    setReminderHour(String(data.reminderHour ?? 20).padStart(2,'0'));
    setReminderMinute(String(data.reminderMinute ?? 0).padStart(2,'0'));
  }, [loaded]);

  const update = patch => setData(prev => ({...prev,...patch}));
  const today = todayKey();
  const checkedToday = data.checkins.includes(today);
  const category = categories.find(c => c.id === data.category) || categories[0];
  const habitName = data.category === 'outro' ? (data.customHabit || 'Meu hábito') : category.label;

  const currentStreak = useMemo(() => {
    let cursor = checkedToday ? today : shiftDay(today,-1), count=0;
    while (data.checkins.includes(cursor)) { count++; cursor=shiftDay(cursor,-1); }
    return count;
  },[data.checkins,checkedToday,today]);

  const bestStreak = useMemo(() => {
    const sorted=[...data.checkins].sort(); let best=0,run=0,prev=null;
    sorted.forEach(day => { run = prev && dayDiff(prev,day)===1 ? run+1 : 1; best=Math.max(best,run); prev=day; });
    return best;
  },[data.checkins]);

  const daysOnJourney = Math.max(1,dayDiff(data.startDate,today)+1);
  const goalProgress = Math.min(100,Math.round((currentStreak/data.targetDays)*100));
  useEffect(() => {
    Animated.timing(progressAnim, { toValue:goalProgress, duration:650, easing:Easing.out(Easing.cubic), useNativeDriver:false }).start();
  }, [goalProgress, progressAnim]);
  const unlocked = achievements.filter(a => a.test({checkins:data.checkins.length,streak:bestStreak,pauses:data.pauseCount,diary:data.diary.length}));
  const guide = categoryGuides[data.category] || categoryGuides.outro;

  const finishSetup = () => {
    if (selectedCategory==='outro' && !customName.trim()) return Alert.alert('Só falta um detalhe','Dê um nome ao hábito que deseja trabalhar.');
    update({setup:true,name:userName.trim(),category:selectedCategory,customHabit:customName.trim(),goal,targetDays,startDate:today});
  };

  const checkin = () => {
    if (checkedToday) return;
    update({checkins:[...data.checkins,today]});
  };

  const saveDiary = () => {
    if (!diaryText.trim()) return;
    update({diary:[{id:String(Date.now()),date:today,mood:diaryMood,text:diaryText.trim()},...data.diary]});
    setDiaryText('');
    Alert.alert('Registro salvo','Obrigado por reservar esse momento para você.');
  };

  const beginPause = () => {
    update({pauseCount:data.pauseCount+1});
    setPauseText('');
    setPauseVisible(true);
  };
  const finishPause = () => {
    if (pauseText.trim()) update({pauseNotes:[{id:String(Date.now()),date:today,text:pauseText.trim()},...data.pauseNotes]});
    setPauseVisible(false);
  };

  const enableReminder = async () => {
    const h = Math.min(23,Math.max(0,parseInt(reminderHour || '20',10)));
    const m = Math.min(59,Math.max(0,parseInt(reminderMinute || '0',10)));
    try {
      const permission = await Notifications.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária','Ative as notificações do Recomeço nos Ajustes do iPhone para receber lembretes.');
        update({notificationEnabled:false});
        return;
      }
      await Notifications.cancelAllScheduledNotificationsAsync();
      await Notifications.scheduleNotificationAsync({
        content:{title:'Seu momento de cuidado 🌱',body:'Como você está hoje? Um pequeno check-in já é um passo.',sound:false},
        trigger:{type:Notifications.SchedulableTriggerInputTypes.DAILY,hour:h,minute:m}
      });
      update({notificationEnabled:true,reminderHour:h,reminderMinute:m});
      Alert.alert('Lembrete ativado',`Você receberá um lembrete diário por volta de ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}.`);
    } catch (e) {
      Alert.alert('Não foi possível ativar','Confira as permissões de notificação e tente novamente.');
    }
  };
  const disableReminder = async () => {
    try { await Notifications.cancelAllScheduledNotificationsAsync(); } catch(e) {}
    update({notificationEnabled:false});
  };

  const openPhone = async number => {
    const url=`tel:${number}`;
    try { await Linking.openURL(url); } catch(e) { Alert.alert('Não foi possível abrir o telefone',`Ligue para ${number} pelo aplicativo Telefone.`); }
  };
  const saveSupportContact = () => {
    update({trustedName:trustedName.trim(),trustedPhone:trustedPhone.trim()});
    Alert.alert('Contato salvo','Seu contato de confiança foi salvo apenas neste aparelho.');
  };
  const resetAll = () => Alert.alert('Apagar todos os dados?', 'Esta ação remove os registros salvos neste aparelho.', [
    {text:'Cancelar',style:'cancel'},
    {text:'Apagar',style:'destructive',onPress:async()=>{await Notifications.cancelAllScheduledNotificationsAsync().catch(()=>{});await AsyncStorage.removeItem(STORAGE_KEY);setData(initialData);setTab('home');}}
  ]);

  if (!loaded) return <SafeAreaView style={{flex:1,backgroundColor:C.bg,alignItems:'center',justifyContent:'center'}}><StatusBar barStyle="light-content"/><Text style={{color:C.primary,fontWeight:'900',letterSpacing:3}}>RECOMEÇO</Text><Text style={{color:C.muted,marginTop:8,fontSize:12}}>Preparando seu espaço...</Text></SafeAreaView>;

  if (!data.setup) return <SafeAreaView style={{flex:1,backgroundColor:C.bg}}>
    <StatusBar barStyle="light-content"/>
    <ScrollView contentContainerStyle={{padding:22,paddingTop:38,paddingBottom:45}}>
      <Text style={{color:C.primary,fontWeight:'900',letterSpacing:3}}>RECOMEÇO · V3</Text>
      <Text style={{color:C.text,fontSize:36,fontWeight:'900',lineHeight:42,marginTop:20}}>Sua mudança começa com um passo.</Text>
      <Text style={{color:C.muted,fontSize:14,lineHeight:22,marginTop:10,marginBottom:22}}>Um espaço para entender hábitos, acompanhar pequenas conquistas e encontrar apoio sem culpa.</Text>
      <Card>
        <Label>Como podemos te chamar? (opcional)</Label>
        <TextInput value={userName} onChangeText={setUserName} placeholder="Seu nome" placeholderTextColor={C.subtle} style={inputStyle}/>
        <Label style={{marginTop:18}}>Qual hábito você quer trabalhar?</Label>
        {categories.map(c=><TouchableOpacity key={c.id} onPress={()=>setSelectedCategory(c.id)} style={[choiceStyle,{borderColor:selectedCategory===c.id?C.primary:C.border,backgroundColor:selectedCategory===c.id?'#273723':C.surface2}]}>
          <Text style={{fontSize:21,marginRight:11}}>{c.icon}</Text><View style={{flex:1}}><Text style={{color:C.text,fontWeight:'800'}}>{c.label}</Text><Text style={{color:C.muted,fontSize:11,marginTop:2}}>{c.detail}</Text></View><Text style={{color:C.primary}}>{selectedCategory===c.id?'●':'○'}</Text>
        </TouchableOpacity>)}
        {selectedCategory==='outro'&&<TextInput value={customName} onChangeText={setCustomName} placeholder="Descreva o hábito" placeholderTextColor={C.subtle} style={[inputStyle,{marginTop:10}]}/>}
        <Label style={{marginTop:18}}>Qual é seu objetivo?</Label>
        {['Reduzir aos poucos','Fazer uma pausa','Evitar situações específicas','Entender melhor meu comportamento'].map(g=><TouchableOpacity key={g} onPress={()=>setGoal(g)} style={[choiceStyle,{borderColor:goal===g?C.primary:C.border,backgroundColor:goal===g?'#273723':C.surface2}]}>
          <Text style={{color:C.text,flex:1,fontSize:13,fontWeight:'700'}}>{g}</Text><Text style={{color:C.primary}}>{goal===g?'✓':''}</Text>
        </TouchableOpacity>)}
        <Label style={{marginTop:18}}>Escolha uma primeira meta</Label>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
          {[7,15,30,60,90].map(n=><TouchableOpacity key={n} onPress={()=>setTargetDays(n)} style={{paddingVertical:11,paddingHorizontal:15,borderRadius:12,backgroundColor:targetDays===n?'#34482B':C.surface2,borderWidth:1,borderColor:targetDays===n?C.primary:C.border}}>
            <Text style={{color:targetDays===n?C.primary:C.text,fontWeight:'900'}}>{n} dias</Text>
          </TouchableOpacity>)}
        </View>
      </Card>
      <Button title="Começar minha jornada →" onPress={finishSetup}/>
      <Text style={{color:C.subtle,fontSize:10,lineHeight:16,textAlign:'center',marginTop:15}}>O Recomeço é uma ferramenta de apoio, não realiza diagnósticos e não substitui acompanhamento profissional.</Text>
    </ScrollView>
  </SafeAreaView>;

  const weekly = Array.from({length:7},(_,i)=>shiftDay(today,i-6));
  const weeklyCount = weekly.filter(d=>data.checkins.includes(d)).length;
  const monthlyDays = Array.from({length:30},(_,i)=>shiftDay(today,i-29));
  const monthlyCount = monthlyDays.filter(d=>data.checkins.includes(d)).length;
  const prompt = dailyPrompts[new Date().getDate()%dailyPrompts.length];

  const Home = () => <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{padding:18,paddingBottom:28}}>
    <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
      <View><Text style={{color:C.primary,fontSize:11,fontWeight:'900',letterSpacing:2}}>RECOMEÇO</Text><Text style={{color:C.text,fontSize:23,fontWeight:'900',marginTop:5}}>Olá{data.name?`, ${data.name}`:''} 👋</Text></View>
      <TouchableOpacity onPress={()=>setTab('support')} style={{backgroundColor:'#482B2A',padding:11,borderRadius:14}}><Text style={{fontSize:20}}>🆘</Text></TouchableOpacity>
    </View>
    <Card style={{backgroundColor:'#253522',borderColor:'#526A3B',padding:20}}>
      <Text style={{color:'#D6F5B1',fontSize:10,fontWeight:'900',letterSpacing:1}}>SEU FOCO ATUAL</Text>
      <Text style={{color:C.white,fontSize:24,fontWeight:'900',marginTop:7}}>{category.icon} {habitName}</Text>
      <Text style={{color:'#C2D1B8',fontSize:12,marginTop:5}}>{data.goal} · meta de {data.targetDays} dias</Text>
      <View style={{flexDirection:'row',marginTop:20}}>
        <View style={{flex:1}}><Text style={{color:C.primary,fontSize:32,fontWeight:'900'}}>{currentStreak}</Text><Text style={{color:'#D1DDC8',fontSize:10}}>dias de sequência</Text></View>
        <View style={{flex:1}}><Text style={{color:C.primary,fontSize:32,fontWeight:'900'}}>{bestStreak}</Text><Text style={{color:'#D1DDC8',fontSize:10}}>melhor sequência</Text></View>
        <View style={{flex:1}}><Text style={{color:C.primary,fontSize:32,fontWeight:'900'}}>{goalProgress}%</Text><Text style={{color:'#D1DDC8',fontSize:10}}>meta atual</Text></View>
      </View>
      <View style={{height:7,backgroundColor:'#3B4B35',borderRadius:10,marginTop:15,overflow:'hidden'}}>
        <Animated.View style={{height:7,width:progressAnim.interpolate({inputRange:[0,100],outputRange:['0%','100%']}),backgroundColor:C.primary,borderRadius:10}}/>
      </View>
    </Card>
    <View style={{flexDirection:'row',gap:9}}>
      <Card style={{flex:1}}><Text style={{fontSize:20}}>📅</Text><Text style={{color:C.text,fontSize:23,fontWeight:'900',marginTop:7}}>{data.checkins.length}</Text><Text style={{color:C.muted,fontSize:10}}>check-ins</Text></Card>
      <Card style={{flex:1}}><Text style={{fontSize:20}}>🫶</Text><Text style={{color:C.text,fontSize:23,fontWeight:'900',marginTop:7}}>{data.pauseCount}</Text><Text style={{color:C.muted,fontSize:10}}>pausas conscientes</Text></Card>
      <Card style={{flex:1}}><Text style={{fontSize:20}}>🏅</Text><Text style={{color:C.text,fontSize:23,fontWeight:'900',marginTop:7}}>{unlocked.length}</Text><Text style={{color:C.muted,fontSize:10}}>conquistas</Text></Card>
    </View>
    <Card>
      <Label>CHECK-IN DE HOJE</Label><Text style={{color:C.text,fontSize:16,fontWeight:'900'}}>{checkedToday?'Você já registrou seu dia.':'Como está sua jornada hoje?'}</Text>
      <Text style={{color:C.muted,fontSize:12,lineHeight:19,marginTop:6,marginBottom:14}}>{checkedToday?'Reconheça esse passo. Amanhã é uma nova oportunidade.':'Marque seu check-in para acompanhar sua constância. Não precisa ser perfeito.'}</Text>
      <Button title={checkedToday?'Check-in realizado ✓':'Registrar meu dia'} onPress={checkin} disabled={checkedToday}/>
    </Card>
    <Card style={{borderColor:'#526A3B'}}>
      <Text style={{color:C.text,fontSize:16,fontWeight:'900'}}>A vontade apareceu?</Text><Text style={{color:C.muted,fontSize:12,lineHeight:19,marginTop:5}}>Faça uma pausa guiada, identifique o gatilho e escolha seu próximo passo.</Text>
      <Button title="Começar pausa consciente" onPress={beginPause} style={{marginTop:13}}/>
    </Card>
    <Card><Label>PERGUNTA DO DIA</Label><Text style={{color:C.text,fontSize:16,fontWeight:'800',lineHeight:23}}>{prompt}</Text><Button title="Escrever no diário" secondary onPress={()=>setTab('diary')} style={{marginTop:13}}/></Card>
  </ScrollView>;

  const Progress = () => <ScrollView contentContainerStyle={{padding:18,paddingBottom:30}}>
    <Heading title="Minha evolução" subtitle="Observe sua caminhada sem transformar números em cobrança."/>
    <View style={{flexDirection:'row',gap:9}}>
      <Card style={{flex:1}}><Text style={{color:C.primary,fontSize:26,fontWeight:'900'}}>{weeklyCount}/7</Text><Text style={{color:C.muted,fontSize:10}}>check-ins na semana</Text></Card>
      <Card style={{flex:1}}><Text style={{color:C.primary,fontSize:26,fontWeight:'900'}}>{monthlyCount}/30</Text><Text style={{color:C.muted,fontSize:10}}>check-ins no mês</Text></Card>
    </View>
    <Card><Label>ÚLTIMOS 7 DIAS</Label><View style={{height:150,flexDirection:'row',alignItems:'flex-end',justifyContent:'space-around',paddingTop:10}}>
      {weekly.map((d,i)=>{const yes=data.checkins.includes(d);return <View key={d} style={{alignItems:'center',flex:1}}><View style={{height:yes?94:18,width:22,borderRadius:7,backgroundColor:yes?C.primary:C.surface3,justifyContent:'center',alignItems:'center'}}>{yes&&<Text style={{color:'#172014',fontWeight:'900'}}>✓</Text>}</View><Text style={{color:C.muted,fontSize:9,marginTop:8}}>{['D','S','T','Q','Q','S','S'][new Date(`${d}T12:00:00`).getDay()]}</Text></View>;})}
    </View><Text style={{color:C.subtle,fontSize:10,marginTop:9}}>Cada barra representa um check-in registrado. Dias sem registro não significam fracasso.</Text></Card>
    <Card><Label>ÚLTIMOS 30 DIAS</Label><View style={{flexDirection:'row',flexWrap:'wrap',gap:5}}>
      {monthlyDays.map(d=><View key={d} style={{width:23,height:23,borderRadius:6,backgroundColor:data.checkins.includes(d)?C.primary:C.surface3,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:8,color:data.checkins.includes(d)?'#172014':C.subtle}}>{new Date(`${d}T12:00:00`).getDate()}</Text></View>)}
    </View><Text style={{color:C.muted,fontSize:11,marginTop:12}}>{monthlyCount} check-ins registrados nos últimos 30 dias.</Text></Card>
    <Card><Label>RESUMO DA JORNADA</Label><Text style={statLine}>Dias desde o início: <Text style={statValue}>{daysOnJourney}</Text></Text><Text style={statLine}>Melhor sequência: <Text style={statValue}>{bestStreak} dias</Text></Text><Text style={statLine}>Pausas conscientes: <Text style={statValue}>{data.pauseCount}</Text></Text><Text style={statLine}>Registros no diário: <Text style={statValue}>{data.diary.length}</Text></Text></Card>
  </ScrollView>;

  const Goals = () => <ScrollView contentContainerStyle={{padding:18,paddingBottom:30}}>
    <Heading title="Metas e conquistas" subtitle="Escolha um horizonte possível. Você pode ajustar sua meta quando quiser."/>
    <Card><Label>META ATUAL</Label><Text style={{color:C.text,fontSize:24,fontWeight:'900'}}>{data.targetDays} dias</Text><Text style={{color:C.muted,fontSize:12,marginTop:5}}>Objetivo: {data.goal}</Text><View style={{height:8,backgroundColor:C.surface3,borderRadius:8,marginTop:15,overflow:'hidden'}}><View style={{height:8,width:`${goalProgress}%`,backgroundColor:C.primary}}/></View><Text style={{color:C.primary,fontWeight:'900',marginTop:8}}>{goalProgress}% da sequência atual</Text></Card>
    <Label>ALTERAR META</Label><View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:15}}>{[7,15,30,60,90].map(n=><TouchableOpacity key={n} onPress={()=>update({targetDays:n})} style={{backgroundColor:data.targetDays===n?'#34482B':C.surface2,borderColor:data.targetDays===n?C.primary:C.border,borderWidth:1,borderRadius:12,padding:12}}><Text style={{color:data.targetDays===n?C.primary:C.text,fontWeight:'900'}}>{n} dias</Text></TouchableOpacity>)}</View>
    <Label>CONQUISTAS ({unlocked.length}/{achievements.length})</Label>
    {achievements.map(a=>{const done=unlocked.some(x=>x.id===a.id);return <Card key={a.id} style={{flexDirection:'row',alignItems:'center',opacity:done?1:0.55}}><View style={{width:48,height:48,borderRadius:15,backgroundColor:done?'#34482B':C.surface2,alignItems:'center',justifyContent:'center',marginRight:12}}><Text style={{fontSize:23}}>{a.icon}</Text></View><View style={{flex:1}}><Text style={{color:C.text,fontWeight:'900'}}>{a.title}</Text><Text style={{color:C.muted,fontSize:11,marginTop:3}}>{a.description}</Text></View><Text style={{color:done?C.primary:C.subtle,fontWeight:'900'}}>{done?'✓':'🔒'}</Text></Card>;})}
  </ScrollView>;

  const Diary = () => <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
    <ScrollView contentContainerStyle={{padding:18,paddingBottom:30}} keyboardShouldPersistTaps="handled">
      <Heading title="Meu diário" subtitle="Registre pensamentos, situações difíceis e pequenas vitórias. Seus textos ficam neste aparelho."/>
      <Card><Label>COMO VOCÊ ESTÁ?</Label><View style={{flexDirection:'row',justifyContent:'space-between',marginBottom:15}}>{['😔','😐','🙂','😄','😣'].map(m=><TouchableOpacity key={m} onPress={()=>setDiaryMood(m)} style={{padding:9,borderRadius:12,backgroundColor:diaryMood===m?'#34482B':C.surface2,borderWidth:1,borderColor:diaryMood===m?C.primary:C.border}}><Text style={{fontSize:21}}>{m}</Text></TouchableOpacity>)}</View><Label>O QUE VOCÊ QUER REGISTRAR?</Label><TextInput value={diaryText} onChangeText={setDiaryText} placeholder="Escreva sem se julgar..." placeholderTextColor={C.subtle} multiline textAlignVertical="top" style={[inputStyle,{minHeight:120,lineHeight:21}]}/><Button title="Salvar registro" onPress={saveDiary} disabled={!diaryText.trim()} style={{marginTop:12}}/></Card>
      <Label>HISTÓRICO ({data.diary.length})</Label>
      {data.diary.length===0?<Card><Text style={{color:C.muted,textAlign:'center',lineHeight:21}}>Seu diário começa quando você quiser.</Text></Card>:data.diary.map(item=><Card key={item.id}><View style={{flexDirection:'row',justifyContent:'space-between'}}><Text style={{fontSize:20}}>{item.mood}</Text><Text style={{color:C.subtle,fontSize:10}}>{item.date}</Text></View><Text style={{color:C.text,lineHeight:21,marginTop:9}}>{item.text}</Text><TouchableOpacity onPress={()=>Alert.alert('Excluir registro?','Deseja apagar este texto?', [{text:'Cancelar',style:'cancel'},{text:'Excluir',style:'destructive',onPress:()=>update({diary:data.diary.filter(x=>x.id!==item.id)})}])}><Text style={{color:C.danger,fontSize:11,marginTop:12}}>Excluir</Text></TouchableOpacity></Card>)}
    </ScrollView>
  </KeyboardAvoidingView>;

  const Learn = () => <ScrollView contentContainerStyle={{padding:18,paddingBottom:30}}>
    <Heading title="Aprender" subtitle="Dicas gerais e orientações relacionadas ao hábito que você escolheu."/>
    <Card style={{backgroundColor:'#253522',borderColor:'#526A3B'}}><Text style={{color:C.primary,fontWeight:'900',fontSize:10,letterSpacing:1}}>LEMBRETE</Text><Text style={{color:C.white,fontSize:19,fontWeight:'900',marginTop:7}}>Você não é o seu hábito.</Text><Text style={{color:'#D1DDC8',fontSize:12,lineHeight:20,marginTop:7}}>Mudanças podem levar tempo. Procure apoio quando precisar e adapte as estratégias à sua realidade.</Text></Card>
    <Label>ORIENTAÇÕES PARA {habitName.toUpperCase()}</Label>
    {guide.map((t,i)=><Card key={i}><Text style={{fontSize:22}}>{t.icon}</Text><Text style={{color:C.text,fontSize:16,fontWeight:'900',marginTop:7}}>{t.title}</Text><Text style={{color:C.muted,fontSize:12,lineHeight:21,marginTop:6}}>{t.text}</Text></Card>)}
    <Label>DICAS GERAIS</Label>
    {generalTips.map((t,i)=><Card key={i}><Text style={{color:C.primary,fontSize:10,fontWeight:'900'}}>{t.tag.toUpperCase()}</Text><Text style={{color:C.text,fontSize:15,fontWeight:'900',marginTop:5}}>{t.title}</Text><Text style={{color:C.muted,fontSize:12,lineHeight:21,marginTop:6}}>{t.text}</Text></Card>)}
  </ScrollView>;

  const Support = () => <ScrollView contentContainerStyle={{padding:18,paddingBottom:30}}>
    <Heading title="Apoio rápido" subtitle="Você não precisa enfrentar momentos difíceis sozinho. Se houver perigo imediato, procure ajuda de emergência."/>
    <Card style={{borderColor:'#75403B',backgroundColor:'#332321'}}><Text style={{color:C.danger,fontSize:16,fontWeight:'900'}}>Emergência médica</Text><Text style={{color:'#E8C7C3',fontSize:12,lineHeight:20,marginTop:6}}>Em risco imediato à vida ou emergência médica no Brasil, ligue para o SAMU.</Text><Button title="Ligar 192 · SAMU" danger onPress={()=>openPhone('192')} style={{marginTop:12}}/></Card>
    <Card><Text style={{color:C.text,fontSize:16,fontWeight:'900'}}>CVV · Apoio emocional</Text><Text style={{color:C.muted,fontSize:12,lineHeight:20,marginTop:6}}>O Centro de Valorização da Vida oferece apoio emocional gratuito pelo telefone 188. Não substitui atendimento de emergência.</Text><Button title="Ligar 188 · CVV" secondary onPress={()=>openPhone('188')} style={{marginTop:12}}/></Card>
    <Card><Text style={{color:C.text,fontSize:16,fontWeight:'900'}}>Rede pública de saúde</Text><Text style={{color:C.muted,fontSize:12,lineHeight:20,marginTop:6}}>Uma UBS pode orientar o primeiro atendimento. CAPS e CAPS AD oferecem cuidado em saúde mental e atenção relacionada ao uso de álcool e outras drogas.</Text></Card>
    <Card><Label>MEU CONTATO DE CONFIANÇA</Label><Text style={{color:C.muted,fontSize:11,lineHeight:18,marginBottom:12}}>Adicione alguém com quem você se sinta confortável para conversar. Os dados ficam salvos somente neste aparelho.</Text><TextInput value={trustedName} onChangeText={setTrustedName} placeholder="Nome da pessoa" placeholderTextColor={C.subtle} style={inputStyle}/><TextInput value={trustedPhone} onChangeText={setTrustedPhone} placeholder="Telefone com DDD" placeholderTextColor={C.subtle} keyboardType="phone-pad" style={[inputStyle,{marginTop:8}]}/><Button title="Salvar contato" onPress={saveSupportContact} secondary style={{marginTop:10}}/>{data.trustedPhone? <Button title={`Ligar para ${data.trustedName||'contato'}`} onPress={()=>openPhone(data.trustedPhone.replace(/[^0-9+]/g,''))} style={{marginTop:9}}/>:null}</Card>
    <Text style={{color:C.subtle,fontSize:10,lineHeight:16,textAlign:'center'}}>O Recomeço não é serviço de emergência nem substitui profissionais de saúde.</Text>
  </ScrollView>;

  const Profile = () => <ScrollView contentContainerStyle={{padding:18,paddingBottom:30}}>
    <Heading title="Meu perfil" subtitle="Preferências, lembretes e seus dados."/>
    <Card style={{alignItems:'center',paddingVertical:22}}><Text style={{fontSize:38}}>🌱</Text><Text style={{color:C.text,fontSize:21,fontWeight:'900',marginTop:8}}>{data.name||'Minha jornada'}</Text><Text style={{color:C.muted,fontSize:11,marginTop:4}}>{habitName} · desde {data.startDate}</Text></Card>
    <Card><Label>LEMBRETE DIÁRIO</Label><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><View style={{flex:1,marginRight:10}}><Text style={{color:C.text,fontWeight:'900'}}>Receber lembrete</Text><Text style={{color:C.muted,fontSize:11,marginTop:4}}>Notificação local neste aparelho.</Text></View><Switch value={data.notificationEnabled} onValueChange={v=>v?enableReminder():disableReminder()} trackColor={{false:C.surface3,true:'#526A3B'}} thumbColor={data.notificationEnabled?C.primary:C.muted}/></View>
      <View style={{flexDirection:'row',alignItems:'center',gap:8,marginTop:14}}><Text style={{color:C.muted,fontSize:12}}>Horário:</Text><TextInput value={reminderHour} onChangeText={setReminderHour} keyboardType="number-pad" maxLength={2} style={[inputStyle,{width:58,textAlign:'center',padding:9}]}/><Text style={{color:C.text,fontWeight:'900'}}>:</Text><TextInput value={reminderMinute} onChangeText={setReminderMinute} keyboardType="number-pad" maxLength={2} style={[inputStyle,{width:58,textAlign:'center',padding:9}]}/><Button title="Salvar horário" secondary onPress={()=>data.notificationEnabled?enableReminder():Alert.alert('Ative o lembrete','Ligue a opção acima para programar o horário.') } style={{flex:1,paddingVertical:11}}/></View>
    </Card>
    <Card><Label>PRIVACIDADE</Label><Text style={{color:C.muted,fontSize:12,lineHeight:20}}>Seus dados são armazenados localmente no aparelho. Esta versão não possui cadastro online, servidor ou sincronização entre dispositivos.</Text></Card>
    <Button title="Apagar todos os meus dados" danger onPress={resetAll}/>
    <Text style={{color:C.subtle,fontSize:10,textAlign:'center',marginTop:16}}>RECOMEÇO · Versão 3.0</Text>
  </ScrollView>;

  const screens = {home:<Home/>,progress:<Progress/>,goals:<Goals/>,diary:<Diary/>,learn:<Learn/>,support:<Support/>,profile:<Profile/>};

  return <SafeAreaView style={{flex:1,backgroundColor:C.bg}}>
    <StatusBar barStyle="light-content"/>
    <Animated.View style={{flex:1,opacity:screenOpacity,transform:[{translateY:screenTranslate}]}}>
      {screens[tab] || <Home/>}
    </Animated.View>
    <View style={{flexDirection:'row',backgroundColor:'#151E19',borderTopWidth:1,borderTopColor:C.border,paddingHorizontal:2,paddingBottom:Platform.OS==='ios'?4:1}}>
      <Tab icon="⌂" label="INÍCIO" active={tab==='home'} onPress={()=>setTab('home')}/>
      <Tab icon="▥" label="EVOLUÇÃO" active={tab==='progress'} onPress={()=>setTab('progress')}/>
      <Tab icon="🏅" label="METAS" active={tab==='goals'} onPress={()=>setTab('goals')}/>
      <Tab icon="✎" label="DIÁRIO" active={tab==='diary'} onPress={()=>setTab('diary')}/>
      <Tab icon="✦" label="APRENDER" active={tab==='learn'} onPress={()=>setTab('learn')}/>
      <Tab icon="☻" label="PERFIL" active={tab==='profile'} onPress={()=>setTab('profile')}/>
    </View>
    {pauseVisible&&<View style={{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:'rgba(0,0,0,0.82)',justifyContent:'center',padding:18}}>
      <Card style={{borderColor:C.primary,padding:21}}>
        <Text style={{color:C.primary,fontSize:10,fontWeight:'900',letterSpacing:2}}>PAUSA CONSCIENTE</Text>
        <Text style={{color:C.text,fontSize:24,fontWeight:'900',marginTop:10}}>Você pode ir com calma.</Text>
        <Text style={{color:C.muted,fontSize:13,lineHeight:21,marginTop:8}}>Se for confortável, apoie os pés no chão. Inspire suavemente e solte o ar devagar. Não force a respiração; se sentir desconforto, respire normalmente.</Text>
        <View style={{backgroundColor:C.surface2,borderRadius:14,padding:14,marginTop:15}}><Text style={{color:C.primary,fontWeight:'900'}}>Experimente agora</Text><Text style={{color:C.text,fontSize:12,lineHeight:21,marginTop:7}}>1. Nomeie o que está sentindo, sem se julgar.{'\n'}2. Observe o que pode ter despertado a vontade.{'\n'}3. Escolha uma ação pequena para os próximos minutos.</Text></View>
        <Label style={{marginTop:15}}>O que despertou essa vontade? (opcional)</Label>
        <TextInput value={pauseText} onChangeText={setPauseText} placeholder="Ex.: tédio, estresse, notificação..." placeholderTextColor={C.subtle} style={inputStyle}/>
        <Button title="Concluir pausa" onPress={finishPause} style={{marginTop:13}}/>
        <TouchableOpacity onPress={()=>setPauseVisible(false)} style={{padding:12,alignItems:'center'}}><Text style={{color:C.muted,fontWeight:'800'}}>Fechar</Text></TouchableOpacity>
      </Card>
    </View>}
  </SafeAreaView>;
}

const statLine = {color:'#A1ADA4',fontSize:13,marginTop:9};
const statValue = {color:'#B6F36B',fontWeight:'900'};
