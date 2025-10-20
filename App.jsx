import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./index.css";

// ----------
// Emotion Journal — Vite + React + Tailwind demo
// ----------

const EMOTIONS = [
  {
    id: "joy",
    label: "Радость",
    color: "bg-yellow-100",
    tips: {
      short: "Зафиксируй хороший момент — мозгу это важно.",
      actions: [
        "Сделай один маленький шаг к цели, пока есть ресурс",
        "Запиши 3 благодарности",
        "Поделись радостью с близким"
      ],
      somatic: [
        "Мягкие покачивания корпусом 30–60 сек",
        "Глубокий вдох через нос на 4, выдох на 6"
      ]
    }
  },
  {
    id: "calm",
    label: "Спокойствие",
    color: "bg-emerald-100",
    tips: {
      short: "Сохранить и умножить: закрепи состояние в теле.",
      actions: [
        "Поставь таймер на 25 минут и сделай фокус‑задачу",
        "Проведи 5 минут без экрана",
        "Прогулка 10 минут"
      ],
      somatic: [
        "Квадратное дыхание 4–4–4–4",
        "Расслабление челюсти и языка"
      ]
    }
  },
  {
    id: "anxiety",
    label: "Тревога",
    color: "bg-sky-100",
    tips: {
      short: "Вернись в тело и в «здесь‑и‑сейчас».",
      actions: [
        "Сделай список: что под контролем / не под контролем",
        "Ограничь кофеин и новости на 2 часа",
        "Одна микро‑задача на 5 минут"
      ],
      somatic: [
        "Дыхание 4‑2‑6 (вдох‑пауза‑выдох) 2–3 минуты",
        "Надавливание: точка между бровями, 10–15 сек ×3"
      ]
    }
  },
  {
    id: "sad",
    label: "Грусть",
    color: "bg-indigo-100",
    tips: {
      short: "Грусть — про ценность утраченного. Дай ей место.",
      actions: [
        "Тёплый чай, плед, плейлист на 10 минут",
        "Напиши письмо «несказанное» (не отправлять)",
        "Светлая прогулка без телефона"
      ],
      somatic: [
        "Мягкая растяжка грудного отдела",
        "Дыхание через нос 4–6 минут в комфортном темпе"
      ]
    }
  },
  {
    id: "anger",
    label: "Злость",
    color: "bg-red-100",
    tips: {
      short: "Энергия границ. Переведи её в действие без вреда.",
      actions: [
        "Запиши: что нарушено? какая моя потребность?",
        "Холодная вода на запястья 30 сек",
        "5 энергичных приседаний / отжиманий"
      ],
      somatic: [
        "Сжатие‑разжатие кулаков 10×",
        "Выдох через рот со звуком «ха», 6–10 раз"
      ]
    }
  },
  {
    id: "shame",
    label: "Стыд",
    color: "bg-rose-100",
    tips: {
      short: "Стыд уменьшается при свете и принятии.",
      actions: [
        "Вопрос: «Что я пыталась защитить?»",
        "Найди безопасного человека и поделись фактом",
        "Нежность к себе: одна фраза поддержки"
      ],
      somatic: [
        "Поглаживание груди и плеч, 1–2 минуты",
        "Дыхание «4 вдох — 8 выдох»"
      ]
    }
  },
  {
    id: "guilt",
    label: "Вина",
    color: "bg-orange-100",
    tips: {
      short: "Если я виновата — исправляю; если нет — отпускаю.",
      actions: [
        "Определи 1 маленькое исправляющее действие",
        "Извинись, если нужно, коротко и по делу",
        "Запиши урок на будущее"
      ],
      somatic: [
        "Дыхание с акцентом на длинный выдох 5 минут",
        "Поза ребёнка (yoga) 60–90 сек"
      ]
    }
  },
  {
    id: "tired",
    label: "Усталость",
    color: "bg-stone-100",
    tips: {
      short: "Сначала ресурс, потом геройство.",
      actions: [
        "Вода + перекус, 10 минут горизонтали",
        "Поставь лимит на дела: 1 самое важное",
        "Отмени лишнее сегодня"
      ],
      somatic: [
        "Ножной насос: подъёмы на носки 20×",
        "Мягкая шейная разминка"
      ]
    }
  },
  {
    id: "inspire",
    label: "Воодушевление",
    color: "bg-violet-100",
    tips: {
      short: "Запакуй импульс в действие и заметку.",
      actions: [
        "Сделай 15‑минутный спринт",
        "Занеси идею в бэклог с датой",
        "Подготовь минимальный следующий шаг"
      ],
      somatic: [
        "3 глубоких вдоха «в боковые рёбра»",
        "Пружинка коленями 30 сек"
      ]
    }
  }
];

