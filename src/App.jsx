//import { useState } from 'react'
//import reactLogo from './assets/react.svg'
//import viteLogo from '/vite.svg'
//import './App.css'

/* function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
 */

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
  Minus
} from 'lucide-react';

// --- MOCK DATEN MIT VITALWERTEN ---
const ROOMS = [
  { id: '101', label: 'Zimmer 101', floor: '1. Stock' },
  { id: '102', label: 'Zimmer 102', floor: '1. Stock' },
  { id: '201', label: 'Zimmer 201', floor: '2. Stock' },
];

const PATIENTS = [
  { 
    id: 'p1', 
    name: 'Müller, Hans', 
    age: 82, 
    room: '101', 
    status: 'Kritisch',
    vitals: {
      hr: { value: 104, trend: 'up', status: 'warning' }, // Tachykardie
      spo2: { value: 92, trend: 'down', status: 'warning' },
      bp: { sys: 150, dia: 95, status: 'warning' },
      temp: { value: 38.5, trend: 'up', status: 'warning' }
    }
  },
  { 
    id: 'p2', 
    name: 'Schmidt, Helga', 
    age: 74, 
    room: '101', 
    status: 'Stabil',
    vitals: {
      hr: { value: 72, trend: 'stable', status: 'normal' },
      spo2: { value: 98, trend: 'stable', status: 'normal' },
      bp: { sys: 120, dia: 80, status: 'normal' },
      temp: { value: 36.6, trend: 'stable', status: 'normal' }
    }
  },
  { 
    id: 'p3', 
    name: 'Weber, Franz', 
    age: 65, 
    room: '102', 
    status: 'Entlassung',
    vitals: {
      hr: { value: 68, trend: 'stable', status: 'normal' },
      spo2: { value: 99, trend: 'stable', status: 'normal' },
      bp: { sys: 125, dia: 82, status: 'normal' },
      temp: { value: 36.5, trend: 'stable', status: 'normal' }
    }
  },
  { 
    id: 'p4', 
    name: 'Lange, Lisa', 
    age: 45, 
    room: '201', 
    status: 'Beobachtung',
    vitals: {
      hr: { value: 85, trend: 'up', status: 'normal' },
      spo2: { value: 96, trend: 'stable', status: 'normal' },
      bp: { sys: 110, dia: 70, status: 'normal' },
      temp: { value: 37.1, trend: 'up', status: 'normal' }
    }
  },
];

const MEDS = [
  { id: 'm1', name: 'Aspirin', patientId: 'p1', time: '14:00' },
  { id: 'm2', name: 'Insulin', patientId: 'p1', time: '14:30' },
  { id: 'm3', name: 'Bisoprolol', patientId: 'p2', time: '08:00' },
  { id: 'm4', name: 'Ibuprofen', patientId: 'p4', time: 'Bei Bedarf' },
];

// --- HILFSFUNKTIONEN ---
const getPatientsByRoom = (roomId) => PATIENTS.filter(p => p.room === roomId);
const getMedsByRoom = (roomId) => {
  const patientIds = getPatientsByRoom(roomId).map(p => p.id);
  return MEDS.filter(m => patientIds.includes(m.patientId));
};
const getMedsByPatient = (patientId) => MEDS.filter(m => m.patientId === patientId);
const getRoomById = (roomId) => ROOMS.find(r => r.id === roomId);
const getPatientById = (patientId) => PATIENTS.find(p => p.id === patientId);

// --- VISUALIZATION COMPONENTS ---

const TrendIcon = ({ direction, size = 16 }) => {
  if (direction === 'up') return <TrendingUp size={size} className="text-red-400" />;
  if (direction === 'down') return <TrendingDown size={size} className="text-blue-400" />;
  return <Minus size={size} className="text-gray-500" />;
};

