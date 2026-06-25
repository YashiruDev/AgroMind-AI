import React, { useState, useEffect, useRef } from "react";
import {
  Sprout,
  User,
  Bot,
  Send,
  Loader2,
  Trash2,
  HelpCircle,
  Volume2,
  Image as ImageIcon,
  Sparkles,
  MapPin,
  Compass,
  CloudRain,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Info,
  Droplets,
  Check,
  Languages,
  BookOpen
} from "lucide-react";
import { ChatMessage, AgroMindCardData } from "./types";

const SRI_LANKA_REGIONS = [
  { id: "anuradhapura", name: "Anuradhapura (Dry Zone - Rice, Chili)", mainCrops: "Rice, Chilies, Mustard" },
  { id: "nuwara-eliya", name: "Nuwara Eliya (Upcountry Wet Zone - Tea, Carrot)", mainCrops: "Tea, Potatoes, Carrots, Leeks" },
  { id: "jaffna", name: "Jaffna (Dry Zone - Chili, Onion)", mainCrops: "Chilies, Red Onion, Tobacco, Grapes" },
  { id: "hambantota", name: "Hambantota (Semi-arid Zone - Paddy, Banana)", mainCrops: "Paddy, Banana, Sesame" },
  { id: "gampaha", name: "Gampaha (Wet Zone - Coconut, Pineapple)", mainCrops: "Coconut, Pineapple, Rambutan, Betel" },
  { id: "badulla", name: "Badulla (Intermediate Zone - Vegetable, Tea)", mainCrops: "Tea, Vegetables, Paddy" }
];

