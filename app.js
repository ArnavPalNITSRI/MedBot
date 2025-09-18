document.addEventListener('DOMContentLoaded', () => {
    let medicalData = [];
    let fuse;
    let currentLanguage = 'en'; // Default language is English

    // Translations object for all UI text and some chatbot responses
    const translations = {
        'en': {
            'home': 'Home',
            'report': 'Report',
            'public_notices': 'Public Notices',
            'language': 'Language',
            'language_display': 'Language ▼',
            'send': 'Send',
            'input_placeholder': 'Ask about a disease or symptom...',
            'welcome_message': "Hello! I'm a medical chatbot. Ask me about a disease or its symptoms.",
            'no_match': "Sorry, I couldn't find a match. Can you provide more details?",
            'disclaimer': "Disclaimer: I'm just an AI assistant. Please consult a doctor for medical advice.",
            'disease_title': "Disease",
            'description_title': "Brief Description",
            'symptoms_title': "Symptoms",
            'treatment_title': "Treatment/Precautions"
        },
        'hi': {
            'home': 'होम',
            'report': 'रिपोर्ट',
            'public_notices': 'सार्वजनिक सूचनाएँ',
            'language': 'भाषा',
            'language_display': 'भाषा ▼',
            'send': 'भेजें',
            'input_placeholder': 'किसी बीमारी या लक्षण के बारे में पूछें...',
            'welcome_message': "नमस्ते! मैं एक मेडिकल चैटबॉट हूँ। मुझसे किसी बीमारी या उसके लक्षणों के बारे में पूछें।",
            'no_match': "क्षमा करें, मुझे कोई मेल नहीं मिला। क्या आप अधिक विवरण प्रदान कर सकते हैं?",
            'disclaimer': "अस्वीकरण: मैं सिर्फ एक AI सहायक हूँ। कृपया चिकित्सीय सलाह के लिए डॉक्टर से परामर्श करें।",
            'disease_title': "रोग",
            'description_title': "संक्षिप्त विवरण",
            'symptoms_title': "लक्षण",
            'treatment_title': "उपचार/सावधानियां"
        }
    };

    // Function to load data based on language
    function loadDataAndInitFuse(langCode) {
        const dataFile = langCode === 'en' ? 'data.json' : `data_${langCode}.json`;
        fetch(dataFile)
            .then(response => {
                if (!response.ok) {
                    // Fallback to English data if a specific language file doesn't exist
                    return fetch('data.json').then(res => res.json());
                }
                return response.json();
            })
            .then(data => {
                medicalData = data;
                const options = {
                    keys: ['Disease', 'Symptoms'],
                    threshold: 0.3
                };
                fuse = new Fuse(medicalData, options);
            })
            .catch(error => console.error('Error fetching medical data:', error));
    }

    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const languageDropdown = document.querySelector('.dropdown-content');
    const languageDisplay = document.getElementById('language-display');

    // Function to update the entire UI based on the selected language
    function updateUI(langCode) {
        document.querySelectorAll('[data-key]').forEach(el => {
            const key = el.getAttribute('data-key');
            el.textContent = translations[langCode][key];
        });
        languageDisplay.textContent = `${translations[langCode]['language']} ▼`;
        userInput.placeholder = translations[langCode]['input_placeholder'];

        chatBox.innerHTML = '';
        const welcomeMessage = document.createElement('div');
        welcomeMessage.classList.add('chat-message', 'chatbot-message');
        welcomeMessage.innerHTML = translations[langCode]['welcome_message'];
        chatBox.appendChild(welcomeMessage);
        chatBox.scrollTop = chatBox.scrollHeight;
        
        loadDataAndInitFuse(langCode);
    }

    // Function to process user input
    function processUserInput() {
        const input = userInput.value.trim();
        if (input === "") {
            return;
        }

        const userMessage = document.createElement('div');
        userMessage.classList.add('chat-message', 'user-message');
        userMessage.textContent = input;
        chatBox.appendChild(userMessage);

        userInput.value = '';
        chatBox.scrollTop = chatBox.scrollHeight;

        if (fuse) {
            const result = fuse.search(input);
            displayChatbotResponse(result);
        } else {
            displayChatbotResponse(null);
        }
    }

    // Function to display the chatbot's response as a tile
    function displayChatbotResponse(result) {
        const responseContainer = document.createElement('div');
        responseContainer.classList.add('chatbot-response-tile');
        
        if (result && result.length > 0) {
            const match = result[0].item;
            
            // Now gets data from data.json and data_hi.json
            const englishData = medicalData.find(d => d.Disease === match.Disease);
            const hindiData = medicalData.find(d => d.Disease === match.Disease);

            const diseaseName = document.createElement('div');
            diseaseName.classList.add('section-title', 'disease-name');
            const description = document.createElement('div');
            description.classList.add('description');
            const symptoms = document.createElement('div');
            symptoms.classList.add('symptoms');
            const treatment = document.createElement('div');
            treatment.classList.add('treatment');
            const disclaimer = document.createElement('div');
            disclaimer.classList.add('disclaimer');

            // Set content based on the selected language, with the selected language first
            if (currentLanguage === 'hi') {
                diseaseName.innerHTML = `<div class="section-title"><b>${translations[currentLanguage]['disease_title']}:</b></div>${hindiData.Disease}<br><div class="section-title english-text"><b>${translations.en['disease_title']}:</b></div>${englishData.Disease}`;
                description.innerHTML = `<div class="section-title"><b>${translations[currentLanguage]['description_title']}:</b></div>${hindiData['Brief Description']}<br><div class="section-title english-text"><b>${translations.en['description_title']}:</b></div>${englishData['Brief Description']}`;
                symptoms.innerHTML = `<div class="section-title"><b>${translations[currentLanguage]['symptoms_title']}:</b></div>${hindiData.Symptoms}<br><div class="section-title english-text"><b>${translations.en['symptoms_title']}:</b></div>${englishData.Symptoms}`;
                treatment.innerHTML = `<div class="section-title"><b>${translations[currentLanguage]['treatment_title']}:</b></div>${hindiData['Treatment/Precautions']}<br><div class="section-title english-text"><b>${translations.en['treatment_title']}:</b></div>${englishData['Treatment/Precautions']}`;
            } else { // English is the default
                diseaseName.innerHTML = `<div class="section-title"><b>${translations.en['disease_title']}:</b></div>${englishData.Disease}`;
                description.innerHTML = `<div class="section-title"><b>${translations.en['description_title']}:</b></div>${englishData['Brief Description']}`;
                symptoms.innerHTML = `<div class="section-title"><b>${translations.en['symptoms_title']}:</b></div>${englishData.Symptoms}`;
                treatment.innerHTML = `<div class="section-title"><b>${translations.en['treatment_title']}:</b></div>${englishData['Treatment/Precautions']}`;
            }
            
            responseContainer.appendChild(diseaseName);
            responseContainer.appendChild(description);
            responseContainer.appendChild(symptoms);
            responseContainer.appendChild(treatment);

            disclaimer.textContent = translations[currentLanguage]['disclaimer'];
            responseContainer.appendChild(disclaimer);

        } else {
            const noMatchMessage = document.createElement('div');
            noMatchMessage.classList.add('no-match-message');
            noMatchMessage.textContent = translations[currentLanguage]['no_match'];
            responseContainer.appendChild(noMatchMessage);
        }

        chatBox.appendChild(responseContainer);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    // Event listeners
    sendBtn.addEventListener('click', processUserInput);
    userInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            processUserInput();
        }
    });
    languageDropdown.addEventListener('click', (event) => {
        if (event.target.tagName === 'A') {
            const lang = event.target.getAttribute('data-lang');
            if (lang) {
                currentLanguage = lang;
                updateUI(currentLanguage);
            }
        }
    });

    // Initial UI setup
    updateUI(currentLanguage);
});

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Nodemailer transporter (use Gmail for example)
let transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "yourgmail@gmail.com",     // ✅ your email
    pass: "your-app-password",       // ✅ app password, not normal Gmail password
  },
});

// Route for handling form submission
app.post("/report", (req, res) => {
  const { name, email, issue } = req.body;

  const mailOptions = {
    from: `"Medical Chatbot Report" <yourgmail@gmail.com>`,
    to: "receiveremail@example.com", // ✅ where you want to receive reports
    subject: "New Issue Reported",
    html: `
      <h3>New Report Submitted</h3>
      <p><b>Name:</b> ${name}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Issue:</b> ${issue}</p>
    `,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error("❌ Error sending email:", error);
      return res.status(500).json({ success: false, message: "Failed to send email" });
    }
    console.log("✅ Email sent:", info.response);
    res.json({ success: true, message: "Report submitted & email sent successfully!" });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
