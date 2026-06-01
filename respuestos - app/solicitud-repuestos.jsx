import { useState, useRef } from "react";

// ─── DATOS MOCK (en producción vendrán de tu BD SQL) ─────────────────────────
const REPUESTOS = [
  {
    id: "REP-001",
    nombre: "Rodamiento SKF 6205",
    codigo: "SKF-6205-2RS",
    categoria: "Rodamientos",
    stock: 8,
    imagen: "🔩",
    descripcion: "Rodamiento rígido de bolas, sello doble",
  },
  {
    id: "REP-002",
    nombre: "Sello Mecánico 35mm",
    codigo: "SM-35-SS",
    categoria: "Sellos",
    stock: 3,
    imagen: "⭕",
    descripcion: "Sello mecánico inox, diámetro 35mm",
  },
  {
    id: "REP-003",
    nombre: "Correa Dentada HTD 5M",
    codigo: "COR-HTD5M-750",
    categoria: "Transmisión",
    stock: 12,
    imagen: "🔗",
    descripcion: "Correa HTD 5M 750mm, 25mm ancho",
  },
  {
    id: "REP-004",
    nombre: "Sensor de Temperatura PT100",
    codigo: "SEN-PT100-3H",
    categoria: "Sensores",
    stock: 5,
    imagen: "🌡️",
    descripcion: "RTD PT100, 3 hilos, cabezal de aluminio",
  },
  {
    id: "REP-005",
    nombre: "Válvula Solenoide 1/2\"",
    codigo: "VAL-SOL-12-NC",
    categoria: "Hidráulica",
    stock: 2,
    imagen: "🔧",
    descripcion: "24VDC, normalmente cerrada, inox",
  },
  {
    id: "REP-006",
    nombre: "Fusible NT 63A",
    codigo: "FUS-NT-63A",
    categoria: "Eléctrico",
    stock: 15,
    imagen: "⚡",
    descripcion: "Fusible NH tipo NT 63A, 500V",
  },
  {
    id: "REP-007",
    nombre: "Filtro de Aceite HF6",
    codigo: "FIL-ACE-HF6",
    categoria: "Filtros",
    stock: 7,
    imagen: "🫙",
    descripcion: "Filtro hidráulico retorno, 10 micras",
  },
  {
    id: "REP-008",
    nombre: "Acoplamiento Flexible L90",
    codigo: "ACOP-L90-14",
    categoria: "Transmisión",
    stock: 0,
    imagen: "🔌",
    descripcion: "Acoplamiento elástico L90, eje 14mm",
  },
];

const CATEGORIAS = ["Todas", ...new Set(REPUESTOS.map((r) => r.categoria))];
const EQUIPOS = ["Compresor Atlas Copco GA30", "Bomba Grundfos CM10", "Motoreductor SEW 2.2kW", "Chiller Carrier 30XW", "Otro"];
const URGENCIAS = [
  { id: "normal", label: "Normal", color: "#22c55e", desc: "1–3 días" },
  { id: "urgente", label: "Urgente", color: "#f59e0b", desc: "24 horas" },
  { id: "critico", label: "Crítico", color: "#ef4444", desc: "Inmediato" },
];

