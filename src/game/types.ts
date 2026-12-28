export type StageId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type GameStatus =
  | 'menu'
  | 'briefing'
  | 'playing'
  | 'stage_clear'
  | 'stage_failed'
  | 'victory';

export interface StageSpec {
  id: StageId;
  title: string;
  subtitle: string;
  therapeuticGoal: string;
  motorMovements: string;
  cognitiveChallenge: string;
  doseRecommendation: string;
  rewardItem: string;
  storyHook: string;
  durationSec: number; // 0 means untimed relaxed exploration (Stage 7)
}

export const STAGE_SPECS: StageSpec[] = [
  {
    id: 1,
    title: '۱. ورود به جنگل اسرارآمیز',
    subtitle: 'جمع کردن طناب‌های راهنما از درخت کهن',
    therapeuticGoal: 'عضلات دوسر بازویی، پشت شانه، کتف و کنترل تنه',
    motorMovements: 'دست راست و چپ را به جلو برده و طناب‌های رنگی آویزان را به سمت بدن بکشید',
    cognitiveChallenge: 'حافظه ترتیبی (به خاطر سپردن توالی ۳ رنگ: قرمز، آبی، سبز)',
    doseRecommendation: '۸ بار هر دست، ۲ دور',
    rewardItem: 'باز شدن مسیر جنگلی به سوی پل معلق',
    storyHook: 'شاخه‌های درختان مسیر ورود به جنگل را بسته‌اند؛ ترتیب رنگ‌ها را به خاطر بسپارید و طناب‌ها را به نوبت بکشید تا شاخه‌ها کنار بروند.',
    durationSec: 120,
  },
  {
    id: 2,
    title: '۲. عبور از پل معلق',
    subtitle: 'دره مه‌آلود و پل چوبی تاب‌خورنده',
    therapeuticGoal: 'تعادل نشسته، عضلات مایل شکم و تثبیت تنه',
    motorMovements: 'با انتقال ملایم تنه به راست و چپ (۵ تا ۱۰ درجه) تعادل را حفظ کرده و چراغ‌های انتهای پل را لمس کنید',
    cognitiveChallenge: 'یادآوری توالی چراغ‌های رنگی (آبی ← زرد ← سبز)',
    doseRecommendation: '۶ تا ۸ بار هر طرف',
    rewardItem: 'عبور ایمن از دره و ورود به بیشه تاریک',
    storyHook: 'پل چوبی به‌آرامی به چپ و راست تاب می‌خورد؛ هنگام تمایل پل به یک سمت، تنه را به آرامی به سمت مخالف نگه دارید و چراغ‌ها را به ترتیب روشن کنید.',
    durationSec: 120,
  },
  {
    id: 3,
    title: '۳. حمله حشرات جنگل',
    subtitle: 'بیشه شبانگاهی و گل‌های نورانی',
    therapeuticGoal: 'هماهنگی چشم و دست، دلتوئید و روتاتورکاف شانه',
    motorMovements: 'قرمز با دست راست، آبی با دست چپ، زرد با هر دو دست به سمت بالا (و چالش متقاطع)',
    cognitiveChallenge: 'توجه انتخابی و واکنش سریع بر اساس قانون رنگ حشرات',
    doseRecommendation: '۶ تا ۸ هدف برای هر سمت',
    rewardItem: 'پاک‌سازی مسیر تا دروازه سنگی باستانی',
    storyHook: 'حشرات نورانی راه را بسته‌اند! قانون رنگ‌ها را دنبال کنید و با حرکات کنترل‌شده دست، آن‌ها را با سپر نوری دفع کنید.',
    durationSec: 120,
  },
  {
    id: 4,
    title: '۴. دروازه سنگی',
    subtitle: 'درخت عظیم و رمز سه نماد باستانی',
    therapeuticGoal: 'حافظه کاری، چرخش ملایم تنه و دسترسی مورب',
    motorMovements: 'دسترسی مورب دست راست به بالا-چپ، دست چپ به بالا-راست و چرخش کنترل‌شده تنه (۵ تا ۱۵ درجه)',
    cognitiveChallenge: 'به خاطر سپردن توالی دایره، مثلث و مربع و تغییر ترتیب نمادها',
    doseRecommendation: '۵ تا ۶ توالی کامل',
    rewardItem: 'گشودن دروازه سنگی به سوی رودخانه خروشان',
    storyHook: 'سه نماد دایره، مثلث و مربع روی دروازه سنگی حک شده‌اند؛ ترتیب روشن شدنشان را حفظ کرده و با حرکت مورب دست‌ها دوباره فعالشان کنید.',
    durationSec: 150,
  },
  {
    id: 5,
    title: '۵. رودخانه خروشان',
    subtitle: 'آبشار کوهستانی و ساخت مسیر چوبی',
    therapeuticGoal: 'کنترل تنه، دسترسی جلو و استقامت اندام فوقانی',
    motorMovements: 'خم شدن ملایم به جلو، گرفتن قطعات چوبی و چیدن آن‌ها در جایگاه‌های چپ، مرکز و راست',
    cognitiveChallenge: 'حل مسئله مکانی (قطعه کوچک ← چپ، بلند ← مرکز، کوتاه ← راست)',
    doseRecommendation: '۶ تا ۸ بار جابه‌جایی قطعه',
    rewardItem: 'ساختن پل چوبی روی رودخانه و مسیر کوهستان',
    storyHook: 'رودخانه پرآب است و پلی وجود ندارد؛ سه قطعه چوب را با دو دست بردارید و بر اساس طول و راهنما در جایگاه درستشان بچینید.',
    durationSec: 140,
  },
  {
    id: 6,
    title: '۶. گذرگاه بادهای کوهستان',
    subtitle: 'گردنه مرتفع و پرچم‌های رنگی باد',
    therapeuticGoal: 'تعادل پویا، هماهنگی دو دست و توجه انتخابی',
    motorMovements: 'باد از راست ← پرچم آبی با دست راست؛ باد از چپ ← پرچم قرمز با دست چپ؛ از روبه‌رو ← هر دو دست هم‌زمان',
    cognitiveChallenge: 'تشخیص جهت باد و تغییر الگوی هماهنگی یک‌دستی و دودستی',
    doseRecommendation: '۶ الگوی حرکتی (هرکدام ۲ تا ۳ تکرار)',
    rewardItem: 'دریافت کلید طلایی چشمه زندگی از برج باستانی',
    storyHook: 'بادهای تند از جهات مختلف می‌وزند؛ جهت حرکت باد و پرچم‌ها را تشخیص دهید و پرچم درست را فعال کنید تا در برج کلید طلایی باز شود.',
    durationSec: 130,
  },
  {
    id: 7,
    title: '۷. چشمه زندگی',
    subtitle: 'قلب جنگل و احیای دوباره طبیعت',
    therapeuticGoal: 'یکپارچگی کامل شناختی-حرکتی و کمربند شانه‌ای',
    motorMovements: 'ترکیب دسترسی جلو، انتقال جانبی تنه، حرکت متقاطع، مورب، طرفین و بالا بردن هر دو دست',
    cognitiveChallenge: 'یادآوری و اجرای ۶ گام نهایی بدون محدودیت زمانی برای روشن کردن ۷ سنگ باستانی',
    doseRecommendation: '۲ تا ۳ توالی کامل بدون عجله',
    rewardItem: 'احیای چشمه زندگی، بازگشت آب، گل‌ها و حیات به جنگل',
    storyHook: 'کلید طلایی را در جایگاه مرکزی بگذارید و با اجرای آرام توالی حرکات مراحل قبل، ۷ سنگ دور چشمه را روشن کنید تا جنگل دوباره زنده شود.',
    durationSec: 0,
  },
];

