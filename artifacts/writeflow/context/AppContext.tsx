import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { WRITING_TIPS } from '@/constants/theme';

export type DocType = 'email' | 'note' | 'essay' | 'professional' | 'social' | 'creative';

export interface Document {
  id: string;
  title: string;
  content: string;
  type: DocType;
  wordCount: number;
  score: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  streak: number;
  lastWritingDate: string;
  wordsToday: number;
  totalWords: number;
  avgScore: number;
  level: number;
  xp: number;
  totalDocs: number;
  errorsFixed: number;
  aiRewrites: number;
  learnedRules: string[];
  weeklyWords: number[];
  writingTypes: string[];
  englishLevel: string;
}

interface AppContextType {
  documents: Document[];
  userStats: UserStats;
  todayTip: string;
  createDocument: (type?: DocType) => Promise<Document>;
  updateDocument: (id: string, updates: Partial<Document>) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  incrementErrorFixed: () => Promise<void>;
  incrementAIRewrite: () => Promise<void>;
  addLearnedRule: (rule: string) => Promise<void>;
  updateWritingPrefs: (types: string[], level: string) => Promise<void>;
  isOnboarded: boolean;
  isLoading: boolean;
  completeOnboarding: () => Promise<void>;
}

const defaultStats: UserStats = {
  streak: 3,
  lastWritingDate: new Date().toISOString().split('T')[0],
  wordsToday: 0,
  totalWords: 0,
  avgScore: 0,
  level: 1,
  xp: 0,
  totalDocs: 0,
  errorsFixed: 0,
  aiRewrites: 0,
  learnedRules: [],
  weeklyWords: [120, 340, 0, 512, 230, 890, 0],
  writingTypes: [],
  englishLevel: 'intermediate',
};

const AppContext = createContext<AppContextType | null>(null);

const DOCS_KEY = '@writeflow_docs';
const STATS_KEY = '@writeflow_stats';
const ONBOARDED_KEY = '@writeflow_onboarded';

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function calculateScore(content: string, errorCount: number): number {
  const words = countWords(content);
  if (words === 0) return 0;
  const base = 100;
  const deduction = Math.min(errorCount * 5, 60);
  const lengthBonus = Math.min(Math.floor(words / 50), 10);
  return Math.max(base - deduction + lengthBonus, 20);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [userStats, setUserStats] = useState<UserStats>(defaultStats);
  const [isOnboarded, setIsOnboarded] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const tipIndex = new Date().getDate() % WRITING_TIPS.length;
  const todayTip = WRITING_TIPS[tipIndex];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [docsStr, statsStr, onboardedStr] = await Promise.all([
        AsyncStorage.getItem(DOCS_KEY),
        AsyncStorage.getItem(STATS_KEY),
        AsyncStorage.getItem(ONBOARDED_KEY),
      ]);
      if (docsStr) setDocuments(JSON.parse(docsStr));
      if (statsStr) setUserStats(JSON.parse(statsStr));
      if (onboardedStr) setIsOnboarded(JSON.parse(onboardedStr));
    } catch (_) {}
    finally {
      setIsLoading(false);
    }
  };

  const saveDocs = async (docs: Document[]) => {
    await AsyncStorage.setItem(DOCS_KEY, JSON.stringify(docs));
  };

  const saveStats = async (stats: UserStats) => {
    await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
  };

  const createDocument = useCallback(async (type: DocType = 'note'): Promise<Document> => {
    const doc: Document = {
      id: generateId(),
      title: 'Untitled',
      content: '',
      type,
      wordCount: 0,
      score: 100,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [doc, ...documents];
    setDocuments(updated);
    await saveDocs(updated);

    const newStats = {
      ...userStats,
      totalDocs: userStats.totalDocs + 1,
    };
    setUserStats(newStats);
    await saveStats(newStats);

    return doc;
  }, [documents, userStats]);

  const updateDocument = useCallback(async (id: string, updates: Partial<Document>) => {
    const updated = documents.map(d => {
      if (d.id !== id) return d;
      const newDoc = { ...d, ...updates, updatedAt: new Date().toISOString() };
      if (updates.content !== undefined) {
        newDoc.wordCount = countWords(updates.content);
      }
      return newDoc;
    });
    setDocuments(updated);
    await saveDocs(updated);

    const doc = updated.find(d => d.id === id);
    if (doc) {
      const totalWords = updated.reduce((acc, d) => acc + d.wordCount, 0);
      const scores = updated.filter(d => d.score > 0).map(d => d.score);
      const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      const newStats = {
        ...userStats,
        totalWords,
        avgScore,
        wordsToday: userStats.wordsToday + (doc.wordCount > 0 ? 1 : 0),
      };
      setUserStats(newStats);
      await saveStats(newStats);
    }
  }, [documents, userStats]);

  const deleteDocument = useCallback(async (id: string) => {
    const updated = documents.filter(d => d.id !== id);
    setDocuments(updated);
    await saveDocs(updated);
  }, [documents]);

  const incrementErrorFixed = useCallback(async () => {
    const newStats = { ...userStats, errorsFixed: userStats.errorsFixed + 1 };
    setUserStats(newStats);
    await saveStats(newStats);
  }, [userStats]);

  const incrementAIRewrite = useCallback(async () => {
    const newStats = { ...userStats, aiRewrites: userStats.aiRewrites + 1, xp: userStats.xp + 10 };
    setUserStats(newStats);
    await saveStats(newStats);
  }, [userStats]);

  const addLearnedRule = useCallback(async (rule: string) => {
    if (userStats.learnedRules.includes(rule)) return;
    const newStats = {
      ...userStats,
      learnedRules: [...userStats.learnedRules, rule],
      xp: userStats.xp + 20,
    };
    setUserStats(newStats);
    await saveStats(newStats);
  }, [userStats]);

  const updateWritingPrefs = useCallback(async (types: string[], level: string) => {
    const newStats = { ...userStats, writingTypes: types, englishLevel: level };
    setUserStats(newStats);
    await saveStats(newStats);
  }, [userStats]);

  const completeOnboarding = useCallback(async () => {
    setIsOnboarded(true);
    await AsyncStorage.setItem(ONBOARDED_KEY, JSON.stringify(true));
  }, []);

  return (
    <AppContext.Provider value={{
      documents,
      userStats,
      todayTip,
      createDocument,
      updateDocument,
      deleteDocument,
      incrementErrorFixed,
      incrementAIRewrite,
      addLearnedRule,
      updateWritingPrefs,
      isOnboarded,
      isLoading,
      completeOnboarding,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
