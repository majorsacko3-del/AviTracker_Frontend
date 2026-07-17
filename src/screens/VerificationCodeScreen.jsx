// VerificationCodeScreen.jsx
// Version modernisée (design identique à ton premier écran)
// Remplace ce fichier dans ton projet.

import React, { useEffect, useRef, useState } from "react";
import {
  View,Text,TextInput,TouchableOpacity,TouchableWithoutFeedback,
  Keyboard,KeyboardAvoidingView,Platform,Alert
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import API from "../services/api";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function VerificationCodeScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { login } = useAuth();

  const {
    mode="register",nom,prenom,username,tel,email,password,channel,identifier,
  } = route.params || {};

  const destination = channel === "sms" ? tel : email;
  const isResetPassword = mode === "resetPassword";

  const [otp,setOtp]=useState(["","","","","",""]);
  const [timer,setTimer]=useState(60);
  const [loading,setLoading]=useState(false);
  const [resending,setResending]=useState(false);
  const inputRefs=useRef([]);

  useEffect(()=>{
    if(timer<=0)return;
    const i=setInterval(()=>setTimer(t=>t-1),1000);
    return ()=>clearInterval(i);
  },[timer]);

  const handleChange=(v,i)=>{
    if(!/^\d*$/.test(v))return;
    const n=[...otp]; n[i]=v; setOtp(n);
    if(v && i<5) inputRefs.current[i+1]?.focus();
  };

  const handleKeyPress=(e,i)=>{
    if(e.nativeEvent.key==="Backspace" && !otp[i] && i>0)
      inputRefs.current[i-1]?.focus();
  };

  const verifyCode=async()=>{
    const code=otp.join("");
    if(code.length!==6){
      Alert.alert("Erreur","Veuillez saisir le code à 6 chiffres.");
      return;
    }
    try{
      setLoading(true);
      if(isResetPassword){
        const r=await API.post("/auth/verify-reset-otp",{identifier,channel,code});
        navigation.replace("ForgotPassword",{identifier,channel,resetToken:r.data.resetToken});
        return;
      }
      const r=await API.post("/auth/register/verify",{
        nom,prenom,username,tel,email,password,code,channel
      });
      await login(r.data.token,r.data.user);
      navigation.replace("Main");
    }catch(err){
      Alert.alert("Erreur",err.response?.data?.error||err.response?.data?.message||"Code invalide.");
    }finally{setLoading(false);}
  };

  const resendCode = async () => {
    console.log("=== RESEND CODE APPELÉ ===");
  console.log({
    nom,
    prenom,
    username,
    tel,
    email,
    channel,
  });
  try {
    setResending(true);

    if (isResetPassword) {
      await API.post("/auth/forgot-password", {
        identifier,
        channel,
      });
    } else {
      await API.post("/auth/send-otp", {
        nom,
        prenom,
        username,
        tel,
        email,
        password,
        channel,
      });
    }

    setTimer(60);

    Alert.alert(
      "Succès",
      "Un nouveau code de vérification a été envoyé."
    );
  } catch (err) {
    console.log("Erreur renvoi OTP :", err.response?.data || err.message);

    Alert.alert(
      "Erreur",
      err.response?.data?.message ||
        "Impossible de renvoyer le code."
    );
  } finally {
    setResending(false);
  }
};
  const shadow={shadowColor:"#000",shadowOffset:{width:0,height:4},shadowOpacity:.08,shadowRadius:10,elevation:4};

  return (
  <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
  <KeyboardAvoidingView behavior={Platform.OS==="ios"?"padding":undefined}
   style={{flex:1,backgroundColor:colors.background}}>
    <TouchableOpacity onPress={()=>navigation.goBack()}
      style={{position:"absolute",top:55,left:25,width:48,height:48,borderRadius:24,
      backgroundColor:colors.card,justifyContent:"center",alignItems:"center",zIndex:99,...shadow}}>
      <Ionicons name="arrow-back" size={22} color={colors.text}/>
    </TouchableOpacity>

    <View style={{flex:1,paddingTop:125,paddingHorizontal:25,alignItems:"center"}}>
      <View style={{width:90,height:90,borderRadius:45,backgroundColor:`${colors.primary}15`,
      justifyContent:"center",alignItems:"center",marginBottom:24}}>
        <Ionicons name="shield-checkmark" size={42} color={colors.primary}/>
      </View>

      <Text style={{fontSize:28,fontWeight:"bold",color:colors.text}}>Vérification</Text>
      <Text style={{textAlign:"center",marginTop:12,color:colors.muted}}>
        Entrez le code à 6 chiffres envoyé {channel==="sms"?"au numéro":"à l'adresse"}
      </Text>

      <Text style={{marginTop:8,fontWeight:"600",fontSize:16,color:colors.primary}}>
        {destination}
      </Text>

      <View style={{flexDirection:"row",justifyContent:"space-between",width:"100%",marginTop:40}}>
        {otp.map((d,i)=>(
          <TextInput key={i}
            ref={r=>inputRefs.current[i]=r}
            value={d}
            onChangeText={v=>handleChange(v,i)}
            onKeyPress={e=>handleKeyPress(e,i)}
            keyboardType="number-pad"
            maxLength={1}
            textAlign="center"
            style={{width:48,height:58,borderRadius:14,backgroundColor:colors.card,
            color:colors.text,fontSize:22,fontWeight:"bold",...shadow}}
          />
        ))}
      </View>

      <View style={{marginTop:35,alignItems:"center"}}>
        {timer>0?
        <>
        <Text style={{color:colors.muted}}>Renvoyer le code dans</Text>
        <Text style={{fontSize:20,fontWeight:"bold",color:colors.primary}}>
          00:{String(timer).padStart(2,"0")}
        </Text>
        </>:
        <TouchableOpacity disabled={resending} onPress={resendCode}>
          <Text style={{color:colors.primary,fontWeight:"600"}}>
            {resending?"Envoi...":"Renvoyer le code"}
          </Text>
        </TouchableOpacity>}
      </View>
    </View>

    <TouchableOpacity disabled={loading||otp.join("").length!==6}
      onPress={verifyCode}
      style={{position:"absolute",left:25,right:25,bottom:30,borderRadius:16,paddingVertical:16,
      alignItems:"center",backgroundColor:otp.join("").length===6?colors.primary:colors.muted}}>
      <Text style={{color:"#fff",fontWeight:"bold",fontSize:16}}>
        {loading?"Vérification...":"Vérifier"}
      </Text>
    </TouchableOpacity>
  </KeyboardAvoidingView>
  </TouchableWithoutFeedback>);
}
