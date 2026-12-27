import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, collection, addDoc, deleteDoc } from 'firebase/firestore';
import {
  Dumbbell,
  LayoutDashboard,
  Calendar,
  Play,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  TrendingUp,
  Video,
  X,
  Download,
  Upload,
  RotateCcw,
  ChevronRight,
  Award,
  Save,
  Settings,
  Cloud,
  Scale,
  Activity,
  HeartPulse,
  Trash2,
  Zap
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

// ==========================================
// AGENDA SEMANAL AJUSTADA
// ==========================================
const WEEKLY_SCHEDULE = [
  { dayIndex: 1, dayLabel: 'Segunda', splitId: 'upper', label: 'Upper (Superior)' },
  { dayIndex: 2, dayLabel: 'Terça', splitId: 'lower', label: 'Lower (Inferior)' },
  { dayIndex: 3, dayLabel: 'Quarta', splitId: null, label: 'Descanso' },
  { dayIndex: 4, dayLabel: 'Quinta', splitId: 'pull', label: 'Pull (Puxar)' },
  { dayIndex: 5, dayLabel: 'Sexta', splitId: 'push', label: 'Push (Empurrar)' },
  { dayIndex: 6, dayLabel: 'Sábado', splitId: 'legs', label: 'Legs (Pernas)' },
  { dayIndex: 0, dayLabel: 'Domingo', splitId: null, label: 'Descanso' }
];

// ==========================================
// FICHA COMPLETA: ALÉM DA GENÉTICA 2.0 (PDF)
// ==========================================
const DEFAULT_SPLITS = [
  {
    id: 'upper',
    dayLabel: 'Segunda',
    shortName: 'Upper',
    name: 'Upper (Superior)',
    description: 'Segunda-feira • Peito, Costas, Ombros e Braços',
    exercises: [
      {
        id: 'up-sup-ret',
        name: 'Supino reto máquina ou Smith',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=xUm0BiZCWlQ',
        prescription: [
          { type: 'warmup', label: 'Aquecimento', count: '1-2', reps: '10-15', rest: '45-60s' },
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'up-cru-inc',
        name: 'Crucifixo inclinado cabo',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=WEM9FCIPlxQ',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2 min' }
        ]
      },
      {
        id: 'up-pul-abe',
        name: 'Pulley frente aberto',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=CAwf7n6Luuc',
        prescription: [
          { type: 'warmup', label: 'Aquecimento', count: '1-2', reps: '10-15', rest: '45-60s' },
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'up-rem-tri',
        name: 'Remada baixa triângulo',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=GZbfZ033f74',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: 1, reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'up-ele-sen',
        name: 'Elevação lateral sentado',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=3VcKaXpzqRo',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2 min' }
        ]
      },
      {
        id: 'up-ros-45',
        name: 'Rosca direta banco 45 graus',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=soxrZlIl35U',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: 1, reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2 min' }
        ]
      },
      {
        id: 'up-tri-fra',
        name: 'Tríceps francês com corda',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=YbX7Wd8jQ-Q',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: 1, reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2 min' }
        ]
      }
    ]
  },
  {
    id: 'lower',
    dayLabel: 'Terça',
    shortName: 'Lower',
    name: 'Lower (Inferior)',
    description: 'Terça-feira • Posteriores, Glúteos e Quadríceps',
    exercises: [
      {
        id: 'lo-fle-sen',
        name: 'Flexor sentado',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=Orxowest56U',
        prescription: [
          { type: 'warmup', label: 'Aquecimento', count: '1-2', reps: '10-15', rest: '45-60s' },
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'lo-fle-dei',
        name: 'Flexor deitado',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=1Tq3QdYUuHs',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'lo-ele-qua',
        name: 'Elevação de quadril',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=xDmFkJxPzeM',
        prescription: [
          { type: 'warmup', label: 'Aquecimento', count: '1-2', reps: '10-15', rest: '45-60s' },
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'lo-hack',
        name: 'Hack',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=0tn5K9NlCfo',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-4 min' }
        ]
      },
      {
        id: 'lo-leg-45',
        name: 'Leg 45',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=IZxyjW7MPJQ',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      }
    ]
  },
  {
    id: 'pull',
    dayLabel: 'Quinta',
    shortName: 'Pull',
    name: 'Pull (Puxar)',
    description: 'Quinta-feira • Costas, Posterior de Ombro e Bíceps',
    exercises: [
      {
        id: 'pl-rem-cur',
        name: 'Remada curvada',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=kBWAon7ItDw',
        prescription: [
          { type: 'warmup', label: 'Aquecimento', count: '1-2', reps: '10-15', rest: '45-60s' },
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'pl-rem-abe',
        name: 'Remada baixa pegada aberta',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=GZbfZ033f74',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: 1, reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'pl-serrote',
        name: 'Serrote',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=pYcpY20QaE8',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: 1, reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'pl-pul-tri',
        name: 'Pulley frente triângulo',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=CAwf7n6Luuc',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: 1, reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'pl-ros-cab',
        name: 'Rosca direta cabo',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=NFzTWp2qpiE',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: 1, reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      }
    ]
  },
  {
    id: 'push',
    dayLabel: 'Sexta',
    shortName: 'Push',
    name: 'Push (Empurrar)',
    description: 'Sexta-feira • Peito, Ombros e Tríceps',
    exercises: [
      {
        id: 'ps-sup-inc',
        name: 'Supino inclinado máquina ou halteres',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=8iPEnn-ltC8',
        prescription: [
          { type: 'warmup', label: 'Aquecimento', count: '1-2', reps: '10-15', rest: '45-60s' },
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'ps-sup-ret',
        name: 'Supino reto máquina ou Smith',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=xUm0BiZCWlQ',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'ps-voador',
        name: 'Voador',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=Z57CtFmRMxA',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-4 min' }
        ]
      },
      {
        id: 'ps-ele-sen',
        name: 'Elevação lateral sentado',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=3VcKaXpzqRo',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'ps-ele-uni',
        name: 'Elevação lateral máquina ou cabo unilateral',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=PPrzBWZDOhA',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'ps-tri-alt',
        name: 'Tríceps polia alta',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=2-LAMcpzODU',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      }
    ]
  },
  {
    id: 'legs',
    dayLabel: 'Sábado',
    shortName: 'Legs',
    name: 'Legs (Pernas)',
    description: 'Sábado • Quadríceps e Posterior Completo',
    exercises: [
      {
        id: 'lg-fle-dei',
        name: 'Flexor deitado',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=1Tq3QdYUuHs',
        prescription: [
          { type: 'warmup', label: 'Aquecimento', count: '1-2', reps: '10-15', rest: '45-60s' },
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'lg-aga-hack',
        name: 'Agachamento Hack',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=0tn5K9NlCfo',
        prescription: [
          { type: 'warmup', label: 'Aquecimento', count: '1-2', reps: '10-15', rest: '45-60s' },
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-4 min' }
        ]
      },
      {
        id: 'lg-leg-45',
        name: 'Leg 45',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=IZxyjW7MPJQ',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      },
      {
        id: 'lg-extensor',
        name: 'Extensor',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=YyvSfVjQeL0',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2 min' }
        ]
      },
      {
        id: 'lg-stiff',
        name: 'Stiff',
        targetSets: 2,
        targetReps: '6-10',
        videoUrl: 'https://www.youtube.com/watch?v=jEy_czb3RKA',
        prescription: [
          { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
          { type: 'feeder2', label: 'Ajuste 2', count: '1-2', reps: '2-4', rest: '90-120s' },
          { type: 'working', label: 'Trabalho', count: 2, reps: '6-10', rest: '2-3 min' }
        ]
      }
    ]
  }
];

// Inicialização da persistência em nuvem
const firebaseConfig = {
  apiKey: "AIzaSyC3rqyw7EmGKglRhQR42ZcULmR2NQSSUoE",
  authDomain: "irontrack-14e18.firebaseapp.com",
  projectId: "irontrack-14e18",
  storageBucket: "irontrack-14e18.firebasestorage.app",
  messagingSenderId: "779544580800",
  appId: "1:779544580800:web:6e9e8197bd2251e7855325",
  measurementId: "G-FBV96ZDQ04"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'irontrack-prod';

// Histórico extraído do PDF do OKOK (uso único, sem botão)
const INITIAL_OKOK_METRICS = [
  { date: '2026-10-22T15:45:00.000Z', weight: 76.05, muscleMass: 32.6, bodyFat: 18.2, source: 'OKOK' },
  { date: '2026-10-29T11:38:00.000Z', weight: 77.25, muscleMass: 32.8, bodyFat: 18.9, source: 'OKOK' },
  { date: '2026-11-03T15:47:00.000Z', weight: 76.45, muscleMass: 32.7, bodyFat: 18.5, source: 'OKOK' },
  { date: '2026-11-10T16:57:00.000Z', weight: 77.30, muscleMass: 32.8, bodyFat: 19.0, source: 'OKOK' },
  { date: '2026-11-16T16:54:00.000Z', weight: 78.80, muscleMass: 33.1, bodyFat: 19.8, source: 'OKOK' },
  { date: '2026-11-23T16:28:00.000Z', weight: 80.30, muscleMass: 33.3, bodyFat: 20.6, source: 'OKOK' },
  { date: '2026-12-01T08:39:00.000Z', weight: 80.80, muscleMass: 33.4, bodyFat: 20.8, source: 'OKOK' },
  { date: '2026-12-08T13:24:00.000Z', weight: 80.55, muscleMass: 33.4, bodyFat: 20.7, source: 'OKOK' }
];

// ==========================================
// HELPERS
// ==========================================
const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const clean = url.trim();
    const watchMatch = clean.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}?rel=0&modestbranding=1`;
    const shortMatch = clean.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}?rel=0&modestbranding=1`;
    const shortsMatch = clean.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return `https://www.youtube.com/embed/${shortsMatch[1]}?rel=0&modestbranding=1`;
    return null;
  } catch {
    return null;
  }
};

const calculateEpley1RM = (weight, reps) => {
  const w = Number(weight);
  const r = Number(reps);
  if (!w || !r || w <= 0 || r <= 0) return 0;
  if (r === 1) return w;
  return Math.round(w * (1 + r / 30) * 10) / 10;
};

// Valores médios de MET por atividade para cálculo automático de kcal
const CARDIO_METS = {
  'Esteira': 7.0,
  'Bicicleta': 6.0,
  'Escada': 8.5,
  'Elíptico': 5.0,
  'Corrida Rua': 9.0,
  'Caminhada': 3.5,
  'Outro': 5.5
};

const estimateCardioCalories = (type, durationMinutes, weightKg) => {
  const mins = Number(durationMinutes);
  const w = Number(weightKg) > 0 ? Number(weightKg) : 75;
  if (!mins || mins <= 0) return null;
  const met = CARDIO_METS[type] || 5.5;
  return Math.round(met * w * (mins / 60));
};

const getSetBadgeStyle = (type) => {
  switch (type) {
    case 'warmup':
      return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
    case 'feeder1':
    case 'feeder2':
      return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    case 'working':
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    default:
      return 'bg-slate-700/50 text-slate-300 border-slate-600';
  }
};

const formatTimer = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const playBeep = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // Ignore audio errors
  }
};