const PRESET_DEMOS = [
  {
    id: "rice-disease",
    title: "Rice Blast Disease (ගොයම් කොළ පාළුව)",
    description: "Rice disease case - Anuradhapura",
    message: "මගේ ගොයම් කොළ වල දුඹුරු පාට ලප හැදිලා වේලිලා යනවා. මේකට මොකද කරන්නේ?",
    mode: "crop-doctor",
    region: "Anuradhapura"
  },
  {
    id: "chili-pest",
    title: "Chili Leaf Curl Virus (මිරිස් කොළ හැකිලීම)",
    description: "Chili pest case - Jaffna",
    message: "மிளகாய் இலைகள் சுருண்டு போகின்றன, பூச்சிகள் ஏதேனும் உள்ளதா? என்ன செய்வது?",
    mode: "crop-doctor",
    region: "Jaffna"
  },
  {
    id: "irrigation-issue",
    title: "Monsoon Water Logging (වැසි කාලයේ ජල වහනය)",
    description: "Irrigation issue case - Gampaha",
    message: "Heavy rain water is staying in my vegetable patch. How to drain safely?",
    mode: "weather-farm",
    region: "Gampaha"
  }
];

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<"si" | "ta" | "en">("si");
  const [selectedMode, setSelectedMode] = useState<"auto" | "crop-doctor" | "crop-advisor" | "weather-farm" | "fertilizer">("auto");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);

  // Image Generation States
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("1K");
  const [imageAspectRatio, setImageAspectRatio] = useState("1:1");
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<{ url: string; prompt: string; timestamp: Date }[]>([]);
  const [imageTab, setImageTab] = useState(false);

  // Audio helper simulation states (farmers love listening!)
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Initial welcome message based on selected language
  useEffect(() => {
    if (messages.length === 0) {
      setInitialWelcome();
    }
  }, [selectedLanguage]);

  const setInitialWelcome = () => {
    let welcomeText = "";
    let welcomeCard: AgroMindCardData | undefined = undefined;

    if (selectedLanguage === "si") {
      welcomeText = "ආයුබෝවන්! මම AgroMind AI. ශ්‍රී ලාංකීය ගොවි ජනතාවට සහය වන ස්මාර්ට් කෘෂිකාර්මික උපදේශකයා.";
      welcomeCard = {
        rawTextCard: "🌾 AgroMind Card\n\n🌾 සාදරයෙන් පිළිගනිමු!\n\n📌 Status:\nඔබගේ වගා ගැටළු වලට සරල විසඳුම් ලබාදීමට සූදානම්.\n\n🧠 AI Analysis:\n- භාෂා තේරීම: සිංහල, දෙමළ, ඉංග්‍රීසි\n- විශේෂාංග: ලෙඩ හඳුනාගැනීම, පොහොර සැලසුම්, කාලගුණ උපදෙස්\n\n💊 Recommended Solution:\n- පහතින් මාදිලියක් තෝරන්න (උදා: Crop Doctor)\n- ඔබගේ ප්‍රශ්නය සිංහලෙන් හෝ වෙනත් භාෂාවකින් ලියන්න\n- 'Demo' බොත්තම ඔබා උදාහරණ ක්‍රියාකාරකම් බලන්න\n\n🌿 Organic Option:\nනිරෝගී වගාවක් සඳහා හැකිතාක් කාබනික ක්‍රමවේද අනුගමනය කරන්න.\n\n⚡ Quick Action:\nඔබ වෙසෙන දිස්ත්‍රික්කය තෝරා වඩාත් ගැලපෙන උපදෙස් ලබාගන්න.\n\n💡 Tip:\nකොම්පෝස්ට් සෑදීම සඳහා ගෙවත්තේ ඇති කාබනික ද්‍රව්‍ය එක්රැස් කරගන්න.\n\n❓ Ask Farmer:\nඔබ අද වැඩිපුරම දැනගැනීමට බලාපොරොත්තු වන්නේ කුමන වගාව ගැනද?",
        title: "සාදරයෙන් පිළිගනිමු!",
        status: "ඔබගේ වගා ගැටළු වලට සරල විසඳුම් ලබාදීමට සූදානම්.",
        analysis: [
          "භාෂා තේරීම: සිංහල, දෙමළ, ඉංග්‍රීසි",
          "විශේෂාංග: ලෙඩ හඳුනාගැනීම, පොහොර සැලසුම්, කාලගුණ උපදෙස්"
        ],
        solution: [
          "පහතින් මාදිලියක් තෝරන්න (උදා: Crop Doctor)",
          "ඔබගේ ප්‍රශ්නය සිංහලෙන් හෝ වෙනත් භාෂාවකින් ලියන්න",
          "'Demo' බොත්තම ඔබා උදාහරණ ක්‍රියාකාරකම් බලන්න"
        ],
        organicOption: "නිරෝගී වගාවක් සඳහා හැකිතාක් කාබනික ක්‍රමවේද අනුගමනය කරන්න.",
        quickAction: "ඔබ වෙසෙන දිස්ත්‍රික්කය තෝරා වඩාත් ගැලපෙන උපදෙස් ලබාගන්න.",
        tip: "කොම්පෝස්ට් සෑදීම සඳහා ගෙවත්තේ ඇති කාබනික ද්‍රව්‍ය එක්රැස් කරගන්න.",
        askFarmer: "ඔබ අද වැඩිපුරම දැනගැනීමට බලාපොරොත්තු වන්නේ කුමන වගාව ගැනද?"
      };
    } else if (selectedLanguage === "ta") {
      welcomeText = "வணக்கம்! நான் அக்ரோமைண்ட் AI. இலங்கை விவசாயிகளுக்கான ஸ்மார்ட் விவசாய ஆலோசகர்.";
      welcomeCard = {
        rawTextCard: "🌾 AgroMind Card\n\n🌾 நல்வரவு!\n\n📌 Status:\nஉங்கள் விவசாயப் பிரச்சினைகளுக்கு எளிய தீர்வுகளை வழங்கத் தயார்.\n\n🧠 AI Analysis:\n- மொழித் தெரிவு: சிங்களம், தமிழ், ஆங்கிலம்\n- அம்சங்கள்: நோய் கண்டறிதல், உரத் திட்டங்கள், வானிலை ஆலோசனைகள்\n\n💊 Recommended Solution:\n- கீழே ஒரு பயன்முறையைத் தேர்ந்தெடுக்கவும் (எ.கா: பயிர் மருத்துவர்)\n- உங்கள் கேள்வியைத் தமிழில் எழுதுங்கள்\n- மாதிரிப் பயன்பாடுகளைப் பார்க்க 'Demo' பொத்தானை அழுத்தவும்\n\n🌿 Organic Option:\nஆரோக்கியமான விவசாயத்திற்கு முடிந்தவரை இயற்கை முறைகளைப் பயன்படுத்துங்கள்.\n\n⚡ Quick Action:\nமிகவும் பொருத்தமான ஆலோசனையைப் பெற உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.\n\n💡 Tip:\nநெல் வயலுக்கு உரம் இடும் போது காலை வேளையைத் தேர்ந்தெடுக்கவும்.\n\n❓ Ask Farmer:\nஇன்று நீங்கள் எந்தப் பயிரைப் பற்றி அதிகம் அறிய விரும்புகிறீர்கள்?",
        title: "நல்வரவு!",
        status: "உங்கள் விவசாயப் பிரச்சினைகளுக்கு எளிய தீர்வுகளை வழங்கத் தயார்.",
        analysis: [
          "மொழித் தெரிவு: சிங்களம், தமிழ், ஆங்கிலம்",
          "அம்சங்கள்: நோய் கண்டறிதல், உரத் திட்டங்கள், வானிலை ஆலோசனைகள்"
        ],
        solution: [
          "கீழே ஒரு பயன்முறையைத் தேர்ந்தெடுக்கவும் (எ.கா: பயிர் மருத்துவர்)",
          "உங்கள் கேள்வியைத் தமிழில் எழுதுங்கள்",
          "மாதிரிப் பயன்பாடுகளைப் பார்க்க 'Demo' பொத்தானை அழுத்தவும்"
        ],
        organicOption: "ஆரோக்கியமான விவசாயத்திற்கு முடிந்தவரை இயற்கை முறைகளைப் பயன்படுத்துங்கள்.",
        quickAction: "மிகவும் பொருத்தமான ஆலோசனையைப் பெற உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.",
        tip: "நெல் வயலுக்கு உரம் இடும் போது காலை வேளையைத் தேர்ந்தெடுக்கவும்.",
        askFarmer: "இன்று நீங்கள் எந்தப் பயிரைப் பற்றி அதிகம் அறிய விரும்புகிறீர்கள்?"
      };
    } else {
      welcomeText = "Welcome! I am AgroMind AI. Your advanced smart farming assistant for Sri Lankan farmers.";
      welcomeCard = {
        rawTextCard: "🌾 AgroMind Card\n\n🌾 Welcome to AgroMind!\n\n📌 Status:\nReady to provide quick, simple farming advice and organic methods.\n\n🧠 AI Analysis:\n- Language support: English, Sinhala, Tamil\n- Primary focus: Pest controls, irrigation, weather actions, organic fertilizers\n\n💊 Recommended Solution:\n- Select a dynamic farming mode (e.g. Crop Doctor)\n- Ask about yellow leaves, spots, best crop choice, or fertilizer plans\n- Click the Demo button to test instantly\n\n🌿 Organic Option:\nWe promote non-hazardous, compost, and traditional organic remedies.\n\n⚡ Quick Action:\nPick your district to optimize recommendation contexts.\n\n💡 Tip:\nAlways check leaf undersides regularly for early aphid detection.\n\n❓ Ask Farmer:\nWhich specific crop or plant are you growing right now?",
        title: "Welcome to AgroMind!",
        status: "Ready to provide quick, simple farming advice and organic methods.",
        analysis: [
          "Language support: English, Sinhala, Tamil",
          "Primary focus: Pest controls, irrigation, weather actions, organic fertilizers"
        ],
        solution: [
          "Select a dynamic farming mode (e.g. Crop Doctor)",
          "Ask about yellow leaves, spots, best crop choice, or fertilizer plans",
          "Click the Demo button to test instantly"
        ],
        organicOption: "We promote non-hazardous, compost, and traditional organic remedies.",
        quickAction: "Pick your district to optimize recommendation contexts.",
        tip: "Always check leaf undersides regularly for early aphid detection.",
        askFarmer: "Which specific crop or plant are you growing right now?"
      };
    }

    setMessages([
      {
        id: "welcome",
        role: "model",
        text: welcomeText,
        card: welcomeCard,
        timestamp: new Date()
      }
    ]);
  };

  const handleSendMessage = async (textToSend?: string, customMode?: typeof selectedMode) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const currentMode = customMode || selectedMode;
    const userMsgId = Date.now().toString();

    const newUserMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: text,
      timestamp: new Date(),
      mode: currentMode === "auto" ? undefined : currentMode
    };

    setMessages((prev) => [...prev, newUserMessage]);
    if (!textToSend) {
      setInputText("");
    }
    setLoading(true);

    try {
      const regionObj = SRI_LANKA_REGIONS.find((r) => r.id === selectedRegion);
      const regionName = regionObj ? regionObj.name : "";

      const historyPayload = messages.slice(-6).map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.text || "" }]
      }));

      const response = await fetch("/api/farming-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          mode: currentMode,
          language: selectedLanguage,
          location: regionName,
          history: historyPayload
        })
      });

      if (!response.ok) {
        throw new Error("Failed to receive assistance response.");
      }

      const cardData: AgroMindCardData = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "model",
          text: cardData.rawTextCard,
          card: cardData,
          timestamp: new Date()
        }
      ]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "model",
          text: "මන්නීවර්ණය! AI සේවාව වෙත සම්බන්ධ වීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න. (Connection error. Please try again.)",
          card: {
            rawTextCard: "🌾 AgroMind Card\n\n🌾 සම්බන්ධතා දෝෂයකි\n\n📌 Status:\nAI සේවාදායකය තාවකාලිකව ක්‍රියාවිරහිතයි.\n\n🧠 AI Analysis:\n- දුර්වල අන්තර්ජාල සම්බන්ධතාවය\n- සේවාදායකයේ තදබදය\n\n💊 Recommended Solution:\n- ඔබගේ දුරකථනයේ අන්තර්ජාලය පරීක්ෂා කරන්න\n- විනාඩි කිහිපයකින් නැවත ප්‍රශ්නය යොමු කරන්න\n- ඉහළින් ඇති 'Demo' අත්හදා බලන්න\n\n🌿 Organic Option:\nස්වභාවික ක්‍රම ගැන නොබැඳිව දැනුවත් වන්න.\n\n⚡ Quick Action:\nපිටුව නැවත යාවත්කාලීන (reload) කරන්න.\n\n💡 Tip:\nවගා ගැටළු වලදී නිතරම 1920 කෘෂිකාර්මික ඇමතුම් මධ්‍යස්ථානයද ඇමතිය හැක.\n\n❓ Ask Farmer:\nප්‍රශ්නය නැවත කෙටියෙන් යොමු කළ හැකිද?",
            title: "සම්බන්ධතා දෝෂයකි",
            status: "AI සේවාදායකය තාවකාලිකව ක්‍රියාවිරහිතයි.",
            analysis: ["දුර්වල අන්තර්ජාල සම්බන්ධතාවය", "සේවාදායකයේ තදබදය"],
            solution: [
              "ඔබගේ දුරකථනයේ අන්තර්ජාලය පරීක්ෂා කරන්න",
              "විනාඩි කිහිපයකින් නැවත ප්‍රශ්නය යොමු කරන්න",
              "ඉහළින් ඇති 'Demo' අත්හදා බලන්න"
            ],
            organicOption: "ස්වභාවික ක්‍රම ගැන නොබැඳිව දැනුවත් වන්න.",
            quickAction: "පිටුව නැවත යාවත්කාලීන (reload) කරන්න.",
            tip: "වගා ගැටළු වලදී නිතරම 1920 කෘෂිකාර්මික ඇමතුම් මධ්‍යස්ථානයද ඇමතිය හැක.",
            askFarmer: "ප්‍රශ්නය නැවත කෙටියෙන් යොමු කළ හැකිද?"
          },
          timestamp: new Date()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handlePresetClick = (demo: typeof PRESET_DEMOS[0]) => {
    setSelectedRegion(demo.region.toLowerCase());
    if (demo.id === "chili-pest") {
      setSelectedLanguage("ta");
    } else if (demo.id === "irrigation-issue") {
      setSelectedLanguage("en");
    } else {
      setSelectedLanguage("si");
    }
    setSelectedMode(demo.mode as any);
    setShowDemoModal(false);
    handleSendMessage(demo.message, demo.mode as any);
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setGeneratingImage(true);

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: imagePrompt,
          size: imageSize,
          aspectRatio: imageAspectRatio
        })
      });

      if (!response.ok) {
        throw new Error("Failed to generate illustration");
      }

      const data = await response.json();
      setGeneratedImages((prev) => [
        { url: data.imageUrl, prompt: imagePrompt, timestamp: new Date() },
        ...prev
      ]);
      setImagePrompt("");
    } catch (error) {
      console.error(error);
      alert("පින්තූරය නිපදවීමට නොහැකි විය. (Failed to generate image.)");
    } finally {
      setGeneratingImage(false);
    }
  };

  const triggerVoiceRead = (card: AgroMindCardData, id: string) => {
    if (speakingMessageId === id) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = `${card.title}. තත්ත්වය: ${card.status}. විසඳුම: ${card.solution.join(", ")}. කාබනික උපදෙස: ${card.organicOption}. උපදෙස: ${card.tip}`;
    const utterance = new SpeechSynthesisUtterance(cleanText);

    if (selectedLanguage === "ta") {
      utterance.lang = "ta-IN";
    } else if (selectedLanguage === "en") {
      utterance.lang = "en-US";
    } else {
      utterance.lang = "si-LK";
    }

    utterance.onend = () => {
      setSpeakingMessageId(null);
    };

    setSpeakingMessageId(id);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="min-h-screen bg-[#F0F4EF] text-[#1A2E1A] flex flex-col font-sans selection:bg-[#2D5A27] selection:text-white" id="agromind-root-layout">
      {/* Bento Grid Header */}
      <header className="bg-[#2D5A27] text-white py-4 px-6 sticky top-0 z-40 shadow-md border-b-2 border-[#9ADE7B]/20" id="agromind-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-2xl border border-white/20">
              <Sprout className="w-6 h-6 text-[#9ADE7B]" />
            </div>
            <div>
              <h1 className="text-2xl font-black italic underline decoration-wavy decoration-[#9ADE7B] tracking-wide flex items-center gap-2">
                AgroMind AI
              </h1>
              <p className="text-xs opacity-85">Smart Farming Assistant for Sri Lanka 🇱🇰</p>
            </div>
          </div>

          {/* Quick interactive utility links */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            {/* Direct Language Switcher */}
            <div className="bg-white/10 p-0.5 rounded-xl flex items-center border border-white/15">
              <button
                onClick={() => setSelectedLanguage("si")}
                className={`px-3 py-1 text-xs font-black rounded-lg transition-all ${
                  selectedLanguage === "si" ? "bg-white text-[#2D5A27] shadow-sm" : "text-white/80 hover:text-white"
                }`}
                id="lang-btn-si"
              >
                සිංහල
              </button>
              <button
                onClick={() => setSelectedLanguage("ta")}
                className={`px-3 py-1 text-xs font-black rounded-lg transition-all ${
                  selectedLanguage === "ta" ? "bg-white text-[#2D5A27] shadow-sm" : "text-white/80 hover:text-white"
                }`}
                id="lang-btn-ta"
              >
                தமிழ்
              </button>
              <button
                onClick={() => setSelectedLanguage("en")}
                className={`px-3 py-1 text-xs font-black rounded-lg transition-all ${
                  selectedLanguage === "en" ? "bg-white text-[#2D5A27] shadow-sm" : "text-white/80 hover:text-white"
                }`}
                id="lang-btn-en"
              >
                English
              </button>
            </div>

            {/* Clear Board Icon */}
            <button
              onClick={setInitialWelcome}
              className="p-2 text-white/80 hover:text-rose-300 hover:bg-white/10 rounded-xl border border-white/10 transition-colors"
              title="Reset Chat"
              id="clear-chat-btn"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Bento Responsive Grid Container */}
      <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex-1 flex flex-col md:flex-row gap-6 overflow-hidden" id="agromind-main">
        
        {/* LEFT COLUMN: BRAND & REGION STATUS */}
        <div className="w-full md:w-64 flex flex-col gap-4 shrink-0" id="left-sidebar-bento">
          {/* Logo brand box inside bento */}
          <div className="p-6 bg-[#2D5A27] rounded-3xl text-white shadow-lg relative overflow-hidden group">
            <div className="absolute right-0 top-0 translate-x-2 -translate-y-2 w-16 h-16 bg-white/5 rounded-full" />
            <h2 className="text-xl font-bold flex items-center gap-2 italic underline decoration-wavy decoration-[#9ADE7B]">
              AgroMind AI
            </h2>
            <p className="text-[11px] mt-2 opacity-80 leading-relaxed">
              Serving local farmers in Sinhala, Tamil, and English. Designed to prevent disease, guide fertilizer, and suggest smart crops.
            </p>
          </div>

          {/* Quick District selection widget */}
          <div className="bg-white p-5 rounded-3xl border border-[#2D5A27]/10 shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#2D5A27] tracking-wider uppercase">
              <MapPin className="w-4 h-4 text-[#2D5A27]" />
              <span>දිස්ත්‍රික්කය (District)</span>
            </div>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-[#F0F4EF] border-2 border-transparent hover:border-[#2D5A27]/20 text-[#1A2E1A] text-xs font-bold rounded-xl px-3 py-2 outline-none w-full transition-colors"
              id="region-selector"
            >
              <option value="">-- All Sri Lanka --</option>
              {SRI_LANKA_REGIONS.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.name.split(" ")[0]} ({region.name.includes("Dry") ? "Dry" : region.name.includes("Wet") ? "Wet" : "Inter"})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-slate-500 italic">
              Configures custom seasonal weather & soil advice automatically for your region.
            </p>
          </div>

          {/* User Status Bento card */}
          <div className="p-5 bg-[#DCE6D9] rounded-3xl border-2 border-dashed border-[#2D5A27]/20 flex flex-col gap-1.5 text-[#1A2E1A]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#2D5A27]/60">Active District Soil</p>
            <p className="text-sm font-black flex items-center gap-1.5">
              📍 {selectedRegion ? SRI_LANKA_REGIONS.find((r) => r.id === selectedRegion)?.name.split(" ")[0] : "Island General"}
            </p>
            <p className="text-xs text-[#2D5A27] leading-relaxed">
              {selectedRegion
                ? `Main crops: ${SRI_LANKA_REGIONS.find((r) => r.id === selectedRegion)?.mainCrops}`
                : "Perfect for Rice, Chili, Tomatoes & Legumes"}
            </p>
          </div>

          {/* Try Demo scenario card */}
          <div className="bg-white p-5 rounded-3xl border border-[#2D5A27]/10 shadow-sm flex flex-col gap-2.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Agricultural Examples</span>
            <button
              onClick={() => setShowDemoModal(true)}
              className="bg-[#F0F4EF] hover:bg-[#DCE6D9] text-[#2D5A27] text-xs font-black py-2.5 px-4 rounded-xl transition-all border border-[#2D5A27]/10 flex items-center justify-center gap-1.5"
              id="demo-modal-trigger"
            >
              🧪 Run 3 Demo Cases
            </button>
          </div>
        </div>

        {/* MIDDLE COLUMN: THE CENTERPIECE ACTIVE CHAT/IMAGE CARD WORKSPACE */}
        <div className="flex-1 flex flex-col gap-5 min-h-[500px]" id="centerpiece-bento-card">
          {/* Bento Mode Tab switchers */}
          <div className="flex bg-white/70 p-1.5 rounded-2xl border border-[#2D5A27]/10" id="tabs-toggle">
            <button
              onClick={() => setImageTab(false)}
              className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                !imageTab ? "bg-[#2D5A27] text-white shadow" : "text-slate-600 hover:text-[#1A2E1A]"
              }`}
              id="tab-chat-assistant"
            >
              <Compass className="w-4 h-4" />
              <span>Smart Assistant (AI Chat)</span>
            </button>
            <button
              onClick={() => setImageTab(true)}
              className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                imageTab ? "bg-[#2D5A27] text-white shadow" : "text-slate-600 hover:text-[#1A2E1A]"
              }`}
              id="tab-image-illustrator"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Crop Illustrator (1K-4K)</span>
            </button>
          </div>

          {/* The Active centerpiece card frame with thick top border */}
          <div className="flex-1 bg-white rounded-[32px] shadow-xl border-t-[12px] border-[#2D5A27] flex flex-col overflow-hidden" id="active-ui-card">
            {/* Header of dynamic centerpiece card */}
            <div className="bg-[#2D5A27] py-3.5 px-6 flex justify-between items-center text-white">
              <span className="font-bold text-sm tracking-wider flex items-center gap-2">
                🌾 {imageTab ? "Crop Image Studio" : "AgroMind Assistance Feed"}
              </span>
              <span className="text-[10px] bg-white/20 px-3 py-1 rounded-full uppercase font-black tracking-wider">
                {imageTab ? "AI Generator" : `${selectedMode.toUpperCase().replace("-", " ")} MODE`}
              </span>
            </div>

            {/* Centerpiece content body */}
            {!imageTab ? (
              <div className="flex-1 flex flex-col p-5 overflow-hidden" id="chat-centerpiece-container">
                {/* Messages feed viewport */}
                <div className="flex-1 overflow-y-auto space-y-4 max-h-[460px] mb-4 pr-1" id="chat-messages-viewport">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex flex-col gap-1.5 ${msg.role === "user" ? "items-end" : "items-start"}`} id={`message-${msg.id}`}>
                      {/* Name tag */}
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">
                        {msg.role === "user" ? "Farmer (ඔබ)" : "AgroMind Intelligence"}
                      </span>

                      {msg.role === "user" ? (
                        /* User message layout */
                        <div className="bg-[#F0F4EF] border border-[#2D5A27]/25 text-[#1A2E1A] px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-[85%] text-xs sm:text-sm font-semibold shadow-sm">
                          {msg.text}
                          {msg.mode && (
                            <span className="mt-1.5 block text-[8px] uppercase tracking-wider font-extrabold text-[#2D5A27]">
                              Mode: {msg.mode}
                            </span>
                          )}
                        </div>
                      ) : (
                        /* Bot message card styled precisely to standard */
                        <div className="w-full max-w-[95%] space-y-3" id={`bubble-bot-${msg.id}`}>
                          {msg.text && !msg.card && (
                            <div className="bg-[#F0F4EF] border border-emerald-900/10 text-[#1A2E1A] px-4 py-3 rounded-2xl rounded-tl-sm text-xs sm:text-sm shadow-sm whitespace-pre-wrap">
                              {msg.text}
                            </div>
                          )}

                          {msg.card && (
                            <div className="bg-white border border-[#2D5A27]/10 rounded-2xl overflow-hidden shadow-md" id={`card-agro-${msg.id}`}>
                              {/* Inner Card banner */}
                              <div className="bg-[#2D5A27]/5 py-2.5 px-4 border-b border-[#2D5A27]/10 flex items-center justify-between">
                                <span className="text-xs font-black text-[#2D5A27]">🌾 AgroMind Card</span>
                                <button
                                  onClick={() => triggerVoiceRead(msg.card!, msg.id)}
                                  className={`p-1 rounded-lg transition-all ${
                                    speakingMessageId === msg.id ? "bg-rose-100 text-rose-700 animate-pulse" : "bg-[#F0F4EF] text-[#2D5A27] hover:bg-[#DCE6D9]"
                                  }`}
                                  title="Listen to audio translation"
                                >
                                  <Volume2 className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Main Card grid */}
                              <div className="p-4 space-y-3.5 text-xs sm:text-sm">
                                {/* Title */}
                                <h3 className="text-lg font-black text-[#2D5A27]">
                                  🌾 {msg.card.title}
                                </h3>

                                {/* Status */}
                                <div className="bg-orange-50/80 p-3 rounded-xl border border-orange-200/50 flex items-start gap-2 text-[#1A2E1A]">
                                  <span className="font-bold text-orange-800 uppercase text-[10px] bg-orange-100 px-2 py-0.5 rounded shrink-0">📌 Status</span>
                                  <span className="font-semibold text-orange-950">{msg.card.status}</span>
                                </div>

                                {/* AI Analysis & solutions in dynamic layout */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  {/* Causes column */}
                                  <div className="space-y-1.5">
                                    <h4 className="font-extrabold text-[#2D5A27] uppercase text-[10px] tracking-wider flex items-center gap-1">
                                      <Sparkles className="w-3.5 h-3.5" />
                                      <span>🧠 AI Analysis</span>
                                    </h4>
                                    <ul className="space-y-1 pl-1">
                                      {msg.card.analysis.map((cause, idx) => (
                                        <li key={idx} className="flex items-start gap-1.5 text-slate-700 font-medium">
                                          <span className="text-[#2D5A27] font-bold">•</span>
                                          <span>{cause}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  {/* Solutions column */}
                                  <div className="space-y-1.5">
                                    <h4 className="font-extrabold text-[#2D5A27] uppercase text-[10px] tracking-wider flex items-center gap-1">
                                      <Check className="w-3.5 h-3.5" />
                                      <span>💊 Solutions</span>
                                    </h4>
                                    <div className="space-y-1.5">
                                      {msg.card.solution.map((sol, idx) => (
                                        <p key={idx} className="bg-[#F5F9F4] p-2 rounded-lg border-l-4 border-[#2D5A27] text-[11px] font-bold text-slate-800">
                                          {idx + 1}. {sol}
                                        </p>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                {/* Organic Option & Quick action in boxes */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                  <div className="bg-[#E8F5E9] p-3.5 rounded-2xl border border-[#2D5A27]/20 text-[#1B5E20]">
                                    <p className="font-bold text-[10px] uppercase tracking-wider mb-1 italic">🌿 Organic Option</p>
                                    <p className="text-[11px] leading-relaxed">{msg.card.organicOption}</p>
                                  </div>

                                  <div className="bg-[#FFF3E0] p-3.5 rounded-2xl border border-orange-200 text-orange-900">
                                    <p className="font-bold text-[10px] uppercase tracking-wider mb-1">⚡ Quick Action</p>
                                    <p className="text-[11px] font-bold italic underline leading-relaxed">{msg.card.quickAction}</p>
                                  </div>
                                </div>

                                {/* Tip & Ask farmer footer of card */}
                                <div className="border-t pt-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                  <div className="flex items-center gap-2 text-slate-600">
                                    <span className="text-base">💡</span>
                                    <p className="text-[11px] italic">Tip: {msg.card.tip}</p>
                                  </div>
                                  <div className="bg-[#F0F4EF] px-3.5 py-1.5 rounded-xl border border-slate-200/55 w-full sm:w-auto">
                                    <span className="block text-[8px] font-extrabold text-[#2D5A27]/60 uppercase">❓ Ask Farmer</span>
                                    <p className="font-bold text-[11px] text-[#1A2E1A]">{msg.card.askFarmer}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {loading && (
                    <div className="flex items-start gap-2.5" id="chat-loading-indicator">
                      <Bot className="w-5 h-5 text-[#2D5A27] animate-bounce shrink-0" />
                      <div className="bg-[#F0F4EF] border border-[#2D5A27]/10 text-[#2D5A27] px-4 py-2.5 rounded-2xl rounded-tl-sm text-xs flex items-center gap-2 font-bold shadow-sm">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>AgroMind is designing custom card for your crop...</span>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Simulated quick pills */}
                <div className="flex flex-wrap gap-1.5 mb-3.5" id="simulated-buttons">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest mr-1 self-center">⚡ Suggest:</span>
                  <button
                    onClick={() => setInputText("Rice blast disease control")}
                    className="bg-[#F0F4EF] hover:bg-[#DCE6D9] text-[#2D5A27] text-[10px] font-bold py-1 px-2.5 rounded-lg transition-colors border border-transparent hover:border-[#2D5A27]/15"
                  >
                    🌾 rice blast help
                  </button>
                  <button
                    onClick={() => setInputText("What crops grow in Maha season")}
                    className="bg-[#F0F4EF] hover:bg-[#DCE6D9] text-[#2D5A27] text-[10px] font-bold py-1 px-2.5 rounded-lg transition-colors border border-transparent hover:border-[#2D5A27]/15"
                  >
                    🍂 Maha season advice
                  </button>
                  <button
                    onClick={() => setInputText("Liquid fertilizer organic")}
                    className="bg-[#F0F4EF] hover:bg-[#DCE6D9] text-[#2D5A27] text-[10px] font-bold py-1 px-2.5 rounded-lg transition-colors border border-transparent hover:border-[#2D5A27]/15"
                  >
                    💊 compost liquid recipe
                  </button>
                </div>

                {/* Input Action Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="bg-[#F0F4EF] p-2 rounded-2xl border-2 border-transparent hover:border-[#2D5A27]/20 transition-all flex items-center gap-2"
                  id="chat-input-form"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={
                      selectedLanguage === "si"
                        ? "ඔබගේ වගා ගැටළුව හෝ ලෙඩ රෝගය මෙහි ලියන්න..."
                        : selectedLanguage === "ta"
                        ? "உங்கள் பயிர் பிரச்சனை அல்லது நோயை இங்கே எழுதவும்..."
                        : "Describe leaf color, spots, or ask crop fertilizer advice..."
                    }
                    className="flex-1 bg-transparent border-0 outline-none focus:ring-0 text-[#1A2E1A] placeholder-slate-400 text-xs sm:text-sm px-3 py-2"
                    disabled={loading}
                    id="chat-input-field"
                  />
                  <button
                    type="submit"
                    disabled={loading || !inputText.trim()}
                    className="bg-[#2D5A27] hover:bg-[#1B5E20] disabled:bg-slate-300 disabled:text-slate-500 text-white p-2.5 sm:p-3 rounded-xl transition-all shadow-md shrink-0 flex items-center justify-center cursor-pointer"
                    id="chat-submit-btn"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            ) : (
              /* Centerpiece content body: Crop Illustrator panel */
              <div className="flex-1 p-5 overflow-y-auto space-y-5" id="image-centerpiece-container">
                <div className="bg-[#E8F5E9] p-4 rounded-2xl border border-[#2D5A27]/20 flex items-start gap-3">
                  <ImageIcon className="w-5 h-5 text-[#2D5A27] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-black text-[#2D5A27] uppercase tracking-wider">Crop and Organic Infrastructure Illustration Studio</h4>
                    <p className="text-[11px] text-[#1A2E1A] leading-relaxed mt-1">
                      Illustrate modern compost bins, banana leaf shades, organic crop defenses, or plant layout ideas with professional resolution configurations.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Setup parameters */}
                  <div className="lg:col-span-5 space-y-4">
                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-1.5">What to illustrate?</label>
                      <textarea
                        value={imagePrompt}
                        onChange={(e) => setImagePrompt(e.target.value)}
                        placeholder="e.g., Sri Lankan chili layout inside dynamic drip irrigation, high detail farming catalog vector sketch"
                        rows={3}
                        className="w-full bg-[#F0F4EF] border-2 border-transparent focus:border-[#2D5A27]/20 rounded-xl p-3 text-xs text-[#1A2E1A] outline-none resize-none placeholder-slate-400"
                        id="img-prompt-textarea"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Resolution scale */}
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5">Resolution</label>
                        <select
                          value={imageSize}
                          onChange={(e) => setImageSize(e.target.value as any)}
                          className="w-full bg-[#F0F4EF] text-[#1A2E1A] border-0 text-xs font-bold rounded-xl px-2.5 py-2 outline-none"
                        >
                          <option value="1K">1K Standard HD</option>
                          <option value="2K">2K Quad Detail</option>
                          <option value="4K">4K Ultra Catalog</option>
                        </select>
                      </div>

                      {/* Aspect Scale */}
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5">Aspect Ratio</label>
                        <select
                          value={imageAspectRatio}
                          onChange={(e) => setImageAspectRatio(e.target.value)}
                          className="w-full bg-[#F0F4EF] text-[#1A2E1A] border-0 text-xs font-bold rounded-xl px-2.5 py-2 outline-none"
                        >
                          <option value="1:1">1:1 Square</option>
                          <option value="4:3">4:3 Landscape</option>
                          <option value="16:9">16:9 HD Wide</option>
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={handleGenerateImage}
                      disabled={generatingImage || !imagePrompt.trim()}
                      className="w-full bg-[#2D5A27] hover:bg-[#1B5E20] disabled:bg-slate-300 disabled:text-slate-500 text-white font-extrabold text-xs py-3 rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {generatingImage ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Generating illustration...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-[#9ADE7B]" />
                          <span>Generate {imageSize} Illustration</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Gallery */}
                  <div className="lg:col-span-7 flex flex-col gap-3">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Illustration Gallery</h4>
                    {generatedImages.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                        <ImageIcon className="w-10 h-10 text-slate-300 mb-2" />
                        <span className="text-xs text-slate-500 font-bold">Your illustrations will appear here.</span>
                        <p className="text-[10px] text-slate-400 mt-1">Illustrating helps visually explain compost setups to rural workers.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto">
                        {generatedImages.map((img, idx) => (
                          <div key={idx} className="bg-white border border-[#2D5A27]/10 rounded-xl overflow-hidden shadow-sm">
                            <div className="relative aspect-video bg-[#F0F4EF] overflow-hidden">
                              <img src={img.url} alt={img.prompt} className="object-cover w-full h-full" referrerPolicy="no-referrer" />
                            </div>
                            <div className="p-2.5">
                              <p className="text-[10px] text-slate-700 font-bold line-clamp-2">{img.prompt}</p>
                              <span className="text-[8px] text-[#2D5A27] font-black uppercase mt-1 block">1K-4K Illustration</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE FORECAST WIDGET & CROP ADVISORS */}
        <div className="w-full md:w-72 flex flex-col gap-4 shrink-0" id="right-sidebar-bento">
          {/* Weather action forecasting widget */}
          <div className="bg-[#C8E6C9] rounded-[32px] p-5 shadow-md flex flex-col justify-between border-2 border-white text-[#1A2E1A]" id="weather-widget">
            <div className="flex justify-between items-start">
              <span className="text-3xl">🌧️</span>
              <span className="bg-white/50 px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase">Live Advice</span>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-black text-[#2D5A27]">31°C</p>
              <p className="font-extrabold text-sm text-[#1A2E1A]">අද වගාවට වැසි හිතකරයි (Humid Days)</p>
              <p className="text-[10px] opacity-75">
                {selectedRegion ? `District: ${selectedRegion.toUpperCase()}` : "Kurunegala • Live Island Climate"}
              </p>
            </div>
            <div className="mt-3 bg-[#2D5A27] text-white p-3 rounded-2xl text-[11px] leading-relaxed font-semibold">
              <b>Advice:</b> Perfect soil humidity for applying neem cakes and composting beds. Check leaves for any whiteflies or snails.
            </div>
          </div>

          {/* Crop Advisor widget */}
          <div className="bg-white rounded-[32px] p-5 shadow-md border border-[#2D5A27]/10 flex flex-col gap-2.5 text-[#1A2E1A]" id="crop-advisor-widget">
            <p className="text-xs font-black text-[#2D5A27] uppercase tracking-widest flex items-center gap-1.5">
              <Sprout className="w-4 h-4 text-[#2D5A27]" />
              <span>🌾 Best Crop Picks</span>
            </p>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Currently recommended crops for Sri Lankan dry & wet zones:
            </p>
            <div className="flex flex-wrap gap-1.5 mt-1">
              <span className="bg-[#F0F4EF] px-2.5 py-1 rounded-full text-[10px] font-bold text-[#2D5A27]">Paddy Rice (වී)</span>
              <span className="bg-[#F0F4EF] px-2.5 py-1 rounded-full text-[10px] font-bold text-[#2D5A27]">Cowpea (කව්පි)</span>
              <span className="bg-[#F0F4EF] px-2.5 py-1 rounded-full text-[10px] font-bold text-[#2D5A27]">Chili (මිරිස්)</span>
              <span className="bg-[#F0F4EF] px-2.5 py-1 rounded-full text-[10px] font-bold text-[#2D5A27]">Rambutan (රඹුටන්)</span>
            </div>
          </div>

          {/* Quick Mode Switcher as Bento widget */}
          <div className="bg-[#2D5A27] rounded-[32px] p-5 shadow-lg flex flex-col gap-3 justify-center text-white" id="bento-modes-swap">
            <span className="text-[10px] text-[#9ADE7B] uppercase tracking-wider font-extrabold text-center block">Quick Mode Swap</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSelectedMode("crop-doctor")}
                className={`py-2 px-1 rounded-xl text-[10px] font-bold border transition-all ${
                  selectedMode === "crop-doctor" ? "bg-white text-[#2D5A27] border-white shadow-sm" : "bg-white/10 hover:bg-white/20 border-white/10"
                }`}
              >
                🌱 Crop Doctor
              </button>
              <button
                onClick={() => setSelectedMode("crop-advisor")}
                className={`py-2 px-1 rounded-xl text-[10px] font-bold border transition-all ${
                  selectedMode === "crop-advisor" ? "bg-white text-[#2D5A27] border-white shadow-sm" : "bg-white/10 hover:bg-white/20 border-white/10"
                }`}
              >
                🌾 Advisor
              </button>
              <button
                onClick={() => setSelectedMode("weather-farm")}
                className={`py-2 px-1 rounded-xl text-[10px] font-bold border transition-all ${
                  selectedMode === "weather-farm" ? "bg-white text-[#2D5A27] border-white shadow-sm" : "bg-white/10 hover:bg-white/20 border-white/10"
                }`}
              >
                🌧️ Weather Help
              </button>
              <button
                onClick={() => setSelectedMode("fertilizer")}
                className={`py-2 px-1 rounded-xl text-[10px] font-bold border transition-all ${
                  selectedMode === "fertilizer" ? "bg-white text-[#2D5A27] border-white shadow-sm" : "bg-white/10 hover:bg-white/20 border-white/10"
                }`}
              >
                💊 Fertilizer
              </button>
            </div>
            <p className="text-[9px] text-white/50 text-center uppercase tracking-tight">Tap any button to trigger</p>
          </div>
        </div>
      </main>

      {/* Demo Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" id="demo-modal-overlay">
          <div className="bg-white border border-[#2D5A27]/20 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden p-6 space-y-4" id="demo-modal-body">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-black text-[#2D5A27] flex items-center gap-1.5">
                <span>🧪 Select Sri Lankan Farming Case Demo</span>
              </h3>
              <button
                onClick={() => setShowDemoModal(false)}
                className="text-slate-500 hover:text-[#2D5A27] text-xs bg-[#F0F4EF] p-1.5 rounded-lg"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3">
              {PRESET_DEMOS.map((demo) => (
                <div
                  key={demo.id}
                  onClick={() => handlePresetClick(demo)}
                  className="bg-[#F0F4EF]/50 hover:bg-[#F0F4EF] border border-[#2D5A27]/10 hover:border-[#2D5A27]/40 p-3.5 rounded-2xl transition-all cursor-pointer flex flex-col gap-1 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#2D5A27] group-hover:underline">
                      {demo.title}
                    </span>
                    <span className="text-[9px] bg-white border border-slate-200 text-slate-500 px-2 py-0.5 rounded-md">
                      District: {demo.region}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 italic">"{demo.message}"</p>
                  <span className="text-[9px] text-emerald-700 uppercase font-black tracking-wider block mt-1">
                    🎯 Mode: {demo.mode}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-[#F0F4EF] p-3 rounded-xl border border-slate-200 text-center">
              <p className="text-[9px] text-slate-500">
                Selecting a case automatically updates the language context and trigger modes to demonstrate full assistant compliance!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Footer System Credits */}
      <footer className="bg-[#2D5A27] text-white/80 border-t border-[#9ADE7B]/20 py-4 px-4 text-center text-xs" id="agromind-footer">
        <p>© 2026 AgroMind AI Sri Lanka • Designed for Anuradhapura, Nuwara Eliya, Gampaha, Jaffna, Hambantota & Badulla</p>
      </footer>
    </div>
  );
}
