import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "fisiogest_domicilio_v1";

const INITIAL_DATA = {
  costPerKm: 3.5,
  patients: [
    {
      id: "p-1",
      name: "Sofía Mendoza",
      phone: "871 555 0142",
      zone: "Torreón Jardín",
      address: "Calzada de los Sicomoros 214, Torreón Jardín",
      reference: "Portón negro, tocar timbre 2 veces",
      distanceKm: 6.4,
      feePerVisit: 650,
      sessionsTotal: 10,
      sessionsUsed: 4,
      accessCode: "FIS-101",
      diagnosis: "Tendinopatía supraespinoso derecho",
    },
    {
      id: "p-2",
      name: "Carlos Herrera",
      phone: "871 555 0189",
      zone: "Centro",
      address: "Av. Hidalgo 520 Pte, Centro, Torreón",
      reference: "Edificio gris, departamento 3B",
      distanceKm: 4.2,
      feePerVisit: 600,
      sessionsTotal: 8,
      sessionsUsed: 2,
      accessCode: "FIS-202",
      diagnosis: "Postoperatorio rodilla (LCA)",
    },
    {
      id: "p-3",
      name: "Elena Navarro",
      phone: "871 555 0195",
      zone: "Rincón del Marqués",
      address: "Privada del Marqués 88, Torreón",
      reference: "Caseta de vigilancia, pedir acceso a visita médica",
      distanceKm: 11.5,
      feePerVisit: 750,
      sessionsTotal: 6,
      sessionsUsed: 1,
      accessCode: "FIS-303",
      diagnosis: "Lumbalgia mecánica con espasmo paravertebral",
    },
  ],
  appointments: [
    {
      id: "a-1",
      patientId: "p-1",
      time: "09:30",
      status: "Pendiente",
      notes: "Revisión movilidad + onda de choque",
    },
    {
      id: "a-2",
      patientId: "p-2",
      time: "11:30",
      status: "En camino",
      notes: "Flexión activa y ecografía MSK de control",
    },
    {
      id: "a-3",
      patientId: "p-3",
      time: "17:00",
      status: "Pendiente",
      notes: "Tecarterapia + liberación miofascial",
    },
  ],
  soapNotes: [
    {
      id: "s-1",
      patientId: "p-1",
      date: "2026-12-15",
      eva: 5,
      subjective: "Dolor al abducir el brazo por encima de 90°.",
      objective: "Arco doloroso leve; respuesta favorable a carga isométrica.",
      assessment: "Evolución positiva en fase subaguda.",
      plan: "Continuar isométricos y progresar excéntricos suaves.",
      modalities: {
        ultrasound: "Eco MSK: tendón engrosado sin rotura",
        tecar: "Capacitiva 448 kHz, 12 min",
        shockwave: "Radial 2,000 pulsos, 2.2 bar",
        cardio: "",
      },
    },
  ],
  routines: {
    "p-1": {
      updatedAt: "2026-12-15",
      patientEvaReport: 4,
      patientFeedback: "Sin dolor agudo; molestia leve al final.",
      exercises: [
        {
          id: "e-1",
          name: "Isométrico de hombro contra pared",
          dose: "4 series × 30 seg (descanso 45 seg)",
          safety: "Detener si hay punzada o dolor mayor a 4/10.",
          completed: true,
        },
        {
          id: "e-2",
          name: "Péndulo de Codman",
          dose: "3 series × 40 seg",
          safety: "Movimiento relajado por gravedad, sin forzar.",
          completed: false,
        },
      ],
    },
    "p-2": {
      updatedAt: "2026-12-15",
      patientEvaReport: 3,
      patientFeedback: "Buena tolerancia a la flexión.",
      exercises: [
        {
          id: "e-3",
          name: "Deslizamientos de talón en cama",
          dose: "3 series × 12 reps",
          safety: "No forzar tope articular.",
          completed: true,
        },
      ],
    },
    "p-3": {
      updatedAt: "2026-12-15",
      patientEvaReport: 6,
      patientFeedback: "Rigidez al despertar.",
      exercises: [
        {
          id: "e-4",
          name: "Gato-camello suave",
          dose: "3 series × 10 reps lentas",
          safety: "Evitar hiperextensión brusca.",
          completed: false,
        },
      ],
    },
  },
};

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DATA;
    return { ...INITIAL_DATA, ...JSON.parse(raw) };
  } catch {
    return INITIAL_DATA;
  }
}