const parseRestToSeconds = (restStr) => {
  if (!restStr) return 90;
  const s = restStr.toLowerCase();
  if (s.includes('min')) {
    const num = parseInt(s, 10);
    return Number.isNaN(num) ? 120 : num * 60;
  }
  const num = parseInt(s, 10);
  return Number.isNaN(num) ? 90 : num;
};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
export default function App() {
  const [user, setUser] = useState(null);
  const [syncId, setSyncId] = useState(() => {
    try {
      return localStorage.getItem('irontrack_sync_id') || '';
    } catch {
      return '';
    }
  });
  const [syncIdInput, setSyncIdInput] = useState('');
  const [isSynced, setIsSynced] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [splits, setSplits] = useState(DEFAULT_SPLITS);
  const [history, setHistory] = useState([]);
  const [bodyMetrics, setBodyMetrics] = useState([]);
  const [metricWeight, setMetricWeight] = useState('');
  const [metricMuscle, setMetricMuscle] = useState('');
  const [metricFat, setMetricFat] = useState('');
  const [metricDate, setMetricDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedBodyChart, setSelectedBodyChart] = useState('weight');

  // Cardio
  const [cardioLogs, setCardioLogs] = useState([]);
  const [cardioType, setCardioType] = useState('Esteira');
  const [cardioDuration, setCardioDuration] = useState('');
  const [cardioDistance, setCardioDistance] = useState('');
  const [cardioCalories, setCardioCalories] = useState('');
  const [cardioDate, setCardioDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedCardioChart, setSelectedCardioChart] = useState('duration');

  // Treino Ativo
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [selectedProgressExercise, setSelectedProgressExercise] = useState('Supino reto máquina ou Smith');

  // Cronômetro de Descanso
  const [restSeconds, setRestSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Monitor de Inatividade no Treino Ativo
  const [lastActivityAt, setLastActivityAt] = useState(null);
  const [inactiveMinutes, setInactiveMinutes] = useState(0);
  const [inactivityAlertSent, setInactivityAlertSent] = useState(false);

  // Modal de Vídeo
  const [videoModal, setVideoModal] = useState(null);
  const [customVideoInput, setCustomVideoInput] = useState('');

  // Modal de Adicionar Exercício
  const [showAddExModal, setShowAddExModal] = useState(null);
  const [newExName, setNewExName] = useState('');
  const [newExVideo, setNewExVideo] = useState('');
  const [newExWorkingSets, setNewExWorkingSets] = useState(2);
  const [newExReps, setNewExReps] = useState('6-10');

  // Modal de Motivo da Queda de Rendimento
  const [dropReasonModal, setDropReasonModal] = useState(null);
  const [dropReasonTag, setDropReasonTag] = useState('Sono ruim');
  const [dropReasonNote, setDropReasonNote] = useState('');

  // Toast de Feedback
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  // Controle de divisões expandidas (todas iniciam minimizadas)
  const [expandedSplits, setExpandedSplits] = useState({});

  const toggleSplitExpand = (splitId) => {
    setExpandedSplits((prev) => ({
      ...prev,
      [splitId]: !prev[splitId]
    }));
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // 1) Autenticação inicial
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.error('Erro na autenticação:', err);
        showToast('Erro ao conectar com o Firebase. Verifique o Login Anônimo.', 'error');
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      try {
        if (currentUser && !localStorage.getItem('irontrack_sync_id')) {
          setSyncId(currentUser.uid);
        }
      } catch {
        if (currentUser) setSyncId(currentUser.uid);
      }
    });
    return () => unsubscribe();
  }, []);

  const activeUid = syncId || user?.uid;

  // 2) Sincronização em tempo real de Divisões e Histórico
  useEffect(() => {
    if (!activeUid || !db) return;

    setIsSynced(false);
    const splitsDocRef = doc(db, 'artifacts', appId, 'users', activeUid, 'settings', 'splits');
    const unsubSplits = onSnapshot(
      splitsDocRef,
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data().items)) {
          setSplits(snap.data().items);
        } else {
          setDoc(splitsDocRef, { items: DEFAULT_SPLITS }).catch((err) => {
            console.error('Erro ao inicializar divisões:', err);
            showToast('Erro de permissão no Firebase. Verifique as regras do Firestore.', 'error');
          });
        }
        setIsSynced(true);
      },
      (err) => {
        console.error('Erro ao sincronizar divisões:', err);
        showToast('Falha ao conectar no Firestore. Verifique sua internet ou as Regras.', 'error');
      }
    );

    const historyColRef = collection(db, 'artifacts', appId, 'users', activeUid, 'workouts');
    const unsubHistory = onSnapshot(
      historyColRef,
      (snap) => {
        const items = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
        items.sort((a, b) => new Date(a.date) - new Date(b.date));
        setHistory(items);
        setIsSynced(true);
      },
      (err) => console.error('Erro ao sincronizar histórico:', err)
    );

    const metricsColRef = collection(db, 'artifacts', appId, 'users', activeUid, 'bodyMetrics');
    const unsubMetrics = onSnapshot(
      metricsColRef,
      (snap) => {
        const items = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
        items.sort((a, b) => new Date(a.date) - new Date(b.date));
        setBodyMetrics(items);

        // Importa automaticamente os dados do OKOK apenas 1 vez (sem botão na interface)
        try {
          const alreadyImported = localStorage.getItem(`irontrack_okok_imported_v1_${activeUid}`);
          if (!alreadyImported) {
            localStorage.setItem(`irontrack_okok_imported_v1_${activeUid}`, 'true');
            const existingDates = new Set(items.map((i) => String(i.date).slice(0, 10)));
            const toInsert = INITIAL_OKOK_METRICS.filter((m) => !existingDates.has(m.date.slice(0, 10)));
            if (toInsert.length > 0) {
              Promise.all(toInsert.map((entry) => addDoc(metricsColRef, entry)))
                .then(() => showToast(`${toInsert.length} medições do OKOK carregadas!`, 'success'))
                .catch((err) => console.error('Erro ao importar OKOK:', err));
            }
          }
        } catch (err) {
          console.error('Erro na verificação de importação OKOK:', err);
        }
      },
      (err) => console.error('Erro ao sincronizar métricas corporais:', err)
    );

    const cardioColRef = collection(db, 'artifacts', appId, 'users', activeUid, 'cardio');
    const unsubCardio = onSnapshot(
      cardioColRef,
      (snap) => {
        const items = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
        items.sort((a, b) => new Date(a.date) - new Date(b.date));
        setCardioLogs(items);
      },
      (err) => console.error('Erro ao sincronizar cardio:', err)
    );

    return () => {
      unsubSplits();
      unsubHistory();
      unsubMetrics();
      unsubCardio();
    };
  }, [activeUid]);

  const persistSplits = async (nextSplits) => {
    setSplits(nextSplits);
    if (activeUid && db) {
      try {
        const splitsDocRef = doc(db, 'artifacts', appId, 'users', activeUid, 'settings', 'splits');
        await setDoc(splitsDocRef, { items: nextSplits });
      } catch (err) {
        console.error('Erro ao salvar divisões:', err);
      }
    }
  };

  // Cronômetro Effect
  useEffect(() => {
    if (!isTimerRunning || restSeconds <= 0) {
      if (isTimerRunning && restSeconds === 0) {
        setIsTimerRunning(false);
        playBeep();
        showToast('Descanso finalizado! Hora da próxima série.', 'info');
      }
      return;
    }
    const interval = setInterval(() => {
      setRestSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, restSeconds]);

  // Monitor de inatividade (alerta após 10 minutos sem registro no treino ativo)
  useEffect(() => {
    if (!activeWorkout || !lastActivityAt) {
      setInactiveMinutes(0);
      setInactivityAlertSent(false);
      return;
    }

    const interval = setInterval(() => {
      const diffMins = Math.floor((Date.now() - lastActivityAt) / 60000);
      setInactiveMinutes(diffMins);
      if (diffMins >= 10 && !inactivityAlertSent) {
        setInactivityAlertSent(true);
        playBeep();
        showToast(`Você está há ${diffMins} min sem registrar séries!`, 'info');
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [activeWorkout, lastActivityAt, inactivityAlertSent]);

  const touchWorkoutActivity = () => {
    setLastActivityAt(Date.now());
    setInactiveMinutes(0);
    setInactivityAlertSent(false);
  };

  const startRestTimer = (secs) => {
    setRestSeconds(secs);
    setIsTimerRunning(true);
  };

  const todayDayIndex = new Date().getDay();

  // Lista única de exercícios para o gráfico
  const allExerciseNames = useMemo(() => {
    const set = new Set();
    splits.forEach((sp) => sp.exercises.forEach((ex) => set.add(ex.name)));
    history.forEach((h) => h.exercises.forEach((ex) => set.add(ex.name)));
    return Array.from(set);
  }, [splits, history]);

  // KPIs
  const stats = useMemo(() => {
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    const recentWorkouts = history.filter((h) => new Date(h.date).getTime() >= sevenDaysAgo);
    const totalVolume = history.reduce((acc, h) => acc + (h.totalVolume || 0), 0);
    const bestPR = history.reduce((max, h) => {
      const localMax = h.exercises.reduce((em, ex) => {
        const sm = ex.sets
          .filter((s) => s.completed && s.type === 'working')
          .reduce((m, s) => Math.max(m, calculateEpley1RM(s.weight, s.reps)), 0);
        return Math.max(em, sm);
      }, 0);
      return Math.max(max, localMax);
    }, 0);

    return {
      workouts7d: recentWorkouts.length,
      totalWorkouts: history.length,
      totalVolume: Math.round(totalVolume),
      bestPR
    };
  }, [history]);

  // Dados do gráfico para o exercício selecionado
  const exerciseChartData = useMemo(() => {
    const points = [];
    const sorted = [...history].sort((a, b) => new Date(a.date) - new Date(b.date));
    sorted.forEach((session) => {
      const found = session.exercises.find((e) => e.name === selectedProgressExercise);
      if (found) {
        const workingSets = found.sets.filter((s) => s.completed && Number(s.weight) > 0 && Number(s.reps) > 0);
        if (workingSets.length > 0) {
          const max1RM = Math.max(...workingSets.map((s) => calculateEpley1RM(s.weight, s.reps)));
          const volume = workingSets.reduce((acc, s) => acc + Number(s.weight) * Number(s.reps), 0);
          points.push({
            date: new Date(session.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
            e1rm: max1RM,
            volume: Math.round(volume)
          });
        }
      }
    });
    return points;
  }, [history, selectedProgressExercise]);

  // Buscar última carga de um exercício
  const getLastWeightForExercise = (exerciseName, setType) => {
    for (let i = history.length - 1; i >= 0; i--) {
      const ex = history[i].exercises.find((e) => e.name === exerciseName);
      if (ex) {
        const matching = ex.sets.filter((s) => s.type === setType && s.weight);
        if (matching.length > 0) return matching[matching.length - 1].weight;
        const anySet = ex.sets.find((s) => s.weight);
        if (anySet) return anySet.weight;
      }
    }
    return '';
  };

  // Diagnóstico do Personal Virtual (compara o último treino de cada divisão com o anterior)
  const coachInsights = useMemo(() => {
    const insights = [];
    const bySplit = {};
    history.forEach((h) => {
      if (!bySplit[h.splitId]) bySplit[h.splitId] = [];
      bySplit[h.splitId].push(h);
    });

    Object.entries(bySplit).forEach(([splitId, sessions]) => {
      if (sessions.length < 2) return;
      const sorted = [...sessions].sort((a, b) => new Date(a.date) - new Date(b.date));
      const last = sorted[sorted.length - 1];
      const prev = sorted[sorted.length - 2];
      const prevVol = Number(prev.totalVolume) || 0;
      const lastVol = Number(last.totalVolume) || 0;
      if (prevVol <= 0) return;

      const diffPct = Math.round(((lastVol - prevVol) / prevVol) * 100);
      const splitName = last.splitName || splitId;

      if (diffPct > 5) {
        insights.push({
          type: 'success',
          workoutId: last.id,
          splitName,
          diffPct,
          title: `Evolução em ${splitName} (+${diffPct}%)`,
          message: `Volume subiu de ${prevVol.toLocaleString('pt-BR')} kg para ${lastVol.toLocaleString('pt-BR')} kg. Excelente sobrecarga progressiva!`
        });
      } else if (diffPct < -5) {
        insights.push({
          type: 'warning',
          workoutId: last.id,
          splitName,
          diffPct,
          dropReason: last.dropReason || null,
          title: `Queda de rendimento em ${splitName} (${diffPct}%)`,
          message: `Volume caiu de ${prevVol.toLocaleString('pt-BR')} kg para ${lastVol.toLocaleString('pt-BR')} kg. Avalie sono, alimentação ou necessidade de um deload.`
        });
      } else {
        insights.push({
          type: 'info',
          workoutId: last.id,
          splitName,
          diffPct,
          title: `Estável em ${splitName} (${diffPct >= 0 ? `+${diffPct}` : diffPct}%)`,
          message: `Rendimento mantido (${lastVol.toLocaleString('pt-BR')} kg vs ${prevVol.toLocaleString('pt-BR')} kg). Tente adicionar 1 rep ou +1 kg na próxima sessão.`
        });
      }
    });

    return insights;
  }, [history]);

  // Salvar motivo da queda de rendimento no treino
  const handleSaveDropReason = async (e) => {
    e.preventDefault();
    if (!dropReasonModal?.workoutId) return;

    const payload = {
      tag: dropReasonTag,
      note: dropReasonNote.trim(),
      updatedAt: new Date().toISOString()
    };

    if (activeUid && db && !String(dropReasonModal.workoutId).startsWith('session-')) {
      try {
        const workoutDocRef = doc(db, 'artifacts', appId, 'users', activeUid, 'workouts', dropReasonModal.workoutId);
        await setDoc(workoutDocRef, { dropReason: payload }, { merge: true });
      } catch (err) {
        console.error('Erro ao salvar motivo:', err);
        showToast('Erro ao salvar o motivo na nuvem.', 'error');
        return;
      }
    } else {
      setHistory((prev) =>
        prev.map((item) =>
          item.id === dropReasonModal.workoutId ? { ...item, dropReason: payload } : item
        )
      );
    }

    setDropReasonModal(null);
    setDropReasonNote('');
    showToast('Motivo da queda registrado!', 'success');
  };

  // Iniciar Treino
  const startWorkout = (split) => {
    const sessionExercises = split.exercises.map((ex) => {
      const presc = ex.prescription && ex.prescription.length > 0
        ? ex.prescription
        : [{ type: 'working', label: 'Trabalho', count: ex.targetSets || 2, reps: ex.targetReps || '6-10', rest: '2 min' }];

      const generatedSets = [];
      presc.forEach((p) => {
        const qty = typeof p.count === 'number' ? p.count : parseInt(String(p.count), 10) || 1;
        for (let i = 0; i < qty; i++) {
          let suggestedWeight = getLastWeightForExercise(ex.name, p.type);
          generatedSets.push({
            id: `${ex.id}-${p.type}-${i}-${Date.now()}`,
            type: p.type,
            label: p.label,
            targetReps: p.reps,
            rest: p.rest,
            weight: suggestedWeight,
            reps: '',
            completed: false
          });
        }
      });

      return {
        id: ex.id,
        name: ex.name,
        videoUrl: ex.videoUrl || '',
        prescription: presc,
        sets: generatedSets
      };
    });

    setActiveWorkout({
      splitId: split.id,
      splitName: split.name,
      startTime: new Date().toISOString(),
      exercises: sessionExercises
    });
    touchWorkoutActivity();
    setActiveTab('workout');
    showToast(`Treino ${split.shortName} iniciado!`, 'success');
  };

  // Atualizar valor de série no treino ativo
  const updateSetField = (exIndex, setIndex, field, value) => {
    touchWorkoutActivity();
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, exercises: [...prev.exercises] };
      const targetEx = { ...updated.exercises[exIndex], sets: [...updated.exercises[exIndex].sets] };
      targetEx.sets[setIndex] = { ...targetEx.sets[setIndex], [field]: value };
      updated.exercises[exIndex] = targetEx;
      return updated;
    });
  };

  // Concluir série e disparar cronômetro
  const toggleSetComplete = (exIndex, setIndex) => {
    touchWorkoutActivity();
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, exercises: [...prev.exercises] };
      const targetEx = { ...updated.exercises[exIndex], sets: [...updated.exercises[exIndex].sets] };
      const current = targetEx.sets[setIndex];
      const nextCompleted = !current.completed;
      targetEx.sets[setIndex] = { ...current, completed: nextCompleted };
      updated.exercises[exIndex] = targetEx;
      if (nextCompleted && current.rest) {
        startRestTimer(parseRestToSeconds(current.rest));
      }
      return updated;
    });
  };

  // Adicionar série extra no treino ativo
  const addExtraSet = (exIndex) => {
    touchWorkoutActivity();
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, exercises: [...prev.exercises] };
      const targetEx = { ...updated.exercises[exIndex], sets: [...updated.exercises[exIndex].sets] };
      targetEx.sets.push({
        id: `extra-${Date.now()}`,
        type: 'working',
        label: 'Trabalho',
        targetReps: '6-10',
        rest: '2 min',
        weight: '',
        reps: '',
        completed: false
      });
      updated.exercises[exIndex] = targetEx;
      return updated;
    });
  };

  // Finalizar e salvar treino
  const finishWorkout = async () => {
    if (!activeWorkout) return;
    let totalVolume = 0;
    let completedSetsCount = 0;
    activeWorkout.exercises.forEach((ex) => {
      ex.sets.forEach((s) => {
        if (s.completed) {
          completedSetsCount++;
          totalVolume += (Number(s.weight) || 0) * (Number(s.reps) || 0);
        }
      });
    });

    if (completedSetsCount === 0) {
      showToast('Marque pelo menos 1 série como concluída antes de salvar.', 'error');
      return;
    }

    const newRecord = {
      splitId: activeWorkout.splitId,
      splitName: activeWorkout.splitName,
      date: new Date().toISOString(),
      totalVolume: Math.round(totalVolume),
      completedSets: completedSetsCount,
      exercises: activeWorkout.exercises
    };

    if (activeUid && db) {
      try {
        const historyColRef = collection(db, 'artifacts', appId, 'users', activeUid, 'workouts');
        await addDoc(historyColRef, newRecord);
      } catch (err) {
        console.error('Erro ao salvar treino na nuvem:', err);
        showToast('Erro ao salvar treino. Tente novamente.', 'error');
        return;
      }
    } else {
      setHistory((prev) => [...prev, { ...newRecord, id: `session-${Date.now()}` }]);
    }

    setActiveWorkout(null);
    setIsTimerRunning(false);
    setRestSeconds(0);
    setActiveTab('dashboard');
    showToast(`Treino salvo na nuvem! Volume total: ${Math.round(totalVolume)} kg`, 'success');
  };

  // Salvar link de vídeo customizado
  const handleSaveVideoUrl = () => {
    if (!videoModal) return;
    const trimmed = customVideoInput.trim();
    const updatedSplits = splits.map((sp) => ({
      ...sp,
      exercises: sp.exercises.map((ex) =>
        ex.name === videoModal.name ? { ...ex, videoUrl: trimmed } : ex
      )
    }));
    persistSplits(updatedSplits);
    if (activeWorkout) {
      setActiveWorkout((prev) => ({
        ...prev,
        exercises: prev.exercises.map((ex) =>
          ex.name === videoModal.name ? { ...ex, videoUrl: trimmed } : ex
        )
      }));
    }
    setVideoModal((prev) => (prev ? { ...prev, videoUrl: trimmed } : null));
    showToast('Link de vídeo salvo!', 'success');
  };

  // Adicionar exercício em uma divisão
  const handleAddExerciseToSplit = (e) => {
    e.preventDefault();
    if (!showAddExModal || !newExName.trim()) return;
    const newEx = {
      id: `custom-${Date.now()}`,
      name: newExName.trim(),
      targetSets: Number(newExWorkingSets) || 2,
      targetReps: newExReps.trim() || '6-10',
      videoUrl: newExVideo.trim(),
      prescription: [
        { type: 'warmup', label: 'Aquecimento', count: 1, reps: '12-15', rest: '60s' },
        { type: 'feeder1', label: 'Ajuste 1', count: 1, reps: '4-6', rest: '90-120s' },
        { type: 'working', label: 'Trabalho', count: Number(newExWorkingSets) || 2, reps: newExReps.trim() || '6-10', rest: '2 min' }
      ]
    };
    const updatedSplits = splits.map((sp) =>
      sp.id === showAddExModal ? { ...sp, exercises: [...sp.exercises, newEx] } : sp
    );
    persistSplits(updatedSplits);
    setNewExName('');
    setNewExVideo('');
    setShowAddExModal(null);
    showToast('Exercício adicionado à divisão!', 'success');
  };

  // Exportar JSON
  const exportJSON = () => {
    const data = JSON.stringify({ splits, history }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `irontrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado!', 'success');
  };

  // Importar JSON
  const importJSON = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (parsed.splits) await persistSplits(parsed.splits);
        if (parsed.history && Array.isArray(parsed.history)) {
          if (activeUid && db) {
            const historyColRef = collection(db, 'artifacts', appId, 'users', activeUid, 'workouts');
            for (const item of parsed.history) {
              const { id, ...rest } = item;
              await addDoc(historyColRef, rest);
            }
          } else {
            setHistory(parsed.history);
          }
        }
        showToast('Backup importado com sucesso!', 'success');
      } catch {
        showToast('Arquivo JSON inválido.', 'error');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  // Resetar para ficha padrão
  const resetToDefaultSplits = () => {
    persistSplits(DEFAULT_SPLITS);
    showToast('Ficha Além da Genética 2.0 restaurada!', 'success');
  };

  const handleLinkSyncId = () => {
    const trimmed = syncIdInput.trim();
    if (!trimmed) {
      showToast('Cole um ID válido para vincular.', 'error');
      return;
    }
    try {
      localStorage.setItem('irontrack_sync_id', trimmed);
    } catch {
      // Ignore storage error
    }
    setSyncId(trimmed);
    setSyncIdInput('');
    showToast('Conta vinculada! Sincronizando dados...', 'success');
  };

  const handleResetSyncId = () => {
    try {
      localStorage.removeItem('irontrack_sync_id');
    } catch {
      // Ignore storage error
    }
    setSyncId(user?.uid || '');
    showToast('Voltando para o ID original deste aparelho.', 'info');
  };

  // Salvar medição corporal manual
  const handleAddBodyMetric = async (e) => {
    e.preventDefault();
    const w = metricWeight ? Number(String(metricWeight).replace(',', '.')) : null;
    const m = metricMuscle ? Number(String(metricMuscle).replace(',', '.')) : null;
    const f = metricFat ? Number(String(metricFat).replace(',', '.')) : null;

    if (!w && !m && !f) {
      showToast('Preencha pelo menos um valor (peso, músculo ou gordura).', 'error');
      return;
    }

    const newEntry = {
      date: metricDate ? new Date(`${metricDate}T12:00:00`).toISOString() : new Date().toISOString(),
      weight: w,
      muscleMass: m,
      bodyFat: f,
      source: 'Manual'
    };

    if (activeUid && db) {
      try {
        const metricsColRef = collection(db, 'artifacts', appId, 'users', activeUid, 'bodyMetrics');
        await addDoc(metricsColRef, newEntry);
      } catch (err) {
        console.error('Erro ao salvar medição corporal:', err);
        showToast('Erro ao salvar medição na nuvem.', 'error');
        return;
      }
    } else {
      setBodyMetrics((prev) => [...prev, { ...newEntry, id: `bm-${Date.now()}` }]);
    }

    setMetricWeight('');
    setMetricMuscle('');
    setMetricFat('');
    showToast('Medição corporal salva na nuvem!', 'success');
  };

  // Excluir medição corporal
  const handleDeleteBodyMetric = async (id) => {
    if (activeUid && db && !String(id).startsWith('bm-')) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', activeUid, 'bodyMetrics', id));
        showToast('Medição removida.', 'info');
      } catch (err) {
        console.error('Erro ao excluir medição:', err);
        showToast('Erro ao excluir medição.', 'error');
      }
    } else {
      setBodyMetrics((prev) => prev.filter((item) => item.id !== id));
      showToast('Medição removida.', 'info');
    }
  };

  // Dados mais recentes e gráfico de composição corporal
  const latestBodyMetrics = useMemo(() => {
    const getLastAndPrev = (key) => {
      const valid = bodyMetrics.filter((item) => item[key] !== null && item[key] !== undefined && !Number.isNaN(Number(item[key])));
      if (valid.length === 0) return { current: null, prev: null, diff: null, date: null };
      const current = valid[valid.length - 1];
      const prev = valid.length > 1 ? valid[valid.length - 2] : null;
      const diff = prev ? Math.round((Number(current[key]) - Number(prev[key])) * 100) / 100 : null;
      return { current: Number(current[key]), prev: prev ? Number(prev[key]) : null, diff, date: current.date };
    };
    return {
      weight: getLastAndPrev('weight'),
      muscleMass: getLastAndPrev('muscleMass'),
      bodyFat: getLastAndPrev('bodyFat')
    };
  }, [bodyMetrics]);

  // Salvar sessão de cardio
  const handleAddCardio = async (e) => {
    e.preventDefault();
    const dur = cardioDuration ? Number(String(cardioDuration).replace(',', '.')) : null;
    const dist = cardioDistance ? Number(String(cardioDistance).replace(',', '.')) : null;
    const manualCal = cardioCalories ? Number(String(cardioCalories).replace(',', '.')) : null;

    if (!dur && !dist && !manualCal) {
      showToast('Preencha pelo menos tempo, distância ou calorias.', 'error');
      return;
    }

    const activeWeight = latestBodyMetrics.weight.current || 75;
    const autoCal = manualCal === null && dur ? estimateCardioCalories(cardioType, dur, activeWeight) : null;
    const finalCalories = manualCal !== null ? manualCal : autoCal;

    const newEntry = {
      type: cardioType.trim() || 'Cardio',
      date: cardioDate ? new Date(`${cardioDate}T12:00:00`).toISOString() : new Date().toISOString(),
      duration: dur,
      distance: dist,
      calories: finalCalories,
      caloriesEstimated: manualCal === null && autoCal !== null
    };

    if (activeUid && db) {
      try {
        const cardioColRef = collection(db, 'artifacts', appId, 'users', activeUid, 'cardio');
        await addDoc(cardioColRef, newEntry);
      } catch (err) {
        console.error('Erro ao salvar cardio:', err);
        showToast('Erro ao salvar cardio na nuvem.', 'error');
        return;
      }
    } else {
      setCardioLogs((prev) => [...prev, { ...newEntry, id: `cd-${Date.now()}` }]);
    }

    setCardioDuration('');
    setCardioDistance('');
    setCardioCalories('');
    showToast(
      newEntry.caloriesEstimated
        ? `Cardio salvo! ~${finalCalories} kcal estimadas (MET).`
        : 'Cardio registrado com sucesso!',
      'success'
    );
  };

  // Excluir treino salvo no histórico
  const handleDeleteWorkout = async (id) => {
    if (activeUid && db && !String(id).startsWith('session-')) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', activeUid, 'workouts', id));
        showToast('Treino removido do histórico.', 'info');
      } catch (err) {
        console.error('Erro ao excluir treino:', err);
        showToast('Erro ao excluir treino.', 'error');
      }
    } else {
      setHistory((prev) => prev.filter((item) => item.id !== id));
      showToast('Treino removido do histórico.', 'info');
    }
  };

  // Excluir sessão de cardio
  const handleDeleteCardio = async (id) => {
    if (activeUid && db && !String(id).startsWith('cd-')) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', activeUid, 'cardio', id));
        showToast('Cardio removido.', 'info');
      } catch (err) {
        console.error('Erro ao excluir cardio:', err);
        showToast('Erro ao excluir cardio.', 'error');
      }
    } else {
      setCardioLogs((prev) => prev.filter((item) => item.id !== id));
      showToast('Cardio removido.', 'info');
    }
  };

  const cardioStats = useMemo(() => {
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    const recent = cardioLogs.filter((c) => new Date(c.date).getTime() >= sevenDaysAgo);
    return {
      sessions7d: recent.length,
      minutes7d: Math.round(recent.reduce((acc, c) => acc + (Number(c.duration) || 0), 0)),
      totalMinutes: Math.round(cardioLogs.reduce((acc, c) => acc + (Number(c.duration) || 0), 0)),
      totalDistance: Math.round(cardioLogs.reduce((acc, c) => acc + (Number(c.distance) || 0), 0) * 10) / 10,
      totalCalories: Math.round(cardioLogs.reduce((acc, c) => acc + (Number(c.calories) || 0), 0))
    };
  }, [cardioLogs]);

  const cardioChartData = useMemo(() => {
    return cardioLogs
      .filter((item) => item[selectedCardioChart] !== null && item[selectedCardioChart] !== undefined)
      .map((item) => ({
        date: new Date(item.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        value: Number(item[selectedCardioChart])
      }));
  }, [cardioLogs, selectedCardioChart]);

  const bodyChartData = useMemo(() => {
    return bodyMetrics
      .filter((item) => item[selectedBodyChart] !== null && item[selectedBodyChart] !== undefined)
      .map((item) => ({
        date: new Date(item.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        value: Number(item[selectedBodyChart])
      }));
  }, [bodyMetrics, selectedBodyChart]);

  // Análise automática de avanços e alertas com base nas duas últimas medições
  const bodyInsights = useMemo(() => {
    const insights = [];
    const { weight, muscleMass, bodyFat } = latestBodyMetrics;

    if (muscleMass.diff !== null) {
      if (muscleMass.diff > 0) {
        insights.push({
          type: 'success',
          title: 'Parabéns! Ganho de Massa Muscular',
          message: `Você ganhou +${muscleMass.diff.toFixed(1)} kg de massa muscular esquelética em relação à última medição. Continue firme na sobrecarga progressiva!`
        });
      } else if (muscleMass.diff < 0) {
        insights.push({
          type: 'warning',
          title: 'Alerta: Queda na Massa Muscular',
          message: `Sua massa muscular caiu ${Math.abs(muscleMass.diff).toFixed(1)} kg desde a última medição. Vale revisar ingestão de proteínas, sono e recuperação.`
        });
      }
    }

    if (bodyFat.diff !== null) {
      if (bodyFat.diff < 0) {
        insights.push({
          type: 'success',
          title: 'Parabéns! Redução de Gordura',
          message: `Seu percentual de gordura baixou ${Math.abs(bodyFat.diff).toFixed(1)}% desde a última medição. Excelente consistência!`
        });
      } else if (bodyFat.diff > 0) {
        insights.push({
          type: 'warning',
          title: 'Alerta: Aumento no % de Gordura',
          message: `Seu percentual de gordura subiu +${bodyFat.diff.toFixed(1)}% em relação à medição anterior. Fique atento à dieta se o foco for definição.`
        });
      }
    }

    if (weight.diff !== null && muscleMass.diff !== null && bodyFat.diff !== null) {
      if (muscleMass.diff > 0 && bodyFat.diff < 0) {
        insights.unshift({
          type: 'success',
          title: 'Recomposição Corporal!',
          message: 'Você ganhou massa muscular e reduziu gordura ao mesmo tempo. Esse é o melhor cenário possível!'
        });
      }
    }

    return insights;
  }, [latestBodyMetrics]);

  // ==========================================
  // RENDER: DASHBOARD
  // ==========================================
  const renderDashboard = () => (
    <div className="space-y-5 pb-24 md:pb-8">
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <div className="md:hidden w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20 shrink-0">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg md:text-3xl font-bold text-white tracking-tight leading-tight">
              <span className="md:hidden">IronTrack</span>
              <span className="hidden md:inline">Painel de Performance</span>
            </h1>
            <p className="text-slate-400 text-[11px] md:text-sm mt-0.5 md:mt-1">
              <span className="md:hidden">Seu progresso na academia</span>
              <span className="hidden md:inline">Além da Genética 2.0 • Sobrecarga progressiva</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isSynced && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/30">
              <Cloud className="w-3 h-3" />
              Salvo na nuvem
            </span>
          )}
          <span className="md:hidden text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Genética 2.0
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[11px] sm:text-xs font-medium mb-2 gap-1">
            <span className="truncate">Cardio (7 dias)</span>
            <Zap className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-3xl font-bold text-white leading-tight">
            {cardioStats.minutes7d} <span className="text-xs font-normal text-slate-400">min</span>
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 mt-1">{cardioStats.sessions7d} sessões</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[11px] sm:text-xs font-medium mb-2 gap-1">
            <span className="truncate">Peso Atual</span>
            <Scale className="w-4 h-4 text-sky-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-3xl font-bold text-white leading-tight">
            {latestBodyMetrics.weight.current !== null ? latestBodyMetrics.weight.current : '--'}{' '}
            <span className="text-xs font-normal text-slate-400">kg</span>
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 mt-1">
            {latestBodyMetrics.weight.diff !== null
              ? `${latestBodyMetrics.weight.diff > 0 ? `+${latestBodyMetrics.weight.diff}` : latestBodyMetrics.weight.diff} kg vs anterior`
              : 'Última medição'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[11px] sm:text-xs font-medium mb-2 gap-1">
            <span className="truncate">Volume Total</span>
            <TrendingUp className="w-4 h-4 text-sky-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-3xl font-bold text-white leading-tight">
            {stats.totalVolume.toLocaleString('pt-BR')} <span className="text-xs font-normal text-slate-400">kg</span>
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 mt-1">Carga × Reps</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[11px] sm:text-xs font-medium mb-2 gap-1">
            <span className="truncate">Maior 1RM Est.</span>
            <Award className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <div className="text-xl sm:text-3xl font-bold text-white leading-tight">
            {stats.bestPR} <span className="text-xs font-normal text-slate-400">kg</span>
          </div>
          <div className="text-[10px] sm:text-xs text-slate-500 mt-1">Fórmula Epley</div>
        </div>
      </div>

      {/* Personal Virtual: Análise de Rendimento */}
      {coachInsights.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-semibold text-white">Personal Virtual</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {coachInsights.map((insight, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-3.5 border text-xs sm:text-sm ${
                  insight.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : insight.type === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : 'bg-sky-500/10 border-sky-500/30 text-sky-300'
                }`}
              >
                <div className="font-bold">{insight.title}</div>
                <p className="opacity-90 mt-1 text-xs">{insight.message}</p>
                {insight.type === 'warning' && (
                  <div className="mt-2.5 pt-2.5 border-t border-amber-500/20 flex flex-col gap-2">
                    {insight.dropReason ? (
                      <div className="text-[11px] bg-amber-500/15 rounded-lg p-2 border border-amber-500/25">
                        <span className="font-bold text-amber-200">Motivo registrado: {insight.dropReason.tag}</span>
                        {insight.dropReason.note && (
                          <p className="mt-0.5 opacity-90">{insight.dropReason.note}</p>
                        )}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setDropReasonModal(insight);
                        setDropReasonTag(insight.dropReason?.tag || 'Sono ruim');
                        setDropReasonNote(insight.dropReason?.note || '');
                      }}
                      className="self-start text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/30 transition"
                    >
                      {insight.dropReason ? 'Editar motivo' : 'Registrar motivo'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Agenda Semanal */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-semibold text-white">Agenda Semanal</h2>
          </div>
          <span className="text-[11px] text-slate-400">Toque p/ iniciar</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3">
          {WEEKLY_SCHEDULE.map((item) => {
            const isToday = item.dayIndex === todayDayIndex;
            const splitObj = item.splitId ? splits.find((s) => s.id === item.splitId) : null;
            return (
              <button
                key={item.dayLabel}
                onClick={() => splitObj && startWorkout(splitObj)}
                disabled={!splitObj}
                className={`text-left p-3 rounded-xl border transition flex flex-col justify-between min-h-[78px] sm:min-h-[92px] ${
                  isToday
                    ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500/40'
                    : splitObj
                    ? 'bg-slate-800/60 border-slate-700 hover:border-slate-500 cursor-pointer'
                    : 'bg-slate-900/50 border-slate-800/60 opacity-60 cursor-default'
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className="text-[11px] font-semibold text-slate-400">{item.dayLabel}</span>
                  {isToday && (
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950">
                      Hoje
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <div className={`text-xs sm:text-sm font-bold ${splitObj ? 'text-white' : 'text-slate-500'}`}>
                    {splitObj ? splitObj.shortName : 'Descanso'}
                  </div>
                  {splitObj && (
                    <div className="text-[10px] text-slate-400 mt-0.5">{splitObj.exercises.length} ex.</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gráfico de Evolução */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-sky-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-semibold text-white">Evolução de Carga (1RM Est.)</h2>
          </div>
          <select
            value={selectedProgressExercise}
            onChange={(e) => setSelectedProgressExercise(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs sm:text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
          >
            {allExerciseNames.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        {exerciseChartData.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-xl p-4">
            <TrendingUp className="w-8 h-8 text-slate-700 mb-2" />
            <p className="text-xs sm:text-sm text-slate-400">
              Conclua séries de <span className="text-slate-200 font-medium">{selectedProgressExercise}</span> para visualizar seu gráfico de evolução.
            </p>
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={exerciseChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="e1rm" name="1RM Est. (kg)" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );

  // ==========================================
  // RENDER: DIVISÕES
  // ==========================================
  const renderSplits = () => (
    <div className="space-y-5 pb-24 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">
            Divisões de Treino
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Toque em uma divisão para expandir séries, intervalos e vídeos
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {splits.map((split) => {
          const isExpanded = !!expandedSplits[split.id];
          return (
            <div key={split.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div
                onClick={() => toggleSplitExpand(split.id)}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 bg-slate-900/90 hover:bg-slate-800/60 transition cursor-pointer select-none ${isExpanded ? 'border-b border-slate-800' : ''}`}
              >
                <div className="flex items-start justify-between gap-3 flex-1">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        {split.dayLabel}
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold text-white">{split.name}</h2>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {split.description} • <span className="text-slate-300 font-medium">{split.exercises.length} exercícios</span>
                    </p>
                  </div>
                  <div className="p-1.5 rounded-lg bg-slate-800/80 text-slate-400 shrink-0 mt-0.5">
                    <ChevronRight className={`w-5 h-5 transition-transform duration-200 ${isExpanded ? 'rotate-90 text-emerald-400' : ''}`} />
                  </div>
                </div>
                <div
                  className="flex items-center gap-2 w-full sm:w-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => setShowAddExModal(split.id)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium border border-slate-700 transition"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>Exercício</span>
                  </button>
                  <button
                    onClick={() => startWorkout(split)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold transition shadow-lg shadow-emerald-500/20"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" />
                    <span>Iniciar</span>
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="divide-y divide-slate-800/70">
                  {split.exercises.map((ex, idx) => (
                    <div key={ex.id} className="p-3.5 sm:p-5 hover:bg-slate-800/30 transition">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-3">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-400 text-xs font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <h3 className="text-sm sm:text-base font-semibold text-white">{ex.name}</h3>
                          </div>
                          <div className="flex flex-wrap gap-1.5 pl-8">
                            {(ex.prescription || []).map((p, pIdx) => (
                              <span
                                key={pIdx}
                                className={`text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded-md border ${getSetBadgeStyle(p.type)}`}
                              >
                                {p.label}: {p.count}×{p.reps} ({p.rest})
                              </span>
                            ))}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setVideoModal(ex);
                            setCustomVideoInput(ex.videoUrl || '');
                          }}
                          className="ml-8 sm:ml-0 self-start flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition shrink-0"
                        >
                          <Video className="w-3.5 h-3.5 text-red-400" />
                          <span>Vídeo</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // ==========================================
  // RENDER: TREINO ATIVO
  // ==========================================
  const renderActiveWorkout = () => {
    if (!activeWorkout) {
      return (
        <div className="space-y-5 pb-24 md:pb-8">
          <div>
            <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Treino Ativo</h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">Escolha uma divisão para iniciar sua sessão</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {splits.map((sp) => (
              <button
                key={sp.id}
                onClick={() => startWorkout(sp)}
                className="text-left bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {sp.dayLabel}
                  </span>
                  <Play className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-base font-bold text-white">{sp.name}</div>
                <div className="text-xs text-slate-400 mt-1">{sp.exercises.length} exercícios</div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4 pb-28 md:pb-10">
        {/* Cabeçalho do Treino */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <h1 className="text-lg sm:text-2xl font-bold text-white">{activeWorkout.splitName}</h1>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Marque cada série como concluída para disparar o cronômetro de descanso
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={finishWorkout}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition shadow-lg shadow-emerald-500/20"
            >
              <Save className="w-4 h-4" />
              <span>Finalizar e Salvar</span>
            </button>
          </div>
        </div>

        {/* Alerta de Inatividade (> 10 min) */}
        {inactiveMinutes >= 10 && (
          <div className="bg-amber-500/15 border border-amber-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-amber-300 text-xs sm:text-sm">
              <div className="font-bold">Você está há {inactiveMinutes} min sem registrar séries</div>
              <p className="opacity-90 text-xs mt-0.5">Lembre-se de anotar sua próxima série ou confirme que continua treinando.</p>
            </div>
            <button
              type="button"
              onClick={touchWorkoutActivity}
              className="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold shrink-0 self-start sm:self-center"
            >
              Estou treinando
            </button>
          </div>
        )}

        {/* Cronômetro de Descanso */}
        {isTimerRunning && restSeconds > 0 && (
          <div className="sticky top-2 z-20 bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 rounded-2xl p-3 flex items-center justify-between shadow-xl">
            <div className="flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-emerald-400" />
              <div>
                <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">Descanso</div>
                <div className="text-xl font-mono font-bold text-white leading-none">{formatTimer(restSeconds)}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRestSeconds((prev) => prev + 30)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700"
              >
                +30s
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsTimerRunning(false);
                  setRestSeconds(0);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-red-500/15 text-red-300 text-xs font-semibold border border-red-500/30"
              >
                Pular
              </button>
            </div>
          </div>
        )}

        {/* Lista de Exercícios */}
        <div className="space-y-4">
          {activeWorkout.exercises.map((ex, exIdx) => (
            <div key={ex.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-2">
                <h3 className="font-bold text-white text-sm sm:text-base">{ex.name}</h3>
                <button
                  type="button"
                  onClick={() => {
                    setVideoModal(ex);
                    setCustomVideoInput(ex.videoUrl || '');
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition shrink-0"
                >
                  <Video className="w-3.5 h-3.5 text-red-400" />
                  <span>Vídeo</span>
                </button>
              </div>
              <div className="p-3 sm:p-4 space-y-2">
                {ex.sets.map((s, sIdx) => (
                  <div
                    key={s.id}
                    className={`grid grid-cols-12 items-center gap-2 p-2 rounded-xl border transition ${
                      s.completed
                        ? 'bg-emerald-500/10 border-emerald-500/30'
                        : 'bg-slate-950/60 border-slate-800'
                    }`}
                  >
                    <div className="col-span-4 sm:col-span-3 flex flex-col">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border w-fit ${getSetBadgeStyle(s.type)}`}>
                        {s.label}
                      </span>
                      <span className="text-[10px] text-slate-500 mt-0.5">Meta: {s.targetReps} • {s.rest}</span>
                    </div>
                    <div className="col-span-3">
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="kg"
                        value={s.weight}
                        onChange={(e) => updateSetField(exIdx, sIdx, 'weight', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs sm:text-sm text-white text-center focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="reps"
                        value={s.reps}
                        onChange={(e) => updateSetField(exIdx, sIdx, 'reps', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs sm:text-sm text-white text-center focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => toggleSetComplete(exIdx, sIdx)}
                        className={`p-1.5 rounded-lg transition ${
                          s.completed ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {s.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addExtraSet(exIdx)}
                  className="w-full mt-2 py-2 rounded-xl border border-dashed border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-400 hover:text-slate-200 transition flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar série extra</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ==========================================
  // RENDER: CORPO & SAÚDE
  // ==========================================
  const renderBody = () => (
    <div className="space-y-5 pb-24 md:pb-8">
      <div>
        <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">
          Corpo & Saúde
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Acompanhe peso, massa muscular esquelética e percentual de gordura
        </p>
      </div>

      {/* Cards Atuais */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Peso Atual</span>
            <Scale className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {latestBodyMetrics.weight.current !== null ? latestBodyMetrics.weight.current : '--'}{' '}
            <span className="text-xs font-normal text-slate-400">kg</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {latestBodyMetrics.weight.diff !== null
              ? `${latestBodyMetrics.weight.diff > 0 ? `+${latestBodyMetrics.weight.diff}` : latestBodyMetrics.weight.diff} kg vs anterior`
              : 'Sem medição anterior'}
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Massa Muscular Esq.</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {latestBodyMetrics.muscleMass.current !== null ? latestBodyMetrics.muscleMass.current : '--'}{' '}
            <span className="text-xs font-normal text-slate-400">kg</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {latestBodyMetrics.muscleMass.diff !== null
              ? `${latestBodyMetrics.muscleMass.diff > 0 ? `+${latestBodyMetrics.muscleMass.diff}` : latestBodyMetrics.muscleMass.diff} kg vs anterior`
              : 'Sem medição anterior'}
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>% de Gordura</span>
            <HeartPulse className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {latestBodyMetrics.bodyFat.current !== null ? latestBodyMetrics.bodyFat.current : '--'}{' '}
            <span className="text-xs font-normal text-slate-400">%</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {latestBodyMetrics.bodyFat.diff !== null
              ? `${latestBodyMetrics.bodyFat.diff > 0 ? `+${latestBodyMetrics.bodyFat.diff}` : latestBodyMetrics.bodyFat.diff}% vs anterior`
              : 'Sem medição anterior'}
          </div>
        </div>
      </div>

      {/* Alertas & Parabéns Automáticos */}
      {bodyInsights.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {bodyInsights.map((insight, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-3.5 border text-xs sm:text-sm ${
                insight.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}
            >
              <div className="font-bold">{insight.title}</div>
              <p className="opacity-90 mt-1 text-xs">{insight.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Formulário Manual */}
      <form onSubmit={handleAddBodyMetric} translate="no" className="notranslate bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <h2 className="text-base font-bold text-white">Nova Medição Corporal</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl">
          <div className="min-w-0">
            <label className="text-[11px] font-medium text-slate-400 block mb-1 truncate">Data</label>
            <input
              type="date"
              value={metricDate}
              onChange={(e) => setMetricDate(e.target.value)}
              className="w-full h-9 min-w-0 appearance-none bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[11px] font-medium text-slate-400 block mb-1 truncate">Peso (kg)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="80.5"
              value={metricWeight}
              onChange={(e) => setMetricWeight(e.target.value)}
              className="w-full h-9 min-w-0 bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[11px] font-medium text-slate-400 block mb-1 truncate">Músculo (kg)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="36.2"
              value={metricMuscle}
              onChange={(e) => setMetricMuscle(e.target.value)}
              className="w-full h-9 min-w-0 bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[11px] font-medium text-slate-400 block mb-1 truncate">% Gordura</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="14.8"
              value={metricFat}
              onChange={(e) => setMetricFat(e.target.value)}
              className="w-full h-9 min-w-0 bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
        <button
          type="submit"
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold transition shadow-lg shadow-emerald-500/20"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Salvar</span>
        </button>
      </form>

      {/* Gráfico de Evolução Corporal */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-4">
          <h2 className="text-base font-bold text-white">Gráfico de Evolução</h2>
          <select
            value={selectedBodyChart}
            onChange={(e) => setSelectedBodyChart(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs sm:text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
          >
            <option value="weight">Peso (kg)</option>
            <option value="muscleMass">Massa Muscular (kg)</option>
            <option value="bodyFat">% de Gordura</option>
          </select>
        </div>

        {bodyChartData.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-xl p-4">
            <Scale className="w-8 h-8 text-slate-700 mb-2" />
            <p className="text-xs sm:text-sm text-slate-400">
              Salve medições para acompanhar a evolução ao longo do tempo.
            </p>
          </div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={bodyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Histórico de Medições */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <h2 className="text-base font-bold text-white">Histórico de Medições</h2>
        {bodyMetrics.length === 0 ? (
          <p className="text-xs text-slate-400">Nenhuma medição registrada ainda.</p>
        ) : (
          <div className="space-y-2">
            {[...bodyMetrics].reverse().map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/60 border border-slate-800 rounded-xl p-3"
              >
                <div className="text-xs sm:text-sm text-slate-200 flex flex-wrap items-center gap-3">
                  <span className="font-semibold text-white">
                    {new Date(item.date).toLocaleDateString('pt-BR')}
                  </span>
                  {item.weight !== null && item.weight !== undefined && (
                    <span className="text-sky-400">{item.weight} kg</span>
                  )}
                  {item.muscleMass !== null && item.muscleMass !== undefined && (
                    <span className="text-emerald-400">Músculo: {item.muscleMass} kg</span>
                  )}
                  {item.bodyFat !== null && item.bodyFat !== undefined && (
                    <span className="text-amber-400">Gordura: {item.bodyFat}%</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteBodyMetric(item.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                  title="Excluir medição"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ==========================================
  // RENDER: CARDIO
  // ==========================================
  const renderCardio = () => (
    <div className="space-y-5 pb-24 md:pb-8">
      <div>
        <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Cardio</h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Registre suas sessões aeróbicas com cálculo automático de kcal via MET usando seu peso atual
        </p>
      </div>

      {/* KPIs Cardio */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-slate-400 text-xs font-medium mb-1">Últimos 7 dias</div>
          <div className="text-2xl font-bold text-white">
            {cardioStats.minutes7d} <span className="text-xs font-normal text-slate-400">min</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{cardioStats.sessions7d} sessões</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-slate-400 text-xs font-medium mb-1">Tempo Total</div>
          <div className="text-2xl font-bold text-white">
            {cardioStats.totalMinutes} <span className="text-xs font-normal text-slate-400">min</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-slate-400 text-xs font-medium mb-1">Distância Total</div>
          <div className="text-2xl font-bold text-white">
            {cardioStats.totalDistance} <span className="text-xs font-normal text-slate-400">km</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-slate-400 text-xs font-medium mb-1">Calorias Totais</div>
          <div className="text-2xl font-bold text-white">
            {cardioStats.totalCalories.toLocaleString('pt-BR')} <span className="text-xs font-normal text-slate-400">kcal</span>
          </div>
        </div>
      </div>

      {/* Formulário Cardio */}
      <form onSubmit={handleAddCardio} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h2 className="text-base font-bold text-white">Nova Sessão de Cardio</h2>
          <span className="text-[11px] text-slate-400">
            Se deixar <strong className="text-slate-200">kcal</strong> em branco, estimamos via MET ({latestBodyMetrics.weight.current || 75} kg)
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Atividade</label>
            <select
              value={cardioType}
              onChange={(e) => setCardioType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              {Object.keys(CARDIO_METS).map((t) => (
                <option key={t} value={t}>{t} (MET {CARDIO_METS[t]})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Data</label>
            <input
              type="date"
              value={cardioDate}
              onChange={(e) => setCardioDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Tempo (min)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Ex.: 30"
              value={cardioDuration}
              onChange={(e) => setCardioDuration(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Distância (km)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Opcional"
              value={cardioDistance}
              onChange={(e) => setCardioDistance(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="col-span-2 lg:col-span-1">
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Calorias (kcal)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Auto (MET)"
              value={cardioCalories}
              onChange={(e) => setCardioCalories(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
        <button
          type="submit"
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition shadow-lg shadow-emerald-500/20"
        >
          <Save className="w-4 h-4" />
          <span>Salvar</span>
        </button>
      </form>

      {/* Gráfico de Evolução de Cardio */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-4">
          <h2 className="text-base font-bold text-white">Gráfico de Cardio</h2>
          <select
            value={selectedCardioChart}
            onChange={(e) => setSelectedCardioChart(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs sm:text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
          >
            <option value="duration">Tempo (min)</option>
            <option value="distance">Distância (km)</option>
            <option value="calories">Calorias (kcal)</option>
          </select>
        </div>

        {cardioChartData.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-xl p-4">
            <Zap className="w-8 h-8 text-slate-700 mb-2" />
            <p className="text-xs sm:text-sm text-slate-400">
              Registre sessões de cardio para visualizar seu gráfico.
            </p>
          </div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cardioChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Histórico de Cardio */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <h2 className="text-base font-bold text-white">Histórico de Cardio</h2>
        {cardioLogs.length === 0 ? (
          <p className="text-xs text-slate-400">Nenhuma sessão de cardio registrada ainda.</p>
        ) : (
          <div className="space-y-2">
            {[...cardioLogs].reverse().map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/60 border border-slate-800 rounded-xl p-3"
              >
                <div className="text-xs sm:text-sm text-slate-200 flex flex-wrap items-center gap-3">
                  <span className="font-semibold text-white">{item.type}</span>
                  <span className="text-slate-400">{new Date(item.date).toLocaleDateString('pt-BR')}</span>
                  {item.duration !== null && item.duration !== undefined && (
                    <span className="text-emerald-400">{item.duration} min</span>
                  )}
                  {item.distance !== null && item.distance !== undefined && (
                    <span className="text-sky-400">{item.distance} km</span>
                  )}
                  {item.calories !== null && item.calories !== undefined && (
                    <span className="text-amber-400">
                      {item.calories} kcal{item.caloriesEstimated ? ' (est.)' : ''}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCardio(item.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                  title="Excluir cardio"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ==========================================
  // RENDER: HISTÓRICO
  // ==========================================
  const renderHistory = () => (
    <div className="space-y-5 pb-24 md:pb-8">
      <div>
        <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Histórico de Treinos</h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Veja todos os treinos concluídos e remova registros feitos por engano
        </p>
      </div>

      {history.length === 0 ? (
        <div className="bg-slate-900 border border-dashed border-slate-800 rounded-2xl p-8 text-center">
          <Calendar className="w-10 h-10 text-slate-700 mx-auto mb-2" />
          <p className="text-sm text-slate-400">Nenhum treino salvo ainda.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {[...history].reverse().map((h) => (
            <div key={h.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">{h.splitName}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(h.date).toLocaleDateString('pt-BR')} •{' '}
                    {new Date(h.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-sm sm:text-base font-bold text-emerald-400">
                      {(h.totalVolume || 0).toLocaleString('pt-BR')} kg
                    </div>
                    <div className="text-[11px] text-slate-500">{h.completedSets || 0} séries</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteWorkout(h.id)}
                    className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Excluir treino"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {h.dropReason && (
                <div className="mt-3 text-xs bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl p-2.5">
                  <strong>Motivo da queda: {h.dropReason.tag}</strong>
                  {h.dropReason.note ? ` — ${h.dropReason.note}` : ''}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ==========================================
  // RENDER: AJUSTES
  // ==========================================
  const renderSettings = () => (
    <div className="space-y-5 pb-24 md:pb-8">
      <div>
        <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Ferramentas e Backup</h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Gerencie a sincronização em tempo real, exporte cópia de segurança ou restaure a ficha padrão
        </p>
      </div>

      {/* Sincronização na Nuvem */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Sincronização em Tempo Real</h2>
              <p className="text-xs text-slate-400">
                {isSynced ? 'Conectado à nuvem' : 'Conectando à nuvem...'}
              </p>
            </div>
          </div>
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
              isSynced
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
            }`}
          >
            {isSynced ? 'Online' : 'Conectando'}
          </span>
        </div>

        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 mb-1">ID da conta ativa (copie para vincular outro aparelho):</div>
          <div className="text-xs font-mono text-emerald-400 break-all">{activeUid || 'Aguardando...'}</div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Cole o ID de outro aparelho para vincular..."
            value={syncIdInput}
            onChange={(e) => setSyncIdInput(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            onClick={handleLinkSyncId}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold transition"
          >
            Vincular ID
          </button>
          {user?.uid && syncId && syncId !== user.uid && (
            <button
              type="button"
              onClick={handleResetSyncId}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium border border-slate-700 transition"
            >
              Usar meu ID
            </button>
          )}
        </div>
      </div>

      {/* Exportar / Importar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <Download className="w-6 h-6 text-sky-400 mb-2" />
            <h3 className="text-base font-bold text-white">Exportar Backup (JSON)</h3>
            <p className="text-xs text-slate-400 mt-1">
              Baixe um arquivo com todas as suas divisões, vídeos salvos e histórico de treinos.
            </p>
          </div>
          <button
            type="button"
            onClick={exportJSON}
            className="w-full py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/30 text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Baixar Backup JSON</span>
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <Upload className="w-6 h-6 text-emerald-400 mb-2" />
            <h3 className="text-base font-bold text-white">Importar Backup</h3>
            <p className="text-xs text-slate-400 mt-1">
              Restaure suas divisões e histórico a partir de um arquivo .json salvo anteriormente.
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={importJSON}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>Selecionar Arquivo</span>
          </button>
        </div>
      </div>

      {/* Restaurar Ficha */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <RotateCcw className="w-6 h-6 text-amber-400" />
        <h3 className="text-base font-bold text-white">Restaurar Ficha (PDF)</h3>
        <p className="text-xs text-slate-400">
          Volta todas as divisões (Upper, Lower, Pull, Push, Legs) para a configuração original do PDF Além da Genética 2.0.
        </p>
        <button
          type="button"
          onClick={resetToDefaultSplits}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-semibold transition inline-flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restaurar Ficha PDF</span>
        </button>
      </div>

      {/* Histórico de Treinos (movido para Ajustes) */}
      <div className="pt-2 border-t border-slate-800/80">
        {renderHistory()}
      </div>
    </div>
  );

  // ==========================================
  // LAYOUT PRINCIPAL
  // ==========================================
  const navItems = [
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
    { id: 'workout', label: 'Treino', icon: Play },
    { id: 'cardio', label: 'Cardio', icon: Zap },
    { id: 'body', label: 'Corpo', icon: Scale },
    { id: 'settings', label: 'Ajustes', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-60 bg-slate-900/70 border-r border-slate-800 p-4 shrink-0 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-white leading-tight">IronTrack</div>
            <div className="text-[11px] text-emerald-400">Além da Genética 2.0</div>
          </div>
        </div>
        <nav className="space-y-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="pt-3 border-t border-slate-800 px-2 text-[11px] text-slate-400 flex items-center gap-1.5">
          <Cloud className={`w-3.5 h-3.5 ${isSynced ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span>{isSynced ? 'Online' : 'Conectando...'}</span>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'workout' && (activeWorkout ? renderActiveWorkout() : renderSplits())}
        {activeTab === 'splits' && renderSplits()}
        {activeTab === 'body' && renderBody()}
        {activeTab === 'cardio' && renderCardio()}
        {activeTab === 'history' && renderHistory()}
        {activeTab === 'settings' && renderSettings()}
      </main>

      {/* Navegação Inferior Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-1 py-1.5 flex items-center justify-around z-30">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition ${
                active ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modal de Vídeo */}
      {videoModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-2">
              <h3 className="font-bold text-white text-sm sm:text-base truncate">{videoModal.name}</h3>
              <button
                type="button"
                onClick={() => setVideoModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              {getYouTubeEmbedUrl(videoModal.videoUrl) ? (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                  <iframe
                    src={getYouTubeEmbedUrl(videoModal.videoUrl)}
                    title={videoModal.name}
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="aspect-video w-full rounded-xl bg-slate-950 border border-dashed border-slate-800 flex items-center justify-center text-xs text-slate-400 p-4 text-center">
                  Cole um link do YouTube abaixo para visualizar a execução aqui.
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={customVideoInput}
                  onChange={(e) => setCustomVideoInput(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleSaveVideoUrl}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold transition"
                >
                  Salvar Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Adicionar Exercício */}
      {showAddExModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddExerciseToSplit}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Adicionar Exercício</h3>
              <button
                type="button"
                onClick={() => setShowAddExModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Nome do exercício</label>
                <input
                  type="text"
                  required
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Séries de trabalho</label>
                  <input
                    type="number"
                    min="1"
                    value={newExWorkingSets}
                    onChange={(e) => setNewExWorkingSets(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Faixa de reps</label>
                  <input
                    type="text"
                    value={newExReps}
                    onChange={(e) => setNewExReps(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Link do vídeo (opcional)</label>
                <input
                  type="text"
                  value={newExVideo}
                  onChange={(e) => setNewExVideo(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition"
            >
              Adicionar
            </button>
          </form>
        </div>
      )}

      {/* Modal Motivo da Queda */}
      {dropReasonModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDropReason}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Registrar Motivo da Queda</h3>
              <button
                type="button"
                onClick={() => setDropReasonModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Motivo principal</label>
                <select
                  value={dropReasonTag}
                  onChange={(e) => setDropReasonTag(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Sono ruim">Sono ruim</option>
                  <option value="Alimentação/Hidratação">Alimentação/Hidratação</option>
                  <option value="Fadiga/Estresse">Fadiga/Estresse</option>
                  <option value="Dor/Desconforto">Dor/Desconforto</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Observação (opcional)</label>
                <textarea
                  rows={3}
                  value={dropReasonNote}
                  onChange={(e) => setDropReasonNote(e.target.value)}
                  placeholder="Ex.: dormi apenas 5h..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold transition"
            >
              Salvar Motivo
            </button>
          </form>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-2xl border ${
            toast.type === 'error'
              ? 'bg-red-500/90 text-white border-red-400'
              : toast.type === 'info'
              ? 'bg-sky-500/90 text-white border-sky-400'
              : 'bg-emerald-500/90 text-slate-950 border-emerald-300'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