export interface KinematicsState {
  calibrated: boolean;
  trunkLeanX: number; // +right, -left (meters)
  trunkLeanZ: number; // +back, -forward (meters)
  trunkYaw: number; // radians (+left, -right)
  trunkStability: number; // 0..1 (1 = rock solid upright)
  leftHandLocal: [number, number, number];
  rightHandLocal: [number, number, number];
  leftGrabbing: boolean;
  rightGrabbing: boolean;
  leftTrigger: boolean;
  rightTrigger: boolean;
  crossBodyDetected: 'none' | 'left_to_right' | 'right_to_left' | 'both';
  overheadDetected: boolean;
  bilateralSpread: number; // meters between hands
}

export interface GameTelemetry {
  stage: StageId;
  status: GameStatus;
  objectiveText: string;
  subHintText: string;
  progress: number; // 0..1
  timeLeft: number;
  waterLevel: number; // used softly as environmental energy / progress accent
  hullIntegrity: number; // player composure / forest harmony 0..100
  score: number;
  errors: number;
  completedStages: StageId[];
  unlockedRewards: string[];
  archiveSafeRoute: 'left' | 'center' | 'right';
  archiveCipherCode: number[];
  xrSupported: boolean;
  xrActive: boolean;
  postureHint: string;
  enduranceIntensity: 'gentle' | 'standard' | 'intensive';
}

export interface SavedProgress {
  highestStage: StageId;
  completedStages: StageId[];
  totalScore: number;
  unlockedRewards: string[];
  archiveSafeRoute: 'left' | 'center' | 'right';
  archiveCipherCode: number[];
  enduranceIntensity: 'gentle' | 'standard' | 'intensive';
}
