(() => {
  const button = document.querySelector('#voice-button');
  const action = document.querySelector('#voice-action');
  const status = document.querySelector('#voice-status');
  const transcriptText = document.querySelector('#voice-transcript-text');
  const card = document.querySelector('#voice-card');
  const language = document.querySelector('#voice-language');
  const form = document.querySelector('#scheme-form');
  const textInput = document.querySelector('#voice-text-input');
  const textSend = document.querySelector('#voice-text-send');
  if (!button || !form) return;

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let active = false;
  let listening = false;
  let silenceTimer = null;
  let phase = 'consent';
  const conversation = [];

  const hindi = () => language.value === 'hi-IN';
  const text = (hi, en) => hindi() ? hi : en;
  const setStatus = (message) => { status.textContent = message; };
  const setTranscript = (message) => { if (transcriptText) transcriptText.textContent = message; };
  const clearTimer = () => { if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; } };
  const normal = (value) => String(value || '').toLowerCase().replace(/[?.!,]/g, '').trim();
  const isYes = (value) => /^(yes|yeah|yep|haan|ha|\u0939\u093e\u0901|\u0939\u093e\u0902|\u091c\u0940|bilkul|sure)/i.test(normal(value));
  const isNo = (value) => /^(no|nah|nahi|\u0928\u0939\u0940\u0902|\u0928\u0939\u0940|stop|\u0930\u094b\u0915)/i.test(normal(value));

  const renderConversation = (interim) => {
    const lines = conversation.map((line) => 'You: ' + line);
    if (interim) lines.push('You: ' + interim + ' …');
    setTranscript(lines.join('\n') || text('बोलना शुरू करें…', 'Start speaking…'));
  };

  const say = (message, after) => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setStatus(text('Voice playback उपलब्ध नहीं है', 'Voice playback is not available'));
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = language.value;
    utterance.rate = hindi() ? 0.9 : 1;
    utterance.onend = () => setTimeout(() => after && after(), 350);
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    if (!active || !recognition || listening) return;
    try {
      recognition.lang = language.value;
      recognition.start();
      clearTimer();
      silenceTimer = setTimeout(() => {
        if (active && listening) {
          setTranscript(text('आवाज़ नहीं मिली। नीचे लिखकर जवाब दे सकते हैं।', 'No voice detected. You can type your answer below.'));
          setStatus(text('माइक्रोफोन की अनुमति और आवाज़ जाँचें', 'Check microphone permission and try again'));
        }
      }, 6500);
    } catch (error) {
      if (error.name !== 'InvalidStateError') setStatus(text('माइक्रोफोन शुरू नहीं हुआ', 'Microphone could not start'));
    }
  };

  const stop = (manual) => {
    active = false;
    listening = false;
    clearTimer();
    try { recognition && recognition.stop(); } catch (_) {}
    window.speechSynthesis.cancel();
    card.classList.remove('listening');
    action.textContent = 'Start';
    if (manual) {
      phase = 'consent';
      setStatus(text('ठीक है · आप फॉर्म खुद भर सकते हैं', 'Okay · you can fill the form yourself'));
    }
  };

  const setField = (key, value) => {
    if (value === null || value === undefined || value === '') return;
    const input = form.elements[key];
    if (!input) return;
    if (key === 'student') {
      input.checked = value === true || value === 'true';
    } else if (input.tagName === 'SELECT') {
      const wanted = normal(value);
      const option = [...input.options].find((item) => normal(item.value) === wanted || normal(item.text) === wanted);
      if (option) input.value = option.value;
      else if (key === 'state') {
        const added = new Option(String(value), String(value));
        input.add(added);
        input.value = String(value);
      }
    } else {
      input.value = String(value);
    }
  };

  const applyProfile = (profile) => {
    ['state', 'age', 'city', 'income', 'student', 'gender', 'occupation', 'caste', 'disability']
      .forEach((key) => setField(key, profile[key]));
  };

  const askFor = (field) => {
    const prompts = {
      state: ['आप किस राज्य में रहते हैं?', 'Which state do you live in?'],
      age: ['आपकी उम्र कितनी है?', 'How old are you?']
    };
    const prompt = prompts[field] || prompts.state;
    setStatus(text('कृपया ' + prompt[0], 'Please tell me ' + field));
    say(text(prompt[0], prompt[1]), startListening);
  };

  const refineConversation = async () => {
    phase = 'refining';
    setStatus(text('आपकी जानकारी समझ रहा हूं…', 'Understanding your information…'));
    try {
      const response = await fetch('/api/profile/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: conversation.join('\n') })
      });
      const profile = await response.json();
      if (!response.ok) throw new Error(profile.error || 'Profile refinement failed');
      applyProfile(profile);
      const missing = Array.isArray(profile.missing_required) ? profile.missing_required : [];
      const ready = profile.ready === true || profile.ready === 'true';
      if (ready && missing.length === 0) {
        stop(false);
        setStatus(text('जानकारी पूरी है · योजनाएं खोज रहे हैं', 'Profile ready · finding schemes'));
        say(text('धन्यवाद। अब मैं आपके लिए योजनाएं ढूंढता हूं।', 'Thank you. I will find schemes for you now.'), () => form.requestSubmit());
      } else {
        phase = 'missing';
        const next = missing.includes('state') ? 'state' : 'age';
        setStatus(text('राज्य और उम्र जरूरी हैं', 'State and age are required'));
        askFor(next);
      }
    } catch (error) {
      phase = 'profile';
      setStatus(text('जानकारी समझने में समस्या हुई', 'I could not refine the profile'));
      setTranscript(conversation.join('\n') + '\n\n' + error.message);
    }
  };

  const processAnswer = (spoken) => {
    const answer = String(spoken || '').trim();
    if (!answer || !active) return;
    conversation.push(answer);
    renderConversation();
    if (phase === 'consent') {
      if (isNo(answer)) { stop(true); return; }
      if (isYes(answer)) {
        phase = 'profile';
        say(text('ठीक है। अपनी उम्र, राज्य और दूसरी जानकारी अपने शब्दों में बताइए।', 'Okay. Tell me your age, state, and any other details in your own words.'), startListening);
      } else {
        say(text('कृपया हां या नहीं कहें।', 'Please say yes or no.'), startListening);
      }
      return;
    }
    refineConversation();
  };

  const start = () => {
    if (!Recognition) {
      setStatus(text('इस ब्राउज़र में voice support नहीं है', 'Voice is not supported in this browser'));
      return;
    }
    active = true;
    phase = 'consent';
    conversation.length = 0;
    recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => { listening = true; setStatus(text('सुन रहा हूं…', 'Listening…')); };
    recognition.onresult = (event) => {
      let spoken = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        spoken += event.results[index][0].transcript;
      }
      const latest = event.results[event.results.length - 1];
      if (latest && latest.isFinal) {
        clearTimer();
        listening = false;
        processAnswer(spoken);
      } else {
        setTranscript((conversation.length ? conversation.join('\n') + '\n' : '') + 'You: ' + spoken + ' …');
      }
    };
    recognition.onerror = (event) => {
      listening = false;
      clearTimer();
      if (!active) return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setStatus(text('माइक्रोफोन की अनुमति दें', 'Please allow microphone access'));
        setTranscript(text('माइक्रोफोन की अनुमति नहीं मिली', 'Microphone permission was not granted'));
      } else {
        setStatus(text('आवाज़ साफ नहीं सुनाई दी', 'I did not catch that'));
        setTimeout(startListening, 700);
      }
    };
    recognition.onend = () => { listening = false; };
    card.classList.add('listening');
    action.textContent = 'Stop';
    renderConversation();
    say(text('नमस्ते! क्या आप चाहते हैं कि मैं आपके लिए सरकारी योजना ढूंढूं? हां या नहीं कहें।', 'Hello! Would you like me to find a government scheme for you? Say yes or no.'), startListening);
  };

  const submitTypedAnswer = () => {
    const answer = textInput && textInput.value.trim();
    if (!answer) return;
    if (!active) setStatus(text('पहले Start दबाएं', 'Press Start first'));
    else processAnswer(answer);
    textInput.value = '';
  };

  button.addEventListener('click', () => active ? stop(true) : start());
  textSend && textSend.addEventListener('click', submitTypedAnswer);
  textInput && textInput.addEventListener('keydown', (event) => { if (event.key === 'Enter') submitTypedAnswer(); });
  language.addEventListener('change', () => { if (active) stop(true); });
})();
