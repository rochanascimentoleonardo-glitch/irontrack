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
  Pencil,
  Utensils,
  Droplets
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

// ==========================================
// NUTRIÇÃO: METAS E BASE DE ALIMENTOS (Medidas Caseiras)
// ==========================================
const DEFAULT_NUTRITION_GOALS = {
  goalType: 'hipertrofia',
  bmr: 1791,
  calories: 2850,
  protein: 150,
  carbs: 340,
  fat: 75,
  fiber: 30,
  waterMl: 2250
};

const UNIT_GRAMS = {
  g: 1,
  ml: 1,
  colher_sopa: 20,
  colher_cha: 5,
  colher_servir: 45,
  concha: 100,
  unidade: 60,
  fatia: 25,
  copo: 250,
  scoop: 30,
  lata: 120,
  xicara: 160
};

const UNIT_LABELS = {
  g: 'g',
  ml: 'ml',
  colher_sopa: 'colher de sopa',
  colher_cha: 'colher de chá',
  colher_servir: 'colher de servir',
  concha: 'concha',
  unidade: 'unidade',
  fatia: 'fatia',
  copo: 'copo',
  scoop: 'scoop (dose)',
  lata: 'lata',
  xicara: 'xícara'
};

const DEFAULT_FOODS = [
  { id: 'arroz', name: 'Arroz cozido', kcal: 128, protein: 2.5, carbs: 28.1, fat: 0.2, fiber: 1.6, defaultUnit: 'colher_servir', unitGrams: { colher_servir: 50, colher_sopa: 25 } },
  { id: 'feijao', name: 'Feijão preto cozido', kcal: 77, protein: 4.5, carbs: 14.0, fat: 0.5, fiber: 8.4, defaultUnit: 'concha', unitGrams: { concha: 100, colher_servir: 50, colher_sopa: 20 } },
  { id: 'frango', name: 'Peito de frango grelhado', kcal: 159, protein: 32.0, carbs: 0, fat: 2.5, fiber: 0, defaultUnit: 'g', unitGrams: { unidade: 100, colher_servir: 50 } },
  { id: 'carne_moida', name: 'Carne moída cozida (patinho)', kcal: 219, protein: 35.9, carbs: 0, fat: 7.3, fiber: 0, defaultUnit: 'colher_servir', unitGrams: { colher_servir: 50, colher_sopa: 25 } },
  { id: 'peixe', name: 'Filé de peixe grelhado', kcal: 128, protein: 26.0, carbs: 0, fat: 2.7, fiber: 0, defaultUnit: 'g', unitGrams: { unidade: 100 } },
  { id: 'atum', name: 'Atum drenado (lata)', kcal: 130, protein: 29.0, carbs: 0, fat: 1.0, fiber: 0, defaultUnit: 'lata', unitGrams: { lata: 120, colher_sopa: 20 } },
  { id: 'ovo', name: 'Ovo cozido / mexido', kcal: 146, protein: 13.3, carbs: 0.6, fat: 9.5, fiber: 0, defaultUnit: 'unidade', unitGrams: { unidade: 50 } },
  { id: 'tapioca', name: 'Goma de tapioca', kcal: 242, protein: 0.6, carbs: 59.0, fat: 0.2, fiber: 1.0, defaultUnit: 'colher_sopa', unitGrams: { colher_sopa: 15 } },
  { id: 'pao_frances', name: 'Pão francês', kcal: 300, protein: 8.0, carbs: 58.6, fat: 3.1, fiber: 2.3, defaultUnit: 'unidade', unitGrams: { unidade: 50 } },
  { id: 'pao_integral', name: 'Pão de forma integral', kcal: 253, protein: 9.4, carbs: 49.9, fat: 3.7, fiber: 6.9, defaultUnit: 'fatia', unitGrams: { fatia: 25 } },
  { id: 'aveia', name: 'Aveia em flocos', kcal: 394, protein: 13.9, carbs: 66.6, fat: 8.5, fiber: 9.1, defaultUnit: 'colher_sopa', unitGrams: { colher_sopa: 10 } },
  { id: 'granola', name: 'Granola', kcal: 421, protein: 10.0, carbs: 70.0, fat: 11.0, fiber: 7.0, defaultUnit: 'colher_sopa', unitGrams: { colher_sopa: 10 } },
  { id: 'mel', name: 'Mel de abelha', kcal: 309, protein: 0, carbs: 84.0, fat: 0, fiber: 0, defaultUnit: 'colher_sopa', unitGrams: { colher_sopa: 15, colher_cha: 5 } },
  { id: 'banana', name: 'Banana prata / nanica', kcal: 98, protein: 1.3, carbs: 26.0, fat: 0.1, fiber: 2.0, defaultUnit: 'unidade', unitGrams: { unidade: 70 } },
  { id: 'mussarela', name: 'Queijo mussarela', kcal: 330, protein: 22.6, carbs: 3.0, fat: 25.2, fiber: 0, defaultUnit: 'fatia', unitGrams: { fatia: 20 } },
  { id: 'minas', name: 'Queijo minas frescal', kcal: 264, protein: 17.4, carbs: 3.2, fat: 20.2, fiber: 0, defaultUnit: 'fatia', unitGrams: { fatia: 30 } },
  { id: 'parmesao', name: 'Queijo parmesão ralado', kcal: 453, protein: 35.6, carbs: 1.7, fat: 33.5, fiber: 0, defaultUnit: 'colher_sopa', unitGrams: { colher_sopa: 10 } },
  { id: 'leite', name: 'Leite integral', kcal: 60, protein: 3.0, carbs: 4.8, fat: 3.2, fiber: 0, defaultUnit: 'copo', unitGrams: { copo: 300, ml: 1 } },
  { id: 'iogurte', name: 'Iogurte natural integral', kcal: 61, protein: 4.1, carbs: 6.1, fat: 3.0, fiber: 0, defaultUnit: 'copo', unitGrams: { copo: 170, ml: 1 } },
  { id: 'macarrao', name: 'Macarrão cozido', kcal: 124, protein: 4.5, carbs: 25.0, fat: 0.6, fiber: 1.4, defaultUnit: 'colher_servir', unitGrams: { colher_servir: 50, colher_sopa: 25 } },
  { id: 'batata_inglesa', name: 'Batata inglesa cozida', kcal: 52, protein: 1.2, carbs: 11.9, fat: 0, fiber: 1.3, defaultUnit: 'colher_servir', unitGrams: { colher_servir: 40 } },
  { id: 'batata_doce', name: 'Batata doce cozida', kcal: 77, protein: 0.6, carbs: 18.4, fat: 0.1, fiber: 2.2, defaultUnit: 'colher_servir', unitGrams: { colher_servir: 40 } },
  { id: 'pure', name: 'Purê de batata', kcal: 88, protein: 2.0, carbs: 15.0, fat: 2.5, fiber: 1.5, defaultUnit: 'colher_servir', unitGrams: { colher_servir: 50 } },
  { id: 'whey', name: 'Whey Protein Concentrado', kcal: 400, protein: 80.0, carbs: 10.0, fat: 6.0, fiber: 0, defaultUnit: 'scoop', unitGrams: { scoop: 30 } },
  // Frutas
  { id: 'maca', name: 'Maçã', kcal: 56, protein: 0.3, carbs: 15.2, fat: 0, fiber: 1.3, defaultUnit: 'unidade', unitGrams: { unidade: 130 } },
  { id: 'mamao', name: 'Mamão papaia', kcal: 40, protein: 0.5, carbs: 10.4, fat: 0.1, fiber: 1.0, defaultUnit: 'fatia', unitGrams: { fatia: 100, unidade: 150 } },
  { id: 'uva', name: 'Uva', kcal: 53, protein: 0.7, carbs: 13.6, fat: 0.2, fiber: 0.9, defaultUnit: 'unidade', unitGrams: { unidade: 8, xicara: 150 } },
  { id: 'morango', name: 'Morango', kcal: 30, protein: 0.9, carbs: 6.8, fat: 0.3, fiber: 1.7, defaultUnit: 'unidade', unitGrams: { unidade: 15, xicara: 150 } },
  // Verduras e Legumes
  { id: 'tomate', name: 'Tomate', kcal: 15, protein: 1.1, carbs: 3.1, fat: 0.2, fiber: 1.2, defaultUnit: 'fatia', unitGrams: { fatia: 20, unidade: 100 } },
  { id: 'alface', name: 'Alface', kcal: 11, protein: 1.3, carbs: 1.7, fat: 0.2, fiber: 1.8, defaultUnit: 'unidade', unitGrams: { unidade: 15, xicara: 50 } },
  { id: 'brocolis', name: 'Brócolis cozido', kcal: 25, protein: 2.1, carbs: 4.4, fat: 0.5, fiber: 3.4, defaultUnit: 'colher_servir', unitGrams: { colher_servir: 40, xicara: 90 } },
  { id: 'cenoura', name: 'Cenoura cozida / crua', kcal: 30, protein: 0.8, carbs: 6.7, fat: 0.2, fiber: 2.6, defaultUnit: 'colher_sopa', unitGrams: { colher_sopa: 20, xicara: 120 } },
  { id: 'beterraba', name: 'Beterraba cozida', kcal: 32, protein: 1.3, carbs: 7.2, fat: 0.1, fiber: 1.9, defaultUnit: 'fatia', unitGrams: { fatia: 25, colher_sopa: 25 } },
  // Bebidas e Frios
  { id: 'leite_desnatado', name: 'Leite desnatado', kcal: 34, protein: 3.4, carbs: 4.9, fat: 0.1, fiber: 0, defaultUnit: 'copo', unitGrams: { copo: 250, ml: 1 } },
  { id: 'cafe_preto', name: 'Café preto (sem açúcar)', kcal: 2, protein: 0.1, carbs: 0, fat: 0, fiber: 0, defaultUnit: 'xicara', unitGrams: { xicara: 100, copo: 200, ml: 1 } },
  { id: 'presunto', name: 'Presunto cozido', kcal: 128, protein: 18.0, carbs: 1.0, fat: 5.5, fiber: 0, defaultUnit: 'fatia', unitGrams: { fatia: 20 } }
];

