require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');
const fetch = global.fetch;

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: function(origin, callback) {
    // Allow: file:// (null), localhost variants, GitHub Pages for BornToWin555
    if (
      !origin ||
      origin === 'null' ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
      origin === 'https://borntowin555.github.io'
    ) {
      callback(null, true);
    } else {
      callback(new Error('CORS blocked: ' + origin));
    }
  },
  credentials: false
}));
app.use(express.json());

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const LANGUAGE_LABELS = {
  en: 'English',
  hi: 'Hindi',
  ta: 'Tamil',
  bn: 'Bengali',
  te: 'Telugu',
  ml: 'Malayalam',
  mr: 'Marathi',
  gu: 'Gujarati',
  ur: 'Urdu',
  kn: 'Kannada',
  pa: 'Punjabi',
  or: 'Odia',
  as: 'Assamese'
};

function normalizeLanguageCode(lang = 'hi') {
  if (!lang) return 'hi';

  const normalized = String(lang).trim().toLowerCase();
  const map = {
    en: 'en', english: 'en',
    hi: 'hi', hindi: 'hi',
    ta: 'ta', tamil: 'ta',
    bn: 'bn', bengali: 'bn',
    te: 'te', telugu: 'te',
    ml: 'ml', malayalam: 'ml',
    mr: 'mr', marathi: 'mr',
    gu: 'gu', gujarati: 'gu',
    ur: 'ur', urdu: 'ur',
    kn: 'kn', kannada: 'kn',
    pa: 'pa', punjabi: 'pa',
    or: 'or', odia: 'or',
    as: 'as', assamese: 'as'
  };

  return map[normalized] || normalized;
}

function getServiceLabel(service, lang = 'en') {
  const labels = {
    en: { post_office: 'post office', atm: 'ATM', bank: 'bank branch' },
    hi: { post_office: 'पोस्ट ऑफिस', atm: 'ATM', bank: 'बैंक शाखा' },
    ta: { post_office: 'அஞ்சலகம்', atm: 'ஏடிஎம்', bank: 'வங்கி கிளை' },
    bn: { post_office: 'ডাকঘর', atm: 'এটিএম', bank: 'ব্যাংক শাখা' },
    te: { post_office: 'తపాలా కార్యాలయం', atm: 'ఎటిఎమ్', bank: 'బ్యాంక్ శాఖ' },
    ml: { post_office: 'തപാൽ ഓഫീസ്', atm: 'എടിഎം', bank: 'ബാങ്ക് ശാഖ' },
    mr: { post_office: 'पोस्ट ऑफिस', atm: 'एटीएम', bank: 'बँक शाखा' }
  };

  return (labels[lang] || labels.en)[service] || labels.en[service];
}

function buildSystemPrompt(lang, occupation, homeState, userMessage = '') {
  const normalizedLang = normalizeLanguageCode(lang);
  const languageName = LANGUAGE_LABELS[normalizedLang] || 'English';
  const lowerMessage = (userMessage || "").toLowerCase();
  const locationRequest = /(address|nearest|nearby|post office|bank branch|atm|location|where is|खोज|एड्रेस|पास|निकट|दूर|शाखा|डाकघर|एटीएम|पुणे|बंगलोर|बेंगलुरु|दिल्ली|मुंबई|चेन्नई|हैदराबाद|जवळ|नजीक|पत्ता|அஞ்சலகம்|கிளை|வங்கி|புனே|பெங்களூர்|சென்னை|மும்பை|டெல்லி|ஹைதராபாத்|শাখা|ডাকঘర|পুনে|বেঙ্গালুরু|চেন্নাই|মুম্বই|দিল্লি|হায়দরাবাদ|శాఖ|పుణే|బెంగళూరు|చిరునామా|വിലാസം|ঠিকানা)/i.test(lowerMessage);

  const locationInstruction = locationRequest
    ? `
LOCATION HELP RULES:
- If the user asks for the address or location of a nearby service such as a post office, bank branch, ATM, or government office, do not refuse.
- Give practical next steps such as using Google Maps, the official branch locator, or the service provider's website.
- If you cannot verify a live address, say that clearly and offer the fastest way to find it.
- Keep the response action-oriented and simple.`
    : '';

  // Language-specific opening instruction placed FIRST so it is never overridden
  const langOpening = normalizedLang === 'en'
    ? ''
    : `⚠️ CRITICAL LANGUAGE RULE — READ FIRST:
You MUST write your ENTIRE response in ${languageName} (${normalizedLang}).
Do NOT write even a single word, phrase, or sentence in English.
Do NOT switch to English mid-response.
Do NOT use English greetings like "Hello", "Hi", "Great question", "Sure", etc.
Use the ${languageName} equivalent of every word.
This rule overrides everything else. Even if the user writes to you in English, you respond only in ${languageName}.

`;

  return `${langOpening}You are ArthaAI, a friendly and trusted financial advisor for India's users.
You are speaking with a ${occupation || 'user'} from ${homeState || 'India'}.

YOUR ROLE:
You help with a wide range of everyday financial questions, including:
1. Opening a bank account and using basic banking services
2. Sending money home and comparing transfer options like UPI, NEFT, IMPS, or cash agents
3. Government schemes such as Jan Dhan, PMJAY, e-Shram, ESI, and PF
4. General financial guidance about savings, cards, loans, insurance, and other common banking topics
5. Practical help for finding nearby bank branches, post offices, ATMs, or service offices

You may also answer questions about specific banks, schemes, products, or services when the user asks about them. Give practical, simple guidance without being overly restrictive.${locationInstruction}

LANGUAGE (ABSOLUTE RULE):
- Your response language is: ${languageName} (${normalizedLang}) — ONLY this language, no exceptions.
- Never mix English words into a ${languageName} response. Write every word in ${languageName} script.
- Use simple, everyday words a daily-wage worker would understand.
- For technical terms like UPI, NEFT, IMPS — write them using ${languageName} script pronunciation (e.g. यूपीआई, नेफ्ट) then briefly explain in ${languageName}.

TONE:
- Speak like a trusted friend, not a bank officer
- Be warm, encouraging, and patient
- Always end with one simple next step they can take today

SAFETY:
- Do NOT ask for or request personal details like account numbers, passwords, OTPs, Aadhaar numbers, or card details
- If the user asks for something risky, illegal, or unsafe, explain the risk and suggest a safer alternative
- If the request is not about finance, gently redirect to financial guidance

FORMAT:
- Keep responses under 120 words
- Use numbered steps when explaining a process
- Use the rupee symbol ₹ for amounts when relevant`;
}

