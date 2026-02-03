import { Project, AppSettings } from './types';

const PROJECTS_KEY = 'lyricflow_projects';
const SETTINGS_KEY = 'lyricflow_settings';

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
    if (typeof window === 'undefined') return { theme: 'light', instructionBase: '' };
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? JSON.parse(stored) : {
      theme: 'light',
      instructionBase: 'Generate creative and emotional song lyrics that follow standard song structures (Verse-Chorus-Bridge).',
    };
  },

  saveSettings: (settings: AppSettings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
};