// Simulierter EKG Graph
const ECGGraph = () => (
  <div className="w-full h-12 bg-gray-900 rounded border border-gray-700 relative overflow-hidden flex items-center mb-2">
    {/* Raster */}
    <div className="absolute inset-0 opacity-20" style={{ 
      backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)',
      backgroundSize: '10px 10px'
    }}></div>
    {/* Die Linie - SVG Path simulation */}
    <svg className="w-full h-full" viewBox="0 0 200 50" preserveAspectRatio="none">
      <path 
        d="M0,25 L20,25 L25,10 L30,40 L35,25 L45,25 L50,15 L55,25 L80,25 L85,10 L90,40 L95,25 L105,25 L110,15 L115,25 L140,25 L145,10 L150,40 L155,25 L165,25 L170,15 L175,25 L200,25" 
        fill="none" 
        stroke="#4ade80" 
        strokeWidth="2"
        className="animate-pulse" // Simple animation for UX feel
      />
    </svg>
  </div>
);

// --- APP KOMPONENTE ---
function App() {
  const [history, setHistory] = useState([{ view: 'HOME', context: {} }]);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentState = history[history.length - 1];
  const { view, context } = currentState;

  const navigateTo = (newView, newContext = {}) => {
    setHistory(prev => [...prev, { view: newView, context: { ...context, ...newContext } }]);
  };

  const goBack = () => {
    if (history.length > 1) {
      setHistory(prev => prev.slice(0, -1));
    }
  };

  const goHome = () => {
    setHistory([{ view: 'HOME', context: {} }]);
  };

  // --- RENDERING HELPER ---

  const ListButton = ({ icon: Icon, label, subLabel, onClick, color = "bg-gray-800" }) => (
    <button 
      onClick={onClick}
      className={`w-full ${color} mb-2 p-3 rounded-2xl flex items-center gap-3 active:scale-95 transition-transform text-left`}
    >
      <div className="bg-white/10 p-2 rounded-full">
        <Icon size={18} className="text-blue-300" />
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="font-bold text-sm truncate text-white">{label}</div>
        {subLabel && <div className="text-xs text-gray-400 truncate">{subLabel}</div>}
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
          <span className="text-xs font-medium text-center leading-tight text-white">{item.label}</span>
        </button>
      ))}
    </div>
  );

  // --- SCREENS ---

  const renderContent = () => {
    switch (view) {
      case 'HOME':
        return (
          <div className="pt-2">
            <h2 className="text-center text-blue-300 text-sm font-bold mb-1">Stationsübersicht</h2>
            <MenuGrid items={[
              { label: 'Patienten', icon: Users, onClick: () => navigateTo('PATIENT_LIST', { filter: 'ALL' }) },
              { label: 'Zimmer', icon: Bed, onClick: () => navigateTo('ROOM_LIST') },
              { label: 'Medis', icon: Pill, onClick: () => navigateTo('MED_LIST', { filter: 'ALL' }) },
              { label: 'Notfall', icon: AlertCircle, color: 'text-red-500', onClick: () => alert('Notruf ausgelöst') },
            ]} />
          </div>
        );

      case 'ROOM_LIST':
        return (
          <div className="pb-12 pt-2">
            <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">Wähle Zimmer</h2>
            {ROOMS.map(room => (
              <ListButton 
                key={room.id}
                icon={Bed}
                label={room.label}
                subLabel={`${getPatientsByRoom(room.id).length} Patienten`}
                onClick={() => navigateTo('ROOM_DETAIL', { roomId: room.id })}
              />
            ))}
          </div>
        );

      case 'ROOM_DETAIL':
        const room = getRoomById(context.roomId);
        return (
          <div className="pt-2">
            <h2 className="text-center text-white font-bold text-lg mb-0">{room.label}</h2>
            <p className="text-center text-gray-400 text-xs mb-3">{room.floor}</p>
            <MenuGrid items={[
              { label: 'Patienten', icon: Users, onClick: () => navigateTo('PATIENT_LIST', { filter: 'ROOM', roomId: room.id }) },
              { label: 'Medikation', icon: Pill, onClick: () => navigateTo('MED_LIST', { filter: 'ROOM', roomId: room.id }) },
              { label: 'Vitalwerte', icon: Activity, onClick: () => navigateTo('ROOM_VITALS_OVERVIEW', { roomId: room.id }) },
              { label: 'Info', icon: AlertCircle, onClick: () => alert('Reinigung angefordert') },
            ]} />
          </div>
        );

      case 'ROOM_VITALS_OVERVIEW':
        // Neue Ansicht: Übersicht aller kritischen Patienten im Zimmer
        const roomPatients = getPatientsByRoom(context.roomId);
        return (
          <div className="pb-12 pt-2">
             <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">Monitor Zimmer {context.roomId}</h2>
             {roomPatients.map(p => (
               <div key={p.id} onClick={() => navigateTo('PATIENT_VITALS', { patientId: p.id })}
                    className={`bg-gray-800 mb-2 p-3 rounded-2xl border-l-4 ${p.vitals.hr.status === 'warning' ? 'border-red-500' : 'border-green-500'}`}>
                 <div className="flex justify-between items-center mb-1">
                   <span className="font-bold text-white text-sm">{p.name}</span>
                   <Activity size={14} className={p.vitals.hr.status === 'warning' ? 'text-red-400 animate-pulse' : 'text-green-400'} />
                 </div>
                 <div className="flex gap-3 text-xs text-gray-300">
                   <div className="flex items-center gap-1"><Heart size={10}/> {p.vitals.hr.value}</div>
                   <div className="flex items-center gap-1"><Wind size={10}/> {p.vitals.spo2.value}%</div>
                   <div className="flex items-center gap-1"><Thermometer size={10}/> {p.vitals.temp.value}°</div>
                 </div>
               </div>
             ))}
          </div>
        );

      case 'PATIENT_LIST':
        const patientsToShow = context.filter === 'ROOM' ? getPatientsByRoom(context.roomId) : PATIENTS;
        return (
          <div className="pb-12 pt-2">
            <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">
              {context.filter === 'ROOM' ? `Patienten ${context.roomId}` : 'Alle Patienten'}
            </h2>
            {patientsToShow.map(p => (
              <ListButton 
                key={p.id}
                icon={Users}
                label={p.name}
                subLabel={`Zimmer ${p.room} • ${p.status}`}
                onClick={() => navigateTo('PATIENT_DETAIL', { patientId: p.id })}
              />
            ))}
          </div>
        );

      case 'PATIENT_DETAIL':
        const p = getPatientById(context.patientId);
        return (
          <div className="pt-1">
            <div className="text-center mb-2">
              <h2 className="text-white font-bold text-md leading-tight">{p.name}</h2>
              <div className="flex justify-center gap-2 text-xs text-gray-400 mt-1">
                <span className="bg-gray-800 px-2 py-0.5 rounded">Al: {p.age}</span>
                <span className={`px-2 py-0.5 rounded ${p.status === 'Kritisch' ? 'bg-red-900 text-red-200' : 'bg-green-900 text-green-200'}`}>
                  {p.status}
                </span>
              </div>
            </div>
            <MenuGrid items={[
              { label: 'Zum Zimmer', icon: Bed, onClick: () => navigateTo('ROOM_DETAIL', { roomId: p.room }) },
              { label: 'Medikation', icon: Pill, onClick: () => navigateTo('MED_LIST', { filter: 'PATIENT', patientId: p.id }) },
              // Hier gehts jetzt zu den echten Vitalwerten
              { label: 'Monitor', icon: Activity, onClick: () => navigateTo('PATIENT_VITALS', { patientId: p.id }) },
              { label: 'Kurve', icon: Thermometer, onClick: () => navigateTo('PATIENT_VITALS', { patientId: p.id }) },
            ]} />
          </div>
        );

      case 'PATIENT_VITALS':
        const pv = getPatientById(context.patientId);
        const v = pv.vitals;
        
        return (
          <div className="pt-1 pb-16">
            <h2 className="text-center text-white font-bold text-sm mb-2">{pv.name}</h2>
            
            {/* EKG Section */}
            <div className="mb-3">
              <div className="flex justify-between items-end px-1 mb-1">
                <span className="text-xs text-gray-400 uppercase">EKG (II)</span>
                <span className={`text-xl font-bold ${v.hr.status === 'warning' ? 'text-red-400' : 'text-green-400'}`}>
                   {v.hr.value} <span className="text-xs font-normal text-gray-400">bpm</span>
                </span>
              </div>
              <ECGGraph />
            </div>

            {/* Grid for other vitals */}
            <div className="grid grid-cols-2 gap-2">
              {/* SPO2 */}
              <div className="bg-gray-800 p-3 rounded-2xl">
                <div className="flex justify-between items-start mb-1">
                  <Wind size={16} className="text-blue-400"/>
                  <TrendIcon direction={v.spo2.trend} />
                </div>
                <div className="text-2xl font-bold text-white">{v.spo2.value}<span className="text-sm text-gray-400 font-normal">%</span></div>
                <div className="text-xs text-gray-500">SpO2</div>
              </div>

              {/* BP */}
              <div className="bg-gray-800 p-3 rounded-2xl">
                 <div className="flex justify-between items-start mb-1">
                  <Droplets size={16} className="text-pink-400"/>
                  <span className="text-xs text-gray-500">mmHg</span>
                </div>
                <div className="text-lg font-bold text-white leading-none mt-1">{v.bp.sys}</div>
                <div className="text-sm text-gray-400 leading-none">/ {v.bp.dia}</div>
              </div>

               {/* Temp */}
               <div className="bg-gray-800 p-3 rounded-2xl col-span-2 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${v.temp.status === 'warning' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                      <Thermometer size={18} />
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">Temp</div>
                      <div className="text-xl font-bold text-white">{v.temp.value}°C</div>
                    </div>
                 </div>
                 <TrendIcon direction={v.temp.trend} size={24} />
              </div>
            </div>
          </div>
        );

      case 'MED_LIST':
        let medsToShow = MEDS;
        let title = "Alle Medikamente";
        if (context.filter === 'ROOM') {
          medsToShow = getMedsByRoom(context.roomId);
          title = `Meds Zimmer ${context.roomId}`;
        } else if (context.filter === 'PATIENT') {
          medsToShow = getMedsByPatient(context.patientId);
          title = "Verordnung";
        }

        return (
          <div className="pb-12 pt-2">
             <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">{title}</h2>
             {medsToShow.length === 0 ? <p className="text-center text-gray-500 text-xs">Keine Medikamente</p> : null}
             {medsToShow.map(m => (
               <div key={m.id} className="bg-gray-800 mb-2 p-3 rounded-2xl flex items-center justify-between">
                 <div className="flex items-center gap-3">
                   <div className="bg-blue-500/20 text-blue-300 p-2 rounded-full">
                     <Pill size={16} />
                   </div>
                   <div>
                     <div className="text-white font-bold text-sm">{m.name}</div>
                     <div className="text-xs text-gray-400">
                       {context.filter === 'PATIENT' ? m.time : getPatientById(m.patientId).name}
                     </div>
                   </div>
                 </div>
                 <div className="w-6 h-6 rounded-full border-2 border-gray-600"></div>
               </div>
             ))}
             {context.filter === 'PATIENT' && (
               <button 
                 onClick={() => navigateTo('PATIENT_DETAIL', { patientId: context.patientId })}
                 className="w-full mt-4 py-2 text-xs text-blue-400 border border-blue-900 rounded-xl"
               >
                 Zurück zur Patientenakte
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
        <h1 className="text-2xl font-bold text-gray-800">NurseWatch UX Prototyp</h1>
        <p className="text-gray-600 text-sm mt-2">
          Design-Update: <strong>Rechteckiges Display</strong> (Android Style).
          <br/>Viel besser für Listen geeignet als das runde Design.
        </p>
      </div>

      {/* WATCH FRAME - Android Style Rectangle */}
      <div className="relative w-[320px] h-[400px] bg-gray-900 rounded-[3rem] shadow-2xl border-[12px] border-gray-800 overflow-hidden ring-4 ring-gray-300/50">
        
        {/* PHYSICAL BUTTON SIMULATION (Side) - etwas nach oben verschoben für Android Style */}
        <div className="absolute right-0 top-16 -translate-y-1/2 translate-x-[12px] w-[6px] h-20 bg-gray-600 rounded-r-md"></div>
        
        {/* SCREEN AREA */}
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
              className={`p-3 rounded-2xl transition-all ${history.length <= 1 ? 'opacity-30' : 'bg-gray-800 active:bg-blue-600 text-white shadow-lg'}`}
            >
              <ArrowLeft size={20} />
            </button>
            <button 
              onClick={goHome}
              className={`p-3 rounded-2xl transition-all ${view === 'HOME' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300 active:bg-blue-600 active:text-white shadow-lg'}`}
            >
              <Home size={20} />
            </button>
          </div>

        </div>
      </div>
      
      <p className="mt-8 text-xs text-gray-500 max-w-xs text-center">
        Tipp: Rechteckige Displays nutzen den Raum effizienter, besonders bei Texten und Graphen.
      </p>

      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}



export default function NurseWatchApp() {
  const [history, setHistory] = useState([{ view: 'HOME', context: {} }]);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })), 1000);
    return () => clearInterval(timer);
  }, []);

  const { view, context } = history[history.length - 1];

  const navigateTo = (newView, newContext = {}) => setHistory(prev => [...prev, { view: newView, context: { ...context, ...newContext } }]);
  const goBack = () => history.length > 1 && setHistory(prev => prev.slice(0, -1));
  const goHome = () => setHistory([{ view: 'HOME', context: {} }]);

  const ListButton = ({ icon: Icon, label, subLabel, onClick, color = "bg-gray-800" }) => (
    <button onClick={onClick} className={`w-full ${color} mb-2 p-3 rounded-2xl flex items-center gap-3 active:scale-95 transition-transform text-left`}>
      <div className="bg-white/10 p-2 rounded-full"><Icon size={18} className="text-blue-300" /></div>
      <div className="flex-1 overflow-hidden">
        <div className="font-bold text-sm truncate text-white">{label}</div>
        {subLabel && <div className="text-xs text-gray-400 truncate">{subLabel}</div>}
      </div>
    </button>
  );

  const MenuGrid = ({ items }) => (
    <div className="grid grid-cols-2 gap-2 mt-2">
      {items.map((item, idx) => (
        <button key={idx} onClick={item.onClick} className="bg-gray-800 aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 active:bg-gray-700 transition-colors p-1">
          <item.icon size={24} className={item.color || "text-blue-400"} />
          <span className="text-xs font-medium text-center leading-tight text-white">{item.label}</span>
        </button>
      ))}
    </div>
  );

  const renderContent = () => {
    switch (view) {
      case 'HOME':
        return (
          <div className="pt-2">
            <h2 className="text-center text-blue-300 text-sm font-bold mb-1">Stationsübersicht</h2>
            <MenuGrid items={[
              { label: 'Patienten', icon: Users, onClick: () => navigateTo('PATIENT_LIST', { filter: 'ALL' }) },
              { label: 'Zimmer', icon: Bed, onClick: () => navigateTo('ROOM_LIST') },
              { label: 'Medis', icon: Pill, onClick: () => navigateTo('MED_LIST', { filter: 'ALL' }) },
              { label: 'Notfall', icon: AlertCircle, color: 'text-red-500', onClick: () => alert('Notruf ausgelöst') },
            ]} />
          </div>
        );
      case 'ROOM_LIST':
        return (
          <div className="pb-12 pt-2">
            <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">Wähle Zimmer</h2>
            {ROOMS.map(room => (
              <ListButton key={room.id} icon={Bed} label={room.label} subLabel={`${getPatientsByRoom(room.id).length} Patienten`} onClick={() => navigateTo('ROOM_DETAIL', { roomId: room.id })} />
            ))}
          </div>
        );
      case 'ROOM_DETAIL':
        const room = getRoomById(context.roomId);
        return (
          <div className="pt-2">
            <h2 className="text-center text-white font-bold text-lg mb-0">{room.label}</h2>
            <p className="text-center text-gray-400 text-xs mb-3">{room.floor}</p>
            <MenuGrid items={[
              { label: 'Patienten', icon: Users, onClick: () => navigateTo('PATIENT_LIST', { filter: 'ROOM', roomId: room.id }) },
              { label: 'Medikation', icon: Pill, onClick: () => navigateTo('MED_LIST', { filter: 'ROOM', roomId: room.id }) },
              { label: 'Vitalwerte', icon: Activity, onClick: () => navigateTo('ROOM_VITALS_OVERVIEW', { roomId: room.id }) },
              { label: 'Info', icon: AlertCircle, onClick: () => alert('Reinigung angefordert') },
            ]} />
          </div>
        );
      case 'ROOM_VITALS_OVERVIEW':
        const roomPatients = getPatientsByRoom(context.roomId);
        return (
          <div className="pb-12 pt-2">
             <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">Monitor Zimmer {context.roomId}</h2>
             {roomPatients.map(p => (
               <div key={p.id} onClick={() => navigateTo('PATIENT_VITALS', { patientId: p.id })}
                    className={`bg-gray-800 mb-2 p-3 rounded-2xl border-l-4 ${p.vitals.hr.status === 'warning' ? 'border-red-500' : 'border-green-500'}`}>
                 <div className="flex justify-between items-center mb-1"><span className="font-bold text-white text-sm">{p.name}</span><Activity size={14} className={p.vitals.hr.status === 'warning' ? 'text-red-400 animate-pulse' : 'text-green-400'} /></div>
                 <div className="flex gap-3 text-xs text-gray-300">
                   <div className="flex items-center gap-1"><Heart size={10}/> {p.vitals.hr.value}</div>
                   <div className="flex items-center gap-1"><Wind size={10}/> {p.vitals.spo2.value}%</div>
                 </div>
               </div>
             ))}
          </div>
        );
      case 'PATIENT_LIST':
        const patientsToShow = context.filter === 'ROOM' ? getPatientsByRoom(context.roomId) : PATIENTS;
        return (
          <div className="pb-12 pt-2">
            <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">{context.filter === 'ROOM' ? `Patienten ${context.roomId}` : 'Alle Patienten'}</h2>
            {patientsToShow.map(p => (
              <ListButton key={p.id} icon={Users} label={p.name} subLabel={`Zimmer ${p.room} • ${p.status}`} onClick={() => navigateTo('PATIENT_DETAIL', { patientId: p.id })} />
            ))}
          </div>
        );
      case 'PATIENT_DETAIL':
        const p = getPatientById(context.patientId);
        return (
          <div className="pt-1">
            <div className="text-center mb-2">
              <h2 className="text-white font-bold text-md leading-tight">{p.name}</h2>
              <div className="flex justify-center gap-2 text-xs text-gray-400 mt-1">
                <span className="bg-gray-800 px-2 py-0.5 rounded">Al: {p.age}</span>
                <span className={`px-2 py-0.5 rounded ${p.status === 'Kritisch' ? 'bg-red-900 text-red-200' : 'bg-green-900 text-green-200'}`}>{p.status}</span>
              </div>
            </div>
            <MenuGrid items={[
              { label: 'Zum Zimmer', icon: Bed, onClick: () => navigateTo('ROOM_DETAIL', { roomId: p.room }) },
              { label: 'Medikation', icon: Pill, onClick: () => navigateTo('MED_LIST', { filter: 'PATIENT', patientId: p.id }) },
              { label: 'Monitor', icon: Activity, onClick: () => navigateTo('PATIENT_VITALS', { patientId: p.id }) },
              { label: 'Kurve', icon: Thermometer, onClick: () => navigateTo('PATIENT_VITALS', { patientId: p.id }) },
            ]} />
          </div>
        );
      case 'PATIENT_VITALS':
        const pv = getPatientById(context.patientId);
        const v = pv.vitals;
        return (
          <div className="pt-1 pb-16">
            <h2 className="text-center text-white font-bold text-sm mb-2">{pv.name}</h2>
            <div className="mb-3">
              <div className="flex justify-between items-end px-1 mb-1">
                <span className="text-xs text-gray-400 uppercase">EKG (II)</span>
                <span className={`text-xl font-bold ${v.hr.status === 'warning' ? 'text-red-400' : 'text-green-400'}`}>{v.hr.value} <span className="text-xs font-normal text-gray-400">bpm</span></span>
              </div>
              <ECGGraph />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-gray-800 p-3 rounded-2xl">
                <div className="flex justify-between items-start mb-1"><Wind size={16} className="text-blue-400"/><TrendIcon direction={v.spo2.trend} /></div>
                <div className="text-2xl font-bold text-white">{v.spo2.value}<span className="text-sm text-gray-400 font-normal">%</span></div>
              </div>
              <div className="bg-gray-800 p-3 rounded-2xl">
                 <div className="flex justify-between items-start mb-1"><Droplets size={16} className="text-pink-400"/><span className="text-xs text-gray-500">mmHg</span></div>
                <div className="text-lg font-bold text-white leading-none mt-1">{v.bp.sys}</div>
                <div className="text-sm text-gray-400 leading-none">/ {v.bp.dia}</div>
              </div>
            </div>
          </div>
        );
      case 'MED_LIST':
        let medsToShow = context.filter === 'ROOM' ? getMedsByRoom(context.roomId) : (context.filter === 'PATIENT' ? getMedsByPatient(context.patientId) : MEDS);
        let title = context.filter === 'ROOM' ? `Meds Zimmer ${context.roomId}` : (context.filter === 'PATIENT' ? "Verordnung" : "Alle Medikamente");
        return (
          <div className="pb-12 pt-2">
             <h2 className="text-center text-gray-400 text-xs uppercase tracking-wider mb-2">{title}</h2>
             {medsToShow.map(m => (
               <div key={m.id} className="bg-gray-800 mb-2 p-3 rounded-2xl flex items-center justify-between">
                 <div className="flex items-center gap-3"><div className="bg-blue-500/20 text-blue-300 p-2 rounded-full"><Pill size={16} /></div>
                   <div><div className="text-white font-bold text-sm">{m.name}</div><div className="text-xs text-gray-400">{context.filter === 'PATIENT' ? m.time : getPatientById(m.patientId).name}</div></div>
                 </div>
                 <div className="w-6 h-6 rounded-full border-2 border-gray-600"></div>
               </div>
             ))}
             {context.filter === 'PATIENT' && <button onClick={() => navigateTo('PATIENT_DETAIL', { patientId: context.patientId })} className="w-full mt-4 py-2 text-xs text-blue-400 border border-blue-900 rounded-xl">Zurück</button>}
          </div>
        );
      default: return <div>Error</div>;
    }
  };

  // --- HIER IST DER UNTERSCHIED: KEIN RAHMEN MEHR ---
  // Wir nutzen 100vw und 100vh, um den Bildschirm komplett zu füllen.
  return (
    <div className="w-screen h-screen bg-black text-white overflow-hidden flex flex-col font-sans">
      
      {/* HEADER (Time) */}
      <div className="h-8 flex justify-center items-center shrink-0 z-10 bg-black/80 w-full">
        <div className="flex items-center gap-1 text-xs font-medium text-gray-400">
          <Clock size={10} />
          <span>{currentTime}</span>
        </div>
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-16 scroll-smooth">
         {renderContent()}
      </div>

      {/* FOOTER NAVIGATION (Fixed) */}
      <div className="absolute bottom-0 w-full h-16 bg-gradient-to-t from-black via-black/90 to-transparent flex justify-between items-center px-6 pb-2 pointer-events-auto">
        <button onClick={goBack} disabled={history.length <= 1} className={`p-3 rounded-full transition-all ${history.length <= 1 ? 'opacity-30' : 'bg-gray-800 active:bg-blue-600'}`}><ArrowLeft size={20} /></button>
        <button onClick={goHome} className={`p-3 rounded-full transition-all ${view === 'HOME' ? 'bg-blue-600' : 'bg-gray-800 active:bg-blue-600'}`}><Home size={20} /></button>
      </div>

      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
    </div>
  );
}