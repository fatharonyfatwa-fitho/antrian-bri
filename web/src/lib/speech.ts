const DIGITS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];

export function speakCall(code: string, counterName: string, volume = 1) {
  if (!('speechSynthesis' in window)) return;
  const letter = code[0];
  const digits = code.slice(1).split('').map((d) => DIGITS[Number(d)]).join(' ');
  const text = `Nomor antrian ${letter}, ${digits}. Silakan menuju ${counterName}.`;

  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'id-ID';
  u.rate = 0.85;
  u.volume = volume;
  const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('id'));
  if (voice) u.voice = voice;
  speechSynthesis.speak(u); // panggilan beruntun otomatis antre
}