function formatDT(ts) {
  const d = new Date(ts);
  return d.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function downloadJSON(data, filename = "emotion-journal.json") {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Breathing circle component — box breathing 4-4-4-4
function BreathingCircle({ running }) {
  const [phase, setPhase] = useState("inhale");
  const [counter, setCounter] = useState(4);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      intervalRef.current = null;
      setPhase("inhale");
      setCounter(4);
      return;
    }
    intervalRef.current = window.setInterval(() => {
      setCounter((c) => {
        if (c > 1) return c - 1;
        setPhase((p) => {
          const order = ["inhale", "hold1", "exhale", "hold2"];
          const idx = order.indexOf(p);
          return order[(idx + 1) % order.length];
        });
        return 4;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [running]);

  const scale = phase === "inhale" ? 1.2 : phase === "exhale" ? 0.8 : 1;
  const label =
    phase === "inhale" ? "Вдох" :
    phase === "hold1"  ? "Задержка" :
    phase === "exhale" ? "Выдох" : "Пауза";

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.div
        animate={{ scale }}
        transition={{ duration: 1, ease: "easeInOut" }}
        className="w-28 h-28 rounded-full border flex items-center justify-center shadow-inner"
      >
        <span className="text-xl font-medium select-none">{counter}</span>
      </motion.div>
      <div className="text-sm text-stone-600">{label} · 4‑4‑4‑4</div>
    </div>
  );
}

const STORAGE_KEY = "emotion_journal_entries_v1";

function useLocalEntries() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setEntries(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {}
  }, [entries]);

  return { entries, setEntries };
}

export default function App() {
  const { entries, setEntries } = useLocalEntries();

  const [selected, setSelected] = useState(EMOTIONS[0].id);
  const [intensity, setIntensity] = useState(5);
  const [note, setNote] = useState("");
  const [breathRun, setBreathRun] = useState(false);
  const [query, setQuery] = useState("");

  const emotion = useMemo(() => EMOTIONS.find((e) => e.id === selected), [selected]);

  const filtered = useMemo(() => {
    if (!query) return entries;
    const q = query.toLowerCase();
    return entries.filter((e) => e.note.toLowerCase().includes(q));
  }, [entries, query]);

  function addEntry() {
    if (!note.trim()) return;
    const newE = {
      id: crypto.randomUUID(),
      dt: Date.now(),
      emotion: selected,
      intensity,
      note: note.trim()
    };
    setEntries([newE, ...entries]);
    setNote("");
  }

  function removeEntry(id) {
    setEntries(entries.filter((e) => e.id !== id));
  }

  function clearAll() {
    if (confirm("Удалить все записи? Это действие необратимо.")) {
      setEntries([]);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-stone-100 text-stone-900">
      <div className="max-w-5xl mx-auto p-6 md:p-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Дневник эмоций
            </h1>
            <p className="text-stone-600 mt-1">
              Выбирай эмоцию, отмечай интенсивность, пиши пару строк — и закрепляй состояние через маленькие действия.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => downloadJSON(entries)}
              className="px-3 py-2 rounded-xl bg-white shadow hover:shadow-md border text-sm"
            >
              Экспорт JSON
            </button>
            <button
              onClick={clearAll}
              className="px-3 py-2 rounded-xl bg-white shadow hover:shadow-md border text-sm"
            >
              Очистить всё
            </button>
          </div>
        </div>

        {/* Emotion chips */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {EMOTIONS.map((e) => (
            <button
              key={e.id}
              onClick={() => setSelected(e.id)}
              className={`group ${e.color} rounded-2xl px-4 py-3 text-sm font-medium border hover:shadow transition ${selected === e.id ? "ring-2 ring-stone-400" : ""}`}
            >
              <span>{e.label}</span>
            </button>
          ))}
        </div>

        {/* Selected panel */}
        <div className="mt-6 grid md:grid-cols-2 gap-6">
          <div className="bg-white border rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Подсказки для «{emotion.label}»</h2>
              <span className="text-xs text-stone-500">самопомощь · не медицина</span>
            </div>
            <p className="mt-2 text-stone-700">{emotion.tips.short}</p>

            <div className="mt-4">
              <div className="text-sm font-semibold">Шаги‑действия</div>
              <ul className="mt-2 list-disc list-inside space-y-1 text-sm text-stone-700">
                {emotion.tips.actions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4">
              <div className="text-sm font-semibold">Телесные опоры</div>
              <ul className="mt-2 list-disc list-inside space-y-1 text-sm text-stone-700">
                {emotion.tips.somatic.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Интенсивность: {intensity}/10</div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={intensity}
                  onChange={(e) => setIntensity(parseInt(e.target.value))}
                  className="w-48"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setBreathRun((s) => !s)}
                  className="px-3 py-2 rounded-xl bg-stone-900 text-white text-sm hover:bg-stone-800"
                >
                  {breathRun ? "Стоп дыхание" : "Дыхание 4‑4‑4‑4"}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {breathRun && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="mt-6 flex justify-center"
                >
                  <BreathingCircle running={breathRun} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bg-white border rounded-2xl p-5 shadow-sm">
            <div className="text-sm font-semibold">Запись</div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Что происходит? Где в теле? Какая потребность? Что поможет на 1 шаг?"
              className="mt-2 w-full h-40 resize-vertical rounded-xl border p-3 outline-none focus:ring-2 focus:ring-stone-300"
            />
            <div className="mt-3 flex items-center justify-between">
              <div className="text-xs text-stone-500">Локальное хранение · данные остаются в твоём браузере</div>
              <button
                onClick={addEntry}
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-sm hover:bg-stone-800"
              >
                Сохранить запись
              </button>
            </div>
          </div>
        </div>

        {/* History */}
        <div className="mt-8 bg-white border rounded-2xl p-5 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
            <h3 className="text-lg font-semibold">История</h3>
            <div className="flex items-center gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по заметкам..."
                className="px-3 py-2 rounded-xl border w-64"
              />
              <select
                className="px-3 py-2 rounded-xl border"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                {EMOTIONS.map((e) => (
                  <option key={e.id} value={e.id}>{e.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-3">
            {filtered.length === 0 && (
              <div className="text-sm text-stone-500">Записей пока нет</div>
            )}

            {filtered.map((e) => {
              const emo = EMOTIONS.find((x) => x.id === e.emotion);
              return (
                <div key={e.id} className={`rounded-2xl border ${emo.color} p-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="px-2 py-1 rounded-lg bg-white border">{emo.label}</span>
                      <span className="text-stone-600">инт. {e.intensity}/10</span>
                    </div>
                    <div className="text-xs text-stone-600">{formatDT(e.dt)}</div>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-stone-800">{e.note}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={() => removeEntry(e.id)}
                      className="px-3 py-1.5 rounded-lg bg-white border text-sm hover:shadow"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-10 text-center text-xs text-stone-500">
          Сделано в стиле вайбкодинга · локальное хранение · демо
        </div>
      </div>
    </div>
  );
}