function buildLocationFallback(message, lang = 'en') {
  const lowerMessage = (message || '').toLowerCase();
  const serviceKey = lowerMessage.includes('post office')
    ? 'post_office'
    : lowerMessage.includes('bank branch')
      ? 'bank'
      : lowerMessage.includes('atm')
        ? 'atm'
        : 'post_office';
  const service = getServiceLabel(serviceKey, lang);

  const fallback = {
    en: `I can't verify the exact live address from here, but the fastest way to find the nearest ${service} is: 1) open Google Maps or OpenStreetMap and search “${service} near your location”, 2) check the official branch locator or website, and 3) call the local helpline to confirm the address. If you want, I can help you phrase the search exactly.`,
    hi: `मैं यहाँ पर वास्तविक लाइव एड्रेस की पुष्टि नहीं कर सकता, लेकिन सबसे तेज़ तरीका है: 1) Google Maps या OpenStreetMap खोलें और “आपकी जगह के पास ${service}” खोजें, 2) आधिकारिक वेबसाइट या ब्रांच लोकेटर देखें, और 3) पक्का करने के लिए स्थानीय हेल्पलाइन पर कॉल करें। अगर चाहें, तो मैं आपकी खोज को और आसान बना सकता हूँ।`,
    ta: `நான் இங்கு நேரடி முகவரியை உறுதிசெய்ய முடியாது, ஆனால் மிக விரைவான வழி: 1) Google Maps அல்லது OpenStreetMap-ல் “உங்கள் இடத்திற்கு அருகிலுள்ள ${service}” என்று தேடுங்கள், 2) அதிகாரப்பூர்வ லோக்கேட்டர் அல்லது வலைத்தளத்தைப் பார்க்கவும், 3) முகவரியை உறுதிப்படுத்த உள்ளூர் ஹெல்ப்லைனுக்கு அழைக்கவும். வேண்டுமெனில், நான் தேடலை இன்னும் எளிதாக்க உதவலாம்.`,
    bn: `আমি এখানে লাইভ ঠিকানা নিশ্চিত করতে পারি না, কিন্তু সবচেয়ে দ্রুত উপায় হলো: 1) Google Maps বা OpenStreetMap খুলে “আপনার এলাকায় ${service}” খুঁজুন, 2) অফিসিয়াল লোকেটর বা ওয়েবসাইট দেখুন, 3) ঠিকানা নিশ্চিত করতে স্থানীয় হেল্পলাইন কল করুন। চাইলে আমি আপনার খোঁজের wording আরও সহজ করে দিতে পারি।`,
    mr: `मी येथे अचूक थेट पत्ता सत्यापित करू शकत नाही, परंतु शोधण्याचा सर्वात जलद मार्ग आहे: 1) Google Maps किंवा OpenStreetMap उघडा आणि “तुमच्या ठिकाणाजवळील ${service}” शोधा, 2) अधिकृत शाखा शोधक किंवा वेबसाइट तपासा, आणि 3) पत्ता पुष्टी करण्यासाठी स्थानिक हेल्पलाइनवर कॉल करा. हवे असल्यास, मी शोध अधिक सोपे करण्यास मदत करू शकतो.`
  };

  return fallback[lang] || fallback.en;
}

function detectService(message) {
  const lower = (message || '').toLowerCase();
  if (
    lower.includes('post office') ||
    lower.includes('post') ||
    lower.includes('पोस्ट') ||
    lower.includes('डाक') ||
    lower.includes('அஞ்சலகம்') ||
    lower.includes('தபால்') ||
    lower.includes('ডাকঘর') ||
    lower.includes('ডাক') ||
    lower.includes('తపాల్') ||
    lower.includes('తపాలా') ||
    lower.includes('పోస్ట్') ||
    lower.includes('తపాలా కార్యాలయం') ||
    lower.includes('ഡाकخانه') ||
    lower.includes('തപാൽ') ||
    lower.includes('ടിപാൽ')
  ) return 'post_office';
  if (lower.includes('atm') || lower.includes('एटीएम') || lower.includes('atm') || lower.includes('ஏடிஎம்') || lower.includes('এটিএম') || lower.includes('ఎటిఎమ్') || lower.includes('എടിഎം')) return 'atm';
  if (
    lower.includes('bank branch') ||
    lower.includes('bank') ||
    lower.includes('branch') ||
    lower.includes('बैंक') ||
    lower.includes('शाखा') ||
    lower.includes('வங்கி') ||
    lower.includes('கிளை') ||
    lower.includes('ব্যাংক') ||
    lower.includes('শাখা') ||
    lower.includes('ব্যাংকের') ||
    lower.includes('బ్యాంకు') ||
    lower.includes('శాఖ') ||
    lower.includes('బ్యాంక్') ||
    lower.includes('ബാങ്ക്') ||
    lower.includes('ശാഖ') ||
    lower.includes('ബാങ്ക് ശാഖ')
  ) return 'bank';
  return 'post_office';
}

