import * as THREE from 'three';
import { GameTelemetry, STAGE_SPECS } from './types';

export class VRDiegeticHud {
  public group: THREE.Group;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private texture: THREE.CanvasTexture;
  private lastDrawTime = 0;

  constructor(renderer: THREE.WebGLRenderer) {
    this.group = new THREE.Group();
    this.canvas = document.createElement('canvas');
    this.canvas.width = 960;
    this.canvas.height = 360;
    this.ctx = this.canvas.getContext('2d')!;

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Gently curved cockpit hologram display
    const geo = new THREE.PlaneGeometry(1.15, 0.43, 12, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, -Math.pow(x, 2) * 0.18);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geo, mat);
    this.group.add(mesh);
    // Positioned comfortably above the seated reach zone so it NEVER blocks ropes, runes, lanterns, or signs
    this.group.position.set(0, 1.88, -1.68);
    this.group.rotation.x = 0.24;
  }

  public update(telemetry: GameTelemetry, elapsed: number) {
    if (elapsed - this.lastDrawTime < 0.12) return; // ~8fps redraw keeps Quest 2 at locked 72fps
    this.lastDrawTime = elapsed;

    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const spec = STAGE_SPECS[telemetry.stage - 1];

    ctx.clearRect(0, 0, w, h);

    // Translucent dark mossy forest HUD backing
    ctx.fillStyle = 'rgba(12, 22, 16, 0.9)';
    ctx.beginPath();
    ctx.roundRect(10, 10, w - 20, h - 20, 22);
    ctx.fill();

    ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // RTL Persian text drawing
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';

    // Stage Title
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 30px Vazirmatn, sans-serif';
    ctx.fillText(spec.title, w - 42, 62);

    // Therapeutic goal
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 22px Vazirmatn, sans-serif';
    ctx.fillText(`تمرکز: ${spec.therapeuticGoal}`, w - 42, 102);

    // Main Objective / XR Menu prompt
    const mainText =
      telemetry.xrActive && (telemetry.status === 'menu' || telemetry.status === 'briefing')
        ? 'برای شروع بازی ماشه (Trigger) دسته را فشار دهید'
        : telemetry.objectiveText;
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 31px Vazirmatn, sans-serif';
    ctx.fillText(mainText, w - 42, 168);

    // Sub hint
    const subText =
      telemetry.xrActive && telemetry.status === 'playing'
        ? `${telemetry.subHintText} · با اشاره لیزر و کشیدن ماشه هم می‌توانید لمس کنید`
        : telemetry.subHintText;
    ctx.fillStyle = '#fcd34d';
    ctx.font = '500 22px Vazirmatn, sans-serif';
    ctx.fillText(subText, w - 42, 218);

    // Posture / controller hint strip
    ctx.fillStyle = '#86efac';
    ctx.font = '600 21px Vazirmatn, sans-serif';
    ctx.fillText(
      telemetry.xrActive
        ? 'دکمه B/Y یا فشار جوی‌استیک: تنظیم مرکز دید روبه‌رو  |  ماشه یا دست: تعامل با اشیاء'
        : telemetry.postureHint,
      w - 42,
      264
    );

    // Top-left telemetry summary
    ctx.direction = 'rtl';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 23px Vazirmatn, sans-serif';
    const timeText =
      spec.durationSec === 0 ? 'بدون محدودیت زمان' : `زمان ${Math.max(0, Math.ceil(telemetry.timeLeft))}ث`;
    ctx.fillText(`${timeText}   |   امتیاز ${telemetry.score}`, 44, 62);

    // Progress bar
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(42, 298, w - 84, 24);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(42, 298, (w - 84) * Math.max(0, Math.min(1, telemetry.progress)), 24);

    this.texture.needsUpdate = true;
  }

  public dispose() {
    this.texture.dispose();
  }
}
