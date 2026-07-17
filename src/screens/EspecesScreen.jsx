
// EspecesScreen.jsx
// Version prête à intégrer dans AviTracker.
// Même architecture que LotsScreen.
// NOTE : adapte uniquement la route de navigation "AddEspece" si besoin.

import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useFocusEffect } from "@react-navigation/native";
import { useTheme } from "../context/ThemeContext";
import API from "../services/api";
import { getCachedData } from "../services/offlineManager";

export default function EspecesScreen({ navigation }) {
  const { colors } = useTheme();
  const [especes, setEspeces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const shadowStyle = {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  };

  const chargerEspeces = useCallback(async ({ showLoader=false }={})=>{
    try{
      if(showLoader) setLoading(true);
      const cached = await getCachedData("/especes");
      if (Array.isArray(cached) && cached.length > 0) {
        setEspeces(cached);
        setLoading(false);
      }

      const res = await API.get("/especes");
      setEspeces(Array.isArray(res.data)?res.data:[]);
    }catch(e){
      Alert.alert("Erreur","Impossible de charger les espèces.");
    }finally{
      setLoading(false);
    }
  },[]);

  useFocusEffect(useCallback(()=>{
    chargerEspeces({showLoader:true});
  },[chargerEspeces]));

  const onRefresh = async()=>{
    setRefreshing(true);
    await chargerEspeces();
    setRefreshing(false);
  };

  const supprimer = (item)=>{
    Alert.alert(
      "Supprimer",
      `Supprimer "${item.nom_espece}" ?`,
      [
        {text:"Annuler",style:"cancel"},
        {
          text:"Supprimer",
          style:"destructive",
          onPress: async()=>{
            try{
              setDeletingId(item.id);
              await API.delete(`/especes/${item.id}`);
              await chargerEspeces();
            }catch{
              Alert.alert("Erreur","Suppression impossible.");
            }finally{
              setDeletingId(null);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={{flex:1,backgroundColor:colors.background}}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        activeOpacity={0.75}
        style={{
          position: "absolute",
          top: 55,
          left: 25,
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: colors.card,
          justifyContent: "center",
          alignItems: "center",
          zIndex: 99,
          ...shadowStyle,
        }}
      >
        <Ionicons name="arrow-back" size={22} color={colors.text} />
      </TouchableOpacity>

      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={{padding:20,paddingTop:115,paddingBottom:140}}
      >
        <Text style={{fontSize:38,fontWeight:"bold",color:colors.text}}>
          Espèces
        </Text>

        <Text style={{color:colors.muted,marginBottom:25}}>
          Gestion des espèces
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary}/>
        ) : especes.length===0 ? (
          <View style={{marginTop:80,alignItems:"center"}}>
            <Ionicons
              name="leaf-outline"
              size={70}
              color={colors.muted}
            />
            <Text style={{marginTop:15,color:colors.muted}}>
              Aucune espèce enregistrée
            </Text>
          </View>
        ) : (
          especes.map((e)=>(
            <View
              key={e.id}
              style={{
                backgroundColor:colors.card,
                padding:20,
                borderRadius:15,
                marginBottom:18,
                elevation:3
              }}
            >
              <Text style={{
                color:colors.text,
                fontSize:22,
                fontWeight:"bold"
              }}>
                {e.nom_espece}
              </Text>

              <Text style={{
                color:colors.primary,
                marginTop:8
              }}>
                {e.code_espece}
              </Text>

              <Text style={{
                color:colors.muted,
                marginTop:10
              }}>
                {e.Description || "Aucune description"}
              </Text>

              <View style={{
                flexDirection:"row",
                justifyContent:"flex-end",
                marginTop:20
              }}>
                <TouchableOpacity
                  onPress={()=>navigation.navigate("AddEspece",{espece:e})}
                  style={{marginRight:10}}
                >
                  <Ionicons
                    name="create-outline"
                    size={24}
                    color={colors.primary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={deletingId===e.id}
                  onPress={()=>supprimer(e)}
                >
                  {deletingId===e.id
                    ? <ActivityIndicator color={colors.danger}/>
                    : <Ionicons
                        name="trash-outline"
                        size={24}
                        color={colors.danger}
                      />
                  }
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        onPress={()=>navigation.navigate("AddEspece")}
        style={{
          position:"absolute",
          right:25,
          bottom:95,
          width:72,
          height:72,
          borderRadius:15,
          backgroundColor:colors.primary,
          justifyContent:"center",
          alignItems:"center"
        }}
      >
        <Ionicons
          name="add"
          size={42}
          color="#FFF"
        />
      </TouchableOpacity>
    </View>
  );
}