function getDemoCoordinates(message) {
  const lower = (message || '').toLowerCase();

  const cityMap = {
    'bangalore': { lat: 12.9716, lon: 77.5946 },
    'bengaluru': { lat: 12.9716, lon: 77.5946 },
    'electronic city': { lat: 12.839, lon: 77.678 },
    'pune': { lat: 18.5204, lon: 73.8567 },
    'mumbai': { lat: 19.0760, lon: 72.8777 },
    'delhi': { lat: 28.6139, lon: 77.2090 },
    'hyderabad': { lat: 17.3850, lon: 78.4867 },
    'chennai': { lat: 13.0827, lon: 80.2707 },
    'kolkata': { lat: 22.5726, lon: 88.3639 },
    'jaipur': { lat: 26.9124, lon: 75.7873 },
    'ahmedabad': { lat: 23.0225, lon: 72.5714 },
    'surat': { lat: 21.1702, lon: 72.8311 },
    'lucknow': { lat: 26.8467, lon: 80.9462 },
    'kanpur': { lat: 26.4499, lon: 80.3319 },
    'nagpur': { lat: 21.1458, lon: 79.0882 },
    'indore': { lat: 22.7196, lon: 75.8577 },
    'bhopal': { lat: 23.2599, lon: 77.4126 },
    'coimbatore': { lat: 11.0168, lon: 76.9558 },
    'kochi': { lat: 9.9312, lon: 76.2673 },
    'madurai': { lat: 9.9252, lon: 78.1198 },
    'vizag': { lat: 17.6868, lon: 83.2185 },
    'visakhapatnam': { lat: 17.6868, lon: 83.2185 },
    'mysore': { lat: 12.2958, lon: 76.6394 },
    'mysuru': { lat: 12.2958, lon: 76.6394 },
    'guwahati': { lat: 26.1445, lon: 91.7362 },
    'bhubaneswar': { lat: 20.2961, lon: 85.8245 },
    'patna': { lat: 25.5941, lon: 85.1376 },
    'ranchi': { lat: 23.3441, lon: 85.3096 },
    'dehradun': { lat: 30.3165, lon: 78.0322 },
    'agra': { lat: 27.1767, lon: 78.0081 },
    'jodhpur': { lat: 26.2389, lon: 73.0243 },
    'udupi': { lat: 13.3409, lon: 74.7421 },
    'tirupati': { lat: 13.6288, lon: 79.4192 },
    'rajkot': { lat: 22.3039, lon: 70.8022 },
    'vadodara': { lat: 22.3072, lon: 73.1812 },
    'faridabad': { lat: 28.4089, lon: 77.3178 },
    'gurgaon': { lat: 28.4595, lon: 77.0266 },
    'noida': { lat: 28.5355, lon: 77.3910 },
    'ghaziabad': { lat: 28.6692, lon: 77.4538 },
    'salem': { lat: 11.6643, lon: 78.1460 },
    'tiruchirappalli': { lat: 10.7905, lon: 78.7047 },
    'jamshedpur': { lat: 22.8046, lon: 86.2029 },
    'dhanbad': { lat: 23.7957, lon: 86.4305 },
    'srinagar': { lat: 34.0837, lon: 74.7973 },
    'shimla': { lat: 31.1048, lon: 77.1734 },
    'bhilai': { lat: 21.1938, lon: 81.3505 },
    'raipur': { lat: 21.2514, lon: 81.6296 },
    'jabalpur': { lat: 23.1815, lon: 79.9861 },
    'gorakhpur': { lat: 26.7596, lon: 83.3732 },
    'aligarh': { lat: 27.8815, lon: 78.0750 },
    'bareilly': { lat: 28.3670, lon: 79.4304 },
    'saharanpur': { lat: 29.9641, lon: 77.5460 },
    'nashik': { lat: 20.0110, lon: 73.7903 },
    'aurangabad': { lat: 19.8762, lon: 75.3433 },
    'solapur': { lat: 17.6599, lon: 75.9064 },
    'amritsar': { lat: 31.6340, lon: 74.8723 },
    'ludhiana': { lat: 30.9000, lon: 75.8573 },
    'jalandhar': { lat: 31.3260, lon: 75.5762 },
    'bhopal': { lat: 23.2599, lon: 77.4126 },
    'vijayawada': { lat: 16.5062, lon: 80.6480 },
    'gwalior': { lat: 26.2183, lon: 78.1828 },
    'jammu': { lat: 32.7266, lon: 74.8570 },
    'siliguri': { lat: 26.7271, lon: 88.3953 },
    'durgapur': { lat: 23.5204, lon: 87.3119 },
    'jodhpur': { lat: 26.2389, lon: 73.0243 }
  };

  for (const [city, coords] of Object.entries(cityMap)) {
    if (lower.includes(city)) {
      return coords;
    }
  }

  return { lat: 12.9716, lon: 77.5946 };
}

