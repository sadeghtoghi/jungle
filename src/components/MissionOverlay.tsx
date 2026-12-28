import React, { useState } from 'react';
import { Award, CheckCircle2, ChevronDown, ChevronUp, Headset, Play, Power, RotateCcw, X } from 'lucide-react';
import { GameTelemetry, STAGE_SPECS, StageId } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface MissionOverlayProps {
  telemetry: GameTelemetry;
  onStartStage: (stage: StageId) => void;
  onEnterVR: () => void;
  onCalibrate: () => void;
  onCloseMenu: () => void;
  onResetProgress: () => void;
  onExitGame: () => void;
  isNativeApk?: boolean;
  hasQuestLauncher?: boolean;
  onLaunchQuestVR?: () => void;
}

export const MissionOverlay: React.FC<MissionOverlayProps> = ({
  telemetry,
  onStartStage,
  onEnterVR,
  onCalibrate,
  onCloseMenu,
  onResetProgress,
  onExitGame,
  isNativeApk = false,
  hasQuestLauncher = false,
  onLaunchQuestVR,
}) => {
  const [showTable, setShowTable] = useState(telemetry.status === 'briefing');
  const currentSpec = STAGE_SPECS[telemetry.stage - 1];

  if (telemetry.status === 'playing') return null;

  if (telemetry.status === 'stage_clear' || telemetry.status === 'victory') {
    const isVictory = telemetry.status === 'victory';
    const nextStage = telemetry.stage < 7 ? ((telemetry.stage + 1) as StageId) : 1;

    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#08100b]/82 p-4">
        <div className="w-full max-w-xl bg-[#132219] border border-emerald-500/40 rounded-2xl p-6 md:p-7 shadow-2xl space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-emerald-400">
                {isVictory ? 'پایان سفر نجات جنگل' : 'مرحله با موفقیت کامل شد'}
              </div>
              <h2 className="text-2xl font-bold text-slate-100">
                {isVictory ? 'چشمه زندگی جوشید و جنگل دوباره زنده شد!' : currentSpec.title}
              </h2>
            </div>
            <Award className="w-9 h-9 text-amber-400 shrink-0" />
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            {isVictory
              ? 'شما با موفقیت تمام ۷ مرحله توانبخشی را به پایان رساندید و حیات را به جنگل اسرارآمیز بازگرداندید.'
              : `دستاورد این مرحله: ${currentSpec.rewardItem}`}
          </p>

          <div className="grid grid-cols-3 gap-4 border-y border-emerald-900/70 py-3.5 text-center">
            <div>
              <div className="text-xs text-slate-400">امتیاز کل</div>
              <div className="text-lg font-bold text-emerald-300 font-telemetry mt-0.5">{telemetry.score}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">دوز پیشنهادی</div>
              <div className="text-xs font-bold text-amber-300 mt-1.5">{currentSpec.doseRecommendation}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">مراحل تکمیل‌شده</div>
              <div className="text-lg font-bold text-emerald-400 font-telemetry mt-0.5">
                {telemetry.completedStages.length} / 7
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onExitGame}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-rose-300 bg-rose-950/60 hover:bg-rose-900/70 rounded-lg transition-colors cursor-pointer"
            >
              <Power className="w-3.5 h-3.5" />
              <span>خروج از بازی</span>
            </button>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onStartStage(telemetry.stage)}
                className="px-4 py-2 text-sm font-medium text-slate-200 bg-[#1d3225] hover:bg-[#264231] rounded-lg transition-colors cursor-pointer"
              >
                تکرار این مرحله
              </button>
              <button
                type="button"
                onClick={() => onStartStage(nextStage)}
                className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>{isVictory ? 'شروع مجدد از مرحله ۱' : `ادامه به مرحله ${nextStage}`}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (telemetry.status === 'stage_failed') {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#08100b]/82 p-4">
        <div className="w-full max-w-lg bg-[#132219] border border-rose-500/40 rounded-2xl p-6 space-y-5 shadow-2xl">
          <h2 className="text-2xl font-bold text-rose-400">توقف مرحله</h2>
          <p className="text-sm text-slate-200 leading-relaxed">{telemetry.subHintText}</p>
          <div className="text-xs text-slate-400">
            پیشرفت قبلی شما ذخیره شده است؛ می‌توانید با آرامش دوباره امتحان کنید.
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onExitGame}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs text-rose-300 bg-rose-950/60 hover:bg-rose-900/70 rounded-lg transition-colors cursor-pointer"
            >
              <Power className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onCloseMenu}
                className="px-4 py-2 text-sm text-slate-300 bg-[#1d3225] hover:bg-[#264231] rounded-lg transition-colors cursor-pointer"
              >
                تغییر مرحله
              </button>
              <button
                type="button"
                onClick={() => onStartStage(telemetry.stage)}
                className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>تلاش مجدد</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#08100b]/68 p-4 overflow-y-auto">
      <div
        className={`w-full ${
          showTable ? 'max-w-5xl' : 'max-w-xl'
        } bg-[#101e16]/96 border border-emerald-500/35 rounded-2xl p-6 shadow-2xl space-y-5 my-auto max-h-[88vh] overflow-y-auto transition-all`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-emerald-900/70 pb-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-emerald-400">
              {isNativeApk && !telemetry.xrSupported
                ? 'اجرای آفلاین و تمام‌صفحه ۳۶۰° · ردیابی حرکت سر فعال'
                : 'اجرای آفلاین و تمام‌صفحه · Meta Quest 2 WebXR'}
            </div>
            <h1 className="text-2xl font-extrabold text-slate-100">جنگل اسرارآمیز: سفر نجات</h1>
          </div>
          <div className="flex items-center gap-2">
            {!isNativeApk && <PWAInstallButton />}
            <button
              type="button"
              onClick={() => onStartStage(telemetry.stage)}
              aria-label="شروع سریع"
              className="p-2 text-slate-400 hover:text-white bg-[#1a2e22] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Clear, Simple 3-Step Visual How-to-Play */}
        <div className="bg-[#16281e] border border-emerald-900/80 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">{currentSpec.title}</h2>
            <span className="text-xs text-amber-300 font-medium">{currentSpec.doseRecommendation}</span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{currentSpec.storyHook}</p>

          <div className="grid sm:grid-cols-3 gap-2.5 pt-2 text-xs text-slate-200">
            <div className="bg-[#101e16] rounded-lg p-2.5 border border-emerald-900/60">
              <div className="font-bold text-amber-400 mb-1">۱. حلقه طلایی و تابلوی چوبی</div>
              <div className="text-slate-400">در هر لحظه حلقه نورانی طلایی و تابلوهای راهنما شما را به هدف بعدی هدایت می‌کنند.</div>
            </div>
            <div className="bg-[#101e16] rounded-lg p-2.5 border border-emerald-900/60">
              <div className="font-bold text-emerald-400 mb-1">۲. تمرین نشسته ۳۶۰° و کنترل دست</div>
              <div className="text-slate-400">کاملاً نشسته در فضای جنگل حرکت کنید و با کنترلر یا اشاره دست اشیاء را لمس کنید.</div>
            </div>
            <div className="bg-[#101e16] rounded-lg p-2.5 border border-emerald-900/60">
              <div className="font-bold text-teal-300 mb-1">۳. ریتم آرام و بدون سرگیجه</div>
              <div className="text-slate-400">دامنه حرکت پل و چرخش‌ها کنترل‌شده است و مرحله آخر بدون محدودیت زمانی اجرا می‌شود.</div>
            </div>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowTable((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-medium text-emerald-200 hover:text-white cursor-pointer"
            >
              {showTable ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              <span>{showTable ? 'مخفی کردن نقشه ۷ مرحله' : 'مشاهده نقشه ۷ مرحله و دوزها'}</span>
            </button>
            <button
              type="button"
              onClick={onExitGame}
              className="flex items-center gap-1 text-xs font-medium text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              <Power className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(telemetry.xrSupported || isNativeApk) && (
              <button
                type="button"
                onClick={
                  telemetry.xrSupported
                    ? onEnterVR
                    : hasQuestLauncher && onLaunchQuestVR
                    ? onLaunchQuestVR
                    : onCalibrate
                }
                className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-100 bg-[#1c3125] hover:bg-[#254030] border border-emerald-500/40 rounded-lg transition-colors cursor-pointer"
              >
                <Headset className="w-4 h-4 text-emerald-400" />
                <span>
                  {telemetry.xrSupported
                    ? 'ورود مستقیم به VR کامل'
                    : hasQuestLauncher
                    ? 'باز کردن در VR کامل هدست'
                    : 'کالیبره دید ۳۶۰°'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartStage(telemetry.stage)}
              className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>
                {telemetry.xrSupported
                  ? `ورود به VR واقعی · شروع مرحله ${telemetry.stage}`
                  : `شروع تمام‌صفحه مرحله ${telemetry.stage}`}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable 7-Stage Therapeutic Matrix */}
        {showTable && (
          <div className="space-y-2 pt-2 border-t border-emerald-900/70">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300">برای انتخاب مستقیم هر مرحله، روی ردیف آن کلیک کنید</h3>
              <button
                type="button"
                onClick={onResetProgress}
                className="text-xs text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
              >
                بازنشانی پیشرفت
              </button>
            </div>
            <div className="overflow-x-auto border border-emerald-900/80 rounded-xl">
              <table className="w-full text-right text-xs">
                <thead className="bg-[#16281e] text-slate-300">
                  <tr>
                    <th className="py-2 px-3 font-semibold">مرحله</th>
                    <th className="py-2 px-3 font-semibold">هدف درمانی</th>
                    <th className="py-2 px-3 font-semibold">دوز پیشنهادی</th>
                    <th className="py-2 px-3 font-semibold">چالش شناختی</th>
                    <th className="py-2 px-3 font-semibold">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/50">
                  {STAGE_SPECS.map((s) => {
                    const done = telemetry.completedStages.includes(s.id);
                    const isCurrent = telemetry.stage === s.id;
                    return (
                      <tr
                        key={s.id}
                        onClick={() => onStartStage(s.id)}
                        className={`transition-colors cursor-pointer ${
                          isCurrent ? 'bg-emerald-950/50' : 'hover:bg-[#1a2e22]'
                        }`}
                      >
                        <td className="py-2 px-3 font-semibold text-slate-100 whitespace-nowrap">{s.title}</td>
                        <td className="py-2 px-3 text-emerald-300">{s.therapeuticGoal}</td>
                        <td className="py-2 px-3 text-amber-300 whitespace-nowrap">{s.doseRecommendation}</td>
                        <td className="py-2 px-3 text-slate-300">{s.cognitiveChallenge}</td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          {done ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" /> تکمیل‌شده
                            </span>
                          ) : (
                            <span className="text-slate-400">آماده اجرا</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
