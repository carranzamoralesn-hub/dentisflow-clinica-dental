import { useEffect } from 'react';
import { AppLanguage, LANGUAGE_LOCALE } from '../i18n/translations';

type ToneKind = 'enter' | 'click' | 'toggle' | 'success' | 'welcome';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx();
    } catch {
      return null;
    }
  }

  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }

  return sharedAudioCtx;
}

export function unlockAudioContext() {
  getAudioContext();
}

export function playAccessibilityTone(kind: ToneKind) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    const scheduleNote = (
      freq: number,
      startOffset: number,
      duration: number,
      type: OscillatorType = 'sine',
      peakGain = 0.06
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);

      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (kind === 'enter') {
      scheduleNote(523.25, 0, 0.055, 'sine', 0.045);
      scheduleNote(659.25, 0.04, 0.06, 'sine', 0.04);
    } else if (kind === 'click') {
      scheduleNote(784.0, 0, 0.065, 'triangle', 0.075);
    } else if (kind === 'toggle') {
      scheduleNote(440, 0, 0.07, 'sine', 0.06);
      scheduleNote(587.33, 0.06, 0.09, 'sine', 0.065);
    } else if (kind === 'success') {
      scheduleNote(523.25, 0, 0.08, 'sine', 0.06);
      scheduleNote(659.25, 0.07, 0.08, 'sine', 0.06);
      scheduleNote(783.99, 0.14, 0.14, 'sine', 0.07);
    } else if (kind === 'welcome') {
      scheduleNote(440, 0, 0.09, 'sine', 0.05);
      scheduleNote(554.37, 0.08, 0.09, 'sine', 0.05);
      scheduleNote(659.25, 0.16, 0.15, 'sine', 0.06);
    }
  } catch {
    // Ignore audio context errors when blocked before interaction
  }
}

function pickVoiceForLanguage(lang: AppLanguage): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const targetLocale = LANGUAGE_LOCALE[lang].toLowerCase();
  const basePrefix = lang.toLowerCase();

  return (
    voices.find((v) => v.lang.toLowerCase() === targetLocale) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(basePrefix)) ||
    null
  );
}

export function speakText(text: string, lang: AppLanguage = 'es', interrupt = true) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return;

  try {
    if (interrupt) {
      window.speechSynthesis.cancel();
    }
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = LANGUAGE_LOCALE[lang];
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    utterance.volume = 0.95;

    const voice = pickVoiceForLanguage(lang);
    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore synthesis errors
  }
}

export function stopSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

const SPEECH_PHRASES: Record<
  AppLanguage,
  {
    selectorPrefix: string;
    checkbox: (label: string, checked: boolean) => string;
    range: (label: string, val: string) => string;
    date: (label: string, val: string) => string;
    noDate: string;
    field: (label: string) => string;
    textarea: (label: string) => string;
    selectWithVal: (label: string, val: string) => string;
    select: (label: string) => string;
    link: (label: string) => string;
    button: (label: string) => string;
    checkedWord: string;
    uncheckedWord: string;
    selectedMsg: (label: string) => string;
    optionChosenMsg: (val: string) => string;
    levelMsg: (val: string) => string;
  }
> = {
  es: {
    selectorPrefix: 'Selector:',
    checkbox: (label, checked) => `Casilla ${label}, ${checked ? 'marcada' : 'sin marcar'}`,
    range: (label, val) => `Control deslizante ${label}, valor ${val}`,
    date: (label, val) => `Selector de fecha ${label}, ${val || 'sin fecha'}`,
    noDate: 'sin fecha',
    field: (label) => `Campo ${label}`,
    textarea: (label) => `Área de texto ${label}`,
    selectWithVal: (label, val) => `Lista desplegable ${label}, seleccionado ${val}`,
    select: (label) => `Lista desplegable ${label}`,
    link: (label) => `Enlace: ${label}`,
    button: (label) => `Botón: ${label}`,
    checkedWord: 'marcado',
    uncheckedWord: 'desmarcado',
    selectedMsg: (label) => `Seleccionado: ${label}`,
    optionChosenMsg: (val) => `Opción elegida: ${val}`,
    levelMsg: (val) => `Nivel ${val}`,
  },
  en: {
    selectorPrefix: 'Selector:',
    checkbox: (label, checked) => `Checkbox ${label}, ${checked ? 'checked' : 'unchecked'}`,
    range: (label, val) => `Slider ${label}, value ${val}`,
    date: (label, val) => `Date picker ${label}, ${val || 'no date'}`,
    noDate: 'no date',
    field: (label) => `Field ${label}`,
    textarea: (label) => `Text area ${label}`,
    selectWithVal: (label, val) => `Dropdown ${label}, selected ${val}`,
    select: (label) => `Dropdown ${label}`,
    link: (label) => `Link: ${label}`,
    button: (label) => `Button: ${label}`,
    checkedWord: 'checked',
    uncheckedWord: 'unchecked',
    selectedMsg: (label) => `Selected: ${label}`,
    optionChosenMsg: (val) => `Chosen option: ${val}`,
    levelMsg: (val) => `Level ${val}`,
  },
  zh: {
    selectorPrefix: '选择器：',
    checkbox: (label, checked) => `复选框 ${label}，${checked ? '已选中' : '未选中'}`,
    range: (label, val) => `滑动条 ${label}，当前值 ${val}`,
    date: (label, val) => `日期选择 ${label}，${val || '未选择日期'}`,
    noDate: '未选择日期',
    field: (label) => `输入框 ${label}`,
    textarea: (label) => `文本框 ${label}`,
    selectWithVal: (label, val) => `下拉菜单 ${label}，已选择 ${val}`,
    select: (label) => `下拉菜单 ${label}`,
    link: (label) => `链接：${label}`,
    button: (label) => `按钮：${label}`,
    checkedWord: '已选中',
    uncheckedWord: '已取消选中',
    selectedMsg: (label) => `已选择：${label}`,
    optionChosenMsg: (val) => `已选项目：${val}`,
    levelMsg: (val) => `数值 ${val}`,
  },
};

