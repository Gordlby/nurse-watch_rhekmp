import React, { useState, useEffect } from "react";
import {
  Users,
  Bed,
  Pill,
  Home,
  ArrowLeft,
  Activity,
  Thermometer,
  Clock,
  Heart,
  Wind,
  Droplets,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  Check,
  X,
  AlertTriangle,
  Calendar,
  BellRing,
  PlayCircle,
} from "lucide-react";

// --- MOCK DATEN (Konstanten) ---
const ROOMS = [
  { id: "101", label: "Zimmer 101", floor: "1. Stock" },
  { id: "102", label: "Zimmer 102", floor: "1. Stock" },
  { id: "201", label: "Zimmer 201", floor: "2. Stock" },
];

const PATIENTS = [
  {
    id: "p1",
    name: "Müller, Hans",
    age: 82,
    room: "101",
    status: "Kritisch",
    vitals: {
      hr: { value: 104, trend: "up", status: "warning" },
      spo2: { value: 92, trend: "down", status: "warning" },
      bp: { sys: 150, dia: 95, status: "warning" },
      temp: { value: 38.5, trend: "up", status: "warning" },
    },
    history: {
      temp: [37.5, 37.8, 38.1, 38.5, 38.4, 38.5],
      hr: [95, 98, 102, 105, 103, 104],
    },
  },
  {
    id: "p2",
    name: "Schmidt, Helga",
    age: 74,
    room: "101",
    status: "Stabil",
    vitals: {
      hr: { value: 72, trend: "stable", status: "normal" },
      spo2: { value: 98, trend: "stable", status: "normal" },
      bp: { sys: 120, dia: 80, status: "normal" },
      temp: { value: 36.6, trend: "stable", status: "normal" },
    },
    history: {
      temp: [36.5, 36.6, 36.5, 36.7, 36.6, 36.6],
      hr: [70, 72, 71, 75, 73, 72],
    },
  },
  {
    id: "p3",
    name: "Weber, Franz",
    age: 65,
    room: "102",
    status: "Entlassung",
    vitals: {
      hr: { value: 68, trend: "stable", status: "normal" },
      spo2: { value: 99, trend: "stable", status: "normal" },
      bp: { sys: 125, dia: 82, status: "normal" },
      temp: { value: 36.5, trend: "stable", status: "normal" },
    },
    history: {
      temp: [36.5, 36.5, 36.4, 36.5, 36.5, 36.5],
      hr: [68, 69, 68, 67, 68, 68],
    },
  },
  {
    id: "p4",
    name: "Lange, Lisa",
    age: 45,
    room: "201",
    status: "Beobachtung",
    vitals: {
      hr: { value: 85, trend: "up", status: "normal" },
      spo2: { value: 96, trend: "stable", status: "normal" },
      bp: { sys: 110, dia: 70, status: "normal" },
      temp: { value: 37.1, trend: "up", status: "normal" },
    },
    history: {
      temp: [36.8, 36.9, 37.2, 37.4, 37.2, 37.1],
      hr: [80, 82, 85, 88, 86, 85],
    },
  },
];

const INITIAL_MEDS = [
  {
    id: "m1",
    name: "Aspirin",
    dosage: "100mg",
    patientId: "p1",
    time: "14:00",
    taken: false,
  },
  {
    id: "m2",
    name: "Insulin",
    dosage: "12 IE",
    patientId: "p1",
    time: "14:30",
    taken: false,
  },
  {
    id: "m3",
    name: "Bisoprolol",
    dosage: "2.5mg",
    patientId: "p2",
    time: "08:00",
    taken: true,
  },
  {
    id: "m4",
    name: "Ibuprofen",
    dosage: "400mg",
    patientId: "p4",
    time: "Bei Bedarf",
    taken: false,
  },
];

const getRoomById = (roomId) => ROOMS.find((r) => r.id === roomId);
const getPatientById = (patientId) => PATIENTS.find((p) => p.id === patientId);

// --- KOMPONENTEN ---

const TrendIcon = ({ direction, size = 16 }) => {
  if (direction === "up")
    return <TrendingUp size={size} className="text-red-400" />;
  if (direction === "down")
    return <TrendingDown size={size} className="text-blue-400" />;
  return <Minus size={size} className="text-gray-500" />;
};

