import { soundEngine } from './audio';

export type VoiceClipId =
  | 'welcome'
  | 'calibrated'
  | 'shield_on'
  | 's1_intro'
  | 's1_clear'
  | 's1_fail'
  | 's2_intro'
  | 's2_clear'
  | 's2_fail'
  | 's3_intro'
  | 's3_clear'
  | 's3_fail'
  | 's4_intro'
  | 's4_clear'
  | 's4_fail'
  | 's5_intro'
  | 's5_clear'
  | 's5_fail'
  | 's6_intro'
  | 's6_clear'
  | 's6_fail'
  | 's7_intro'
  | 's7_victory'
  | 's7_fail';

const CLIP_TEXT: Record<VoiceClipId, string> = {
  welcome: 'به جنگل اسرارآمیز خوش آمدید. برای شروع، مرحله اول را انتخاب کنید.',
  calibrated: 'مرکز دید و وضعیت نشسته با موفقیت تنظیم شد.',
  shield_on: 'سپر نوری فعال شد.',
  s1_intro: 'مرحله اول: ورود به جنگل اسرارآمیز. به ترتیب روشن شدن سه نشانه رنگی دقت کنید و طناب‌های آویزان را به سمت بدن خود بکشید.',
  s1_clear: 'عالی بود! شاخه‌ها کنار رفتند و مسیر به سوی پل معلق باز شد.',
  s1_fail: 'زمان این مرحله تمام شد. با آرامش دوباره امتحان کنید.',
  s2_intro: 'مرحله دوم: پل معلق. هنگام تاب خوردن پل، تنه خود را آرام به سمت مخالف نگه دارید و چراغ‌های انتهای پل را به ترتیب لمس کنید.',
  s2_clear: 'آفرین! تعادل شما عالی بود و از پل معلق عبور کردید.',
  s2_fail: 'زمان عبور از پل به پایان رسید. دوباره تلاش کنید.',
  s3_intro: 'مرحله سوم: حمله حشرات جنگل. حشره قرمز با دست راست، حشره آبی با دست چپ و حشره زرد با بالا بردن هر دو دست دفع می‌شود.',
  s3_clear: 'احسنت! تمام حشرات دفع شدند و دروازه سنگی پیش روی شماست.',
  s3_fail: 'حشرات بیش از حد نزدیک شدند. دوباره تلاش کنید.',
  s4_intro: 'مرحله چهارم: دروازه سنگی. ترتیب روشن شدن سه نماد دایره، مثلث و مربع را به خاطر بسپارید و دوباره فعالشان کنید.',
  s4_clear: 'فوق‌العاده! رمز دروازه سنگی حل شد و مسیر رودخانه باز گردید.',
  s4_fail: 'زمان باز کردن دروازه تمام شد. دوباره امتحان کنید.',
  s5_intro: 'مرحله پنجم: رودخانه خروشان. قطعات چوبی را بردارید و بر اساس اندازه در جایگاه‌های چپ، مرکز و راست بچینید.',
  s5_clear: 'آفرین! مسیر چوبی روی رودخانه ساخته شد و به کوهستان رسیدید.',
  s5_fail: 'زمان ساخت پل چوبی به پایان رسید. دوباره تلاش کنید.',
  s6_intro: 'مرحله ششم: گذرگاه بادهای کوهستان. باد از راست پرچم آبی، باد از چپ پرچم قرمز، و باد از روبه‌رو هر دو پرچم را فعال کنید.',
  s6_clear: 'عالی! در برج کوهستان باز شد و کلید طلایی چشمه زندگی را به دست آوردید.',
  s6_fail: 'باد شدید اجازه عبور نداد. دوباره امتحان کنید.',
  s7_intro: 'مرحله هفتم: چشمه زندگی. هیچ عجله‌ای نیست؛ کلید طلایی را در مرکز بگذارید و با انجام توالی حرکات قبلی، هفت سنگ دور چشمه را روشن کنید.',
  s7_victory: 'تبریک! چشمه زندگی دوباره جوشید و تمام جنگل سرسبز و زنده شد.',
  s7_fail: 'مأموریت متوقف شد. دوباره تلاش کنید.',
};

class VoiceGuideEngine {
  private enabled = true;
  private lastKey = '';
  private lastPlayedAt = 0;

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) this.stop();
  }

  public isEnabled() {
    return this.enabled;
  }

  public preloadStage(_stageId: number) {
    // Zero network requests — uses device Persian speech engine when available
  }

  public speakClip(clipId: VoiceClipId, priority: 'normal' | 'high' = 'normal') {
    const text = CLIP_TEXT[clipId];
    if (text) this.speak(text, priority);
  }

  public speak(text: string, priority: 'normal' | 'high' = 'normal') {
    if (!this.enabled || soundEngine.isMuted() || !text) return;

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      const voices = synth.getVoices();
      const faVoice = voices.find((v) => v.lang.toLowerCase().startsWith('fa'));
      if (!faVoice) return; // Never read Persian text using an English TTS voice

      const now = Date.now();
      if (text === this.lastKey && now - this.lastPlayedAt < 5000) return;
      if (priority === 'normal' && now - this.lastPlayedAt < 1800) return;

      this.lastKey = text;
      this.lastPlayedAt = now;

      if (priority === 'high') synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fa-IR';
      utterance.voice = faVoice;
      utterance.rate = 0.94;
      utterance.volume = 0.95;
      synth.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on restricted WebViews
    }
  }

  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }
}

export const voiceGuide = new VoiceGuideEngine();
