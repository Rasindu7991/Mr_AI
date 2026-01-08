import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TextToSpeech {
  private synth: SpeechSynthesis;
private voices: SpeechSynthesisVoice[] = [];
private isSpeaking: boolean = false;

constructor() {
  this.synth = window.speechSynthesis;
  
  // Load voices
  this.loadVoices();
  
  // Some browsers load voices asynchronously
  if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => this.loadVoices();
  }
}

private loadVoices(): void {
  this.voices = this.synth.getVoices();
}

speak(text: string, rate: number = 1.0, pitch: number = 1.0): void {
  if (!text || text.trim() === '') {
    return;
  }

  // Cancel any ongoing speech
  this.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Configure voice settings
  utterance.rate = rate;  // Speed: 0.1 to 10 (default 1)
  utterance.pitch = pitch; // Pitch: 0 to 2 (default 1)
  utterance.volume = 1.0;  // Volume: 0 to 1 (default 1)

  // Try to use a good English voice
  const preferredVoice = this.voices.find(
    voice => voice.lang.startsWith('en') && voice.name.includes('Female')
  ) || this.voices.find(
    voice => voice.lang.startsWith('en')
  );

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  // Event handlers
  utterance.onstart = () => {
    this.isSpeaking = true;
  };

  utterance.onend = () => {
    this.isSpeaking = false;
  };

  utterance.onerror = (event) => {
    console.error('Speech synthesis error:', event);
    this.isSpeaking = false;
  };

  this.synth.speak(utterance);
}

pause(): void {
  if (this.synth.speaking) {
    this.synth.pause();
  }
}

resume(): void {
  if (this.synth.paused) {
    this.synth.resume();
  }
}

cancel(): void {
  this.synth.cancel();
  this.isSpeaking = false;
}

getIsSpeaking(): boolean {
  return this.isSpeaking;
}

getAvailableVoices(): SpeechSynthesisVoice[] {
  return this.voices;
}

isSupported(): boolean {
  return 'speechSynthesis' in window;
}
}