export default function SolicitudRepuestos() {
  const [step, setStep] = useState(1); // 1=datos, 2=catalogo, 3=resumen
  const [categoria, setCategoria] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [carrito, setCarrito] = useState({});
  const [form, setForm] = useState({
    ingeniero: "",
    equipo: "",
    cliente: "",
    urgencia: "normal",
    notas: "",
  });
  const [enviado, setEnviado] = useState(false);
  const [fotoAdjunta, setFotoAdjunta] = useState(null);
  const fileRef = useRef();

  // ── Filtros ──────────────────────────────────────────────────────────────────
  const repuestosFiltrados = REPUESTOS.filter((r) => {
    const porCategoria = categoria === "Todas" || r.categoria === categoria;
    const porBusqueda =
      r.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.codigo.toLowerCase().includes(busqueda.toLowerCase());
    return porCategoria && porBusqueda;
  });

  // ── Carrito ──────────────────────────────────────────────────────────────────
  const totalItems = Object.values(carrito).reduce((s, q) => s + q, 0);
  const itemsCarrito = REPUESTOS.filter((r) => carrito[r.id] > 0);

  const ajustarCantidad = (id, delta) => {
    const rep = REPUESTOS.find((r) => r.id === id);
    const actual = carrito[id] || 0;
    const nuevo = Math.max(0, Math.min(rep.stock, actual + delta));
    setCarrito((prev) => ({ ...prev, [id]: nuevo }));
  };

  // ── Email ────────────────────────────────────────────────────────────────────
  const urg = URGENCIAS.find((u) => u.id === form.urgencia);
  const buildEmail = () => {
    const lineas = itemsCarrito
      .map((r) => `  • [${r.codigo}] ${r.nombre} — Cant: ${carrito[r.id]}`)
      .join("\n");
    const body = `SOLICITUD DE REPUESTO\n${"─".repeat(40)}\nIngeniero : ${form.ingeniero}\nCliente   : ${form.cliente}\nEquipo    : ${form.equipo}\nUrgencia  : ${urg.label} (${urg.desc})\nFecha     : ${new Date().toLocaleDateString("es-PE")}\n\nREPUESTOS SOLICITADOS:\n${lineas}\n\nNOTAS:\n${form.notas || "—"}\n${"─".repeat(40)}\nEnviado desde: App de Repuestos`;
    const subject = `[${urg.label.toUpperCase()}] Solicitud Repuesto – ${form.cliente} – ${form.ingeniero}`;
    return { subject, body };
  };

  const handleEnviar = () => {
    const { subject, body } = buildEmail();
    const mailto = `mailto:asistente@tuempresa.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailto, "_blank");
    setEnviado(true);
  };

  const validStep1 = form.ingeniero && form.cliente && form.equipo;
  const validStep2 = totalItems > 0;

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div style={styles.app}>
      {/* HEADER */}
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <div>
            <div style={styles.headerLabel}>SISTEMA DE REPUESTOS</div>
            <h1 style={styles.headerTitle}>Solicitud de Repuesto</h1>
          </div>
          <div style={styles.badge}>MVP v1.0</div>
        </div>

        {/* Stepper */}
        <div style={styles.stepper}>
          {["Datos", "Catálogo", "Resumen"].map((s, i) => (
            <div key={i} style={styles.stepWrapper}>
              <div
                style={{
                  ...styles.stepCircle,
                  background: step > i + 1 ? "#22c55e" : step === i + 1 ? "#f59e0b" : "#334155",
                  color: step >= i + 1 ? "#000" : "#64748b",
                  fontWeight: step === i + 1 ? 700 : 400,
                }}
              >
                {step > i + 1 ? "✓" : i + 1}
              </div>
              <span style={{ ...styles.stepLabel, color: step === i + 1 ? "#f59e0b" : "#64748b" }}>{s}</span>
              {i < 2 && <div style={styles.stepLine} />}
            </div>
          ))}
        </div>
      </div>

      <div style={styles.body}>
        {/* ══════════════ PASO 1: DATOS DEL INGENIERO ══════════════ */}
        {step === 1 && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>👷 Datos de la Solicitud</h2>

            <Label>Nombre del Ingeniero</Label>
            <input
              style={styles.input}
              placeholder="Ej: Juan Pérez"
              value={form.ingeniero}
              onChange={(e) => setForm({ ...form, ingeniero: e.target.value })}
            />

            <Label>Cliente / Empresa</Label>
            <input
              style={styles.input}
              placeholder="Ej: Backus Lima Norte"
              value={form.cliente}
              onChange={(e) => setForm({ ...form, cliente: e.target.value })}
            />

            <Label>Equipo Afectado</Label>
            <select
              style={styles.input}
              value={form.equipo}
              onChange={(e) => setForm({ ...form, equipo: e.target.value })}
            >
              <option value="">Seleccionar equipo...</option>
              {EQUIPOS.map((eq) => (
                <option key={eq}>{eq}</option>
              ))}
            </select>

            <Label>Urgencia</Label>
            <div style={styles.urgRow}>
              {URGENCIAS.map((u) => (
                <button
                  key={u.id}
                  style={{
                    ...styles.urgBtn,
                    border: `2px solid ${form.urgencia === u.id ? u.color : "#334155"}`,
                    background: form.urgencia === u.id ? u.color + "22" : "transparent",
                    color: form.urgencia === u.id ? u.color : "#94a3b8",
                  }}
                  onClick={() => setForm({ ...form, urgencia: u.id })}
                >
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{u.label}</span>
                  <span style={{ fontSize: 11 }}>{u.desc}</span>
                </button>
              ))}
            </div>

            <Label>Foto del repuesto / equipo (opcional)</Label>
            <div
              style={styles.uploadBox}
              onClick={() => fileRef.current.click()}
            >
              {fotoAdjunta ? (
                <span style={{ color: "#22c55e" }}>📎 {fotoAdjunta.name}</span>
              ) : (
                <span style={{ color: "#475569" }}>📷 Toca para adjuntar foto</span>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: "none" }}
                onChange={(e) => setFotoAdjunta(e.target.files[0])}
              />
            </div>

            <button
              style={{ ...styles.btnPrimary, opacity: validStep1 ? 1 : 0.4 }}
              disabled={!validStep1}
              onClick={() => setStep(2)}
            >
              Ir al catálogo →
            </button>
          </div>
        )}

        {/* ══════════════ PASO 2: CATÁLOGO ══════════════ */}
        {step === 2 && (
          <div>
            {/* Buscador */}
            <div style={styles.searchBar}>
              <span style={styles.searchIcon}>🔍</span>
              <input
                style={styles.searchInput}
                placeholder="Buscar por nombre o código..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            {/* Categorías */}
            <div style={styles.catRow}>
              {CATEGORIAS.map((c) => (
                <button
                  key={c}
                  style={{
                    ...styles.catBtn,
                    background: categoria === c ? "#f59e0b" : "#1e293b",
                    color: categoria === c ? "#000" : "#94a3b8",
                    fontWeight: categoria === c ? 700 : 400,
                  }}
                  onClick={() => setCategoria(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Grid de repuestos */}
            <div style={styles.grid}>
              {repuestosFiltrados.map((rep) => {
                const qty = carrito[rep.id] || 0;
                const sinStock = rep.stock === 0;
                return (
                  <div
                    key={rep.id}
                    style={{
                      ...styles.repCard,
                      border: qty > 0 ? "2px solid #f59e0b" : "2px solid #1e293b",
                      opacity: sinStock ? 0.5 : 1,
                    }}
                  >
                    <div style={styles.repEmoji}>{rep.imagen}</div>
                    <div style={styles.repCod}>{rep.codigo}</div>
                    <div style={styles.repNombre}>{rep.nombre}</div>
                    <div style={styles.repDesc}>{rep.descripcion}</div>
                    <div style={styles.repStock}>
                      <span style={{ color: rep.stock <= 3 ? "#ef4444" : "#22c55e" }}>
                        {sinStock ? "SIN STOCK" : `Stock: ${rep.stock}`}
                      </span>
                    </div>
                    {!sinStock && (
                      <div style={styles.qtyRow}>
                        <button
                          style={styles.qtyBtn}
                          onClick={() => ajustarCantidad(rep.id, -1)}
                          disabled={qty === 0}
                        >−</button>
                        <span style={styles.qtyNum}>{qty}</span>
                        <button
                          style={styles.qtyBtn}
                          onClick={() => ajustarCantidad(rep.id, 1)}
                          disabled={qty >= rep.stock}
                        >+</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer fijo con carrito */}
            <div style={styles.cartBar}>
              <button style={styles.btnSecondary} onClick={() => setStep(1)}>← Volver</button>
              <div style={styles.cartInfo}>
                🛒 <strong style={{ color: "#f59e0b" }}>{totalItems}</strong> ítem{totalItems !== 1 ? "s" : ""}
              </div>
              <button
                style={{ ...styles.btnPrimary, opacity: validStep2 ? 1 : 0.4, flex: 1 }}
                disabled={!validStep2}
                onClick={() => setStep(3)}
              >
                Ver resumen →
              </button>
            </div>
          </div>
        )}

        {/* ══════════════ PASO 3: RESUMEN & ENVÍO ══════════════ */}
        {step === 3 && !enviado && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>📋 Resumen de Solicitud</h2>

            {/* Datos */}
            <div style={styles.resumeBlock}>
              <div style={styles.resumeRow}><span style={styles.rl}>Ingeniero</span><span style={styles.rv}>{form.ingeniero}</span></div>
              <div style={styles.resumeRow}><span style={styles.rl}>Cliente</span><span style={styles.rv}>{form.cliente}</span></div>
              <div style={styles.resumeRow}><span style={styles.rl}>Equipo</span><span style={styles.rv}>{form.equipo}</span></div>
              <div style={styles.resumeRow}>
                <span style={styles.rl}>Urgencia</span>
                <span style={{ ...styles.rv, color: urg.color, fontWeight: 700 }}>{urg.label} ({urg.desc})</span>
              </div>
            </div>

            {/* Items */}
            <div style={styles.resumeBlock}>
              <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Repuestos</div>
              {itemsCarrito.map((r) => (
                <div key={r.id} style={styles.itemRow}>
                  <span style={styles.itemEmoji}>{r.imagen}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#f1f5f9", fontSize: 13, fontWeight: 600 }}>{r.nombre}</div>
                    <div style={{ color: "#64748b", fontSize: 11 }}>{r.codigo}</div>
                  </div>
                  <div style={styles.itemQty}>×{carrito[r.id]}</div>
                </div>
              ))}
            </div>

            {/* Notas */}
            <Label>Notas adicionales</Label>
            <textarea
              style={{ ...styles.input, minHeight: 80, resize: "vertical" }}
              placeholder="Descripción del fallo, observaciones del equipo..."
              value={form.notas}
              onChange={(e) => setForm({ ...form, notas: e.target.value })}
            />

            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button style={styles.btnSecondary} onClick={() => setStep(2)}>← Editar</button>
              <button style={{ ...styles.btnPrimary, flex: 1 }} onClick={handleEnviar}>
                📧 Enviar solicitud
              </button>
            </div>

            <p style={{ color: "#475569", fontSize: 11, textAlign: "center", marginTop: 12 }}>
              Se abrirá tu app de correo con el formulario listo para enviar
            </p>
          </div>
        )}

        {/* ══════════════ ENVIADO ══════════════ */}
        {enviado && (
          <div style={{ ...styles.card, textAlign: "center", padding: "48px 24px" }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
            <h2 style={{ color: "#22c55e", fontFamily: "'Courier New', monospace", marginBottom: 8 }}>¡Solicitud enviada!</h2>
            <p style={{ color: "#94a3b8", marginBottom: 8 }}>El asistente recibirá tu correo con el detalle completo.</p>
            <div style={{ ...styles.resumeBlock, textAlign: "left", marginBottom: 24 }}>
              <div style={styles.resumeRow}><span style={styles.rl}>Ingeniero</span><span style={styles.rv}>{form.ingeniero}</span></div>
              <div style={styles.resumeRow}><span style={styles.rl}>Items</span><span style={styles.rv}>{totalItems} repuesto{totalItems !== 1 ? "s" : ""}</span></div>
              <div style={styles.resumeRow}><span style={styles.rl}>Urgencia</span><span style={{ ...styles.rv, color: urg.color }}>{urg.label}</span></div>
            </div>
            <button
              style={styles.btnPrimary}
              onClick={() => {
                setStep(1);
                setCarrito({});
                setForm({ ingeniero: "", equipo: "", cliente: "", urgencia: "normal", notas: "" });
                setEnviado(false);
                setFotoAdjunta(null);
              }}
            >
              + Nueva solicitud
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── COMPONENTES AUXILIARES ───────────────────────────────────────────────────
function Label({ children }) {
  return <div style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6, marginTop: 14 }}>{children}</div>;
}

// ─── ESTILOS ──────────────────────────────────────────────────────────────────
const styles = {
  app: {
    background: "#0a0f1a",
    minHeight: "100vh",
    fontFamily: "'Courier New', 'Lucida Console', monospace",
    color: "#f1f5f9",
    maxWidth: 480,
    margin: "0 auto",
    position: "relative",
  },
  header: {
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    borderBottom: "2px solid #f59e0b",
    padding: "20px 20px 0",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  headerTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  headerLabel: { color: "#f59e0b", fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" },
  headerTitle: { color: "#f1f5f9", fontSize: 20, fontWeight: 700, margin: 0, lineHeight: 1.2 },
  badge: { background: "#f59e0b22", border: "1px solid #f59e0b", color: "#f59e0b", fontSize: 10, padding: "3px 8px", borderRadius: 4, fontWeight: 700 },
  stepper: { display: "flex", alignItems: "center", paddingBottom: 16 },
  stepWrapper: { display: "flex", alignItems: "center", gap: 6, flex: 1 },
  stepCircle: { width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0, transition: "all 0.3s" },
  stepLabel: { fontSize: 11, fontWeight: 600, whiteSpace: "nowrap" },
  stepLine: { flex: 1, height: 1, background: "#334155" },
  body: { padding: "16px 16px 100px" },
  card: { background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: "20px 16px" },
  cardTitle: { color: "#f1f5f9", fontSize: 16, fontWeight: 700, margin: "0 0 4px", borderBottom: "1px solid #1e293b", paddingBottom: 12 },
  input: {
    width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8,
    color: "#f1f5f9", padding: "12px 14px", fontSize: 14, fontFamily: "inherit",
    boxSizing: "border-box", outline: "none", transition: "border 0.2s",
  },
  urgRow: { display: "flex", gap: 8 },
  urgBtn: { flex: 1, borderRadius: 8, padding: "10px 4px", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, cursor: "pointer", transition: "all 0.2s", fontFamily: "inherit" },
  uploadBox: { background: "#1e293b", border: "2px dashed #334155", borderRadius: 8, padding: "16px", textAlign: "center", cursor: "pointer", fontSize: 13 },
  btnPrimary: { background: "#f59e0b", color: "#000", border: "none", borderRadius: 8, padding: "14px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", width: "100%", transition: "opacity 0.2s" },
  btnSecondary: { background: "transparent", color: "#94a3b8", border: "1px solid #334155", borderRadius: 8, padding: "14px 16px", fontSize: 14, cursor: "pointer", fontFamily: "inherit" },
  searchBar: { display: "flex", alignItems: "center", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "0 12px", marginBottom: 12 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { background: "transparent", border: "none", color: "#f1f5f9", fontSize: 14, flex: 1, padding: "12px 0", outline: "none", fontFamily: "inherit" },
  catRow: { display: "flex", gap: 8, overflowX: "auto", marginBottom: 14, paddingBottom: 4 },
  catBtn: { borderRadius: 20, padding: "6px 12px", fontSize: 12, border: "none", cursor: "pointer", whiteSpace: "nowrap", fontFamily: "inherit", transition: "all 0.2s" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 80 },
  repCard: { background: "#0f172a", borderRadius: 10, padding: "12px 10px", transition: "border 0.2s" },
  repEmoji: { fontSize: 28, marginBottom: 6 },
  repCod: { color: "#f59e0b", fontSize: 10, fontWeight: 700, letterSpacing: 0.5 },
  repNombre: { color: "#f1f5f9", fontSize: 12, fontWeight: 700, lineHeight: 1.3, margin: "4px 0" },
  repDesc: { color: "#64748b", fontSize: 10, lineHeight: 1.4, marginBottom: 8 },
  repStock: { fontSize: 11, fontWeight: 600, marginBottom: 8 },
  qtyRow: { display: "flex", alignItems: "center", gap: 8, justifyContent: "center" },
  qtyBtn: { width: 28, height: 28, background: "#1e293b", border: "1px solid #334155", borderRadius: 6, color: "#f1f5f9", fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "inherit" },
  qtyNum: { color: "#f59e0b", fontWeight: 700, fontSize: 16, minWidth: 20, textAlign: "center" },
  cartBar: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: "#0f172a", borderTop: "2px solid #f59e0b", padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, boxSizing: "border-box", zIndex: 100 },
  cartInfo: { color: "#94a3b8", fontSize: 14, whiteSpace: "nowrap" },
  resumeBlock: { background: "#1e293b", borderRadius: 8, padding: "12px", marginBottom: 12 },
  resumeRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "6px 0", borderBottom: "1px solid #0f172a" },
  rl: { color: "#64748b", fontSize: 12 },
  rv: { color: "#f1f5f9", fontSize: 13, fontWeight: 600, textAlign: "right", maxWidth: "60%" },
  itemRow: { display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #0f172a" },
  itemEmoji: { fontSize: 20 },
  itemQty: { color: "#f59e0b", fontWeight: 700, fontSize: 14 },
};
