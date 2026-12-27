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
  ChevronLeft,
  Award,
  Save,
  Settings,
  Cloud,
  Scale,
  Activity,
  HeartPulse,
  Trash2,
  Zap,
  RefreshCw,
  LogOut,
  FileText,
  Bell,
  Pencil
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

// ==========================================
// AGENDA SEMANAL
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
// FICHA COMPLETA: ALÉM DA GENÉTICA 2.0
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

// Histórico inicial importado uma única vez do PDF do OKOK
const OKOK_SEED_METRICS = [
  { date: '2026-10-22T15:45:00.000Z', weight: 76.05, muscleMass: 32.6, bodyFat: 18.2, source: 'OKOK' },
  { date: '2026-10-29T11:38:00.000Z', weight: 77.25, muscleMass: 32.8, bodyFat: 18.9, source: 'OKOK' },
  { date: '2026-11-03T15:47:00.000Z', weight: 76.45, muscleMass: 32.7, bodyFat: 18.5, source: 'OKOK' },
  { date: '2026-11-10T16:57:00.000Z', weight: 77.30, muscleMass: 32.8, bodyFat: 19.0, source: 'OKOK' },
  { date: '2026-11-16T16:54:00.000Z', weight: 78.80, muscleMass: 33.1, bodyFat: 19.8, source: 'OKOK' },
  { date: '2026-11-23T16:28:00.000Z', weight: 80.30, muscleMass: 33.3, bodyFat: 20.6, source: 'OKOK' },
  { date: '2026-12-01T08:39:00.000Z', weight: 80.80, muscleMass: 33.4, bodyFat: 20.8, source: 'OKOK' },
  { date: '2026-12-08T13:24:00.000Z', weight: 80.55, muscleMass: 33.4, bodyFat: 20.7, source: 'OKOK' }
];

const MOOD_OPTIONS = [
  { value: 'otimo', label: 'Ótimo', emoji: '😁' },
  { value: 'bom', label: 'Bom', emoji: '🙂' },
  { value: 'normal', label: 'Normal', emoji: '😐' },
  { value: 'cansado', label: 'Cansado', emoji: '😫' },
  { value: 'estressado', label: 'Estressado', emoji: '😤' }
];