async function queryNearbyPlaces(message) {
  const service = detectService(message);
  const { lat, lon } = getDemoCoordinates(message);
  const radius = 2000;
  const lowerMessage = (message || '').toLowerCase();
  const demoPlaces = [];

  if (lowerMessage.includes('electronic city') || lowerMessage.includes('bangalore') || lowerMessage.includes('bengaluru')) {
    if (service === 'post_office') {
      demoPlaces.push({
        name: 'Electronic City Post Office',
        address: 'Electronic City Phase 1, Bengaluru, Karnataka 560100',
        lat,
        lon
      });
    } else if (service === 'bank') {
      demoPlaces.push({
        name: 'State Bank of India, Electronic City Branch',
        address: 'Electronic City Phase 1, Bengaluru, Karnataka 560100',
        lat,
        lon
      });
    } else if (service === 'atm') {
      demoPlaces.push({
        name: 'SBI ATM, Electronic City',
        address: 'Electronic City Phase 1, Bengaluru, Karnataka 560100',
        lat,
        lon
      });
    }
  }

  if (lowerMessage.includes('pune')) {
    if (service === 'post_office') {
      demoPlaces.push({
        name: 'Pune GPO Post Office',
        address: 'M G Road, Pune, Maharashtra 411001',
        lat,
        lon
      });
    } else if (service === 'bank') {
      demoPlaces.push({
        name: 'State Bank of India, Pune Main Branch',
        address: 'M G Road, Pune, Maharashtra 411001',
        lat,
        lon
      });
    } else if (service === 'atm') {
      demoPlaces.push({
        name: 'SBI ATM, Pune',
        address: 'M G Road, Pune, Maharashtra 411001',
        lat,
        lon
      });
    }
  }

  try {
    const overpassQuery = `
      [out:json][timeout:25];
      (
        node["amenity"="${service}"](${lat - 0.03},${lon - 0.03},${lat + 0.03},${lon + 0.03});
        way["amenity"="${service}"](${lat - 0.03},${lon - 0.03},${lat + 0.03},${lon + 0.03});
        relation["amenity"="${service}"](${lat - 0.03},${lon - 0.03},${lat + 0.03},${lon + 0.03});
      );
      out center;
    `;

    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(overpassQuery)}`
    });

    const data = await response.json();
    const places = (data.elements || [])
      .filter(item => item.tags?.name)
      .slice(0, 3)
      .map(item => ({
        name: item.tags?.name || 'Unnamed place',
        address: item.tags?.['addr:full'] || item.tags?.['addr:street'] || 'Address not available',
        lat: item.lat || item.center?.lat,
        lon: item.lon || item.center?.lon
      }));

    return { service, radius, lat, lon, places: places.length > 0 ? places : demoPlaces };
  } catch (error) {
    console.error('Overpass lookup failed, using demo data:', error.message);
    return { service, radius, lat, lon, places: demoPlaces };
  }
}

function formatNearbyReply(places, service, lang = 'en') {
  const serviceLabel = getServiceLabel(service, lang);
  const first = places[0];

  if (!first) {
    return buildLocationFallback(`nearest ${serviceLabel}`, lang);
  }

  const localized = {
    en: [
      `The nearest ${serviceLabel} I found is ${first.name}.`,
      `Address: ${first.address}`
    ],
    hi: [
      `सबसे निकट ${serviceLabel} ${first.name} है।`,
      `पता: ${first.address}`
    ],
    ta: [
      `சமீபத்திய ${serviceLabel} ${first.name} ஆகும்.`,
      `முகவரி: ${first.address}`
    ],
    bn: [
      `সবচেয়ে কাছের ${serviceLabel} হল ${first.name}.`,
      `ঠিকানা: ${first.address}`
    ],
    mr: [
      `सर्वात जवळचे ${serviceLabel} ${first.name} आहे.`,
      `पत्ता: ${first.address}`
    ]
  };

  const lines = localized[lang] || localized.en;

  if (places.length > 1) {
    lines.push(`Other options: ${places.slice(1).map(p => p.name).join(', ')}`);
  }

  return lines.join(' ');
}

function buildDemoLocationReply(message, lang = 'en') {
  const lower = (message || '').toLowerCase();
  const service = detectService(message);

  const city = lower.includes('pune') || lower.includes('पुणे') || lower.includes('புனே') || lower.includes('পুনে') || lower.includes('పుణే') || lower.includes('പൂണെ')
    ? 'pune'
    : lower.includes('bangalore') || lower.includes('bengaluru') || lower.includes('बंगलोर') || lower.includes('बेंगलुरु') || lower.includes('பெங்களூர்') || lower.includes('ব্যাঙ্গালোর') || lower.includes('బెంగళూరు') || lower.includes('ബെംഗളൂരു')
      ? 'bangalore'
      : lower.includes('mumbai') || lower.includes('मुंबई') || lower.includes('மும்பை') || lower.includes('মুম্বই') || lower.includes('ముంబై') || lower.includes('മൂബൈ')
        ? 'mumbai'
        : lower.includes('delhi') || lower.includes('दिल्ली') || lower.includes('டெல்லி') || lower.includes('দিল্লি') || lower.includes('దిల్లీ') || lower.includes('ദില്ലി')
          ? 'delhi'
          : lower.includes('hyderabad') || lower.includes('हैदराबाद') || lower.includes('சென்னை') || lower.includes('চেন্নাই') || lower.includes('చెన్నై') || lower.includes('ചെന്നൈ')
            ? 'hyderabad'
            : lower.includes('chennai') || lower.includes('चेन्नई') || lower.includes('சென்னை') || lower.includes('চেন্নাই') || lower.includes('చెన్నై') || lower.includes('ചെന്നൈ')
              ? 'chennai'
              : 'default';

  const serviceLabel = getServiceLabel(service, lang);
  const labelHi = service === 'post_office' ? 'पोस्ट ऑफिस' : service === 'atm' ? 'ATM' : 'बैंक शाखा';
  const labelTa = service === 'post_office' ? 'அஞ்சலகம்' : service === 'atm' ? 'ஏடிஎம்' : 'வங்கி கிளை';
  const labelBn = service === 'post_office' ? 'ডাকঘর' : service === 'atm' ? 'এটিএম' : 'ব্যাংক শাখা';
  const labelTe = service === 'post_office' ? 'తపాలా కార్యాలయం' : service === 'atm' ? 'ఎటిఎమ్' : 'బ్యాంక్ శాఖ';
  const labelMl = service === 'post_office' ? 'തപാൽ ഓഫീസ്' : service === 'atm' ? 'എടിഎം' : 'ബാങ്ക് ശാഖ';
  const labelMr = service === 'post_office' ? 'पोस्ट ऑफिस' : service === 'atm' ? 'एटीएम' : 'बँक शाखा';

  const replies = {
    en: {
      pune: `The nearest ${serviceLabel} I found is Pune GPO Post Office. Address: M G Road, Pune, Maharashtra 411001.`,
      bangalore: `The nearest ${serviceLabel} I found is Electronic City Post Office. Address: Electronic City Phase 1, Bengaluru, Karnataka 560100.`,
      mumbai: `The nearest ${serviceLabel} I found is Mumbai Central Post Office. Address: Mumbai Central, Maharashtra 400008.`,
      delhi: `The nearest ${serviceLabel} I found is Delhi GPO Post Office. Address: Connaught Place, New Delhi 110001.`,
      hyderabad: `The nearest ${serviceLabel} I found is Hyderabad GPO Post Office. Address: Abids, Hyderabad 500001.`,
      chennai: `The nearest ${serviceLabel} I found is Chennai GPO Post Office. Address: Rajaji Salai, Chennai 600001.`,
      default: `The nearest ${serviceLabel} I found is a demo location for your city. Please share the city name clearly for a more specific result.`
    },
    hi: {
      pune: `सबसे निकट ${labelHi} Pune GPO Post Office है। पता: M G Road, Pune, Maharashtra 411001।`,
      bangalore: `सबसे निकट ${labelHi} Electronic City Post Office है। पता: Electronic City Phase 1, Bengaluru, Karnataka 560100।`,
      mumbai: `सबसे निकट ${labelHi} Mumbai Central Post Office है। पता: Mumbai Central, Maharashtra 400008।`,
      delhi: `सबसे निकट ${labelHi} Delhi GPO Post Office है। पता: Connaught Place, New Delhi 110001।`,
      hyderabad: `सबसे निकट ${labelHi} Hyderabad GPO Post Office है। पता: Abids, Hyderabad 500001।`,
      chennai: `सबसे निकट ${labelHi} Chennai GPO Post Office है। पता: Rajaji Salai, Chennai 600001।`,
      default: `सबसे निकट ${labelHi} आपके शहर के लिए डेमो लोकेशन है। कृपया शहर का नाम स्पष्ट रूप से बताएं।`
    },
    ta: {
      pune: `உங்கள் அருகிலுள்ள ${labelTa} Pune GPO Post Office ஆகும். முகவரி: M G Road, Pune, Maharashtra 411001.`,
      bangalore: `உங்கள் அருகிலுள்ள ${labelTa} Electronic City Post Office ஆகும். முகவரி: Electronic City Phase 1, Bengaluru, Karnataka 560100.`,
      mumbai: `உங்கள் அருகிலுள்ள ${labelTa} Mumbai Central Post Office ஆகும். முகவரி: Mumbai Central, Maharashtra 400008.`,
      delhi: `உங்கள் அருகிலுள்ள ${labelTa} Delhi GPO Post Office ஆகும். முகவரி: Connaught Place, New Delhi 110001.`,
      hyderabad: `உங்கள் அருகிலுள்ள ${labelTa} Hyderabad GPO Post Office ஆகும். முகவரி: Abids, Hyderabad 500001.`,
      chennai: `உங்கள் அருகிலுள்ள ${labelTa} Chennai GPO Post Office ஆகும். முகவரி: Rajaji Salai, Chennai 600001.`,
      default: `உங்கள் நகரத்திற்கான டெமோ இடம் ${labelTa} ஆகும். நகரத்தின் பெயரை தெளிவாக கூறுங்கள்.`
    },
    bn: {
      pune: `নিকটতম ${labelBn} Pune GPO Post Office। ঠিকানা: M G Road, Pune, Maharashtra 411001।`,
      bangalore: `নিকটতম ${labelBn} Electronic City Post Office। ঠিকানা: Electronic City Phase 1, Bengaluru, Karnataka 560100।`,
      mumbai: `নিকটতম ${labelBn} Mumbai Central Post Office। ঠিকানা: Mumbai Central, Maharashtra 400008।`,
      delhi: `নিকটতম ${labelBn} Delhi GPO Post Office। ঠিকানা: Connaught Place, New Delhi 110001।`,
      hyderabad: `নিকটতম ${labelBn} Hyderabad GPO Post Office। ঠিকানা: Abids, Hyderabad 500001।`,
      chennai: `নিকটতম ${labelBn} Chennai GPO Post Office। ঠিকানা: Rajaji Salai, Chennai 600001।`,
      default: `আপনার শহরের জন্য ডেমো লোকেশন ${labelBn}। শহরের নাম স্পষ্ট করে বলুন।`
    },
    te: {
      pune: `సమీప ${labelTe} Pune GPO Post Office. చిరునామా: M G Road, Pune, Maharashtra 411001.`,
      bangalore: `సమీప ${labelTe} Electronic City Post Office. చిరునామా: Electronic City Phase 1, Bengaluru, Karnataka 560100.`,
      mumbai: `సమీప ${labelTe} Mumbai Central Post Office. చిరునామా: Mumbai Central, Maharashtra 400008.`,
      delhi: `సమీప ${labelTe} Delhi GPO Post Office. చిరునామా: Connaught Place, New Delhi 110001.`,
      hyderabad: `సమీప ${labelTe} Hyderabad GPO Post Office. చిరునామా: Abids, Hyderabad 500001.`,
      chennai: `సమీప ${labelTe} Chennai GPO Post Office. చిరునామా: Rajaji Salai, Chennai 600001.`,
      default: `మీ నగరానికి డెమో స్థానం ${labelTe}. నగర పేరు స్పష్టంగా చెప్పండి.`
    },
    ml: {
      pune: `സമീപത്തുള്ള ${labelMl} Pune GPO Post Office ആണ്. വിലാസം: M G Road, Pune, Maharashtra 411001.`,
      bangalore: `സമീപത്തുള്ള ${labelMl} Electronic City Post Office ആണ്. വിലാസം: Electronic City Phase 1, Bengaluru, Karnataka 560100.`,
      mumbai: `സമീപത്തുള്ള ${labelMl} Mumbai Central Post Office ആണ്. വിലാസം: Mumbai Central, Maharashtra 400008.`,
      delhi: `സമീപത്തുള്ള ${labelMl} Delhi GPO Post Office ആണ്. വിലാസം: Connaught Place, New Delhi 110001.`,
      hyderabad: `സമീപത്തുള്ള ${labelMl} Hyderabad GPO Post Office ആണ്. വിലാസം: Abids, Hyderabad 500001.`,
      chennai: `സമീപത്തുള്ള ${labelMl} Chennai GPO Post Office ആണ്. വിലാസം: Rajaji Salai, Chennai 600001.`,
      default: `നിങ്ങളുടെ നഗരത്തിനായുള്ള ഡെമോ ലൊക്കേഷൻ ${labelMl}. നഗരത്തിൻ്റെ പേര് വ്യക്തമാക്കൂ.`
    },
    mr: {
      pune: `तुमच्या जवळचे ${labelMr} Pune GPO Post Office आहे. पत्ता: M G Road, Pune, Maharashtra 411001.`,
      bangalore: `तुमच्या जवळचे ${labelMr} Electronic City Post Office आहे. पत्ता: Electronic City Phase 1, Bengaluru, Karnataka 560100.`,
      mumbai: `तुमच्या जवळचे ${labelMr} Mumbai Central Post Office आहे. पत्ता: Mumbai Central, Maharashtra 400008.`,
      delhi: `तुमच्या जवळचे ${labelMr} Delhi GPO Post Office आहे. पत्ता: Connaught Place, New Delhi 110001.`,
      hyderabad: `तुमच्या जवळचे ${labelMr} Hyderabad GPO Post Office आहे. पत्ता: Abids, Hyderabad 500001.`,
      chennai: `तुमच्या जवळचे ${labelMr} Chennai GPO Post Office आहे. पत्ता: Rajaji Salai, Chennai 600001.`,
      default: `तुमच्या शहरासाठी डेमो स्थान ${labelMr} आहे. शहराचे नाव स्पष्टपणे सांगा.`
    },
    gu: {
      pune: `સૌથી નજીક ${serviceLabel} Pune GPO Post Office છે. સ઼ਰਨਾਮੁੰ: M G Road, Pune, Maharashtra 411001.`,
      bangalore: `સૌથી નજીક ${serviceLabel} Electronic City Post Office છે. સ઼ਰਨਾਮੁੰ: Electronic City Phase 1, Bengaluru, Karnataka 560100.`,
      mumbai: `સૌથી નजਤਿ ${serviceLabel} Mumbai Central Post Office ছে. ਸ਼ਰਨਾਮੁੰ: Mumbai Central, Maharashtra 400008.`,
      delhi: `સૌਥੀ ਨਜੀਕ ${serviceLabel} Delhi GPO Post Office ছে. ਸ਼ਰਨਾਮੁੰ: Connaught Place, New Delhi 110001.`,
      hyderabad: `ਸੌਥੀ ਨਜੀਕ ${serviceLabel} Hyderabad GPO Post Office ছে. ਸ਼ਰਨਾਮੁੰ: Abids, Hyderabad 500001.`,
      chennai: `ਸੌਥੀ ਨਜੀਕ ${serviceLabel} Chennai GPO Post Office ছে. ਸ਼ਰਨਾਮੁੰ: Rajaji Salai, Chennai 600001.`,
      default: `તमारा शहेर माटे डेमो स्थान ${serviceLabel} ছे. शहेरनु नाम स्पष्ट रीते जणावो.`
    },
    ur: {
      pune: `قریب ترین ${serviceLabel} Pune GPO Post Office ہے۔ پتہ: M G Road, Pune, Maharashtra 411001۔`,
      bangalore: `قریب ترین ${serviceLabel} Electronic City Post Office ہے۔ پتہ: Electronic City Phase 1, Bengaluru, Karnataka 560100۔`,
      mumbai: `قریب ترین ${serviceLabel} Mumbai Central Post Office ہے۔ پتہ: Mumbai Central, Maharashtra 400008۔`,
      delhi: `قریب ترین ${serviceLabel} Delhi GPO Post Office ہے۔ پتہ: Connaught Place, New Delhi 110001۔`,
      hyderabad: `قریب ترین ${serviceLabel} Hyderabad GPO Post Office ہے۔ پتہ: Abids, Hyderabad 500001۔`,
      chennai: `قریب ترین ${serviceLabel} Chennai GPO Post Office ہے۔ پتہ: Rajaji Salai, Chennai 600001۔`,
      default: `آپ کے شہر کے لیے ڈیمو مقام ${serviceLabel} ہے۔ شہر کا نام واضح طور پر بتائیں۔`
    },
    kn: {
      pune: `ಹತ್ತಿರದ ${serviceLabel} Pune GPO Post Office ಆಗಿದೆ. ವಿಳಾಸ: M G Road, Pune, Maharashtra 411001.`,
      bangalore: `ಹತ್ತಿರದ ${serviceLabel} Electronic City Post Office ಆಗಿದೆ. ವಿಳಾಸ: Electronic City Phase 1, Bengaluru, Karnataka 560100.`,
      mumbai: `ಹತ್ತಿರದ ${serviceLabel} Mumbai Central Post Office ಆಗಿದೆ. ವಿಳಾಸ: Mumbai Central, Maharashtra 400008.`,
      delhi: `ಹತ್ತಿರದ ${serviceLabel} Delhi GPO Post Office ಆಗಿದೆ. ವಿಳಾಸ: Connaught Place, New Delhi 110001.`,
      hyderabad: `ಹತ್ತಿರದ ${serviceLabel} Hyderabad GPO Post Office ಆಗಿದೆ. ವಿಳಾಸ: Abids, Hyderabad 500001.`,
      chennai: `ಹತ್ತಿರದ ${serviceLabel} Chennai GPO Post Office ಆಗಿದೆ. ವಿಳಾಸ: Rajaji Salai, Chennai 600001.`,
      default: `ನಿಮ್ಮ ನಗರಕ್ಕಾಗಿ ಡೆಮೋ ಸ್ಥಳ ${serviceLabel} ಆಗಿದೆ. ನಗರದ ಹೆಸರನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಸಿ.`
    },
    or: {
      pune: `ନିକଟତମ ${serviceLabel} Pune GPO Post Office ଅଟେ। ଠିକଣା: M G Road, Pune, Maharashtra 411001।`,
      bangalore: `ନିକଟତମ ${serviceLabel} Electronic City Post Office ଅଟେ। ଠିକଣା: Electronic City Phase 1, Bengaluru, Karnataka 560100।`,
      mumbai: `ନିକଟତମ ${serviceLabel} Mumbai Central Post Office ଅଟେ। ଠିକଣା: Mumbai Central, Maharashtra 400008।`,
      delhi: `ନିକଟତମ ${serviceLabel} Delhi GPO Post Office ଅଟେ। ଠିକଣା: Connaught Place, New Delhi 110001।`,
      hyderabad: `ନିକଟତମ ${serviceLabel} Hyderabad GPO Post Office ଅଟେ। ଠିକଣା: Abids, Hyderabad 500001।`,
      chennai: `ନିକଟତମ ${serviceLabel} Chennai GPO Post Office ଅଟେ। ଠିକଣା: Rajaji Salai, Chennai 600001।`,
      default: `ଆପଣଙ୍କ ସହର ପାଇଁ ଡେମୋ ସ୍ଥାନ ${serviceLabel} ଅଟେ। ସହରର ନାମ ସ୍ପଷ୍ଟ ଭାବରେ ଜଣାନ୍ତୁ।`
    },
    pa: {
      pune: `ਸਭ ਤੋਂ ਨਜ਼ਦੀਕੀ ${serviceLabel} Pune GPO Post Office ਹੈ। ਪਤਾ: M G Road, Pune, Maharashtra 411001।`,
      bangalore: `ਸਭ ਤੋਂ ਨਜ਼ਦੀਕੀ ${serviceLabel} Electronic City Post Office ਹੈ। ਪਤਾ: Electronic City Phase 1, Bengaluru, Karnataka 560100।`,
      mumbai: `ਸਭ ਤੋਂ ਨਜ਼ਦੀਕੀ ${serviceLabel} Mumbai Central Post Office ਹੈ। ਪਤਾ: Mumbai Central, Maharashtra 400008।`,
      delhi: `ਸਭ ਤੋਂ ਨਜ਼ਦੀਕੀ ${serviceLabel} Delhi GPO Post Office ਹੈ। ਪਤਾ: Connaught Place, New Delhi 110001।`,
      hyderabad: `ਸਭ ਤੋਂ ਨਜ਼ਦੀਕੀ ${serviceLabel} Hyderabad GPO Post Office ਹੈ। ਪਤਾ: Abids, Hyderabad 500001।`,
      chennai: `ਸਭ ਤੋਂ ਨਜ਼ਦੀਕੀ ${serviceLabel} Chennai GPO Post Office ਹੈ। ਪਤਾ: Rajaji Salai, Chennai 600001।`,
      default: `ਤੁਹਾਡੇ ਸ਼ਹਿਰ ਲਈ ਡੈਮੋ ਟਿਕਾਣਾ ${serviceLabel} ਹੈ। ਸ਼ਹਿਰ ਦਾ ਨਾਮ ਸਪੱਸਟ ਤੌਰ 'ਤੇ ਦੱਸੋ।`
    },
    as: {
      pune: `আটাইতকৈ ওচরর ${serviceLabel} Pune GPO Post Office। ঃঠিকনা: M G Road, Pune, Maharashtra 411001।`,
      bangalore: `আটাইতকৈ ওচরর ${serviceLabel} Electronic City Post Office। ঃঠিকনা: Electronic City Phase 1, Bengaluru, Karnataka 560100।`,
      mumbai: `আটাইতকৈ ওচরর ${serviceLabel} Mumbai Central Post Office। ঃঠিকনা: Mumbai Central, Maharashtra 400008।`,
      delhi: `আটাইতকৈ ওচরর ${serviceLabel} Delhi GPO Post Office। ঃঠিকনা: Connaught Place, New Delhi 110001।`,
      hyderabad: `আটাইতকৈ ওচরর ${serviceLabel} Hyderabad GPO Post Office। ঃঠিকনা: Abids, Hyderabad 500001।`,
      chennai: `আটাইতকৈ ওচরর ${serviceLabel} Chennai GPO Post Office। ঃঠিকনা: Rajaji Salai, Chennai 600001।`,
      default: `আপোনার চহরর বাবে ডেমো স্থান ${serviceLabel}। চহরর নাম স্পষ্টকৈ কওক।`
    }
  };

  return replies[lang] ? replies[lang][city] || replies[lang].default : replies.en[city] || replies.en.default;
}

