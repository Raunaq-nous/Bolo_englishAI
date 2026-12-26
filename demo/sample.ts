// Copied from prisma/seed.js: the five talks, and the sample learner's words.
export const scenarios: any[] = [
  {
    "id": "c04ab3ba-8a81-46e7-ba67-555af04f348e",
    "slug": "sabzi-mandi",
    "title": "Haggling & Buying Vegetables",
    "titleHindi": "सब्जी मंडी और खरीदारी",
    "category": "DAILY_LIFE",
    "difficulty": "BEGINNER",
    "description": "Ask for fresh tomatoes, check prices per kilo, ask for extra coriander or green chilies, and pay with cash or UPI.",
    "descriptionHindi": "ताज़ी सब्जियों के दाम पूछना, मोलभाव करना, और मुफ्त धनिया-मिर्ची माँगना सीखें।",
    "characterName": "Ramesh Bhaiya (Sabziwala)",
    "characterNameHindi": "रमेश भैया (सब्जीवाले)",
    "starterAudioText": "Namaste! Welcome. Today the red tomatoes and fresh ladyfingers are very good. What would you like to buy today?",
    "starterAudioHindi": "नमस्ते! आइए। आज ताज़े टमाटर और ताज़ा भिंडी बहुत बढ़िया हैं। आज आपको क्या चाहिए?"
  },
  {
    "id": "9403df4d-e010-45dd-a119-a06d3fd37100",
    "slug": "clinic-visit",
    "title": "Talking to a Doctor at a Clinic",
    "titleHindi": "क्लीनिक में डॉक्टर से बातचीत",
    "category": "HEALTH",
    "difficulty": "INTERMEDIATE",
    "description": "Describe aches, fever duration, blood pressure checks, and ask when to take medicine safely.",
    "descriptionHindi": "डॉक्टर को अपने दर्द या तकलीफ के बारे में खुलकर बताना और दवाइयों का समय समझना।",
    "characterName": "Dr. Neha Sharma",
    "characterNameHindi": "डॉ. नेहा शर्मा",
    "starterAudioText": "Namaste Shanti ji! Please sit down comfortably. Tell me, how are you feeling today and what trouble are you having?",
    "starterAudioHindi": "नमस्ते शांति जी! आराम से बैठिए। बताइए, आज आप कैसा महसूस कर रही हैं और आपको क्या तकलीफ है?"
  },
  {
    "id": "2a1c850f-5c02-4cdc-8794-cc23ace3baac",
    "slug": "whatsapp-relatives",
    "title": "Sending Polite WhatsApp Messages to Relatives",
    "titleHindi": "रिश्तेदारों को वॉट्सऐप संदेश",
    "category": "SOCIAL",
    "difficulty": "INTERMEDIATE",
    "description": "Congratulate relatives on weddings or new jobs, inquire about their health, and reply to family group messages gracefully.",
    "descriptionHindi": "पारिवारिक वॉट्सऐप ग्रुप में बधाई देना, हालचाल पूछना और सम्मानपूर्वक संदेश भेजना।",
    "characterName": "Aarti Didi (Tutor)",
    "characterNameHindi": "आरती दीदी (मार्गदर्शक)",
    "starterAudioText": "Namaste! Your niece Priya just got a new job in Bangalore. Let us write a lovely, proud congratulatory message for her together. What would you like to say first?",
    "starterAudioHindi": "नमस्ते! आपकी भतीजी प्रिया की बैंगलोर में नई नौकरी लगी है। आइए मिलकर उसके लिए एक प्यारा सा बधाई संदेश लिखें। आप क्या कहना चाहेंगी?"
  },
  {
    "id": "5f8cd80d-638a-4981-8704-52737ff9c192",
    "slug": "cafe-airport",
    "title": "Ordering Food at a Café or Airport",
    "titleHindi": "कैफे या एयरपोर्ट पर ऑर्डर देना",
    "category": "DAILY_LIFE",
    "difficulty": "ADVANCED",
    "description": "Order hot tea or filter coffee, request less sugar, ask where the seating area is, and pay smoothly.",
    "descriptionHindi": "कैफे में चाय या कॉफी ऑर्डर करना, कम चीनी माँगना और आराम से बैठना।",
    "characterName": "Kunal (Barista)",
    "characterNameHindi": "कुणाल (कैफे स्टाफ)",
    "starterAudioText": "Hello and welcome! Would you like some hot ginger tea, filter coffee, or a light snack today?",
    "starterAudioHindi": "नमस्ते और स्वागत है! आज आप अदरक वाली गरमा-गरम चाय, फिल्टर कॉफी या कोई हल्का स्नैक लेना पसंद करेंगी?"
  },
  {
    "id": "755ce8b3-b2ca-4d83-a46e-e6655a6e66fb",
    "slug": "family-chat",
    "title": "Casual Conversation with Grandchildren & Family",
    "titleHindi": "बच्चों और परिवार से बातचीत",
    "category": "FAMILY",
    "difficulty": "BEGINNER",
    "description": "Ask young family members about their school day, favorite food, hobbies, and share daily blessings in English.",
    "descriptionHindi": "बच्चों से उनके स्कूल, पढ़ाई और पसंदीदा खाने के बारे में प्यार से अंग्रेजी में बात करना।",
    "characterName": "Aarav (Grandson / 12 yrs)",
    "characterNameHindi": "आरव (पोता / 12 वर्ष)",
    "starterAudioText": "Dadi, I just came home from school! I was very hungry. What did you make for evening snacks today?",
    "starterAudioHindi": "दादी, मैं अभी स्कूल से घर आया हूँ! मुझे बहुत भूख लगी है। आज आपने शाम के नाश्ते में क्या बनाया है?"
  }
];

export const words = [
  {
    "id": "w0",
    "word": "Coriander",
    "hindiMeaning": "हरा धनिया",
    "phonetic": "/kɒr.iˈæn.dər/",
    "exampleSentence": "Could you please add some fresh coriander in the bag?",
    "category": "Market & Cooking",
    "difficulty": "BEGINNER"
  },
  {
    "id": "w1",
    "word": "Prescription",
    "hindiMeaning": "डॉक्टर का पर्चा / दवा की सूची",
    "phonetic": "/prɪˈskrɪp.ʃən/",
    "exampleSentence": "The doctor wrote a new prescription for my vitamins.",
    "category": "Health & Clinic",
    "difficulty": "BEGINNER"
  },
  {
    "id": "w2",
    "word": "Warm Regards",
    "hindiMeaning": "सादर प्रणाम / स्नेहपूर्ण शुभकामनाएं",
    "phonetic": "/wɔːm rɪˈɡɑːdz/",
    "exampleSentence": "Give my warm regards to everyone at home.",
    "category": "WhatsApp & Social",
    "difficulty": "BEGINNER"
  },
  {
    "id": "w3",
    "word": "Mild Ache",
    "hindiMeaning": "हल्का-हल्का दर्द",
    "phonetic": "/maɪld eɪk/",
    "exampleSentence": "I have a mild ache in my left knee since yesterday.",
    "category": "Health & Clinic",
    "difficulty": "BEGINNER"
  },
  {
    "id": "w4",
    "word": "Bill please",
    "hindiMeaning": "कृपया बिल दे दीजिए",
    "phonetic": "/bɪl pliːz/",
    "exampleSentence": "Could we please have the bill?",
    "category": "Dining & Outings",
    "difficulty": "BEGINNER"
  }
];