const getMoodLabel = (val) => {
  const found = MOOD_OPTIONS.find((m) => m.value === val);
  return found ? `${found.emoji} ${found.label}` : '';
};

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
  const [selectedBodyChart, setSelectedBodyChart] = useState('all');

  // Cardio
  const [cardioLogs, setCardioLogs] = useState([]);
  const [cardioType, setCardioType] = useState('Esteira');
  const [cardioDuration, setCardioDuration] = useState('');
  const [cardioDistance, setCardioDistance] = useState('');
  const [cardioCalories, setCardioCalories] = useState('');
  const [cardioDate, setCardioDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedCardioChart, setSelectedCardioChart] = useState('duration');
  const [editingCardioId, setEditingCardioId] = useState(null);

  // Treino Ativo
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [selectedProgressExercise, setSelectedProgressExercise] = useState('Supino reto máquina ou Smith');

  // Calendário mensal no painel
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Cronômetro de Descanso
  const [restSeconds, setRestSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Monitor de Inatividade no Treino Ativo
  const [lastActivityAt, setLastActivityAt] = useState(null);
  const [inactiveMinutes, setInactiveMinutes] = useState(0);
  const [inactivityAlertSent, setInactivityAlertSent] = useState(false);

  // Modais e Notificações
  const [videoModal, setVideoModal] = useState(null);
  const [customVideoInput, setCustomVideoInput] = useState('');
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  const [showAddExModal, setShowAddExModal] = useState(null);
  const [newExName, setNewExName] = useState('');
  const [newExVideo, setNewExVideo] = useState('');
  const [newExWorkingSets, setNewExWorkingSets] = useState(2);
  const [newExReps, setNewExReps] = useState('6-10');

  const [dropReasonModal, setDropReasonModal] = useState(null);
  const [dropReasonTag, setDropReasonTag] = useState('Sono ruim');
  const [dropReasonNote, setDropReasonNote] = useState('');

  const [moodModal, setMoodModal] = useState(null); // { phase: 'before'|'after', split? }
  const [selectedMood, setSelectedMood] = useState('bom');
  const [moodNote, setMoodNote] = useState('');
  const [confirmExitModal, setConfirmExitModal] = useState(false);

  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);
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

  // 2) Sincronização em tempo real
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
          });
        }
        setIsSynced(true);
      },
      (err) => console.error('Erro ao sincronizar divisões:', err)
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

        // Importação única e invisível do histórico OKOK
        try {
          if (!localStorage.getItem('irontrack_okok_imported_v1')) {
            localStorage.setItem('irontrack_okok_imported_v1', '1');
            const existingDates = new Set(items.map((it) => String(it.date).slice(0, 10)));
            OKOK_SEED_METRICS.forEach((entry) => {
              if (!existingDates.has(entry.date.slice(0, 10))) {
                addDoc(metricsColRef, entry).catch(() => {});
              }
            });
          }
        } catch {
          // Ignore storage error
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

  // Monitor de inatividade (alerta após 10 minutos sem registro)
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

  // Diagnóstico do Personal Virtual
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
  // Divisões já concluídas na semana atual (Segunda a Domingo)
  const completedSplitIdsThisWeek = useMemo(() => {
    const startOfWeek = new Date();
    startOfWeek.setHours(0, 0, 0, 0);
    const diffToMonday = startOfWeek.getDay() === 0 ? 6 : startOfWeek.getDay() - 1;
    startOfWeek.setDate(startOfWeek.getDate() - diffToMonday);
    const set = new Set();
    history.forEach((h) => {
      if (new Date(h.date).getTime() >= startOfWeek.getTime()) {
        set.add(h.splitId);
      }
    });
    return set;
  }, [history]);

  // Datas com treino (para o calendário mensal)
  const workoutDateSet = useMemo(() => {
    const set = new Set();
    history.forEach((h) => {
      const d = new Date(h.date);
      if (!Number.isNaN(d.getTime())) {
        set.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
      }
    });
    return set;
  }, [history]);

  // Datas com cardio (para o calendário mensal)
  const cardioDateSet = useMemo(() => {
    const set = new Set();
    cardioLogs.forEach((c) => {
      const d = new Date(c.date);
      if (!Number.isNaN(d.getTime())) {
        set.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
      }
    });
    return set;
  }, [cardioLogs]);
  // Dias da semana (0-6) que tiveram treino concluído na semana atual (Segunda a Domingo)
  const completedDayIndexesThisWeek = useMemo(() => {
    const startOfWeek = new Date();
    startOfWeek.setHours(0, 0, 0, 0);
    const diffToMonday = startOfWeek.getDay() === 0 ? 6 : startOfWeek.getDay() - 1;
    startOfWeek.setDate(startOfWeek.getDate() - diffToMonday);
    const set = new Set();
    history.forEach((h) => {
      const d = new Date(h.date);
      if (!Number.isNaN(d.getTime()) && d.getTime() >= startOfWeek.getTime()) {
        set.add(d.getDay());
      }
    });
    return set;
  }, [history]);

  // Dados do Cardio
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

  const weeklyCardioChartData = useMemo(() => {
    const byWeek = {};
    cardioLogs.forEach((item) => {
      const d = new Date(item.date);
      if (Number.isNaN(d.getTime())) return;
      const startOfWeek = new Date(d);
      startOfWeek.setDate(d.getDate() - d.getDay());
      const key = startOfWeek.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      byWeek[key] = (byWeek[key] || 0) + (Number(item.duration) || 0);
    });
    return Object.entries(byWeek).map(([week, minutes]) => ({ week, minutes: Math.round(minutes) }));
  }, [cardioLogs]);

  // Dados mais recentes de composição corporal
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

  const bodyChartData = useMemo(() => {
    return bodyMetrics.map((item) => ({
      date: new Date(item.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      weight: item.weight !== null && item.weight !== undefined ? Number(item.weight) : null,
      muscleMass: item.muscleMass !== null && item.muscleMass !== undefined ? Number(item.muscleMass) : null,
      bodyFat: item.bodyFat !== null && item.bodyFat !== undefined ? Number(item.bodyFat) : null
    }));
  }, [bodyMetrics]);

  const bodyInsights = useMemo(() => {
    const insights = [];
    const { weight, muscleMass, bodyFat } = latestBodyMetrics;

    if (muscleMass.diff !== null) {
      if (muscleMass.diff > 0) {
        insights.push({
          type: 'success',
          title: 'Parabéns! Ganho de Massa Muscular',
          message: `Você ganhou +${muscleMass.diff.toFixed(1)} kg de massa muscular esquelética em relação à última medição.`
        });
      } else if (muscleMass.diff < 0) {
        insights.push({
          type: 'warning',
          title: 'Alerta: Queda na Massa Muscular',
          message: `Sua massa muscular caiu ${Math.abs(muscleMass.diff).toFixed(1)} kg desde a última medição. Revise proteínas e sono.`
        });
      }
    }

    if (bodyFat.diff !== null) {
      if (bodyFat.diff < 0) {
        insights.push({
          type: 'success',
          title: 'Parabéns! Redução de Gordura',
          message: `Seu percentual de gordura baixou ${Math.abs(bodyFat.diff).toFixed(1)}% desde a última medição.`
        });
      } else if (bodyFat.diff > 0) {
        insights.push({
          type: 'warning',
          title: 'Alerta: Aumento no % de Gordura',
          message: `Seu percentual de gordura subiu +${bodyFat.diff.toFixed(1)}% em relação à medição anterior.`
        });
      }
    }

    if (weight.diff !== null && muscleMass.diff !== null && bodyFat.diff !== null) {
      if (muscleMass.diff > 0 && bodyFat.diff < 0) {
        insights.unshift({
          type: 'success',
          title: 'Recomposição Corporal!',
          message: 'Você ganhou massa muscular e reduziu gordura ao mesmo tempo.'
        });
      }
    }

    return insights;
  }, [latestBodyMetrics]);

  // Relatório Semanal Consolidado
  const weeklyReport = useMemo(() => {
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    const fourteenDaysAgo = now - 14 * 24 * 60 * 60 * 1000;

    const recentWorkouts = history
      .filter((h) => new Date(h.date).getTime() >= sevenDaysAgo)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    const prevWeekWorkouts = history.filter((h) => {
      const t = new Date(h.date).getTime();
      return t >= fourteenDaysAgo && t < sevenDaysAgo;
    });

    const recentCardio = cardioLogs.filter((c) => new Date(c.date).getTime() >= sevenDaysAgo);
    const totalCardioCalories = Math.round(recentCardio.reduce((acc, c) => acc + (Number(c.calories) || 0), 0));
    const totalCardioDistance = Math.round(recentCardio.reduce((acc, c) => acc + (Number(c.distance) || 0), 0) * 10) / 10;

    const totalVolume = recentWorkouts.reduce((acc, h) => acc + (Number(h.totalVolume) || 0), 0);
    const prevTotalVolume = prevWeekWorkouts.reduce((acc, h) => acc + (Number(h.totalVolume) || 0), 0);
    const volumeDiffPct = prevTotalVolume > 0 ? Math.round(((totalVolume - prevTotalVolume) / prevTotalVolume) * 100) : null;

    const totalMinutes = recentWorkouts.reduce((acc, h) => acc + (Number(h.durationMinutes) || 0), 0);
    const totalSets = recentWorkouts.reduce((acc, h) => acc + (Number(h.completedSets) || 0), 0);
    const avgVolumePerWorkout = recentWorkouts.length > 0 ? Math.round(totalVolume / recentWorkouts.length) : 0;

    // Aderência à ficha (meta de 5 treinos na semana)
    const targetWeeklyWorkouts = 5;
    const adherencePct = Math.min(100, Math.round((recentWorkouts.length / targetWeeklyWorkouts) * 100));

    // Classificação geral da semana
    let scoreLabel = 'Em Construção';
    let scoreSummary = 'Semana com poucos registros. Retome a consistência para acelerar os resultados.';
    if (recentWorkouts.length >= 4 && (volumeDiffPct === null || volumeDiffPct >= -5)) {
      scoreLabel = 'Excelente';
      scoreSummary = 'Ótima consistência e manutenção/evolução de cargas. Você está no caminho ideal da sobrecarga progressiva.';
    } else if (recentWorkouts.length >= 2) {
      scoreLabel = 'Regular';
      scoreSummary = 'Houve estímulo na semana, mas ainda há espaço para melhorar a frequência e bater a meta de 5 treinos.';
    }

    const moods = recentWorkouts
      .filter((h) => h.moodBefore || h.moodAfter)
      .map((h) => `${h.splitName}: ${h.moodBefore ? getMoodLabel(h.moodBefore) : '—'} → ${h.moodAfter ? getMoodLabel(h.moodAfter) : '—'}`);

    const positives = [];
    const warnings = [];
    const recommendations = [];

    // Feedbacks de Treino & Volume
    if (recentWorkouts.length >= 4) {
      positives.push(`Excelente aderência: ${recentWorkouts.length} de ${targetWeeklyWorkouts} treinos planejados concluídos (${adherencePct}%).`);
    } else if (recentWorkouts.length > 0) {
      warnings.push(`Aderência abaixo da meta: apenas ${recentWorkouts.length} treino(s) concluído(s) (${adherencePct}% da meta de ${targetWeeklyWorkouts}).`);
      recommendations.push(`Organize sua agenda para cumprir ao menos 4 sessões na próxima semana, priorizando os dias em que você costuma ter mais energia.`);
    } else {
      warnings.push('Nenhum treino de musculação registrado nos últimos 7 dias.');
      recommendations.push('Retome com uma sessão mais leve (Upper ou Full Body) para reativar a rotina sem gerar dor excessiva.');
    }

    if (volumeDiffPct !== null) {
      if (volumeDiffPct > 5) {
        positives.push(`Sobrecarga progressiva confirmada: volume semanal subiu +${volumeDiffPct}% (${Math.round(totalVolume).toLocaleString('pt-BR')} kg vs ${Math.round(prevTotalVolume).toLocaleString('pt-BR')} kg).`);
      } else if (volumeDiffPct < -5) {
        warnings.push(`Queda de volume semanal de ${volumeDiffPct}% em relação à semana anterior.`);
        recommendations.push('Avalie qualidade do sono, hidratação e ingestão calórica. Se o cansaço persistir, reduza 1 série por exercício por uma semana (deload leve).');
      } else {
        positives.push(`Volume semanal estável (${volumeDiffPct >= 0 ? `+${volumeDiffPct}` : volumeDiffPct}%) em relação à semana anterior.`);
        recommendations.push('Na próxima semana, tente adicionar +1 repetição ou +1 kg nas séries de trabalho dos exercícios principais.');
      }
    }

    // Feedbacks de Cardio
    if (cardioStats.minutes7d >= 90) {
      positives.push(`Excelente volume aeróbico: ${cardioStats.minutes7d} min de cardio (~${totalCardioCalories} kcal gastas).`);
    } else if (cardioStats.minutes7d >= 45) {
      positives.push(`Cardio consistente: ${cardioStats.minutes7d} min na semana (~${totalCardioCalories} kcal).`);
      recommendations.push('Tente somar mais 20 a 30 minutos de cardio leve/moderado para otimizar o condicionamento.');
    } else {
      warnings.push(`Cardio baixo nesta semana: ${cardioStats.minutes7d} min registrados.`);
      recommendations.push('Inclua 2 a 3 sessões rápidas de 20 min de esteira inclinada ou bicicleta pós-treino.');
    }

    // Feedbacks de Composição Corporal
    if (latestBodyMetrics.muscleMass.diff > 0 && latestBodyMetrics.bodyFat.diff < 0) {
      positives.push(`Recomposição corporal! Você ganhou +${latestBodyMetrics.muscleMass.diff} kg de massa muscular e reduziu ${Math.abs(latestBodyMetrics.bodyFat.diff)}% de gordura.`);
    } else {
      if (latestBodyMetrics.muscleMass.diff > 0) positives.push(`Ganho de +${latestBodyMetrics.muscleMass.diff} kg de massa muscular esquelética.`);
      if (latestBodyMetrics.bodyFat.diff < 0) positives.push(`Redução de ${Math.abs(latestBodyMetrics.bodyFat.diff)}% no percentual de gordura.`);
    }
    if (latestBodyMetrics.bodyFat.diff > 0) {
      warnings.push(`Aumento de +${latestBodyMetrics.bodyFat.diff}% no percentual de gordura em relação à última medição.`);
      recommendations.push('Reduza calorias líquidas/doces na semana e mantenha a ingestão de proteína alta (~1.8g a 2g por kg de peso).');
    }
    if (latestBodyMetrics.muscleMass.diff < 0) {
      warnings.push(`Queda de ${Math.abs(latestBodyMetrics.muscleMass.diff)} kg na massa muscular.`);
      recommendations.push('Garanta sono adequado (7-8h) e revise se a ingestão proteica diária está suficiente para a recuperação.');
    }

    if (recommendations.length === 0) {
      recommendations.push('Mantenha a consistência atual, priorize execução controlada nas séries de trabalho e registre seu humor antes/depois para cruzarmos com a performance.');
    }

    return {
      workoutsCount: recentWorkouts.length,
      recentWorkouts,
      totalSets,
      avgVolumePerWorkout,
      adherencePct,
      scoreLabel,
      scoreSummary,
      totalMinutes,
      totalVolume: Math.round(totalVolume),
      prevTotalVolume: Math.round(prevTotalVolume),
      volumeDiffPct,
      cardioMinutes: cardioStats.minutes7d,
      cardioSessions: recentCardio.length,
      cardioDistance: totalCardioDistance,
      cardioCalories: totalCardioCalories,
      positives,
      warnings,
      recommendations,
      moods
    };
  }, [history, cardioLogs, cardioStats.minutes7d, latestBodyMetrics]);

  // Verifica se há relatório semanal pronto para baixar (sempre exige pelo menos 7 dias de histórico)
  const reportReady = useMemo(() => {
    const allDates = [
      ...history.map((h) => new Date(h.date).getTime()),
      ...cardioLogs.map((c) => new Date(c.date).getTime())
    ].filter((t) => !Number.isNaN(t));

    if (allDates.length === 0) return false;

    const earliestTime = Math.min(...allDates);
    const daysSinceStart = (Date.now() - earliestTime) / (1000 * 60 * 60 * 24);
    if (daysSinceStart < 7) return false;

    try {
      const lastGen = localStorage.getItem('irontrack_last_report_date');
      if (!lastGen) return true;
      const diffDays = (Date.now() - new Date(lastGen).getTime()) / (1000 * 60 * 60 * 24);
      return diffDays >= 7;
    } catch {
      return true;
    }
  }, [history, cardioLogs]);

  // Salvar motivo da queda de rendimento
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

  // Iniciar fluxo de treino (abre check-in de humor antes)
  const requestStartWorkout = (split) => {
    setSelectedMood('bom');
    setMoodNote('');
    setMoodModal({ phase: 'before', split });
  };

  const confirmStartWorkout = (split, moodBeforeVal, moodBeforeNoteVal) => {
    const sessionExercises = split.exercises.map((ex) => {
      const presc = ex.prescription && ex.prescription.length > 0
        ? ex.prescription
        : [{ type: 'working', label: 'Trabalho', count: ex.targetSets || 2, reps: ex.targetReps || '6-10', rest: '2 min' }];

      const generatedSets = [];
      presc.forEach((p) => {
        const qty = typeof p.count === 'number' ? p.count : parseInt(String(p.count), 10) || 1;
        for (let i = 0; i < qty; i++) {
          const suggestedWeight = getLastWeightForExercise(ex.name, p.type);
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
      moodBefore: moodBeforeVal || null,
      moodBeforeNote: moodBeforeNoteVal?.trim() || '',
      exercises: sessionExercises
    });
    setMoodModal(null);
    touchWorkoutActivity();
    setActiveTab('workout');
    showToast(`Treino ${split.shortName} iniciado!`, 'success');
  };

  const exitActiveWorkout = () => {
    setConfirmExitModal(false);
    setActiveWorkout(null);
    setIsTimerRunning(false);
    setRestSeconds(0);
    setLastActivityAt(null);
    setInactiveMinutes(0);
    showToast('Você saiu do treino sem salvar.', 'info');
  };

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

  const requestFinishWorkout = () => {
    if (!activeWorkout) return;
    let completedSetsCount = 0;
    activeWorkout.exercises.forEach((ex) => {
      ex.sets.forEach((s) => {
        if (s.completed) completedSetsCount++;
      });
    });
    if (completedSetsCount === 0) {
      showToast('Marque pelo menos 1 série como concluída antes de salvar.', 'error');
      return;
    }
    setSelectedMood('otimo');
    setMoodNote('');
    setMoodModal({ phase: 'after' });
  };

  const confirmFinishWorkout = async (moodAfterVal, noteVal) => {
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

    const durationMinutes = activeWorkout.startTime
      ? Math.max(1, Math.round((Date.now() - new Date(activeWorkout.startTime).getTime()) / 60000))
      : null;

    const newRecord = {
      splitId: activeWorkout.splitId,
      splitName: activeWorkout.splitName,
      date: new Date().toISOString(),
      startTime: activeWorkout.startTime,
      durationMinutes,
      moodBefore: activeWorkout.moodBefore || null,
      moodBeforeNote: activeWorkout.moodBeforeNote || '',
      moodAfter: moodAfterVal || null,
      notes: noteVal?.trim() || '',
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

    setMoodModal(null);
    setActiveWorkout(null);
    setIsTimerRunning(false);
    setRestSeconds(0);
    setActiveTab('dashboard');
    showToast(`Treino salvo! ${durationMinutes || 0} min • ${Math.round(totalVolume)} kg`, 'success');
  };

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

  const exportJSON = () => {
    const data = JSON.stringify({ splits, history, bodyMetrics, cardioLogs }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `irontrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado!', 'success');
  };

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
    localStorage.removeItem('irontrack_sync_id');
    setSyncId(user?.uid || '');
    showToast('Voltando para o ID original deste aparelho.', 'info');
  };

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
        await addDoc(collection(db, 'artifacts', appId, 'users', activeUid, 'bodyMetrics'), newEntry);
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
    if (editingCardioId) {
      if (activeUid && db && !String(editingCardioId).startsWith('cd-')) {
        try {
          await setDoc(doc(db, 'artifacts', appId, 'users', activeUid, 'cardio', editingCardioId), newEntry, { merge: true });
        } catch (err) {
          console.error('Erro ao atualizar cardio:', err);
          showToast('Erro ao atualizar cardio na nuvem.', 'error');
          return;
        }
      } else {
        setCardioLogs((prev) =>
          prev.map((item) => (item.id === editingCardioId ? { ...newEntry, id: editingCardioId } : item))
        );
      }
      setEditingCardioId(null);
      setCardioDuration('');
      setCardioDistance('');
      setCardioCalories('');
      showToast('Cardio atualizado com sucesso!', 'success');
      return;
    }
    if (activeUid && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'users', activeUid, 'cardio'), newEntry);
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

  const handleEditCardio = (item) => {
    setEditingCardioId(item.id);
    setCardioType(item.type || 'Esteira');
    setCardioDuration(item.duration !== null && item.duration !== undefined ? String(item.duration) : '');
    setCardioDistance(item.distance !== null && item.distance !== undefined ? String(item.distance) : '');
    setCardioCalories(item.calories !== null && item.calories !== undefined ? String(item.calories) : '');
    setCardioDate(item.date ? new Date(item.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10));
    showToast('Editando registro de cardio. Altere os campos e clique em Atualizar.', 'info');
  };

  const handleCancelEditCardio = () => {
    setEditingCardioId(null);
    setCardioDuration('');
    setCardioDistance('');
    setCardioCalories('');
    setCardioDate(new Date().toISOString().slice(0, 10));
  };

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

  // Gera o Relatório Semanal em formato PDF via iframe oculto (sem bloqueio de pop-up)
  const handleDownloadWeeklyReportPDF = () => {
    try {
      localStorage.setItem('irontrack_last_report_date', new Date().toISOString());
    } catch {
      // Ignore storage error
    }

    const periodEnd = new Date().toLocaleDateString('pt-BR');
    const periodStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR');
    const positivesHtml = weeklyReport.positives.length
      ? weeklyReport.positives.map((p) => `<li>${p}</li>`).join('')
      : '<li>Continue mantendo a consistência!</li>';
    const warningsHtml = weeklyReport.warnings.length
      ? weeklyReport.warnings.map((w) => `<li>${w}</li>`).join('')
      : '<li>Nenhum alerta nesta semana.</li>';
    const recsHtml = weeklyReport.recommendations.map((r) => `<li>${r}</li>`).join('');
    const moodsHtml = weeklyReport.moods.length
      ? weeklyReport.moods.map((m) => `<li>${m}</li>`).join('')
      : '<li>Sem check-ins de humor registrados nesta semana.</li>';

    const workoutsTableRows = weeklyReport.recentWorkouts.length
      ? weeklyReport.recentWorkouts
          .map(
            (w) => `
              <tr>
                <td>${new Date(w.date).toLocaleDateString('pt-BR')}</td>
                <td><strong>${w.splitName}</strong></td>
                <td>${w.completedSets || 0}</td>
                <td>${(Number(w.totalVolume) || 0).toLocaleString('pt-BR')} kg</td>
                <td>${w.durationMinutes ? `${w.durationMinutes} min` : '--'}</td>
              </tr>
            `
          )
          .join('')
      : `<tr><td colspan="5" style="text-align:center;color:#64748b;">Nenhum treino registrado nos últimos 7 dias.</td></tr>`;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <title>Relatório Semanal IronTrack (${periodStart} - ${periodEnd})</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; padding: 32px; max-width: 760px; margin: 0 auto; line-height: 1.5; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #059669; padding-bottom: 14px; margin-bottom: 20px; }
          h1 { margin: 0; color: #059669; font-size: 24px; }
          .sub { color: #64748b; font-size: 13px; margin-top: 2px; }
          .badge { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
          .summary-box { background: #f8fafc; border-left: 4px solid #059669; padding: 12px 16px; border-radius: 6px; margin-bottom: 20px; font-size: 13px; }
          .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
          .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; background: #fff; }
          .label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.03em; }
          .val { font-size: 19px; font-weight: 700; margin-top: 4px; color: #0f172a; }
          .val-sub { font-size: 11px; color: #64748b; margin-top: 2px; }
          h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: #0f172a; margin: 20px 0 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
          ul { margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.6; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
          th, td { border-bottom: 1px solid #e2e8f0; padding: 8px 6px; text-align: left; }
          th { background: #f8fafc; color: #475569; font-weight: 600; }
          .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
          .box-good { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px; }
          .box-warn { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px; }
          .box-rec { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 12px; margin-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>IronTrack — Avaliação Semanal</h1>
            <div class="sub">Período analisado: ${periodStart} até ${periodEnd}</div>
          </div>
          <div class="badge">Status: ${weeklyReport.scoreLabel}</div>
        </div>

        <div class="summary-box">
          <strong>Diagnóstico Geral:</strong> ${weeklyReport.scoreSummary}
        </div>

        <div class="grid">
          <div class="card">
            <div class="label">Treinos</div>
            <div class="val">${weeklyReport.workoutsCount} / 5</div>
            <div class="val-sub">${weeklyReport.adherencePct}% da meta</div>
          </div>
          <div class="card">
            <div class="label">Volume Total</div>
            <div class="val">${weeklyReport.totalVolume.toLocaleString('pt-BR')} kg</div>
            <div class="val-sub">${weeklyReport.volumeDiffPct !== null ? `${weeklyReport.volumeDiffPct >= 0 ? `+${weeklyReport.volumeDiffPct}` : weeklyReport.volumeDiffPct}% vs sem. ant.` : `${weeklyReport.totalSets} séries`}</div>
          </div>
          <div class="card">
            <div class="label">Tempo em Treino</div>
            <div class="val">${weeklyReport.totalMinutes} min</div>
            <div class="val-sub">Média: ${weeklyReport.avgVolumePerWorkout.toLocaleString('pt-BR')} kg/treino</div>
          </div>
          <div class="card">
            <div class="label">Cardio</div>
            <div class="val">${weeklyReport.cardioMinutes} min</div>
            <div class="val-sub">${weeklyReport.cardioDistance} km • ~${weeklyReport.cardioCalories} kcal</div>
          </div>
        </div>

        <h2>Detalhamento dos Treinos da Semana</h2>
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Divisão</th>
              <th>Séries</th>
              <th>Volume</th>
              <th>Duração</th>
            </tr>
          </thead>
          <tbody>
            ${workoutsTableRows}
          </tbody>
        </table>

        <h2>Composição Corporal Atual</h2>
        <ul>
          <li>Peso atual: <strong>${latestBodyMetrics.weight.current ?? '--'} kg</strong> ${latestBodyMetrics.weight.diff !== null ? `(${latestBodyMetrics.weight.diff > 0 ? `+${latestBodyMetrics.weight.diff}` : latestBodyMetrics.weight.diff} kg vs anterior)` : ''}</li>
          <li>Massa muscular esquelética: <strong>${latestBodyMetrics.muscleMass.current ?? '--'} kg</strong> ${latestBodyMetrics.muscleMass.diff !== null ? `(${latestBodyMetrics.muscleMass.diff > 0 ? `+${latestBodyMetrics.muscleMass.diff}` : latestBodyMetrics.muscleMass.diff} kg vs anterior)` : ''}</li>
          <li>Percentual de gordura: <strong>${latestBodyMetrics.bodyFat.current ?? '--'}%</strong> ${latestBodyMetrics.bodyFat.diff !== null ? `(${latestBodyMetrics.bodyFat.diff > 0 ? `+${latestBodyMetrics.bodyFat.diff}` : latestBodyMetrics.bodyFat.diff}% vs anterior)` : ''}</li>
        </ul>

        <div class="two-col" style="margin-top: 16px;">
          <div class="box-good">
            <h2 style="margin-top:0;border:none;color:#166534;">Pontos Positivos</h2>
            <ul>${positivesHtml}</ul>
          </div>
          <div class="box-warn">
            <h2 style="margin-top:0;border:none;color:#92400e;">Pontos de Atenção</h2>
            <ul>${warningsHtml}</ul>
          </div>
        </div>

        <div class="box-rec">
          <h2 style="margin-top:0;border:none;color:#1e40af;">Recomendações para a Próxima Semana</h2>
          <ul>${recsHtml}</ul>
        </div>

        <h2>Check-in de Humor</h2>
        <ul>${moodsHtml}</ul>
      </body>
      </html>
    `;

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const docFrame = iframe.contentWindow.document;
      docFrame.open();
      docFrame.write(htmlContent);
      docFrame.close();

      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1500);
      }, 300);

      showToast('Relatório pronto! Selecione "Salvar como PDF".', 'success');
    } catch (err) {
      console.error('Erro ao imprimir PDF:', err);
      showToast('Não foi possível abrir a impressão neste navegador.', 'error');
    }
  };

  // ==========================================
  // RENDER: DASHBOARD
  // ==========================================
  const renderDashboard = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthLabel = calendarMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;

    const calendarCells = [];
    for (let i = 0; i < firstDayWeekday; i++) calendarCells.push(null);
    for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);

    return (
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
          <div className="relative flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.location.reload()}
              title="Atualizar dados"
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowNotifPanel((prev) => !prev)}
              title="Notificações"
              className="relative p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition"
            >
              <Bell className="w-4 h-4" />
              {reportReady && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-400 ring-2 ring-slate-900" />
              )}
            </button>
            {showNotifPanel && (
              <div className="absolute right-0 top-12 w-72 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-3.5 z-40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Notificações</span>
                  <button
                    type="button"
                    onClick={() => setShowNotifPanel(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {reportReady ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowNotifPanel(false);
                      setActiveTab('settings');
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 hover:bg-sky-500/20 transition"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>Relatório Semanal pronto!</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Toque para ir em Ajustes e baixar o PDF.
                    </p>
                  </button>
                ) : (
                  <div className="text-xs text-slate-400 py-2 text-center">
                    Nenhuma notificação nova.
                  </div>
                )}
              </div>
            )}
            {isSynced && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/30">
                <Cloud className="w-3 h-3" />
                Nuvem
              </span>
            )}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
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

        {/* Personal Virtual */}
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
                      {insight.dropReason && (
                        <div className="text-[11px] bg-amber-500/15 rounded-lg p-2 border border-amber-500/25">
                          <span className="font-bold text-amber-200">Motivo registrado: {insight.dropReason.tag}</span>
                          {insight.dropReason.note && <p className="mt-0.5 opacity-90">{insight.dropReason.note}</p>}
                        </div>
                      )}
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
              const isDoneThisWeek =
                (item.splitId && completedSplitIdsThisWeek.has(item.splitId)) ||
                completedDayIndexesThisWeek.has(item.dayIndex);
              return (
                <button
                  key={item.dayLabel}
                  onClick={() => splitObj && requestStartWorkout(splitObj)}
                  disabled={!splitObj}
                  className={`text-left p-3 rounded-xl border transition flex flex-col justify-between min-h-[78px] sm:min-h-[92px] ${
                    isDoneThisWeek
                      ? 'bg-emerald-500/15 border-emerald-500/60'
                      : isToday
                      ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500/40'
                      : splitObj
                      ? 'bg-slate-800/60 border-slate-700 hover:border-slate-500 cursor-pointer'
                      : 'bg-slate-900/50 border-slate-800/60 opacity-60 cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span className="text-[11px] font-semibold text-slate-400">{item.dayLabel}</span>
                    {isDoneThisWeek ? (
                      <span
                        title="Treino realizado!"
                        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600 text-amber-950 shadow-md shadow-amber-500/30 ring-1 ring-yellow-200/70 shrink-0"
                      >
                        <Award className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    ) : isToday ? (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-sky-500 text-slate-950">
                        Hoje
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-2">
                    <div className={`text-xs sm:text-sm font-bold ${splitObj ? 'text-white' : 'text-slate-500'}`}>
                      {splitObj ? splitObj.shortName : 'Descanso'}
                    </div>
                    {splitObj && <div className="text-[10px] text-slate-400 mt-0.5">{splitObj.exercises.length} ex.</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gráfico de Evolução de Carga */}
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
                Conclua séries de <span className="text-slate-200 font-medium">{selectedProgressExercise}</span> para visualizar seu gráfico.
              </p>
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={exerciseChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                  <YAxis
                    stroke="#64748b"
                    fontSize={12}
                    domain={[
                      (dataMin) => Math.max(0, Math.floor(dataMin - 2)),
                      (dataMax) => Math.ceil(dataMax + 2)
                    ]}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} kg`, '']}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                  />
                  <Line type="monotone" dataKey="e1rm" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Calendário Mensal de Treinos */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
              <h2 className="text-base sm:text-lg font-semibold text-white capitalize">{monthLabel}</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-semibold text-slate-500 mb-2">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <div key={i}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} />;
              const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const trained = workoutDateSet.has(dateKey);
              const didCardio = cardioDateSet.has(dateKey);
              const isTodayCell = dateKey === todayStr;
              return (
                <div
                  key={dateKey}
                  className={`h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-semibold border ${
                    trained || didCardio
                      ? 'bg-slate-800/80 border-slate-700 text-white'
                      : isTodayCell
                      ? 'bg-slate-800 border-sky-500 text-sky-300'
                      : 'bg-slate-950/50 border-slate-800/80 text-slate-400'
                  }`}
                >
                  <span>{day}</span>
                  {(trained || didCardio) && (
                    <div className="flex items-center gap-1">
                      {trained && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Treino" />}
                      {didCardio && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Cardio" />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Treino
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Cardio
            </span>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================
  // RENDER: TREINO (UNIFICADO COM DIVISÕES)
  // ==========================================
  const renderWorkout = () => {
    if (!activeWorkout) {
      return (
        <div className="space-y-5 pb-24 md:pb-8">
          <div>
            <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Treino & Divisões</h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Toque em uma divisão para expandir séries, intervalos e vídeos ou clique em Iniciar
            </p>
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
                    <div className="flex items-center gap-2 w-full sm:w-auto" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setShowAddExModal(split.id)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium border border-slate-700 transition"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>Exercício</span>
                      </button>
                      <button
                        onClick={() => requestStartWorkout(split)}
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
    }

    return (
      <div className="space-y-4 pb-28 md:pb-10">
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
              onClick={() => setConfirmExitModal(true)}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-red-500/15 text-slate-300 hover:text-red-300 border border-slate-700 hover:border-red-500/30 text-sm font-medium transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
            <button
              type="button"
              onClick={requestFinishWorkout}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition shadow-lg shadow-emerald-500/20"
            >
              <Save className="w-4 h-4" />
              <span>Finalizar</span>
            </button>
          </div>
        </div>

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
                onClick={() => { setIsTimerRunning(false); setRestSeconds(0); }}
                className="px-2.5 py-1.5 rounded-lg bg-red-500/15 text-red-300 text-xs font-semibold border border-red-500/30"
              >
                Pular
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {activeWorkout.exercises.map((ex, exIdx) => (
            <div key={ex.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-2">
                <h3 className="font-bold text-white text-sm sm:text-base">{ex.name}</h3>
                <button
                  type="button"
                  onClick={() => { setVideoModal(ex); setCustomVideoInput(ex.videoUrl || ''); }}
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
                      s.completed ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-950/60 border-slate-800'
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
                        className={`p-1.5 rounded-lg transition ${s.completed ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}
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
  // RENDER: CARDIO
  // ==========================================
  const renderCardio = () => (
    <div className="space-y-5 pb-24 md:pb-8">
      <div>
        <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Cardio</h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Acompanhe tempo, distância e calorias (estimativa automática por MET se deixar kcal vazio)
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 mb-1">Minutos (7d)</div>
          <div className="text-2xl font-bold text-white">{cardioStats.minutes7d} <span className="text-xs font-normal text-slate-400">min</span></div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 mb-1">Sessões (7d)</div>
          <div className="text-2xl font-bold text-white">{cardioStats.sessions7d}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 mb-1">Distância Total</div>
          <div className="text-2xl font-bold text-white">{cardioStats.totalDistance} <span className="text-xs font-normal text-slate-400">km</span></div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 mb-1">Calorias Total</div>
          <div className="text-2xl font-bold text-white">{cardioStats.totalCalories} <span className="text-xs font-normal text-slate-400">kcal</span></div>
        </div>
      </div>

      <form onSubmit={handleAddCardio} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">{editingCardioId ? 'Editar Cardio' : 'Novo Cardio'}</h2>
          {editingCardioId && (
            <button
              type="button"
              onClick={handleCancelEditCardio}
              className="text-xs font-medium text-slate-400 hover:text-white"
            >
              Cancelar edição
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Data</label>
            <input
              type="date"
              value={cardioDate}
              onChange={(e) => setCardioDate(e.target.value)}
              className="w-full h-10 bg-slate-950 border border-slate-700 rounded-xl px-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Atividade</label>
            <select
              value={cardioType}
              onChange={(e) => setCardioType(e.target.value)}
              className="w-full h-10 bg-slate-950 border border-slate-700 rounded-xl px-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              {Object.keys(CARDIO_METS).map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Tempo (min)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Ex.: 30"
              value={cardioDuration}
              onChange={(e) => setCardioDuration(e.target.value)}
              className="w-full h-10 bg-slate-950 border border-slate-700 rounded-xl px-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Distância (km)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Ex.: 4.5"
              value={cardioDistance}
              onChange={(e) => setCardioDistance(e.target.value)}
              className="w-full h-10 bg-slate-950 border border-slate-700 rounded-xl px-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">Calorias (auto)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Opcional"
              value={cardioCalories}
              onChange={(e) => setCardioCalories(e.target.value)}
              className="w-full h-10 bg-slate-950 border border-slate-700 rounded-xl px-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
        <button
          type="submit"
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition shadow-lg shadow-emerald-500/20"
        >
          <Save className="w-4 h-4" />
          <span>{editingCardioId ? 'Atualizar' : 'Salvar'}</span>
        </button>
      </form>

      {/* Gráfico Diário */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-4">
          <h2 className="text-base font-bold text-white">Gráfico de Cardio (Diário)</h2>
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
            <p className="text-xs sm:text-sm text-slate-400">Registre sessões de cardio para visualizar seu gráfico.</p>
          </div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cardioChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  domain={[
                    (dataMin) => Math.max(0, Math.floor(dataMin - 2)),
                    (dataMax) => Math.ceil(dataMax + 2)
                  ]}
                />
                <Tooltip
                  formatter={(value) => [`${value}`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Gráfico Semanal (Barras) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <h2 className="text-base font-bold text-white mb-4">Cardio Semanal (min / semana)</h2>
        {weeklyCardioChartData.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-xl p-4">
            <Zap className="w-8 h-8 text-slate-700 mb-2" />
            <p className="text-xs sm:text-sm text-slate-400">Registre sessões de cardio para acompanhar o total semanal.</p>
          </div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyCardioChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="week" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  formatter={(value) => [`${value} min`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Bar dataKey="minutes" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Histórico de Cardio */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-base font-bold text-white">Histórico de Cardio</h2>
        </div>
        {cardioLogs.length === 0 ? (
          <div className="p-6 text-center text-xs sm:text-sm text-slate-400">Nenhum cardio registrado ainda.</div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {[...cardioLogs].reverse().map((item) => (
              <div key={item.id} className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{item.type}</div>
                  <div className="text-[11px] text-slate-400">
                    {new Date(item.date).toLocaleDateString('pt-BR')}
                    {item.duration !== null && item.duration !== undefined ? ` • ${item.duration} min` : ''}
                    {item.distance !== null && item.distance !== undefined ? ` • ${item.distance} km` : ''}
                    {item.calories !== null && item.calories !== undefined
                      ? ` • ${item.calories} kcal${item.caloriesEstimated ? ' (est.)' : ''}`
                      : ''}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleEditCardio(item)}
                    title="Editar cardio"
                    className="p-2 rounded-lg text-slate-500 hover:text-sky-400 hover:bg-sky-500/10 transition"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCardio(item.id)}
                    title="Excluir cardio"
                    className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ==========================================
  // RENDER: CORPO & SAÚDE
  // ==========================================
  const renderBody = () => (
    <div translate="no" className="notranslate space-y-5 pb-24 md:pb-8">
      <div>
        <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Corpo & Saúde</h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">Acompanhe peso, massa muscular esquelética e % de gordura</p>
      </div>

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

      <form onSubmit={handleAddBodyMetric} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-4 space-y-3 max-w-2xl">
        <h2 className="text-sm font-bold text-white">Nova Medição Corporal</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="min-w-0">
            <label className="text-[10px] font-medium text-slate-400 block mb-1 truncate">Data</label>
            <input
              type="date"
              value={metricDate}
              onChange={(e) => setMetricDate(e.target.value)}
              className="w-full h-9 min-w-0 appearance-none bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[10px] font-medium text-slate-400 block mb-1 truncate">Peso (kg)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="80.5"
              value={metricWeight}
              onChange={(e) => setMetricWeight(e.target.value)}
              className="w-full h-9 min-w-0 appearance-none bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[10px] font-medium text-slate-400 block mb-1 truncate">Músculo (kg)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="36.2"
              value={metricMuscle}
              onChange={(e) => setMetricMuscle(e.target.value)}
              className="w-full h-9 min-w-0 appearance-none bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[10px] font-medium text-slate-400 block mb-1 truncate">% Gordura</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="14.8"
              value={metricFat}
              onChange={(e) => setMetricFat(e.target.value)}
              className="w-full h-9 min-w-0 appearance-none bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
        <button
          type="submit"
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition shadow-lg shadow-emerald-500/20"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Salvar</span>
        </button>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-4">
          <h2 className="text-base font-bold text-white">Gráfico de Evolução</h2>
          <select
            value={selectedBodyChart}
            onChange={(e) => setSelectedBodyChart(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs sm:text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">Todos (3 linhas)</option>
            <option value="weight">Peso (kg)</option>
            <option value="muscleMass">Massa Muscular (kg)</option>
            <option value="bodyFat">% Gordura</option>
          </select>
        </div>

        {bodyChartData.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-xl p-4">
            <Scale className="w-8 h-8 text-slate-700 mb-2" />
            <p className="text-xs sm:text-sm text-slate-400">Adicione medições para acompanhar sua evolução.</p>
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={bodyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                {selectedBodyChart === 'all' ? (
                  <>
                    <YAxis
                      yAxisId="weight"
                      hide
                      domain={[
                        (dataMin) => Math.floor((dataMin - 0.5) * 10) / 10,
                        (dataMax) => Math.ceil((dataMax + 0.5) * 10) / 10
                      ]}
                    />
                    <YAxis
                      yAxisId="muscleMass"
                      hide
                      domain={[
                        (dataMin) => Math.floor((dataMin - 0.3) * 10) / 10,
                        (dataMax) => Math.ceil((dataMax + 0.3) * 10) / 10
                      ]}
                    />
                    <YAxis
                      yAxisId="bodyFat"
                      hide
                      domain={[
                        (dataMin) => Math.floor((dataMin - 0.3) * 10) / 10,
                        (dataMax) => Math.ceil((dataMax + 0.3) * 10) / 10
                      ]}
                    />
                  </>
                ) : (
                  <YAxis
                    stroke="#64748b"
                    fontSize={12}
                    domain={[
                      (dataMin) => Math.floor((dataMin - 0.5) * 10) / 10,
                      (dataMax) => Math.ceil((dataMax + 0.5) * 10) / 10
                    ]}
                  />
                )}
                <Tooltip
                  formatter={(value) => [`${value}`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                {(selectedBodyChart === 'all' || selectedBodyChart === 'weight') && (
                  <Line
                    yAxisId={selectedBodyChart === 'all' ? 'weight' : undefined}
                    type="monotone"
                    dataKey="weight"
                    stroke="#38bdf8"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#38bdf8' }}
                    connectNulls
                  />
                )}
                {(selectedBodyChart === 'all' || selectedBodyChart === 'muscleMass') && (
                  <Line
                    yAxisId={selectedBodyChart === 'all' ? 'muscleMass' : undefined}
                    type="monotone"
                    dataKey="muscleMass"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#10b981' }}
                    connectNulls
                  />
                )}
                {(selectedBodyChart === 'all' || selectedBodyChart === 'bodyFat') && (
                  <Line
                    yAxisId={selectedBodyChart === 'all' ? 'bodyFat' : undefined}
                    type="monotone"
                    dataKey="bodyFat"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#f59e0b' }}
                    connectNulls
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        {selectedBodyChart === 'all' && bodyChartData.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Peso (kg)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Massa Muscular (kg)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> % Gordura</span>
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-base font-bold text-white">Histórico de Medições</h2>
        </div>
        {bodyMetrics.length === 0 ? (
          <div className="p-6 text-center text-xs sm:text-sm text-slate-400">Nenhuma medição registrada ainda.</div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {[...bodyMetrics].reverse().map((item) => (
              <div key={item.id} className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{new Date(item.date).toLocaleDateString('pt-BR')}</div>
                  <div className="text-[11px] text-slate-400">
                    {item.weight !== null ? `${item.weight} kg` : '--'}
                    {item.muscleMass !== null ? ` • Músculo: ${item.muscleMass} kg` : ''}
                    {item.bodyFat !== null ? ` • Gordura: ${item.bodyFat}%` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteBodyMetric(item.id)}
                  className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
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
  // RENDER: AJUSTES (COM HISTÓRICO E PDF)
  // ==========================================
  const renderSettings = () => (
    <div className="space-y-5 pb-24 md:pb-8">
      <div>
        <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Ajustes & Backup</h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">Sincronização na nuvem, backup JSON, relatórios e histórico</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Cloud className="w-5 h-5 text-sky-400" />
          <h2 className="text-base font-bold text-white">Sincronização entre Aparelhos</h2>
        </div>
        <p className="text-xs text-slate-400">
          Seu ID atual: <span className="font-mono text-slate-200 break-all">{activeUid || 'Conectando...'}</span>
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Cole o ID de outro aparelho para vincular..."
            value={syncIdInput}
            onChange={(e) => setSyncIdInput(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-500"
          />
          <button
            type="button"
            onClick={handleLinkSyncId}
            className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs sm:text-sm font-bold transition"
          >
            Vincular ID
          </button>
          <button
            type="button"
            onClick={handleResetSyncId}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium border border-slate-700 transition"
          >
            ID Original
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={exportJSON}
          className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-white text-sm font-semibold transition"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Baixar Backup JSON</span>
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/50 text-white text-sm font-semibold transition"
        >
          <Upload className="w-4 h-4 text-sky-400" />
          <span>Importar Backup JSON</span>
        </button>
        <button
          type="button"
          onClick={resetToDefaultSplits}
          className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-white text-sm font-semibold transition"
        >
          <RotateCcw className="w-4 h-4 text-amber-400" />
          <span>Restaurar Ficha</span>
        </button>
        <input ref={fileInputRef} type="file" accept=".json" onChange={importJSON} className="hidden" />
      </div>

      {/* Relatórios Semanais (PDF) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-sky-400" />
            <h2 className="text-base font-bold text-white">Relatórios Semanais (PDF)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Gera o resumo dos últimos 7 dias com treinos, volume, tempo, cardio, evolução corporal, feedbacks e humor.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadWeeklyReportPDF}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs sm:text-sm font-bold transition shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Baixar PDF</span>
        </button>
      </div>

      {/* Histórico de Treinos dentro de Ajustes */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Histórico de Treinos ({history.length})</h2>
        </div>
        {history.length === 0 ? (
          <div className="p-6 text-center text-xs sm:text-sm text-slate-400">Nenhum treino salvo ainda.</div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {[...history].reverse().map((item) => (
              <div key={item.id} className="p-3.5 sm:p-4 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white">{item.splitName}</div>
                  <div className="text-[11px] text-slate-400">
                    {new Date(item.date).toLocaleDateString('pt-BR')} • {item.totalVolume || 0} kg • {item.completedSets || 0} séries
                    {item.durationMinutes ? ` • ${item.durationMinutes} min` : ''}
                  </div>
                  {(item.moodBefore || item.moodAfter) && (
                    <div className="text-[11px] text-sky-400">
                      Humor: {item.moodBefore ? getMoodLabel(item.moodBefore) : '—'} → {item.moodAfter ? getMoodLabel(item.moodAfter) : '—'}
                    </div>
                  )}
                  {item.notes && <div className="text-[11px] text-slate-300 italic">"{item.notes}"</div>}
                  {item.dropReason && (
                    <div className="text-[11px] text-amber-300">
                      Motivo da queda: {item.dropReason.tag}{item.dropReason.note ? ` — ${item.dropReason.note}` : ''}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteWorkout(item.id)}
                  className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition shrink-0"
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
  // NAVEGAÇÃO (5 ABAS)
  // ==========================================
  const navItems = [
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
    { id: 'workout', label: 'Treino', icon: Play },
    { id: 'cardio', label: 'Cardio', icon: Zap },
    { id: 'body', label: 'Corpo', icon: Scale },
    { id: 'settings', label: 'Ajustes', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 p-4 shrink-0 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-bold text-white leading-tight">IronTrack</div>
            <div className="text-[11px] text-emerald-400 font-medium">Além da Genética 2.0</div>
          </div>
        </div>
        <nav className="space-y-1.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'workout' && renderWorkout()}
        {activeTab === 'cardio' && renderCardio()}
        {activeTab === 'body' && renderBody()}
        {activeTab === 'settings' && renderSettings()}
      </main>

      {/* Rodapé Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-2 py-2 flex items-center justify-around z-30">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-medium transition ${
                active ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-xl border ${
            toast.type === 'error'
              ? 'bg-red-500/90 border-red-400 text-white'
              : toast.type === 'info'
              ? 'bg-sky-500/90 border-sky-400 text-slate-950'
              : 'bg-emerald-500/90 border-emerald-400 text-slate-950'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Modal: Vídeo */}
      {videoModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm sm:text-base">{videoModal.name}</h3>
              <button onClick={() => setVideoModal(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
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
                <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-700 rounded-xl">
                  Cole um link do YouTube abaixo para visualizar o vídeo aqui.
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={customVideoInput}
                  onChange={(e) => setCustomVideoInput(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleSaveVideoUrl}
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Adicionar Exercício */}
      {showAddExModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleAddExerciseToSplit} className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">Novo Exercício</h3>
              <button type="button" onClick={() => setShowAddExModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Nome do exercício"
                value={newExName}
                onChange={(e) => setNewExName(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Séries de trabalho"
                  value={newExWorkingSets}
                  onChange={(e) => setNewExWorkingSets(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Reps (ex: 6-10)"
                  value={newExReps}
                  onChange={(e) => setNewExReps(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <input
                type="text"
                placeholder="Link do vídeo (opcional)"
                value={newExVideo}
                onChange={(e) => setNewExVideo(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm">
              Adicionar Exercício
            </button>
          </form>
        </div>
      )}

      {/* Modal: Motivo da Queda */}
      {dropReasonModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleSaveDropReason} className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">Motivo da queda — {dropReasonModal.splitName}</h3>
              <button type="button" onClick={() => setDropReasonModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Sono ruim', 'Alimentação/Hidratação', 'Fadiga/Estresse', 'Dor/Desconforto', 'Outro'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setDropReasonTag(tag)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    dropReasonTag === tag
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              placeholder="Observação adicional (opcional)..."
              value={dropReasonNote}
              onChange={(e) => setDropReasonNote(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm">
              Salvar Motivo
            </button>
          </form>
        </div>
      )}

      {/* Modal: Check-in de Humor (Antes e Depois) */}
      {moodModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">
                {moodModal.phase === 'before' ? 'Como você está antes do treino?' : 'Como você se sentiu após o treino?'}
              </h3>
              <button type="button" onClick={() => setMoodModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setSelectedMood(m.value)}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-[10px] font-semibold transition ${
                    selectedMood === m.value
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-800/70 border-slate-700 text-slate-300'
                  }`}
                >
                  <span className="text-xl">{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              placeholder={
                moodModal.phase === 'before'
                  ? 'Observação antes do treino (opcional)...'
                  : 'Observação do treino (opcional)...'
              }
              value={moodNote}
              onChange={(e) => setMoodNote(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={() =>
                moodModal.phase === 'before'
                  ? confirmStartWorkout(moodModal.split, selectedMood, moodNote)
                  : confirmFinishWorkout(selectedMood, moodNote)
              }
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
            >
              {moodModal.phase === 'before' ? 'Começar Treino' : 'Salvar Treino'}
            </button>
          </div>
        </div>
      )}

      {/* Modal: Confirmação ao Sair do Treino */}
      {confirmExitModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-5 space-y-4">
            <h3 className="font-bold text-white text-base">Sair do treino?</h3>
            <p className="text-xs text-slate-400">
              Tem certeza que deseja sair? As séries preenchidas neste treino não serão salvas.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmExitModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={exitActiveWorkout}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white text-xs font-bold"
              >
                Sim, sair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
