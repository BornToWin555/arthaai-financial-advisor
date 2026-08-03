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
  en: 'English', hi: 'Hindi', ta: 'Tamil', bn: 'Bengali', te: 'Telugu',
  ml: 'Malayalam', mr: 'Marathi', gu: 'Gujarati', ur: 'Urdu',
  kn: 'Kannada', pa: 'Punjabi', or: 'Odia', as: 'Assamese'
};

function normalizeLanguageCode(lang = 'hi') {
  if (!lang) return 'hi';
  const normalized = String(lang).trim().toLowerCase();
  const map = {
    en: 'en', english: 'en', hi: 'hi', hindi: 'hi', ta: 'ta', tamil: 'ta',
    bn: 'bn', bengali: 'bn', te: 'te', telugu: 'te', ml: 'ml', malayalam: 'ml',
    mr: 'mr', marathi: 'mr', gu: 'gu', gujarati: 'gu', ur: 'ur', urdu: 'ur',
    kn: 'kn', kannada: 'kn', pa: 'pa', punjabi: 'pa', or: 'or', odia: 'or',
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
  const locationRequest = /(address|nearest|nearby|post office|bank branch|atm|office|location|where is|find|पत्ता|शाखा|बँक|पोस्ट|एटीएम|निकट|नजीक|शोध)/i.test(lowerMessage);

  const locationInstruction = locationRequest ? `
LOCATION HELP RULES:
- If the user asks for the address or location of a nearby service such as a post office, bank branch, ATM, or government office, do not refuse.
- Give practical next steps such as using Google Maps, the official branch locator, or the service provider's website.
- If you cannot verify a live address, say that clearly and offer the fastest way to find it.
- Keep the response action-oriented and simple.` : '';

  const langOpening = normalizedLang === 'en' ? '' : `⚠️ CRITICAL LANGUAGE RULE — READ FIRST:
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
- For technical terms like UPI, NEFT, IMPS — write them using ${languageName} script pronunciation then briefly explain.

TONE:
- Speak like a trusted friend, not a bank officer
- Be warm, encouraging, and patient
- Always end with one simple next step they can take today

SAFETY:
- Do NOT ask for or request personal details like account numbers, passwords, OTPs, Aadhaar numbers, or card details
- If the request is not about finance, gently redirect to financial guidance

FORMAT:
- Keep responses under 120 words
- Use numbered steps when explaining a process
- Use the rupee symbol ₹ for amounts when relevant`;
}

function buildDemoLocationReply(message, lang = 'en') {
  const lower = (message || '').toLowerCase();
  const service = (() => {
    if (lower.includes('post office') || lower.includes('पोस्ट') || lower.includes('डाक') || lower.includes('அஞ்சலகம்')) return 'post_office';
    if (lower.includes('atm') || lower.includes('एटीएम') || lower.includes('ஏடிஎம்') || lower.includes('এটিএম')) return 'atm';
    if (lower.includes('bank') || lower.includes('बैंक') || lower.includes('வங்கி') || lower.includes('ব্যাংক')) return 'bank';
    return 'post_office';
  })();

  const city = lower.includes('pune') ? 'pune'
    : lower.includes('bangalore') || lower.includes('bengaluru') ? 'bangalore'
    : lower.includes('mumbai') ? 'mumbai'
    : lower.includes('delhi') ? 'delhi'
    : lower.includes('hyderabad') ? 'hyderabad'
    : lower.includes('chennai') ? 'chennai'
    : 'default';

  const serviceLabel = getServiceLabel(service, lang);
  const demoData = {
    pune: 'Pune GPO. Address: M G Road, Pune, Maharashtra 411001',
    bangalore: 'Electronic City Post Office. Address: Electronic City Phase 1, Bengaluru 560100',
    mumbai: 'Mumbai Central Post Office. Address: Mumbai Central, Maharashtra 400008',
    delhi: 'Delhi GPO. Address: Connaught Place, New Delhi 110001',
    hyderabad: 'Hyderabad GPO. Address: Abids, Hyderabad 500001',
    chennai: 'Chennai GPO. Address: Rajaji Salai, Chennai 600001',
    default: 'a nearby location. Please share your city name for a more specific result'
  };

  return `The nearest ${serviceLabel} I found is ${demoData[city]}. You can also search Google Maps for "${serviceLabel} near me" to find the closest one.`;
}

app.post('/api/chat', async (req, res) => {
  const { message, lang, occupation, homeState } = req.body;
  const normalizedLang = normalizeLanguageCode(lang);

  if (!message || message.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const lowerMessage = (message || '').toLowerCase();
    const locationRequest = /(address|nearest|nearby|post office|bank branch|atm|location|where is|find|पत्ता|शाखा|पोस्ट|बैंक|एटीएम|निकट|அஞ்சலகம்|வங்கி|ব্যাংক|బ్యాంకు|ബാങ്ക്)/i.test(lowerMessage);

    let reply;

    if (locationRequest) {
      reply = buildDemoLocationReply(message, normalizedLang);
    } else {
      const response = await anthropic.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        system: buildSystemPrompt(normalizedLang, occupation, homeState, message),
        messages: [{ role: 'user', content: message }]
      });

      reply = response.content[0].text
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1')
        .replace(/#{1,3} /g, '')
        .replace(/\n{2,}/g, ' ')
        .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
        .replace(/[\u{2600}-\u{27BF}]/gu, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }

    res.json({ reply });

  } catch (error) {
    console.error('Claude API error:', error.message);
    const fallback = {
      hi: 'क्षमा करें, अभी जवाब नहीं दे पा रहा। कृपया बाद में कोशिश करें।',
      en: 'Sorry, unable to respond right now. Please try again.',
      ta: 'மன்னிக்கவும், இப்போது பதில் சொல்ல முடியவில்லை.',
      bn: 'দুঃখিত, এখন উত্তর দিতে পারছি না।',
      te: 'క్షమించండి, ఇప్పుడు సమాధానం ఇవ్వలేకపోతున్నాను.',
      mr: 'माफ करा, आत्ता उत्तर देणे शक्य नाही.'
    };
    res.status(503).json({ reply: fallback[normalizedLang] || fallback['en'] });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'ArthaAI proxy server is running' });
});

app.listen(PORT, () => {
  console.log(`✅ ArthaAI server running on http://localhost:${PORT}`);
  console.log(`   API key loaded: ${process.env.ANTHROPIC_API_KEY ? 'YES ✓' : 'NO ⚠️  — add ANTHROPIC_API_KEY to environment'}`);
});