export default function FisioGestDomicilio() {
  const [state, setState] = useState(loadInitialState);
  const [tab, setTab] = useState("ruta");
  const [selectedPatientId, setSelectedPatientId] = useState(
    () => loadInitialState().patients[0]?.id || "p-1"
  );
  const [portalCode, setPortalCode] = useState("FIS-101");

  // Formulario rápido de nota SOAP
  const [eva, setEva] = useState(4);
  const [subjective, setSubjective] = useState("");
  const [objective, setObjective] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");
  const [ecoMsk, setEcoMsk] = useState("");
  const [tecar, setTecar] = useState("");
  const [shockwave, setShockwave] = useState("");
  const [cardio, setCardio] = useState("");

  // Nuevo ejercicio para rutina
  const [exerciseName, setExerciseName] = useState("");
  const [exerciseDose, setExerciseDose] = useState("3 series × 12 reps");
  const [exerciseSafety, setExerciseSafety] = useState(
    "Detener si hay dolor agudo."
  );

  // Nuevo paciente
  const [newPatient, setNewPatient] = useState({
    name: "",
    phone: "",
    zone: "Torreón",
    address: "",
    reference: "",
    distanceKm: 5,
    feePerVisit: 650,
    sessionsTotal: 8,
    diagnosis: "",
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar errores de cuota en navegadores restringidos
    }
  }, [state]);

  const patientMap = useMemo(() => {
    const map = {};
    for (const p of state.patients) map[p.id] = p;
    return map;
  }, [state.patients]);

  const selectedPatient = patientMap[selectedPatientId] || state.patients[0];

  const portalPatient = useMemo(
    () =>
      state.patients.find(
        (p) => p.accessCode.toLowerCase() === portalCode.trim().toLowerCase()
      ) || null,
    [state.patients, portalCode]
  );

  const calcNetProfit = (patient) => {
    const travelCost = (Number(patient.distanceKm) || 0) * (Number(state.costPerKm) || 0);
    const net = (Number(patient.feePerVisit) || 0) - travelCost;
    return { travelCost, net };
  };

  const updateAppointmentStatus = (appointmentId, status) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === appointmentId ? { ...a, status } : a
      ),
    }));
  };

  const handleAddPatient = (e) => {
    e.preventDefault();
    if (!newPatient.name.trim()) return;
    const id = `p-${Date.now()}`;
    const codeNum = Math.floor(400 + Math.random() * 599);
    const patient = {
      id,
      ...newPatient,
      distanceKm: Number(newPatient.distanceKm) || 0,
      feePerVisit: Number(newPatient.feePerVisit) || 0,
      sessionsTotal: Number(newPatient.sessionsTotal) || 1,
      sessionsUsed: 0,
      accessCode: `FIS-${codeNum}`,
    };

    setState((prev) => ({
      ...prev,
      patients: [...prev.patients, patient],
      appointments: [
        ...prev.appointments,
        {
          id: `a-${Date.now()}`,
          patientId: id,
          time: "18:30",
          status: "Pendiente",
          notes: "Valoración inicial a domicilio",
        },
      ],
      routines: {
        ...prev.routines,
        [id]: {
          updatedAt: new Date().toISOString().slice(0, 10),
          patientEvaReport: null,
          patientFeedback: "",
          exercises: [],
        },
      },
    }));

    setSelectedPatientId(id);
    setNewPatient({
      name: "",
      phone: "",
      zone: "Torreón",
      address: "",
      reference: "",
      distanceKm: 5,
      feePerVisit: 650,
      sessionsTotal: 8,
      diagnosis: "",
    });
  };

  const handleSaveSoap = (e) => {
    e.preventDefault();
    if (!selectedPatient) return;

    const note = {
      id: `s-${Date.now()}`,
      patientId: selectedPatient.id,
      date: new Date().toISOString().slice(0, 10),
      eva: Number(eva),
      subjective,
      objective,
      assessment,
      plan,
      modalities: {
        ultrasound: ecoMsk,
        tecar,
        shockwave,
        cardio,
      },
    };

    setState((prev) => ({
      ...prev,
      soapNotes: [note, ...prev.soapNotes],
      patients: prev.patients.map((p) =>
        p.id === selectedPatient.id
          ? { ...p, sessionsUsed: Math.min(p.sessionsTotal, p.sessionsUsed + 1) }
          : p
      ),
    }));

    setSubjective("");
    setObjective("");
    setAssessment("");
    setPlan("");
    setEcoMsk("");
    setTecar("");
    setShockwave("");
    setCardio("");
    alert("Nota SOAP guardada y sesión descontada.");
  };

  const handleAddExercise = (e) => {
    e.preventDefault();
    if (!selectedPatient || !exerciseName.trim()) return;
    const current = state.routines[selectedPatient.id] || {
      updatedAt: new Date().toISOString().slice(0, 10),
      patientEvaReport: null,
      patientFeedback: "",
      exercises: [],
    };
    const nextExercise = {
      id: `e-${Date.now()}`,
      name: exerciseName.trim(),
      dose: exerciseDose.trim() || "3 series × 10 reps",
      safety: exerciseSafety.trim() || "Detener si hay dolor agudo.",
      completed: false,
    };

    setState((prev) => ({
      ...prev,
      routines: {
        ...prev.routines,
        [selectedPatient.id]: {
          ...current,
          updatedAt: new Date().toISOString().slice(0, 10),
          exercises: [...current.exercises, nextExercise],
        },
      },
    }));

    setExerciseName("");
  };

  const togglePatientExercise = (patientId, exerciseId) => {
    setState((prev) => {
      const routine = prev.routines[patientId];
      if (!routine) return prev;
      return {
        ...prev,
        routines: {
          ...prev.routines,
          [patientId]: {
            ...routine,
            exercises: routine.exercises.map((ex) =>
              ex.id === exerciseId ? { ...ex, completed: !ex.completed } : ex
            ),
          },
        },
      };
    });
  };

  const updatePatientFeedback = (patientId, evaVal, feedbackText) => {
    setState((prev) => {
      const routine = prev.routines[patientId] || {
        updatedAt: new Date().toISOString().slice(0, 10),
        exercises: [],
      };
      return {
        ...prev,
        routines: {
          ...prev.routines,
          [patientId]: {
            ...routine,
            patientEvaReport: Number(evaVal),
            patientFeedback: feedbackText,
          },
        },
      };
    });
  };

  const openMaps = (address) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      address
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-5">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-emerald-400">
              FisioGest Domicilio
            </h1>
            <p className="text-sm text-slate-400">
              Ruta, rentabilidad, notas SOAP y portal de tarea para pacientes (localStorage)
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <label className="text-slate-300">Costo/km (MXN):</label>
            <input
              type="number"
              step="0.5"
              value={state.costPerKm}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  costPerKm: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-20 rounded bg-slate-900 border border-slate-700 px-2 py-1 text-right"
            />
          </div>
        </header>

        <nav className="flex flex-wrap gap-2">
          {[
            ["ruta", "Ruta del día"],
            ["pacientes", "Pacientes y ganancia"],
            ["soap", "Notas SOAP"],
            ["rutinas", "Rutinas (Fisio)"],
            ["portal", "Vista Paciente"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                tab === key
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {tab === "ruta" && (
          <section className="grid gap-3">
            {state.appointments.map((appt) => {
              const p = patientMap[appt.patientId];
              if (!p) return null;
              const { net } = calcNetProfit(p);
              return (
                <div
                  key={appt.id}
                  className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-emerald-400 font-semibold">
                        {appt.time}
                      </span>
                      <span className="font-semibold text-lg">{p.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {p.zone}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{p.address}</p>
                    <p className="text-xs text-slate-400">
                      Ref: {p.reference} · {p.distanceKm} km · Ganancia neta est:{" "}
                      <strong className="text-emerald-300">${net.toFixed(0)} MXN</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={appt.status}
                      onChange={(e) => updateAppointmentStatus(appt.id, e.target.value)}
                      className="rounded bg-slate-800 border border-slate-700 px-2.5 py-1.5 text-sm"
                    >
                      <option value="Pendiente">Pendiente</option>
                      <option value="En camino">En camino</option>
                      <option value="Completada">Completada</option>
                    </select>
                    <button
                      onClick={() => openMaps(p.address)}
                      className="rounded bg-sky-600 hover:bg-sky-500 px-3 py-1.5 text-sm font-medium"
                    >
                      Ir a Maps
                    </button>
                    <button
                      onClick={() => {
                        setSelectedPatientId(p.id);
                        setTab("soap");
                      }}
                      className="rounded bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-sm font-medium"
                    >
                      Nota SOAP
                    </button>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {tab === "pacientes" && (
          <section className="grid lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-3">
              {state.patients.map((p) => {
                const { travelCost, net } = calcNetProfit(p);
                return (
                  <div
                    key={p.id}
                    className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-lg">{p.name}</h3>
                        <p className="text-xs text-slate-400">
                          {p.diagnosis} · Código tarea:{" "}
                          <span className="font-mono text-emerald-400">{p.accessCode}</span>
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-emerald-300">
                        Neto: ${net.toFixed(0)} MXN
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Tarifa: ${p.feePerVisit} · Traslado ({p.distanceKm} km): -$
                      {travelCost.toFixed(0)} · Paquete: {p.sessionsUsed}/{p.sessionsTotal}{" "}
                      sesiones
                    </p>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleAddPatient}
              className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3 h-fit"
            >
              <h3 className="font-semibold text-emerald-400">Nuevo paciente</h3>
              <input
                required
                placeholder="Nombre completo"
                value={newPatient.name}
                onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
              <input
                placeholder="Dirección en Torreón"
                value={newPatient.address}
                onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
              <input
                placeholder="Diagnóstico / motivo"
                value={newPatient.diagnosis}
                onChange={(e) =>
                  setNewPatient({ ...newPatient, diagnosis: e.target.value })
                }
                className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.1"
                  placeholder="Km"
                  value={newPatient.distanceKm}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, distanceKm: e.target.value })
                  }
                  className="rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Tarifa MXN"
                  value={newPatient.feePerVisit}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, feePerVisit: e.target.value })
                  }
                  className="rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2 text-sm"
              >
                Agregar paciente
              </button>
            </form>
          </section>
        )}

        {tab === "soap" && (
          <section className="grid lg:grid-cols-2 gap-5">
            <form
              onSubmit={handleSaveSoap}
              className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-emerald-400">Nueva nota SOAP</h3>
                <select
                  value={selectedPatient?.id || ""}
                  onChange={(e) => setSelectedPatientId(e.target.value)}