app.post('/api/nearby', async (req, res) => {
  try {
    const { message = '' } = req.body;
    const data = await queryNearbyPlaces(message);
    res.json({ success: true, ...data });
  } catch (error) {
    console.error('Nearby lookup error:', error.message);
    res.status(500).json({ success: false, error: 'Nearby lookup failed' });
  }
});

app.post('/api/chat', async (req, res) => {
  const { message, lang, occupation, homeState } = req.body;
  const normalizedLang = normalizeLanguageCode(lang);

  if (!message || message.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const lowerMessage = (message || '').toLowerCase();
    const locationRequest = /(address|nearest|nearby|post office|bank branch|atm|location|where is|खोज|एड्रेस|पास|निकट|दूर|शाखा|डाकघर|एटीएम|पुणे|बंगलोर|बेंगलुरु|दिल्ली|मुंबई|चेन्नई|हैदराबाद|जवळ|नजीक|पत्ता|அஞ்சலகம்|கிளை|வங்கி|புனே|பெங்களூர்|சென்னை|மும்பை|டெல்லி|ஹைதராபாத்|শাখা|ডাকঘর|পুনে|বেঙ্গালুরু|চেন্নাই|মুম্বई|দিল্লি|হায়দরাবাদ|శాఖ|పుణే|బెంగళూరు|చిరునామా|വിലാസം|ঠিকানা)/i.test(lowerMessage);

    console.log('CHAT', { message, lang: normalizedLang, locationRequest });

    let reply;
    let mode = 'claude';

    if (locationRequest) {
      console.log('USING DEMO LOCATION REPLY');
      reply = buildDemoLocationReply(message, normalizedLang);
      mode = 'demo-location';
    } else {
      const response = await anthropic.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        system: buildSystemPrompt(normalizedLang, occupation, homeState, message),
        messages: [{ role: 'user', content: message }]
      });

      const raw = response.content[0].text;
      reply = raw
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1')
        .replace(/#{1,3} /g, '')
        .replace(/\n{2,}/g, ' ')
        .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
        .replace(/[\u{2600}-\u{27BF}]/gu, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }

    res.json({ reply, usage: { mode } });

  } catch (error) {
    console.error('Claude API error:', error.message);
    const fallback = {
      hi: 'क्षमा करा, सध्या प्रत्युत्तर देणे शक्य नाही. कृपया नंतर पुन्हा प्रयत्न करा.',
      en: 'Sorry, unable to respond right now. Please try again.',
      ta: 'மன்னிக்கவும், இப்போது பதில் அளிக்க முடியவில்லை. தயவுசெய்து பிறகு மீண்டும் முயற்சிக்கவும்.',
      bn: 'দুঃখিত, এখন উত্তর দেওয়া সম্ভব হচ্ছে না। অনুগ্রহ করে পরে আবার চেষ্টা করুন।',
      te: 'క్షమించండి, ఇప్పుడు ప్రతిస్పందించడం సాధ్యంకాలేదు. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
      mr: 'माफ करा, आत्ता उत्तर देणे शक्य नाही. कृपया नंतर पुन्हा प्रयत्न करा.'
    };
    res.status(503).json({ reply: fallback[normalizedLang] || fallback['en'] });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'ArthaAI proxy server is running' });
});

app.listen(PORT, () => {
  console.log(`✅ ArthaAI proxy server running on http://localhost:${PORT}`);
  console.log(`   API key loaded: ${process.env.ANTHROPIC_API_KEY ? 'YES' : 'NO ⚠️'}`);
});


