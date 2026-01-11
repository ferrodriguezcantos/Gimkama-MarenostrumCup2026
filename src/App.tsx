
import { 
  QrCode, 
  MapPin, 
  Trophy, 
  Star, 
  Award, 
  Settings, 
  Printer, 
  CheckCircle, 
  X, 
  Info,
  Smartphone
} from 'lucide-react';

const SEDES_DATA = [
  { 
    id: 'ponent', 
    nombre: 'Pavelló Ponent', 
    ciudad: 'Salou', 
    tipo: 'normal', 
    icono: <MapPin className="text-blue-500" /> 
  },
  { 
    id: 'central', 
    nombre: 'Pavelló Central', 
    ciudad: 'Salou', 
    tipo: 'normal', 
    icono: <MapPin className="text-blue-500" /> 
  },
  { 
    id: 'capsalou', 
    nombre: 'Pavelló Cap Salou', 
    ciudad: 'Salou', 
    tipo: 'normal', 
    icono: <MapPin className="text-gray-400" /> 
  },
  { 
    id: 'rebull', 
    nombre: 'Pavelló Joan Rebull', 
    ciudad: 'Reus', 
    tipo: 'gold', 
    icono: <Star className="text-yellow-500 fill-yellow-500" /> 
  },
];

export default function App() {
  // Estado para las sedes visitadas (se guarda en localStorage para persistencia)
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [showAdmin, setShowAdmin] = useState(false);
  const [notification, setNotification] = useState<{show: boolean, name: string, type: 'normal' | 'gold'} | null>(null);

  // Detectar la URL para generar los QRs dinámicamente según el alojamiento real
  const domainUrl = typeof window !== 'undefined' ? window.location.origin : '';

  /**
   * LÓGICA DE PERSISTENCIA Y DETECCIÓN DE ESCANEO
   */
  useEffect(() => {
    // 1. Cargar progreso guardado en el navegador del usuario
    const saved = localStorage.getItem('marenostrum_progress_2026');
    if (saved) {
      setVisitedIds(JSON.parse(saved));
    }

    // 2. Detectar si el usuario escaneó un QR (?unlock=ID)
    const params = new URLSearchParams(window.location.search);
    const unlockId = params.get('unlock');
    const isAdmin = params.get('admin');

    // Puerta trasera para organizadores: añadir ?admin=true a la URL
    if (isAdmin === 'true') setShowAdmin(true);

    if (unlockId) {
      const exists = SEDES_DATA.find(s => s.id === unlockId);
      if (exists) {
        handleUnlock(unlockId);
      }
      // Limpiar parámetros de la URL para una experiencia limpia tras el escaneo
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Función para marcar una sede como completada
  const handleUnlock = (id: string) => {
    setVisitedIds(prev => {
      if (prev.includes(id)) return prev;
      
      const newList = [...prev, id];
      // Guardar en la memoria local del dispositivo (Chrome, Safari, etc.)
      localStorage.setItem('marenostrum_progress_2026', JSON.stringify(newList));
      
      const sede = SEDES_DATA.find(s => s.id === id);
      if (sede) {
        setNotification({ show: true, name: sede.nombre, type: sede.tipo as 'normal' | 'gold' });
        // La notificación desaparece sola tras 4 segundos
        setTimeout(() => setNotification(null), 4000);
      }
      return newList;
    });
  };

  const resetProgress = () => {
    // Confirmación para evitar borrados accidentales de los jugadores
    if (confirm("¿Seguro que quieres borrar todos tus sellos? Esta acción no se puede deshacer.")) {
      setVisitedIds([]);
      localStorage.removeItem('marenostrum_progress_2026');
    }
  };

  // Cálculos de interfaz
  const progressPercent = (visitedIds.length / SEDES_DATA.length) * 100;
  const isComplete = visitedIds.length === SEDES_DATA.length;

  /**
   * VISTA: PANEL DE ADMINISTRACIÓN (Para que la organización genere/imprima los QRs)
   */
  if (showAdmin) {
    return (
      <div className="min-h-screen bg-slate-100 p-4 md:p-10 font-sans text-slate-800">
        <div className="max-w-4xl mx-auto">
          <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div>
              <h1 className="text-3xl font-black flex items-center gap-2 text-slate-900">
                <Settings className="text-blue-600" /> PANEL DE CONTROL
              </h1>
              <p className="text-slate-400 font-medium tracking-tight">Gestión de Puntos de Control QR</p>
            </div>
            <button 
              onClick={() => setShowAdmin(false)}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-200"
            >
              <Smartphone size={20} /> Ver App Jugador
            </button>
          </header>

          <div className="grid md:grid-cols-2 gap-8">
            {SEDES_DATA.map(sede => {
              // El link que debe contener el QR para funcionar
              const link = `${domainUrl}/?unlock=${sede.id}`;
              const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(link)}&color=${sede.tipo === 'gold' ? 'ea580c' : '1e293b'}`;
              
              return (
                <div key={sede.id} className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200 flex flex-col items-center text-center">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-2">{sede.ciudad}</span>
                  <h2 className="text-2xl font-black mb-6 text-slate-900 leading-tight">{sede.nombre}</h2>
                  
                  <div className="bg-slate-50 p-6 rounded-[2rem] border-2 border-dashed border-slate-200 mb-6 relative group overflow-hidden">
                    <img src={qrUrl} alt="QR" className="w-48 h-48 mix-blend-multiply" />
                    <div className="absolute inset-0 bg-white/90 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-[2rem] backdrop-blur-sm">
                        <Printer size={32} className="text-blue-600" />
                    </div>
                  </div>

                  <div className="w-full bg-slate-50 p-3 rounded-xl border border-slate-100 mb-6">
                    <p className="text-[9px] text-slate-400 font-mono truncate">{link}</p>
                  </div>

                  <button 
                    onClick={() => handleUnlock(sede.id)}
                    className="w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                  >
                    Simular Escaneo (Test)
                  </button>
                </div>
              );
            })}
          </div>

          <footer className="mt-12 text-center text-slate-400 flex items-center justify-center gap-2 pb-10">
            <Info size={16} />
            <p className="text-xs italic">Imprime estos carteles y colócalos en la entrada de cada pabellón oficial de la Marenostrum Cup.</p>
          </footer>
        </div>
      </div>
    );
  }

  /**
   * VISTA: APLICACIÓN DEL JUGADOR (Pasaporte Digital)
   */
  return (
    <div className="max-w-md mx-auto bg-white min-h-screen font-sans text-slate-900 shadow-2xl relative overflow-x-hidden">
      
      {/* Alerta de Éxito al Escanear */}
      {notification && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-500">
          <div className="bg-white rounded-[3rem] p-10 text-center shadow-2xl w-full transform animate-in zoom-in-95 duration-300 border-b-[12px] border-blue-600">
            <div className={`w-28 h-28 mx-auto rounded-3xl flex items-center justify-center mb-6 shadow-xl rotate-3 ${notification.type === 'gold' ? 'bg-yellow-400 text-white' : 'bg-blue-600 text-white'}`}>
              <Award size={56} className="animate-pulse" />
            </div>
            <h2 className="text-3xl font-black mb-3 tracking-tighter text-slate-900 uppercase">¡Sello Validado!</h2>
            <p className="text-slate-500 mb-8 leading-tight">Has registrado tu visita en <br/><strong className="text-slate-900 text-xl">{notification.name}</strong></p>
            <button 
              onClick={() => setNotification(null)}
              className="w-full bg-slate-900 text-white font-black py-5 rounded-[1.5rem] shadow-xl active:scale-95 transition-all text-lg"
            >
              ¡CONTINUAR!
            </button>
          </div>
        </div>
      )}

      {/* Cabecera Deportiva */}
      <header className="bg-gradient-to-br from-blue-900 via-indigo-900 to-blue-800 text-white p-8 rounded-b-[4rem] shadow-2xl relative overflow-hidden">
        {/* Decoración abstracta */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-500/10 rounded-full -ml-24 -mb-24 blur-3xl"></div>
        
        <div className="flex justify-between items-center mb-10 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-ping"></span>
              <p className="text-orange-400 font-black text-[10px] tracking-[0.4em] uppercase">Marenostrum Cup '26</p>
            </div>
            <h1 className="text-4xl font-black tracking-tighter leading-[0.9]">MI<br/>PASAPORTE</h1>
          </div>
          <button 
            onClick={() => setShowAdmin(true)} 
            className="p-3.5 bg-white/10 rounded-2xl backdrop-blur-xl border border-white/20 hover:bg-white/20 transition-all shadow-lg active:scale-95"
          >
            <Settings size={22} className="text-white" />
          </button>
        </div>

        {/* Tarjeta de Progreso Principal */}
        <div className="bg-white/10 backdrop-blur-2xl border border-white/10 p-6 rounded-[2.5rem] shadow-inner relative z-10">
          <div className="flex justify-between items-end mb-4">
            <span className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Pabellones visitados</span>
            <div className="flex items-baseline gap-1">
               <span className="text-4xl font-black leading-none">{visitedIds.length}</span>
               <span className="text-blue-300 font-bold text-lg">/ {SEDES_DATA.length}</span>
            </div>
          </div>
          <div className="h-4 w-full bg-blue-950/50 rounded-full overflow-hidden border border-white/5 p-0.5">
            <div 
              className="h-full bg-gradient-to-r from-orange-500 via-yellow-400 to-orange-400 rounded-full transition-all duration-1000 shadow-[0_0_20px_rgba(251,146,60,0.4)]"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-blue-100/70 mt-4 text-center font-bold uppercase tracking-wider">
            {isComplete ? "🏆 ¡CIRCUITO COMPLETADO!" : "Escanea los QRs para entrar al sorteo"}
          </p>
        </div>
      </header>

      {/* Listado de Objetivos (Sedes) */}
      <div className="p-8 space-y-5 pb-36">
        <div className="flex justify-between items-center mb-4 px-2">
          <h2 className="font-black text-xl text-slate-800 flex items-center gap-2 uppercase tracking-tighter">
             <MapPin size={20} className="text-orange-500" /> Mi Ruta Explorer
          </h2>
          {visitedIds.length > 0 && (
            <button 
              onClick={resetProgress} 
              className="text-[10px] font-bold text-slate-300 hover:text-red-500 transition-colors uppercase tracking-widest"
            >
              Reiniciar
            </button>
          )}
        </div>

        <div className="space-y-4">
            {SEDES_DATA.map((sede) => {
            const isVisited = visitedIds.includes(sede.id);
            return (
                <div 
                key={sede.id}
                className={`group flex items-center gap-5 p-5 rounded-[2.2rem] border-2 transition-all duration-500 ${
                    isVisited 
                    ? 'bg-white border-blue-50 shadow-xl shadow-blue-900/5 transform scale-100' 
                    : 'bg-slate-50 border-dashed border-slate-200 opacity-60'
                }`}
                >
                <div className={`w-16 h-16 rounded-[1.4rem] flex items-center justify-center shrink-0 transition-all duration-700 shadow-inner ${
                    isVisited 
                    ? 'bg-blue-600 text-white rotate-[360deg] scale-110 shadow-lg' 
                    : sede.tipo === 'gold' ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-400'
                }`}>
                    {isVisited ? <CheckCircle size={32} strokeWidth={3} /> : sede.icono}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className={`font-black text-lg truncate leading-tight transition-colors ${isVisited ? 'text-slate-800' : 'text-slate-400'}`}>
                    {sede.nombre}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter bg-slate-100 px-2.5 py-1 rounded-lg">
                        {sede.ciudad}
                    </span>
                    {sede.tipo === 'gold' && !isVisited && (
                        <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg flex items-center gap-1 border border-amber-100">
                        <Star size={10} fill="currentColor" /> BONUS REUS
                        </span>
                    )}
                    </div>
                </div>
                </div>
            );
            })}
        </div>

        {/* Premio Final (Gamificación) */}
        <div className={`mt-12 p-10 rounded-[3.5rem] text-center transition-all duration-1000 relative overflow-hidden ${
          isComplete 
          ? 'bg-gradient-to-br from-orange-500 to-red-600 shadow-2xl shadow-orange-500/40 scale-105' 
          : 'bg-slate-900 shadow-xl opacity-90'
        }`}>
          {/* Decoración extra */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24 blur-3xl"></div>

          <div className={`w-20 h-20 rounded-[1.8rem] flex items-center justify-center mx-auto mb-6 border-2 shadow-2xl ${
            isComplete ? 'bg-white/20 border-white/40 animate-bounce' : 'bg-white/5 border-white/10'
          }`}>
            <Trophy size={44} className={isComplete ? 'text-white' : 'text-slate-600'} />
          </div>
          
          <h3 className="text-2xl font-black text-white mb-2 tracking-tighter uppercase">Sorteo 2027</h3>
          <p className="text-white/60 text-xs mb-8 px-4 leading-relaxed font-bold uppercase tracking-widest">
            ¡Descuento Inscripción Equipo!
          </p>
          
          {isComplete ? (
            <div className="bg-white text-slate-900 font-mono font-black py-5 px-6 rounded-2xl shadow-2xl flex flex-col items-center transform transition-transform">
              <span className="text-[10px] uppercase text-slate-400 mb-2 tracking-[0.3em]">Candidatura Activa</span>
              <span className="text-2xl tracking-[0.4em] text-orange-600">#MARE-2026</span>
            </div>
          ) : (
            <div className="text-[11px] font-black text-slate-400 bg-white/5 py-4 px-8 rounded-full border border-white/10 inline-flex items-center gap-3">
              <QrCode size={16} />
              BLOQUEADO: Faltan {SEDES_DATA.length - visitedIds.length} sedes
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center pt-12 pb-8">
          <p className="text-[10px] text-slate-300 font-black mb-4 uppercase tracking-[0.3em]">Marenostrum Cup Official App</p>
          <button 
            onClick={() => setShowAdmin(true)} 
            className="text-[10px] font-black text-blue-600 hover:text-blue-800 transition-colors underline decoration-2 underline-offset-8"
          >
            PANEL DE GESTIÓN QR
          </button>
        </div>
      </div>
    </div>
  );
}