const MEAL_NAMES = [
  'Café da Manhã',
  'Pós-Treino',
  'Almoço',
  'Lanche da Tarde',
  'Jantar',
  'Ceia / Extra'
];

const getMoodLabel = (val) => {
  const found = MOOD_OPTIONS.find((m) => m.value === val);
  return found ? `${found.emoji} ${found.label}` : '';
};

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

  // Nutrição
  const [nutritionSubTab, setNutritionSubTab] = useState('diet');
  const [nutritionGoals, setNutritionGoals] = useState(DEFAULT_NUTRITION_GOALS);
  const [showGoalsEditor, setShowGoalsEditor] = useState(false);
  const [customFoods, setCustomFoods] = useState([]);
  const [nutritionLogs, setNutritionLogs] = useState([]);
  const [nutritionDate, setNutritionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mealName, setMealName] = useState('Almoço');
  const [selectedFoodId, setSelectedFoodId] = useState('arroz');
  const [mealQty, setMealQty] = useState('4');
  const [mealUnit, setMealUnit] = useState('colher_sopa');
  const [waterIntakeMl, setWaterIntakeMl] = useState(0);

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
  const [restEndTime, setRestEndTime] = useState(null);

  // Monitor de Inatividade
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

  const [moodModal, setMoodModal] = useState(null);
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

  const persistSplits = async (updatedSplits) => {
    setSplits(updatedSplits);
    if (activeUid && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', activeUid, 'settings', 'splits'), {
          items: updatedSplits
        });
      } catch (err) {
        console.error('Erro ao salvar divisões:', err);
      }
    }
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

    const nutritionGoalsRef = doc(db, 'artifacts', appId, 'users', activeUid, 'settings', 'nutritionGoals');
    const unsubNutGoals = onSnapshot(
      nutritionGoalsRef,
      (snap) => {
        if (snap.exists()) {
          setNutritionGoals({ ...DEFAULT_NUTRITION_GOALS, ...snap.data() });
        }
      },
      () => {}
    );

    const nutritionColRef = collection(db, 'artifacts', appId, 'users', activeUid, 'nutrition');
    const unsubNutrition = onSnapshot(
      nutritionColRef,
      (snap) => {
        const items = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
        items.sort((a, b) => new Date(a.createdAt || a.date) - new Date(b.createdAt || b.date));
        setNutritionLogs(items);
      },
      () => {}
    );

    return () => {
      unsubSplits();
      unsubHistory();
      unsubMetrics();
      unsubCardio();
      unsubNutGoals();
      unsubNutrition();
    };
  }, [activeUid]);

  // Cronômetro Effect
  useEffect(() => {
    if (!isTimerRunning || !restEndTime) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((restEndTime - Date.now()) / 1000));
      setRestSeconds(remaining);
      if (remaining === 0) {
        setIsTimerRunning(false);
        setRestEndTime(null);
        playBeep();
        showToast('Descanso finalizado! Hora da próxima série.', 'info');
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('IronTrack — Descanso finalizado!', {
              body: 'Hora da próxima série. Bora!',
              tag: 'irontrack-rest',
              renotify: true
            });
          } catch {
            // Fallback silencioso
          }
        }
      }
    };
    tick();
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [isTimerRunning, restEndTime]);

  // Monitor de inatividade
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
    setRestEndTime(Date.now() + secs * 1000);
    setIsTimerRunning(true);
  };

  const todayDayIndex = new Date().getDay();

  const allExerciseNames = useMemo(() => {
    const set = new Set();
    splits.forEach((sp) => sp.exercises.forEach((ex) => set.add(ex.name)));
    history.forEach((h) => h.exercises.forEach((ex) => set.add(ex.name)));
    return Array.from(set);
  }, [splits, history]);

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

    const targetWeeklyWorkouts = 5;
    const adherencePct = Math.min(100, Math.round((recentWorkouts.length / targetWeeklyWorkouts) * 100));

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

    if (cardioStats.minutes7d >= 90) {
      positives.push(`Excelente volume aeróbico: ${cardioStats.minutes7d} min de cardio (~${totalCardioCalories} kcal gastas).`);
    } else if (cardioStats.minutes7d >= 45) {
      positives.push(`Cardio consistente: ${cardioStats.minutes7d} min na semana (~${totalCardioCalories} kcal).`);
      recommendations.push('Tente somar mais 20 a 30 minutos de cardio leve/moderado para otimizar o condicionamento.');
    } else {
      warnings.push(`Cardio baixo nesta semana: ${cardioStats.minutes7d} min registrados.`);
      recommendations.push('Inclua 2 a 3 sessões rápidas de 20 min de esteira inclinada ou bicicleta pós-treino.');
    }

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

  const allFoods = useMemo(() => [...DEFAULT_FOODS, ...customFoods], [customFoods]);

  const dailyNutritionSummary = useMemo(() => {
    const dayMeals = nutritionLogs.filter((n) => String(n.date).slice(0, 10) === nutritionDate);
    const consumed = dayMeals.reduce(
      (acc, m) => ({
        kcal: acc.kcal + (Number(m.kcal) || 0),
        protein: acc.protein + (Number(m.protein) || 0),
        carbs: acc.carbs + (Number(m.carbs) || 0),
        fat: acc.fat + (Number(m.fat) || 0),
        fiber: acc.fiber + (Number(m.fiber) || 0)
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );

    const dayWorkouts = history.filter((h) => String(h.date).slice(0, 10) === nutritionDate);
    const workoutMinutes = dayWorkouts.reduce((acc, h) => acc + (Number(h.durationMinutes) || 0), 0);
    const workoutKcal = Math.round(workoutMinutes * 5.5);

    const dayCardios = cardioLogs.filter((c) => String(c.date).slice(0, 10) === nutritionDate);
    const cardioKcal = Math.round(dayCardios.reduce((acc, c) => acc + (Number(c.calories) || 0), 0));
    const cardioMin = Math.round(dayCardios.reduce((acc, c) => acc + (Number(c.duration) || 0), 0));

    const bmr = Number(nutritionGoals.bmr) || 1791;
    const totalBurn = bmr + workoutKcal + cardioKcal;
    const targetKcal = Number(nutritionGoals.calories) || 2850;
    const diffVsTarget = Math.round(consumed.kcal - targetKcal);
    const balance = Math.round(consumed.kcal - totalBurn);

    const pct = (val, goal) => (goal > 0 ? Math.round((val / goal) * 100) : 0);
    const kcalPct = pct(consumed.kcal, targetKcal);
    const proteinPct = pct(consumed.protein, nutritionGoals.protein);
    const carbsPct = pct(consumed.carbs, nutritionGoals.carbs);
    const fatPct = pct(consumed.fat, nutritionGoals.fat);
    const fiberPct = pct(consumed.fiber, nutritionGoals.fiber);

    const cap100 = (v) => Math.min(100, v);
    const adherencePct = dayMeals.length > 0
      ? Math.round((cap100(kcalPct) + cap100(proteinPct) + cap100(carbsPct) + cap100(fatPct) + cap100(fiberPct)) / 5)
      : 0;

    return {
      dayMeals,
      dayWorkouts,
      dayCardios,
      workoutMinutes,
      workoutKcal,
      cardioMin,
      cardioKcal,
      bmr,
      totalBurn,
      targetKcal,
      diffVsTarget,
      balance,
      consumed: {
        kcal: Math.round(consumed.kcal),
        protein: Math.round(consumed.protein * 10) / 10,
        carbs: Math.round(consumed.carbs * 10) / 10,
        fat: Math.round(consumed.fat * 10) / 10,
        fiber: Math.round(consumed.fiber * 10) / 10
      },
      kcalPct,
      proteinPct,
      carbsPct,
      fatPct,
      fiberPct,
      adherencePct
    };
  }, [nutritionLogs, nutritionDate, history, cardioLogs, nutritionGoals]);

  const handleSaveNutritionGoals = async (e) => {
    e.preventDefault();
    if (activeUid && db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', activeUid, 'settings', 'nutritionGoals'), nutritionGoals, { merge: true });
      } catch (err) {
        console.error('Erro ao salvar metas de nutrição:', err);
      }
    }
    setShowGoalsEditor(false);
    showToast('Metas nutricionais salvas!', 'success');
  };

  const handleAddMeal = async (e) => {
    e.preventDefault();
    const food = allFoods.find((f) => f.id === selectedFoodId);
    const qty = Number(String(mealQty).replace(',', '.'));
    if (!food || !qty || qty <= 0) {
      showToast('Informe uma quantidade válida.', 'error');
      return;
    }
    const gramsPerUnit = (food.unitGrams && food.unitGrams[mealUnit]) || UNIT_GRAMS[mealUnit] || 1;
    const totalGrams = qty * gramsPerUnit;
    const factor = totalGrams / 100;

    const entry = {
      date: nutritionDate,
      createdAt: new Date().toISOString(),
      mealName,
      foodId: food.id,
      foodName: food.name,
      qty,
      unit: mealUnit,
      unitLabel: UNIT_LABELS[mealUnit] || mealUnit,
      grams: Math.round(totalGrams),
      kcal: Math.round(food.kcal * factor),
      protein: Math.round(food.protein * factor * 10) / 10,
      carbs: Math.round(food.carbs * factor * 10) / 10,
      fat: Math.round(food.fat * factor * 10) / 10,
      fiber: Math.round(food.fiber * factor * 10) / 10
    };

    if (activeUid && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'users', activeUid, 'nutrition'), entry);
      } catch (err) {
        console.error('Erro ao salvar refeição:', err);
        showToast('Erro ao salvar refeição.', 'error');
        return;
      }
    } else {
      setNutritionLogs((prev) => [...prev, { ...entry, id: `nt-${Date.now()}` }]);
    }
    showToast(`${food.name} adicionado (+${entry.kcal} kcal)!`, 'success');
  };

  const handleDeleteMeal = async (id) => {
    if (activeUid && db && !String(id).startsWith('nt-')) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', activeUid, 'nutrition', id));
        showToast('Refeição removida.', 'info');
      } catch {
        showToast('Erro ao remover refeição.', 'error');
      }
    } else {
      setNutritionLogs((prev) => prev.filter((item) => item.id !== id));
      showToast('Refeição removida.', 'info');
    }
  };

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
    showToast('Motivo da queda salvo!', 'success');
  };

  const requestStartWorkout = (split) => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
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
    setRestEndTime(null);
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
    setRestEndTime(null);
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
    const data = JSON.stringify({ splits, history, bodyMetrics, cardioLogs, nutritionLogs, nutritionGoals }, null, 2);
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
              {(reportReady || dailyNutritionSummary.dayMeals.length > 0) && (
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
                {dailyNutritionSummary.dayMeals.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowNotifPanel(false);
                      setActiveTab('nutrition');
                      setNutritionSubTab('diet');
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 transition"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                      <Utensils className="w-3.5 h-3.5 shrink-0" />
                      <span>Resumo Diário disponível</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Adesão: {dailyNutritionSummary.adherencePct}% ({dailyNutritionSummary.consumed.kcal}/{dailyNutritionSummary.targetKcal} kcal).
                    </p>
                  </button>
                )}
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
                ) : dailyNutritionSummary.dayMeals.length === 0 ? (
                  <div className="text-xs text-slate-400 py-2 text-center">
                    Nenhuma notificação nova.
                  </div>
                ) : null}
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
  // RENDER: TREINO
  // ==========================================
  const renderWorkout = () => {
    if (!activeWorkout) {
      return (
        <div className="space-y-5 pb-24 md:pb-8">
          <div>
            <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Treino & Divisões</h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">Escolha uma divisão para iniciar sua sessão</p>
          </div>

          <div className="space-y-3">
            {splits.map((sp) => {
              const isExpanded = !!expandedSplits[sp.id];
              return (
                <div key={sp.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-4 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSplitExpand(sp.id)}
                      className="flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm sm:text-base font-bold text-white">{sp.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                          {sp.exercises.length} ex.
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{sp.description}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => requestStartWorkout(sp)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shrink-0 transition"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Iniciar</span>
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-slate-800/80 pt-3 space-y-2">
                      {sp.exercises.map((ex) => (
                        <div key={ex.id} className="flex items-center justify-between gap-2 text-xs text-slate-300 bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2">
                          <span>{ex.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setVideoModal(ex);
                              setCustomVideoInput(ex.videoUrl || '');
                            }}
                            className="p-1.5 rounded-lg text-sky-400 hover:bg-sky-500/10"
                          >
                            <Video className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setShowAddExModal(sp.id)}
                        className="w-full py-2 rounded-xl border border-dashed border-slate-700 text-xs text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 transition flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Adicionar exercício
                      </button>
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
      <div className="space-y-4 pb-28 md:pb-8">
        <div className="sticky top-0 z-20 bg-slate-950/95 backdrop-blur-md py-2 border-b border-slate-800 flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base sm:text-xl font-bold text-white leading-tight">{activeWorkout.splitName}</h1>
            <div className="text-[11px] text-slate-400 flex items-center gap-2">
              <Clock className="w-3 h-3 text-emerald-400" />
              {isTimerRunning ? (
                <span className="text-emerald-400 font-bold">Descanso: {formatTimer(restSeconds)}</span>
              ) : (
                <span>Em andamento</span>
              )}
              {inactiveMinutes >= 10 && (
                <span className="text-amber-400 font-semibold">• {inactiveMinutes}m sem registro</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmExitModal(true)}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
            <button
              type="button"
              onClick={requestFinishWorkout}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Finalizar</span>
            </button>
          </div>
        </div>

        {activeWorkout.exercises.map((ex, exIndex) => (
          <div key={ex.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white">{ex.name}</h3>
              <button
                type="button"
                onClick={() => {
                  setVideoModal(ex);
                  setCustomVideoInput(ex.videoUrl || '');
                }}
                className="p-2 rounded-lg bg-slate-800 text-sky-400 hover:bg-slate-700"
              >
                <Video className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {ex.sets.map((s, setIndex) => (
                <div
                  key={s.id}
                  className={`flex items-center gap-2 p-2 rounded-xl border ${
                    s.completed ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-lg border shrink-0 ${getSetBadgeStyle(s.type)}`}>
                    {s.label}
                  </span>
                  <input
                    type="number"
                    placeholder="kg"
                    value={s.weight}
                    onChange={(e) => updateSetField(exIndex, setIndex, 'weight', e.target.value)}
                    className="w-16 sm:w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white text-center"
                  />
                  <input
                    type="number"
                    placeholder={s.targetReps || 'reps'}
                    value={s.reps}
                    onChange={(e) => updateSetField(exIndex, setIndex, 'reps', e.target.value)}
                    className="w-16 sm:w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white text-center"
                  />
                  <span className="text-[10px] text-slate-500 hidden sm:inline ml-auto">{s.rest}</span>
                  <button
                    type="button"
                    onClick={() => toggleSetComplete(exIndex, setIndex)}
                    className="ml-auto sm:ml-2 p-1 text-emerald-400"
                  >
                    {s.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6 text-slate-600" />}
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => addExtraSet(exIndex)}
              className="text-xs text-slate-400 hover:text-emerald-400 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Série extra
            </button>
          </div>
        ))}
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
        <p className="text-slate-400 text-xs sm:text-sm mt-1">Registre suas sessões aeróbicas e acompanhe a evolução diária e semanal</p>
      </div>

      <form onSubmit={handleAddCardio} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <select
            value={cardioType}
            onChange={(e) => setCardioType(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white"
          >
            {Object.keys(CARDIO_METS).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Minutos"
            value={cardioDuration}
            onChange={(e) => setCardioDuration(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white"
          />
          <input
            type="number"
            step="0.1"
            placeholder="Distância (km)"
            value={cardioDistance}
            onChange={(e) => setCardioDistance(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white"
          />
          <input
            type="number"
            placeholder="Kcal (auto se vazio)"
            value={cardioCalories}
            onChange={(e) => setCardioCalories(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white"
          />
          <input
            type="date"
            value={cardioDate}
            onChange={(e) => setCardioDate(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white"
          />
        </div>
        <div className="flex items-center gap-2">
          <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold">
            {editingCardioId ? 'Atualizar Cardio' : 'Salvar Cardio'}
          </button>
          {editingCardioId && (
            <button type="button" onClick={handleCancelEditCardio} className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-white">Evolução Diária</h2>
            <select
              value={selectedCardioChart}
              onChange={(e) => setSelectedCardioChart(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white"
            >
              <option value="duration">Minutos</option>
              <option value="distance">Distância (km)</option>
              <option value="calories">Calorias (kcal)</option>
            </select>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cardioChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={['auto', 'auto']} />
                <Tooltip formatter={(value) => [`${value}`, '']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }} />
                <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3, fill: '#f59e0b' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <h2 className="text-sm font-bold text-white mb-3">Total de Minutos por Semana</h2>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyCardioChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="week" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip formatter={(value) => [`${value} min`, '']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }} />
                <Bar dataKey="minutes" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-white">Histórico de Cardio ({cardioLogs.length})</h2>
        </div>
        {cardioLogs.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">Nenhum cardio registrado ainda.</div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {[...cardioLogs].reverse().map((item) => (
              <div key={item.id} className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-white">{item.type}</div>
                  <div className="text-[11px] text-slate-400">
                    {new Date(item.date).toLocaleDateString('pt-BR')} • {item.duration || 0} min
                    {item.distance ? ` • ${item.distance} km` : ''}
                    {item.calories ? ` • ${item.calories} kcal` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleEditCardio(item)}
                    className="p-2 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-sky-500/10"
                    title="Editar cardio"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCardio(item.id)}
                    className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                    title="Excluir cardio"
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
  // RENDER: CORPO & SAÚDE (Sub-aba em Nutrição)
  // ==========================================
  const renderBody = () => (
    <div className="space-y-5" translate="no">
      <form onSubmit={handleAddBodyMetric} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <input type="number" step="0.01" placeholder="Peso (kg)" value={metricWeight} onChange={(e) => setMetricWeight(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white" />
          <input type="number" step="0.1" placeholder="Músculo Esq. (kg)" value={metricMuscle} onChange={(e) => setMetricMuscle(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white" />
          <input type="number" step="0.1" placeholder="% Gordura" value={metricFat} onChange={(e) => setMetricFat(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white" />
          <input type="date" value={metricDate} onChange={(e) => setMetricDate(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white" />
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold">
          Salvar Medição
        </button>
      </form>

      {bodyInsights.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {bodyInsights.map((ins, i) => (
            <div key={i} className={`rounded-xl p-3.5 border text-xs ${ins.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-amber-500/10 border-amber-500/30 text-amber-300'}`}>
              <div className="font-bold">{ins.title}</div>
              <p className="mt-1 opacity-90">{ins.message}</p>
            </div>
          ))}
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-emerald-400" /> Evolução Corporal
          </h2>
          <select
            value={selectedBodyChart}
            onChange={(e) => setSelectedBodyChart(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white"
          >
            <option value="all">Todos (3 linhas)</option>
            <option value="weight">Peso (kg)</option>
            <option value="muscleMass">Músculo (kg)</option>
            <option value="bodyFat">% Gordura</option>
          </select>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={bodyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
              {selectedBodyChart === 'all' ? (
                <>
                  <YAxis yAxisId="weight" hide domain={[(min) => min - 0.5, (max) => max + 0.5]} />
                  <YAxis yAxisId="muscle" hide domain={[(min) => min - 0.3, (max) => max + 0.3]} />
                  <YAxis yAxisId="fat" hide domain={[(min) => min - 0.5, (max) => max + 0.5]} />
                  <Tooltip formatter={(value) => [`${value}`, '']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }} />
                  <Line yAxisId="weight" type="monotone" dataKey="weight" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line yAxisId="muscle" type="monotone" dataKey="muscleMass" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line yAxisId="fat" type="monotone" dataKey="bodyFat" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} />
                </>
              ) : (
                <>
                  <YAxis stroke="#64748b" fontSize={11} domain={[(min) => Math.floor((min - 0.5) * 10) / 10, (max) => Math.ceil((max + 0.5) * 10) / 10]} />
                  <Tooltip formatter={(value) => [`${value}`, '']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey={selectedBodyChart}
                    stroke={selectedBodyChart === 'weight' ? '#38bdf8' : selectedBodyChart === 'muscleMass' ? '#10b981' : '#f59e0b'}
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
        {selectedBodyChart === 'all' && (
          <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Peso (kg)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Músculo (kg)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> % Gordura</span>
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-white">Medições ({bodyMetrics.length})</h2>
        </div>
        <div className="divide-y divide-slate-800/70">
          {[...bodyMetrics].reverse().map((item) => (
            <div key={item.id} className="p-3.5 flex items-center justify-between text-xs">
              <div className="text-slate-300">
                <span className="font-bold text-white">{new Date(item.date).toLocaleDateString('pt-BR')}</span>
                {' • '}Peso: {item.weight ?? '--'} kg
                {' • '}Músculo: {item.muscleMass ?? '--'} kg
                {' • '}Gordura: {item.bodyFat ?? '--'}%
              </div>
              <button type="button" onClick={() => handleDeleteBodyMetric(item.id)} className="p-1.5 text-slate-500 hover:text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ==========================================
  // RENDER: NUTRIÇÃO (DIETA + CORPO INTEGRADO)
  // ==========================================
  const renderNutrition = () => {
    const s = dailyNutritionSummary;
    const isAboveTarget = s.diffVsTarget > 0;
    const waterPct = Math.min(100, Math.round((waterIntakeMl / (nutritionGoals.waterMl || 2250)) * 100));

    return (
      <div className="space-y-5 pb-24 md:pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-3xl font-bold text-white tracking-tight">Nutrição & Corpo</h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Objetivo: <span className="text-emerald-400 font-semibold capitalize">{nutritionGoals.goalType}</span> • Basal: {nutritionGoals.bmr} kcal/dia
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setNutritionSubTab('diet')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                nutritionSubTab === 'diet' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Dieta
            </button>
            <button
              type="button"
              onClick={() => setNutritionSubTab('body')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                nutritionSubTab === 'body' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Corpo & Saúde
            </button>
          </div>
        </div>

        {nutritionSubTab === 'body' ? (
          renderBody()
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="date"
                value={nutritionDate}
                onChange={(e) => setNutritionDate(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowGoalsEditor((prev) => !prev)}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition"
              >
                {showGoalsEditor ? 'Fechar Metas' : 'Ajustar Metas / Basal'}
              </button>
            </div>

            {showGoalsEditor && (
              <form onSubmit={handleSaveNutritionGoals} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Objetivo</label>
                    <select
                      value={nutritionGoals.goalType}
                      onChange={(e) => setNutritionGoals((p) => ({ ...p, goalType: e.target.value }))}
                      className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg px-2 text-xs text-white"
                    >
                      <option value="hipertrofia">Hipertrofia</option>
                      <option value="emagrecimento">Emagrecimento</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Basal (kcal)</label>
                    <input type="number" value={nutritionGoals.bmr} onChange={(e) => setNutritionGoals((p) => ({ ...p, bmr: Number(e.target.value) }))} className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg px-2 text-xs text-white" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Meta kcal/dia</label>
                    <input type="number" value={nutritionGoals.calories} onChange={(e) => setNutritionGoals((p) => ({ ...p, calories: Number(e.target.value) }))} className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg px-2 text-xs text-white" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Água (ml)</label>
                    <input type="number" value={nutritionGoals.waterMl} onChange={(e) => setNutritionGoals((p) => ({ ...p, waterMl: Number(e.target.value) }))} className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg px-2 text-xs text-white" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Proteína (g)</label>
                    <input type="number" value={nutritionGoals.protein} onChange={(e) => setNutritionGoals((p) => ({ ...p, protein: Number(e.target.value) }))} className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg px-2 text-xs text-white" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Carbo (g)</label>
                    <input type="number" value={nutritionGoals.carbs} onChange={(e) => setNutritionGoals((p) => ({ ...p, carbs: Number(e.target.value) }))} className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg px-2 text-xs text-white" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Gordura (g)</label>
                    <input type="number" value={nutritionGoals.fat} onChange={(e) => setNutritionGoals((p) => ({ ...p, fat: Number(e.target.value) }))} className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg px-2 text-xs text-white" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Fibra (g)</label>
                    <input type="number" value={nutritionGoals.fiber} onChange={(e) => setNutritionGoals((p) => ({ ...p, fiber: Number(e.target.value) }))} className="w-full h-9 bg-slate-950 border border-slate-700 rounded-lg px-2 text-xs text-white" />
                  </div>
                </div>
                <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold">
                  Salvar Metas
                </button>
              </form>
            )}

            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400 mb-1">Consumido / Meta</div>
                <div className="text-xl font-bold text-white">{s.consumed.kcal} <span className="text-xs font-normal text-slate-400">/ {s.targetKcal}</span></div>
                <div className={`text-[10px] mt-1 font-semibold ${isAboveTarget ? 'text-amber-400' : 'text-sky-400'}`}>
                  {isAboveTarget ? `+${s.diffVsTarget} kcal acima da meta` : `${Math.abs(s.diffVsTarget)} kcal abaixo da meta`}
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400 mb-1">Gasto Estimado</div>
                <div className="text-xl font-bold text-white">{s.totalBurn} <span className="text-xs font-normal text-slate-400">kcal</span></div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs text-slate-400 mb-1">Adesão da Dieta</div>
                <div className={`text-xl font-bold ${s.adherencePct >= 80 ? 'text-emerald-400' : s.adherencePct >= 50 ? 'text-amber-400' : 'text-slate-300'}`}>
                  {s.adherencePct}%
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Saldo: {s.balance >= 0 ? `+${s.balance}` : s.balance} kcal
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>Água ({waterPct}%)</span>
                    <Droplets className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <div className="text-xl font-bold text-white">
                    {waterIntakeMl} <span className="text-xs font-normal text-slate-400">/ {nutritionGoals.waterMl || 2250} ml</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1.5">
                    <div className="h-full bg-sky-500 transition-all" style={{ width: `${waterPct}%` }} />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" onClick={() => setWaterIntakeMl((w) => w + 250)} className="px-2 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-[10px] font-bold text-sky-300 transition">
                    +250 ml
                  </button>
                  <button type="button" onClick={() => setWaterIntakeMl((w) => w + 500)} className="px-2 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-[10px] font-bold text-sky-300 transition">
                    +500 ml
                  </button>
                  <button type="button" onClick={() => setWaterIntakeMl((w) => w + 750)} className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-[10px] font-bold text-sky-200 transition">
                    +750 ml
                  </button>
                  {waterIntakeMl > 0 && (
                    <button type="button" onClick={() => setWaterIntakeMl((w) => Math.max(0, w - 250))} className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10px] font-bold text-slate-400 transition" title="Remover 250 ml">
                      -250
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Adicionar Alimento à Refeição */}
            <form onSubmit={handleAddMeal} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="text-sm font-bold text-white">Adicionar Alimento</div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <select value={mealName} onChange={(e) => setMealName(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
                  {MEAL_NAMES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                <select value={selectedFoodId} onChange={(e) => setSelectedFoodId(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white sm:col-span-2">
                  {allFoods.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
                <input type="number" step="0.5" placeholder="Qtd" value={mealQty} onChange={(e) => setMealQty(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
                <select value={mealUnit} onChange={(e) => setMealUnit(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
                  {Object.entries(UNIT_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                </select>
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold">
                + Adicionar na refeição
              </button>
            </form>

            {/* Lista de Refeições do Dia (Agrupadas por Refeição) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-slate-800">
                <h2 className="text-sm font-bold text-white">Refeições Registradas ({s.dayMeals.length} itens)</h2>
              </div>
              {s.dayMeals.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">Nenhuma refeição registrada nesta data.</div>
              ) : (
                <div className="divide-y divide-slate-800/70">
                  {MEAL_NAMES.map((groupName) => {
                    const items = s.dayMeals.filter((m) => m.mealName === groupName);
                    if (items.length === 0) return null;
                    const groupTotals = items.reduce(
                      (acc, it) => ({
                        kcal: acc.kcal + (Number(it.kcal) || 0),
                        protein: acc.protein + (Number(it.protein) || 0),
                        carbs: acc.carbs + (Number(it.carbs) || 0),
                        fat: acc.fat + (Number(it.fat) || 0),
                        fiber: acc.fiber + (Number(it.fiber) || 0)
                      }),
                      { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
                    );
                    return (
                      <div key={groupName} className="p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-sm font-bold text-emerald-400">{groupName}</div>
                          <div className="text-[11px] font-semibold text-slate-300 bg-slate-950/70 border border-slate-800 px-2.5 py-1 rounded-lg">
                            {Math.round(groupTotals.kcal)} kcal • P: {groupTotals.protein.toFixed(1)}g • C: {groupTotals.carbs.toFixed(1)}g • G: {groupTotals.fat.toFixed(1)}g • Fib: {groupTotals.fiber.toFixed(1)}g
                          </div>
                        </div>
                        <div className="space-y-1.5 pl-2 border-l-2 border-slate-800">
                          {items.map((m) => (
                            <div key={m.id} className="flex items-center justify-between gap-3 py-1">
                              <div>
                                <div className="text-xs sm:text-sm font-semibold text-white">
                                  {m.foodName}{' '}
                                  <span className="text-xs font-normal text-slate-400">
                                    ({m.qty} {m.unitLabel} • ~{m.grams}g)
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {m.kcal} kcal • P: {m.protein}g • C: {m.carbs}g • G: {m.fat}g • Fib: {m.fiber}g
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteMeal(m.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                                title="Remover alimento"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // ==========================================
  // RENDER: AJUSTES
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
        <button type="button" onClick={exportJSON} className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-white text-sm font-semibold transition">
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Baixar Backup JSON</span>
        </button>
        <button type="button" onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/50 text-white text-sm font-semibold transition">
          <Upload className="w-4 h-4 text-sky-400" />
          <span>Importar Backup JSON</span>
        </button>
        <button type="button" onClick={resetToDefaultSplits} className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-white text-sm font-semibold transition">
          <RotateCcw className="w-4 h-4 text-amber-400" />
          <span>Restaurar Ficha</span>
        </button>
        <input ref={fileInputRef} type="file" accept=".json" onChange={importJSON} className="hidden" />
      </div>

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
    { id: 'nutrition', label: 'Nutrição', icon: Utensils },
    { id: 'settings', label: 'Ajustes', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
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

      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'workout' && renderWorkout()}
        {activeTab === 'cardio' && renderCardio()}
        {activeTab === 'nutrition' && renderNutrition()}
        {activeTab === 'settings' && renderSettings()}
      </main>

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
                  <iframe src={getYouTubeEmbedUrl(videoModal.videoUrl)} title={videoModal.name} className="w-full h-full" allowFullScreen />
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
                <button type="button" onClick={handleSaveVideoUrl} className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold">
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
              <input type="text" placeholder="Nome do exercício" value={newExName} onChange={(e) => setNewExName(e.target.value)} required className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Séries de trabalho" value={newExWorkingSets} onChange={(e) => setNewExWorkingSets(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
                <input type="text" placeholder="Reps (ex: 6-10)" value={newExReps} onChange={(e) => setNewExReps(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
              </div>
              <input type="text" placeholder="Link do vídeo (opcional)" value={newExVideo} onChange={(e) => setNewExVideo(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm">
              Adicionar Exercício
            </button>
          </form>
        </div>
      )}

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
                    dropReasonTag === tag ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700'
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
                    selectedMood === m.value ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-800/70 border-slate-700 text-slate-300'
                  }`}
                >
                  <span className="text-xl">{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              placeholder={moodModal.phase === 'before' ? 'Observação antes do treino (opcional)...' : 'Observação do treino (opcional)...'}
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

      {confirmExitModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-5 space-y-4">
            <h3 className="font-bold text-white text-base">Sair do treino?</h3>
            <p className="text-xs text-slate-400">
              Tem certeza que deseja sair? As séries preenchidas neste treino não serão salvas.
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirmExitModal(false)} className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700">
                Cancelar
              </button>
              <button type="button" onClick={exitActiveWorkout} className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white text-xs font-bold">
                Sim, sair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
