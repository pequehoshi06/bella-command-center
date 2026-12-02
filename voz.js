
/* ==========================================
   J.A.R.V.I.S. — VOICE SYSTEM
   Version 3.0
   Personal Command Center
   ========================================== */

(function () {
  "use strict";

  // ------------------------------------------
  // CONFIGURACIÓN Y COMPATIBILIDAD
  // ------------------------------------------

  const STORAGE = {
    voice: "jarvisVoice",
    rate: "jarvisRate",
    pitch: "jarvisPitch"
  };

  // Recuperar ajustes anteriores de B.E.L.L.A.
  function getSavedValue(newKey, oldKey, fallback) {
    let value = localStorage.getItem(newKey);

    if (value === null) {
      value = localStorage.getItem(oldKey);

      if (value !== null) {
        localStorage.setItem(newKey, value);
      }
    }

    return value !== null ? value : fallback;
  }

  const supportedSpeech =
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;

  const JARVIS_VOICE = {

    recognition: null,
    listening: false,
    voices: [],

    selectedVoice: getSavedValue(
      STORAGE.voice,
      "bellaVoice",
      ""
    ),

    rate: Number(getSavedValue(
      STORAGE.rate,
      "bellaRate",
      "1"
    )),

    pitch: Number(getSavedValue(
      STORAGE.pitch,
      "bellaPitch",
      "1.05"
    )),

    // ----------------------------------------
    // OBTENER VOCES DISPONIBLES
    // ----------------------------------------

    getVoices: function () {
      if (!supportedSpeech) return [];

      this.voices = window.speechSynthesis.getVoices();

      return this.voices;
    },

    // ----------------------------------------
    // SELECCIONAR VOZ
    // ----------------------------------------

    setVoice: function (name) {
      this.selectedVoice = name;

      localStorage.setItem(
        STORAGE.voice,
        name
      );
    },

    // ----------------------------------------
    // VELOCIDAD
    // ----------------------------------------

    setRate: function (value) {
      const rate = Number(value);

      if (!Number.isFinite(rate)) return;

      this.rate = Math.min(2, Math.max(0.5, rate));

      localStorage.setItem(
        STORAGE.rate,
        this.rate
      );
    },

    // ----------------------------------------
    // TONO
    // ----------------------------------------

    setPitch: function (value) {
      const pitch = Number(value);

      if (!Number.isFinite(pitch)) return;

      this.pitch = Math.min(2, Math.max(0, pitch));

      localStorage.setItem(
        STORAGE.pitch,
        this.pitch
      );
    },

    // ----------------------------------------
    // HABLAR
    // ----------------------------------------

    speak: function (message) {

      if (!supportedSpeech) {
        console.warn(
          "J.A.R.V.I.S.: síntesis de voz no disponible."
        );
        return;
      }

      if (!message) return;

      window.speechSynthesis.cancel();

const naturalMessage = String(message).replace(
  /\bJ\.?A\.?R\.?V\.?I\.?S\.?/gi,
  "Jarvis"
);

const utterance =
  new SpeechSynthesisUtterance(naturalMessage);

      utterance.lang = "es-CL";
      utterance.rate = this.rate;
      utterance.pitch = this.pitch;
      utterance.volume = 1;

      const voices = this.getVoices();

      const selected = voices.find(
        voice => voice.name === this.selectedVoice
      );

      const spanishChile = voices.find(
        voice => voice.lang.toLowerCase() === "es-cl"
      );

      const spanish = voices.find(
        voice => voice.lang.toLowerCase().startsWith("es")
      );

      if (selected) {
        utterance.voice = selected;
      } else if (spanishChile || spanish) {
        utterance.voice = spanishChile || spanish;
      }

      window.speechSynthesis.speak(utterance);
    },

    // ----------------------------------------
    // RECONOCIMIENTO DE VOZ
    // ----------------------------------------

    listen: function (callback) {

      const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        alert(
          "El reconocimiento de voz no está disponible en este navegador."
        );
        return;
      }

      if (this.listening) {
        this.stop();
        return;
      }

      this.recognition = new SpeechRecognition();

      this.recognition.lang = "es-CL";
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 1;

      this.recognition.onstart = () => {
        this.listening = true;
        console.log("J.A.R.V.I.S.: escuchando...");
      };

      this.recognition.onresult = (event) => {

        const result = event.results[0][0].transcript;

        console.log(
          "Comando recibido:",
          result
        );

        if (typeof callback === "function") {
          callback(result);
        }
      };

      this.recognition.onerror = (event) => {

        console.error(
          "Error de reconocimiento:",
          event.error
        );

        this.listening = false;
      };

      this.recognition.onend = () => {
        this.listening = false;

        console.log(
          "J.A.R.V.I.S.: reconocimiento finalizado."
        );
      };

      try {
        this.recognition.start();
      } catch (error) {
        console.error(
          "No se pudo iniciar el reconocimiento:",
          error
        );

        this.listening = false;
      }
    },

    // ----------------------------------------
    // DETENER ESCUCHA
    // ----------------------------------------

    stop: function () {

      if (this.recognition) {
        try {
          this.recognition.stop();
        } catch (error) {
          console.warn(error);
        }
      }

      this.listening = false;
    },

    // ----------------------------------------
    // SILENCIAR
    // ----------------------------------------

    silence: function () {

      if (supportedSpeech) {
        window.speechSynthesis.cancel();
      }
    }

  };

  // ------------------------------------------
  // DISPONIBILIDAD DE VOCES
  // ------------------------------------------

  if (supportedSpeech) {

    JARVIS_VOICE.getVoices();

    window.speechSynthesis.onvoiceschanged = () => {
      JARVIS_VOICE.getVoices();

      console.log(
        "J.A.R.V.I.S.: voces disponibles cargadas."
      );
    };
  }

  // ------------------------------------------
  // CONEXIÓN GLOBAL
  // ------------------------------------------

  window.JARVIS_VOICE = JARVIS_VOICE;

  // Compatibilidad con referencias antiguas.
  window.BELLA_VOICE = JARVIS_VOICE;

  console.log(
    "J.A.R.V.I.S. Voice System 3.0 inicializado."
  );

})();