function getElementLabel(el: HTMLElement, lang: AppLanguage): string {
  const voiceLabel = el.getAttribute('data-voice-label');
  if (voiceLabel) return voiceLabel.trim();

  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel) return ariaLabel.trim();

  const title = el.getAttribute('title');
  if (title) return title.trim();

  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) {
    if (el.id) {
      const assocLabel = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (assocLabel?.textContent) return assocLabel.textContent.trim();
    }
    const parentLabel = el.closest('label');
    if (parentLabel?.textContent) {
      return parentLabel.textContent.trim();
    }
    if ('placeholder' in el && el.placeholder) {
      return el.placeholder.trim();
    }
  }

  if (el instanceof HTMLSelectElement) {
    const selected = el.options[el.selectedIndex]?.text;
    if (selected) return `${SPEECH_PHRASES[lang].selectorPrefix} ${selected}`;
  }

  const text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  if (text && text.length <= 120) {
    return text;
  }
  if (text && text.length > 120) {
    return `${text.slice(0, 110)}...`;
  }

  const img = el.querySelector('img');
  if (img?.alt) return img.alt.trim();

  return '';
}

function describeElement(el: HTMLElement, lang: AppLanguage): string {
  const label = getElementLabel(el, lang);
  if (!label) return '';
  const p = SPEECH_PHRASES[lang];

  if (el instanceof HTMLInputElement) {
    if (el.type === 'checkbox') return p.checkbox(label, el.checked);
    if (el.type === 'range') return p.range(label, el.value);
    if (el.type === 'date') return p.date(label, el.value);
    return p.field(label);
  }

  if (el instanceof HTMLTextAreaElement) {
    return p.textarea(label);
  }

  if (el instanceof HTMLSelectElement) {
    const selectedText = el.options[el.selectedIndex]?.text || '';
    return selectedText && !label.includes(selectedText)
      ? p.selectWithVal(label, selectedText)
      : p.select(label);
  }

  if (el.tagName === 'A') {
    return p.link(label);
  }

  return p.button(label);
}

const INTERACTIVE_SELECTOR =
  'button, a[href], select, input, textarea, [role="button"], [tabindex="0"]';

export function useBlindModeAccessibility(
  enabled: boolean,
  lang: AppLanguage,
  onAnnounce?: (message: string) => void
) {
  useEffect(() => {
    document.documentElement.classList.toggle('blind-mode', enabled);

    if (!enabled) {
      stopSpeaking();
      return;
    }

    const p = SPEECH_PHRASES[lang];
    let lastElement: HTMLElement | null = null;
    let lastTimestamp = 0;

    const announceEnter = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return;
      const interactive = target.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      if (!interactive) return;
      if (interactive.hasAttribute('disabled') || interactive.getAttribute('aria-disabled') === 'true') {
        return;
      }

      const now = Date.now();
      if (lastElement === interactive && now - lastTimestamp < 320) {
        return;
      }
      lastElement = interactive;
      lastTimestamp = now;

      const description = describeElement(interactive, lang);
      if (!description) return;

      playAccessibilityTone('enter');
      speakText(description, lang, true);
      onAnnounce?.(description);
    };

    const handleFocusIn = (e: FocusEvent) => {
      announceEnter(e.target);
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (!(e.target instanceof HTMLElement)) return;
      const interactive = e.target.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      if (!interactive || interactive === lastElement) return;
      announceEnter(interactive);
    };

    const handleClick = (e: MouseEvent) => {
      if (!(e.target instanceof HTMLElement)) return;
      const interactive = e.target.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      if (!interactive) return;

      unlockAudioContext();
      playAccessibilityTone('click');

      if (interactive instanceof HTMLInputElement && interactive.type === 'checkbox') {
        const msg = `${getElementLabel(interactive, lang)}, ${interactive.checked ? p.checkedWord : p.uncheckedWord}`;
        speakText(msg, lang, true);
        onAnnounce?.(msg);
        return;
      }

      const label = getElementLabel(interactive, lang);
      if (label) {
        const msg = p.selectedMsg(label);
        speakText(msg, lang, true);
        onAnnounce?.(msg);
      }
    };

    const handleChange = (e: Event) => {
      if (!(e.target instanceof HTMLElement)) return;
      if (e.target instanceof HTMLSelectElement) {
        playAccessibilityTone('toggle');
        const selectedText = e.target.options[e.target.selectedIndex]?.text || e.target.value;
        const msg = p.optionChosenMsg(selectedText);
        speakText(msg, lang, true);
        onAnnounce?.(msg);
      } else if (e.target instanceof HTMLInputElement && e.target.type === 'range') {
        playAccessibilityTone('enter');
        const msg = p.levelMsg(e.target.value);
        speakText(msg, lang, true);
        onAnnounce?.(msg);
      }
    };

    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('pointerover', handlePointerOver, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('change', handleChange, true);

    return () => {
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('pointerover', handlePointerOver, true);
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('change', handleChange, true);
    };
  }, [enabled, lang, onAnnounce]);
}