const ECGGraph = () => (
  <div className="w-full h-12 bg-gray-900 rounded border border-gray-700 relative overflow-hidden flex items-center mb-2">
    <div
      className="absolute inset-0 opacity-20"
      style={{
        backgroundImage:
          "linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)",
        backgroundSize: "10px 10px",
      }}
    ></div>
    <svg
      className="w-full h-full"
      viewBox="0 0 200 50"
      preserveAspectRatio="none"
    >
      <path
        d="M0,25 L20,25 L25,10 L30,40 L35,25 L45,25 L50,15 L55,25 L80,25 L85,10 L90,40 L95,25 L105,25 L110,15 L115,25 L140,25 L145,10 L150,40 L155,25 L165,25 L170,15 L175,25 L200,25"
        fill="none"
        stroke="#4ade80"
        strokeWidth="2"
        className="animate-pulse"
      />
    </svg>
  </div>
);

const SimpleChart = ({ data, color = "stroke-blue-400", label, unit }) => {
  const min = Math.min(...data) - 0.5;
  const max = Math.max(...data) + 0.5;
  const range = max - min;

  const points = data
    .map((val, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 100 - ((val - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="bg-gray-800 p-3 rounded-2xl mb-2">
      <div className="flex justify-between text-xs text-gray-400 mb-2">
        <span>{label} (24h)</span>
        <span className="text-white font-bold">
          {data[data.length - 1]} {unit}
        </span>
      </div>
      <div className="h-16 w-full relative">
        <svg
          className="w-full h-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <line
            x1="0"
            y1="25"
            x2="100"
            y2="25"
            stroke="#333"
            strokeWidth="0.5"
          />
          <line
            x1="0"
            y1="50"
            x2="100"
            y2="50"
            stroke="#333"
            strokeWidth="0.5"
          />
          <line
            x1="0"
            y1="75"
            x2="100"
            y2="75"
            stroke="#333"
            strokeWidth="0.5"
          />
          <polyline
            points={points}
            fill="none"
            className={`${color}`}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex justify-between text-[10px] text-gray-500 mt-1">
        <span>Gestern</span>
        <span>Jetzt</span>
      </div>
    </div>
  );
};

export default function NurseWatchApp() {
  const [history, setHistory] = useState([{ view: "HOME", context: {} }]);
  const [meds, setMeds] = useState(INITIAL_MEDS);
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );

  // --- NEUER STATE FÜR NOTFÄLLE ---
  const [emergency, setEmergency] = useState(null); // Wenn null, alles normal. Wenn gesetzt, Notfall-Overlay.
  const [blinkState, setBlinkState] = useState(false); // Für den Blink-Effekt

  // Blinking Effect Loop
  useEffect(() => {
    let interval;
    if (emergency) {
      interval = setInterval(() => {
        setBlinkState((prev) => !prev);
      }, 600); // Blinkt alle 600ms
    } else {
      setBlinkState(false);
    }
    return () => clearInterval(interval);
  }, [emergency]);

  // Clock Tick
  useEffect(() => {
    const timer = setInterval(
      () =>
        setCurrentTime(
          new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        ),
      1000
    );
    return () => clearInterval(timer);
  }, []);

  const getPatientsByRoom = (roomId) =>
    PATIENTS.filter((p) => p.room === roomId);
  const getMedsByRoom = (roomId) => {
    const patientIds = getPatientsByRoom(roomId).map((p) => p.id);
    return meds.filter((m) => patientIds.includes(m.patientId));
  };
  const getMedsByPatient = (patientId) =>
    meds.filter((m) => m.patientId === patientId);

  const confirmMedication = (medId) => {
    setMeds((prevMeds) =>
      prevMeds.map((m) => (m.id === medId ? { ...m, taken: true } : m))
    );
    goBack();
  };

  // --- NOTFALL FUNKTIONEN ---
  const triggerEmergency = () => {
    setEmergency({
      title: "HERZALARM",
      subtitle: "Zimmer 101",
      patient: "Müller, Hans",
      info: "Kein Puls / Asystolie",
    });
  };

  const acknowledgeEmergency = () => {
    setEmergency(null); // Notfall beenden
  };

  const { view, context } = history[history.length - 1];
  const navigateTo = (newView, newContext = {}) =>
    setHistory((prev) => [
      ...prev,
      { view: newView, context: { ...context, ...newContext } },
    ]);
  const goBack = () =>
    history.length > 1 && setHistory((prev) => prev.slice(0, -1));
  const goHome = () => setHistory([{ view: "HOME", context: {} }]);

  const ListButton = ({
    icon: Icon,
    label,
    subLabel,
    onClick,
    color = "bg-gray-800",
  }) => (
    <button
      onClick={onClick}
      className={`w-full ${color} mb-2 p-3 rounded-2xl flex items-center gap-3 active:scale-95 transition-transform text-left`}
    >
      <div className="bg-white/10 p-2 rounded-full">
        <Icon size={18} className="text-blue-300" />
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="font-bold text-sm truncate text-white">{label}</div>
        {subLabel && (
          <div className="text-xs text-gray-400 truncate">{subLabel}</div>
        )}
      </div>
    </button>
  );

  const MenuGrid = ({ items }) => (
    <div className="grid grid-cols-2 gap-2 mt-2">
      {items.map((item, idx) => (
        <button
          key={idx}
          onClick={item.onClick}
          className="bg-gray-800 aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 active:bg-gray-700 transition-colors p-1"
        >
          <item.icon size={24} className={item.color || "text-blue-400"} />
          <span className="text-xs font-medium text-center leading-tight text-white">
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );

  const renderContent = () => {
    switch (view) {
      case "HOME":
        return (
          <div className="pt-2 pb-12">
            <h2 className="text-center text-blue-300 text-sm font-bold mb-2">
              Stationsübersicht
            </h2>

            {/* HIER JETZT LISTE STATT GRID */}
            <ListButton
              icon={Users}
              label="Patienten"
              subLabel="Alle Patienten anzeigen"
              onClick={() => navigateTo("PATIENT_LIST", { filter: "ALL" })}
            />

            <ListButton
              icon={Bed}
              label="Zimmer"
              subLabel="Übersicht aller Zimmer"
              onClick={() => navigateTo("ROOM_LIST")}
            />

            <ListButton
              icon={Pill}
              label="Medikamente"
              subLabel="To-Do Liste Medikation"
              onClick={() => navigateTo("MED_LIST", { filter: "ALL" })}
            />
          </div>
        );
      case "ROOM_LIST":
        return (
          <div className="pb-12 pt-2">
            <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">
              Wähle Zimmer
            </h2>
            {ROOMS.map((room) => (
              <ListButton
                key={room.id}
                icon={Bed}
                label={room.label}
                subLabel={`${getPatientsByRoom(room.id).length} Patienten`}
                onClick={() => navigateTo("ROOM_DETAIL", { roomId: room.id })}
              />
            ))}
          </div>
        );
      case "ROOM_DETAIL":
        const room = getRoomById(context.roomId);
        return (
          <div className="pt-2">
            <h2 className="text-center text-white font-bold text-lg mb-0">
              {room.label}
            </h2>
            <p className="text-center text-gray-400 text-xs mb-3">
              {room.floor}
            </p>
            <MenuGrid
              items={[
                {
                  label: "Patienten",
                  icon: Users,
                  onClick: () =>
                    navigateTo("PATIENT_LIST", {
                      filter: "ROOM",
                      roomId: room.id,
                    }),
                },
                {
                  label: "Medikation",
                  icon: Pill,
                  onClick: () =>
                    navigateTo("MED_LIST", { filter: "ROOM", roomId: room.id }),
                },
                {
                  label: "Vitalwerte",
                  icon: Activity,
                  onClick: () =>
                    navigateTo("ROOM_VITALS_OVERVIEW", { roomId: room.id }),
                },
                {
                  label: "Info",
                  icon: AlertCircle,
                  onClick: () => alert("Reinigung angefordert"),
                },
              ]}
            />
          </div>
        );
      case "ROOM_VITALS_OVERVIEW":
        const roomPatients = getPatientsByRoom(context.roomId);
        return (
          <div className="pb-12 pt-2">
            <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">
              Monitor Zimmer {context.roomId}
            </h2>
            {roomPatients.map((p) => (
              <div
                key={p.id}
                onClick={() =>
                  navigateTo("PATIENT_VITALS", { patientId: p.id })
                }
                className={`bg-gray-800 mb-2 p-3 rounded-2xl border-l-4 ${
                  p.vitals.hr.status === "warning"
                    ? "border-red-500"
                    : "border-green-500"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-white text-sm">{p.name}</span>
                  <Activity
                    size={14}
                    className={
                      p.vitals.hr.status === "warning"
                        ? "text-red-400 animate-pulse"
                        : "text-green-400"
                    }
                  />
                </div>
                <div className="flex gap-3 text-xs text-gray-300">
                  <div className="flex items-center gap-1">
                    <Heart size={10} /> {p.vitals.hr.value}
                  </div>
                  <div className="flex items-center gap-1">
                    <Wind size={10} /> {p.vitals.spo2.value}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      case "PATIENT_LIST":
        const patientsToShow =
          context.filter === "ROOM"
            ? getPatientsByRoom(context.roomId)
            : PATIENTS;
        return (
          <div className="pb-12 pt-2">
            <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">
              {context.filter === "ROOM"
                ? `Patienten ${context.roomId}`
                : "Alle Patienten"}
            </h2>
            {patientsToShow.map((p) => (
              <ListButton
                key={p.id}
                icon={Users}
                label={p.name}
                subLabel={`Zimmer ${p.room} • ${p.status}`}
                onClick={() =>
                  navigateTo("PATIENT_DETAIL", { patientId: p.id })
                }
              />
            ))}
          </div>
        );
      case "PATIENT_DETAIL":
        const p = getPatientById(context.patientId);
        return (
          <div className="pt-1">
            <div className="text-center mb-2">
              <h2 className="text-white font-bold text-md leading-tight">
                {p.name}
              </h2>
              <div className="flex justify-center gap-2 text-xs text-gray-400 mt-1">
                <span className="bg-gray-800 px-2 py-0.5 rounded">
                  Al: {p.age}
                </span>
                <span
                  className={`px-2 py-0.5 rounded ${
                    p.status === "Kritisch"
                      ? "bg-red-900 text-red-200"
                      : "bg-green-900 text-green-200"
                  }`}
                >
                  {p.status}
                </span>
              </div>
            </div>
            <MenuGrid
              items={[
                {
                  label: "Zum Zimmer",
                  icon: Bed,
                  onClick: () => navigateTo("ROOM_DETAIL", { roomId: p.room }),
                },
                {
                  label: "Medikation",
                  icon: Pill,
                  onClick: () =>
                    navigateTo("MED_LIST", {
                      filter: "PATIENT",
                      patientId: p.id,
                    }),
                },
                {
                  label: "Monitor",
                  icon: Activity,
                  onClick: () =>
                    navigateTo("PATIENT_VITALS", { patientId: p.id }),
                },
                {
                  label: "Kurve",
                  icon: Thermometer,
                  onClick: () =>
                    navigateTo("PATIENT_HISTORY", { patientId: p.id }),
                },
              ]}
            />
          </div>
        );
      case "PATIENT_VITALS":
        const pv = getPatientById(context.patientId);
        const v = pv.vitals;
        return (
          <div className="pt-1 pb-16">
            <h2 className="text-center text-white font-bold text-sm mb-2">
              {pv.name}
            </h2>
            <div className="mb-3">
              <div className="flex justify-between items-end px-1 mb-1">
                <span className="text-xs text-gray-400 uppercase">
                  EKG (II)
                </span>
                <span
                  className={`text-xl font-bold ${
                    v.hr.status === "warning"
                      ? "text-red-400"
                      : "text-green-400"
                  }`}
                >
                  {v.hr.value}{" "}
                  <span className="text-xs font-normal text-gray-400">bpm</span>
                </span>
              </div>
              <ECGGraph />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-gray-800 p-3 rounded-2xl">
                <div className="flex justify-between items-start mb-1">
                  <Wind size={16} className="text-blue-400" />
                  <TrendIcon direction={v.spo2.trend} />
                </div>
                <div className="text-2xl font-bold text-white">
                  {v.spo2.value}
                  <span className="text-sm text-gray-400 font-normal">%</span>
                </div>
              </div>
              <div className="bg-gray-800 p-3 rounded-2xl">
                <div className="flex justify-between items-start mb-1">
                  <Droplets size={16} className="text-pink-400" />
                  <span className="text-xs text-gray-500">mmHg</span>
                </div>
                <div className="text-lg font-bold text-white leading-none mt-1">
                  {v.bp.sys}
                </div>
                <div className="text-sm text-gray-400 leading-none">
                  / {v.bp.dia}
                </div>
              </div>
            </div>
          </div>
        );
      case "PATIENT_HISTORY":
        const ph = getPatientById(context.patientId);
        return (
          <div className="pt-1 pb-16">
            <h2 className="text-center text-white font-bold text-sm mb-2">
              {ph.name}
            </h2>
            <div className="text-center text-xs text-gray-400 mb-3">
              Verlauf letzte 24 Stunden
            </div>
            <SimpleChart
              label="Temperatur"
              data={ph.history.temp}
              unit="°C"
              color={
                ph.vitals.temp.status === "warning"
                  ? "stroke-red-400"
                  : "stroke-green-400"
              }
            />
            <SimpleChart
              label="Herzfrequenz"
              data={ph.history.hr}
              unit="bpm"
              color={
                ph.vitals.hr.status === "warning"
                  ? "stroke-red-400"
                  : "stroke-blue-400"
              }
            />
          </div>
        );

      case "MED_CONFIRM":
        const medToConfirm = meds.find((m) => m.id === context.medId);
        const patientForMed = getPatientById(medToConfirm.patientId);
        return (
          <div className="pt-2 flex flex-col h-full pb-24">
            <div className="bg-yellow-500/10 border border-yellow-500/50 p-3 rounded-xl mb-4 flex gap-3 items-center mx-4">
              <AlertTriangle className="text-yellow-500 shrink-0" size={24} />
              <span className="text-yellow-100 text-xs font-bold leading-tight">
                Medikation verabreichen?
              </span>
            </div>
            <div className="flex-1 px-4 text-center">
              <h3 className="text-gray-400 text-xs uppercase mb-1">Patient</h3>
              <p className="text-white font-bold text-lg mb-4">
                {patientForMed.name}
              </p>
              <h3 className="text-gray-400 text-xs uppercase mb-1">
                Medikament & Dosis
              </h3>
              <div className="bg-gray-800 p-4 rounded-2xl border border-gray-700">
                <div className="text-blue-300 font-bold text-xl">
                  {medToConfirm.name}
                </div>
                <div className="text-white text-3xl font-bold my-1">
                  {medToConfirm.dosage}
                </div>
                <div className="text-gray-400 text-xs">{medToConfirm.time}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 px-4 mt-8 pb-4">
              <button
                onClick={goBack}
                className="bg-gray-800 text-gray-300 p-4 rounded-xl font-bold flex flex-col items-center justify-center gap-1 active:bg-gray-700"
              >
                <X size={24} />
                <span>Abbruch</span>
              </button>
              <button
                onClick={() => confirmMedication(medToConfirm.id)}
                className="bg-green-600 text-white p-4 rounded-xl font-bold flex flex-col items-center justify-center gap-1 active:bg-green-700 shadow-lg shadow-green-900/50"
              >
                <Check size={24} />
                <span>Geben</span>
              </button>
            </div>
          </div>
        );

      case "MED_LIST":
        let medsToShow =
          context.filter === "ROOM"
            ? getMedsByRoom(context.roomId)
            : context.filter === "PATIENT"
            ? getMedsByPatient(context.patientId)
            : meds;
        let listTitle =
          context.filter === "ROOM"
            ? `Meds Zimmer ${context.roomId}`
            : context.filter === "PATIENT"
            ? "Verordnung"
            : "Alle Medikamente";
        medsToShow.sort((a, b) => (a.taken === b.taken ? 0 : a.taken ? 1 : -1));

        return (
          <div className="pb-12 pt-2">
            <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">
              {listTitle}
            </h2>
            {medsToShow.map((m) => (
              <div
                key={m.id}
                onClick={() =>
                  !m.taken && navigateTo("MED_CONFIRM", { medId: m.id })
                }
                className={`mb-2 p-3 rounded-2xl flex items-center justify-between transition-all ${
                  m.taken
                    ? "bg-gray-900 opacity-60"
                    : "bg-gray-800 active:scale-95"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-full ${
                      m.taken
                        ? "bg-gray-800 text-gray-600"
                        : "bg-blue-500/20 text-blue-300"
                    }`}
                  >
                    <Pill size={16} />
                  </div>
                  <div>
                    <div
                      className={`font-bold text-sm ${
                        m.taken ? "text-gray-500 line-through" : "text-white"
                      }`}
                    >
                      {m.name}{" "}
                      <span className="text-blue-300 ml-1">{m.dosage}</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {context.filter === "PATIENT"
                        ? m.time
                        : getPatientById(m.patientId).name}
                    </div>
                  </div>
                </div>
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    m.taken
                      ? "bg-green-600 border-green-600"
                      : "border-gray-600"
                  }`}
                >
                  {m.taken && <Check size={14} className="text-white" />}
                </div>
              </div>
            ))}
            {context.filter === "PATIENT" && (
              <button
                onClick={() =>
                  navigateTo("PATIENT_DETAIL", { patientId: context.patientId })
                }
                className="w-full mt-4 py-2 text-xs text-blue-400 border border-blue-900 rounded-xl"
              >
                Zurück
              </button>
            )}
          </div>
        );
      default:
        return <div>Error</div>;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4 font-sans">
      <div className="mb-6 max-w-md text-center">
        <h1 className="text-2xl font-bold text-gray-800">
          NurseWatch UX Prototyp
        </h1>
        <p className="text-gray-600 text-sm mt-2">
          Interaktiver Modus mit externer Alarmierung.
        </p>
      </div>

      <div className="relative w-[320px] h-[400px] bg-gray-900 rounded-[3rem] shadow-2xl border-[12px] border-gray-800 overflow-hidden ring-4 ring-gray-300/50">
        <div className="absolute right-0 top-16 -translate-y-1/2 translate-x-[12px] w-[6px] h-20 bg-gray-600 rounded-r-md"></div>
        <div className="w-full h-full bg-black text-white relative overflow-hidden flex flex-col">
          <div className="h-10 flex justify-center items-end pb-1 shrink-0 z-10 bg-gradient-to-b from-black/80 to-transparent absolute top-0 w-full pointer-events-none">
            <div className="flex items-center gap-1 text-xs font-medium text-gray-400">
              <Clock size={10} />
              <span>{currentTime}</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar pt-10 px-6 pb-16 scroll-smooth">
            {renderContent()}
          </div>

          <div className="absolute bottom-0 w-full h-20 bg-gradient-to-t from-black via-black/90 to-transparent flex justify-between items-end px-8 pb-5 pointer-events-auto">
            <button
              onClick={goBack}
              disabled={history.length <= 1}
              className={`p-3 rounded-2xl transition-all ${
                history.length <= 1
                  ? "opacity-30"
                  : "bg-gray-800 active:bg-blue-600 text-white shadow-lg"
              }`}
            >
              <ArrowLeft size={20} />
            </button>
            <button
              onClick={goHome}
              className={`p-3 rounded-2xl transition-all ${
                view === "HOME"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-300 active:bg-blue-600 active:text-white shadow-lg"
              }`}
            >
              <Home size={20} />
            </button>
          </div>

          {/* --- NEUES NOTFALL OVERLAY --- */}
          {emergency && (
            <div
              className={`absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center transition-colors duration-200 ${
                blinkState ? "bg-red-600" : "bg-black"
              }`}
            >
              <div className="bg-white rounded-full p-4 mb-4 animate-bounce">
                <BellRing size={48} className="text-red-600" />
              </div>
              <h1 className="text-3xl font-black text-white mb-1 uppercase tracking-tighter leading-none">
                {emergency.title}
              </h1>
              <div className="text-xl font-bold text-white mb-1">
                {emergency.subtitle}
              </div>
              <div className="text-lg text-white/90 mb-2">
                {emergency.patient}
              </div>
              <div className="bg-black/20 px-3 py-1 rounded mb-6 text-sm font-medium">
                {emergency.info}
              </div>

              <button
                onClick={acknowledgeEmergency}
                className="bg-white text-red-600 w-full py-4 rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-transform flex items-center justify-center gap-2"
              >
                <Check size={24} strokeWidth={3} />
                <span>ÜBERNEHME</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* --- NEU: EXTERNE SIMULATIONS-KONSOLE --- */}
      <div className="mt-10 p-6 bg-white rounded-3xl shadow-xl border border-gray-200 max-w-sm w-full">
        <h3 className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-4 text-center">
          Leitstand / Simulation
        </h3>
        <button
          onClick={triggerEmergency}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95"
        >
          <AlertCircle size={20} />
          <span>HERZALARM SIMULIEREN</span>
        </button>
        <p className="text-xs text-gray-400 text-center mt-3">
          Drücke hier, um einen externen Server-Push zu simulieren.
        </p>
      </div>

      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
    </div>
  );
}
