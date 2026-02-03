
import { Project, AppSettings } from './types';

const PROJECTS_KEY = 'lyricflow_projects';
const SETTINGS_KEY = 'lyricflow_settings';
const OPENAI_KEY = 'openai_api_key';
const GEMINI_KEY = 'gemini_api_key';

export const DEFAULT_INSTRUCTION = `🎧 뮤직모리(Music Mori) 음악 제작 프로그램 통합 지침서

1. 전체 제작 방향성 (Core Direction)
• 제목 표기: 한글(English) 형식 고정
• 한글 중심 가사, 영어는 후렴·강조 등 보조적 사용만 허용 (20~30% 이내)
• 중독성 강한 구조, 감정 몰입도 높은 가사 설계
• 성별 시점 명확화 (혼동 금지)
• 기존 완성곡의 문장·표현 반복 최소화

2. 보컬 & 사운드 철학
2-1. 보컬 원칙
• 자연스러운 숨소리(Breath) 필수
• 여성 보컬: 위로되는 감정선, 과도한 고음 구조 지양
• 가성·날카로운 파열음 자제
2-2. 사운드 원칙
• 공간감 있는 보컬 믹싱 (Wide Stereo)
• 보컬 명료도 최우선

3. 음악 스타일 & 장르
• 발라드·재즈 단독 사용 지양 → 팝/락과 결합
• 선호 장르: Alt-Pop, 감성 록, 일렉트로팝, 감성 힙합

4. 가사 스타일 가이드
• 비유적·시적 언어 사용 권장
• 스토리텔링 구조 (과거 → 현재 → 미래)

8. Suno 가사란 지시어 구조 가이드
[Intro] [Verse 1] [Pre-Chorus] [Chorus] [Verse 2] [Bridge] [Final Chorus] [Outro]
• 대괄호 [ ] 필수, 괄호 ( ) 사용 금지
• 핵심 지시어: [Tempo: 82 BPM], [Vocal: Clean HIFI, intimate], [Breath: Soft inhale before first word], [Mod: Melancholic], [Reverb: Wide stereo], [Final Fade: 4 s slow fade]

10-1. Optional Verse 3 (3절) 자동 확장 규칙
• 곡의 서사가 부족할 경우 Verse 2와 동일한 멜로디 톤으로 미래/회복의 결말을 담은 3절을 추가한다.
• 표기: [Optional Verse 3] [Mod: Same melody feel as Verse 2]

11. 프로그램 제작 철학
뮤직모리는 프롬프트를 생성하지 않는다. 감정의 구조를 설계한다.`;

export const storage = {
  getProjects: (): Project[] => {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem(PROJECTS_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  saveProjects: (projects: Project[]) => {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  },

  getProject: (id: string): Project | undefined => {
    return storage.getProjects().find(p => p.id === id);
  },

  saveProject: (project: Project) => {
    const projects = storage.getProjects();
    const index = projects.findIndex(p => p.id === project.id);
    if (index > -1) {
      projects[index] = { ...project, updatedAt: Date.now() };
    } else {
      projects.push({ ...project, createdAt: Date.now(), updatedAt: Date.now() });
    }
    storage.saveProjects(projects);
  },

  deleteProject: (id: string) => {
    const projects = storage.getProjects().filter(p => p.id !== id);
    storage.saveProjects(projects);
  },

  getSettings: (): AppSettings => {
    if (typeof window === 'undefined') return { theme: 'light', instructionBase: DEFAULT_INSTRUCTION };
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? JSON.parse(stored) : {
      theme: 'light',
      instructionBase: DEFAULT_INSTRUCTION,
    };
  },

  saveSettings: (settings: AppSettings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  getApiKeys: () => {
    if (typeof window === 'undefined') return { openai: '', gemini: '' };
    return {
      openai: localStorage.getItem(OPENAI_KEY) || '',
      gemini: localStorage.getItem(GEMINI_KEY) || '',
    };
  },

  saveApiKeys: (keys: { openai?: string; gemini?: string }) => {
    if (keys.openai !== undefined) localStorage.setItem(OPENAI_KEY, keys.openai);
    if (keys.gemini !== undefined) localStorage.setItem(GEMINI_KEY, keys.gemini);
  }
};
