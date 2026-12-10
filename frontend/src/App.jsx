import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as ChartTooltip,
  XAxis, YAxis,
} from "recharts";
import { api, apiError, apiOrigin } from "./api";
import MapView from "./MapView";

const riskColor = { Rendah: "bg-green-100 text-green-800", Sedang: "bg-amber-100 text-amber-800", Tinggi: "bg-red-100 text-red-800" };
const statuses = { Menunggu: "bg-amber-100 text-amber-800", Diproses: "bg-blue-100 text-blue-800", Selesai: "bg-green-100 text-green-800" };
const numberFormat = new Intl.NumberFormat("id-ID");
const areaPath = "/kecamatan";

function useRemote(url, enabled = true) {
  const [state, setState] = useState({ data: null, loading: Boolean(enabled), error: "" });
  const reload = useCallback(async () => {
    if (!enabled) return;
    setState((old) => ({ ...old, loading: true, error: "" }));
    try {
      const { data } = await api.get(url);
      setState({ data: data.data ?? data, loading: false, error: "" });
    } catch (error) {
      setState({ data: null, loading: false, error: apiError(error) });
    }
  }, [url, enabled]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div><p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-leaf">{eyebrow}</p>
      <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>
      {description && <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/65">{description}</p>}</div>
    {action}
  </div>;
}

function Notice({ error, loading, children }) {
  if (loading) return <div className="rounded-2xl bg-white/70 p-8 text-center text-sm text-ink/60 shadow-soft">Memuat informasi…</div>;
  if (error) return <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">{error}</div>;
  return children;
}

function Button({ children, className = "", ...props }) {
  return <button className={`rounded-xl bg-leaf px-5 py-3 text-sm font-bold text-white transition hover:bg-[#39572c] disabled:cursor-not-allowed disabled:opacity-50 ${className}`} {...props}>{children}</button>;
}

function RiskBadge({ level }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${riskColor[level] || "bg-stone-100 text-stone-600"}`}>{level || "Belum ditentukan"}</span>;
}

function StatCard({ label, value, note, icon }) {
  return <div className="rounded-2xl border border-ink/5 bg-white p-5 shadow-soft">
    <div className="mb-5 flex items-center justify-between"><span className="text-sm text-ink/60">{label}</span><span className="grid h-10 w-10 place-items-center rounded-xl bg-cream text-xl">{icon}</span></div>
    <p className="font-serif text-3xl font-semibold">{value ?? "—"}</p><p className="mt-1 text-xs text-ink/45">{note}</p>
  </div>;
}

function Header({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    ["Beranda", "/"], ["Peta", "/peta"], ["Kecamatan", areaPath],
    ["Kejadian", "/kejadian"], ["Posko", "/posko"], ["Lapor", "/lapor"],
  ];
  return <header className="sticky top-0 z-[1000] border-b border-ink/5 bg-cream/95 backdrop-blur">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-7">
      <Link to="/" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}>
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-leaf text-lg text-white">⌁</span>
        <span><span className="block font-serif text-lg font-bold leading-tight">RuangBanjir</span><span className="text-[10px] uppercase tracking-[.16em] text-ink/50">Pangkalpinang</span></span>
      </Link>
      <button className="rounded-lg border border-ink/10 px-3 py-2 text-sm md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Buka navigasi">☰</button>
      <nav className={`${menuOpen ? "absolute left-0 right-0 top-full flex flex-col border-b border-ink/10 bg-cream p-4 shadow-soft" : "hidden"} gap-1 md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 md:shadow-none`}>
        {links.map(([label, to]) => <NavLink key={to} to={to} end={to === "/"} onClick={() => setMenuOpen(false)} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-white text-leaf" : "text-ink/70 hover:bg-white/70"}`}>{label}</NavLink>)}
        {user?.role === "admin" && <NavLink to="/admin" onClick={() => setMenuOpen(false)} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-white text-leaf" : "text-ink/70 hover:bg-white/70"}`}>Admin</NavLink>}
        {user ? <div className="flex items-center gap-3 px-3 py-2 md:ml-2 md:border-l md:border-ink/10">
          <Link to="/profil" className="text-sm font-semibold">{user.full_name}</Link>
          <button onClick={onLogout} className="text-xs text-bark underline">Keluar</button>
        </div> : <Link to="/masuk" className="mt-2 rounded-xl bg-leaf px-4 py-2.5 text-center text-sm font-bold text-white md:mt-0">Masuk</Link>}
      </nav>
    </div>
  </header>;
}

function Footer() {
  return <footer className="mt-16 border-t border-ink/10 bg-[#eee6da]"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-xs text-ink/55 sm:px-7 md:flex-row md:items-center md:justify-between">
    <p>RuangBanjir · Informasi kebencanaan Kota Pangkalpinang</p><p>Data wilayah: KLHS RPJMD 2025–2029 · Kejadian: BPBD</p>
  </div></footer>;
}

function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("banjir_user") || "null"); } catch { return null; }
  });
  const navigate = useNavigate();
  const login = (data) => {
    localStorage.setItem("banjir_token", data.token);
    localStorage.setItem("banjir_user", JSON.stringify(data.user));
    setUser(data.user);
    navigate(data.user.role === "admin" ? "/admin" : "/");
  };
  const logout = () => {
    localStorage.removeItem("banjir_token");
    localStorage.removeItem("banjir_user");
    setUser(null);
    navigate("/");
  };
  return <div className="min-h-screen">
    <Header user={user} onLogout={logout} />
    <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-8 sm:px-7 sm:py-12">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/peta" element={<MapPage />} />
        <Route path={areaPath} element={<AreasPage />} />
        <Route path={`${areaPath}/:id`} element={<AreaDetail />} />
        <Route path="/kejadian" element={<IncidentsPage />} />
        <Route path="/posko" element={<SheltersPage />} />
        <Route path="/masuk" element={<AuthPage mode="login" onAuth={login} />} />
        <Route path="/daftar" element={<AuthPage mode="register" onAuth={login} />} />
        <Route path="/lapor" element={<ReportPage user={user} />} />
        <Route path="/laporan-saya" element={<MyReports user={user} />} />
        <Route path="/profil" element={<ProfilePage user={user} />} />
        <Route path="/admin/*" element={<AdminPage user={user} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
  </div>;
}

function Home() {
  const areas = useRemote("/areas");
  const incidents = useRemote("/incidents");
  const points = useRemote("/evacuation-points");
  return <div>
    <section className="relative overflow-hidden rounded-[30px] bg-[#e8eddf] px-6 py-10 sm:px-12 sm:py-14">
      <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full bg-sage/25 blur-2xl" />
      <div className="relative grid items-center gap-10 md:grid-cols-[1.05fr_.95fr]">
        <div><p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-leaf">Kenali risiko · Temukan tempat aman</p>
          <h1 className="max-w-xl font-serif text-4xl font-semibold leading-[1.13] sm:text-5xl">Bersama lebih siap menghadapi <span className="text-leaf">banjir.</span></h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-ink/65">Jelajahi peta kerawanan, kenali riwayat kejadian, dan temukan posko evakuasi di Kota Pangkalpinang.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link to="/peta" className="rounded-xl bg-leaf px-5 py-3 text-sm font-bold text-white">Jelajahi peta →</Link><Link to="/lapor" className="rounded-xl border border-leaf/20 bg-white/70 px-5 py-3 text-sm font-bold text-leaf">Laporkan kejadian</Link></div>
        </div>
        <div className="h-[300px] overflow-hidden rounded-[24px] shadow-soft sm:h-[360px]"><MapView areas={areas.data || []} incidents={incidents.data || []} points={points.data || []} showIncidents={false} showPoints={false} /></div>
      </div>
    </section>
    <section className="py-12">
      <div className="mb-6 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.17em] text-leaf">Informasi cepat</p><h2 className="mt-2 font-serif text-2xl font-semibold">Pangkalpinang dalam data</h2></div><Link to="/kecamatan" className="text-sm font-bold text-leaf">Lihat kecamatan →</Link></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Kecamatan terpetakan" value={areas.data?.length} note="Mencakup seluruh kecamatan" icon="⌖" />
        <StatCard label="Riwayat kejadian" value={incidents.data?.length} note="Catatan kejadian terdokumentasi" icon="≈" />
        <StatCard label="Posko evakuasi" value={points.data?.length} note="Titik yang tersedia pada basis data" icon="⌂" />
      </div>
    </section>
    <section className="grid gap-5 md:grid-cols-3">
      <QuickCard icon="◉" title="Peta interaktif" text="Lihat tingkat risiko kecamatan, kejadian, dan titik posko." link="/peta" label="Buka peta" />
      <QuickCard icon="▤" title="Kenali wilayah" text="Pelajari komposisi luas area berdasarkan kelas bahaya." link="/kecamatan" label="Jelajahi data" />
      <QuickCard icon="✳" title="Laporkan banjir" text="Bantu dokumentasikan kondisi terkini di sekitar Anda." link="/lapor" label="Buat laporan" />
    </section>
    <p className="mt-9 rounded-2xl border border-bark/10 bg-white/60 p-4 text-xs leading-5 text-ink/55">Catatan data: batas poligon dan sebagian koordinat kejadian belum tersedia. Lingkaran pada peta kecamatan merupakan penanda ilustratif, bukan batas resmi.</p>
  </div>;
}

function QuickCard({ icon, title, text, link, label }) {
  return <div className="rounded-2xl border border-ink/5 bg-white p-6 shadow-soft"><span className="grid h-11 w-11 place-items-center rounded-xl bg-cream text-xl text-leaf">{icon}</span><h3 className="mt-5 font-serif text-xl font-semibold">{title}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-ink/60">{text}</p><Link className="mt-4 inline-block text-sm font-bold text-leaf" to={link}>{label} →</Link></div>;
}

function MapPage() {
  const areas = useRemote("/areas");
  const incidents = useRemote("/incidents");
  const points = useRemote("/evacuation-points");
  const [layers, setLayers] = useState({ areas: true, incidents: true, points: true });
  const error = areas.error || incidents.error || points.error;
  const loading = areas.loading || incidents.loading || points.loading;
  const toggle = (key) => setLayers((value) => ({ ...value, [key]: !value[key] }));
  return <div><PageHeading eyebrow="Jelajah wilayah" title="Peta kerawanan banjir" description="Peta interaktif kecamatan, riwayat kejadian, dan lokasi posko evakuasi di Pangkalpinang." />
    <Notice loading={loading} error={error}><div className="grid gap-5 lg:grid-cols-[1fr_260px]">
      <div className="h-[560px]"><MapView areas={areas.data || []} incidents={incidents.data || []} points={points.data || []} showAreas={layers.areas} showIncidents={layers.incidents} showPoints={layers.points} /></div>
      <aside className="rounded-2xl bg-white p-5 shadow-soft"><h2 className="font-serif text-lg font-semibold">Lapisan peta</h2>
        <div className="mt-4 space-y-3">{[["areas", "Kerawanan kecamatan"], ["incidents", "Kejadian banjir"], ["points", "Posko evakuasi"]].map(([key, label]) => <label key={key} className="flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={layers[key]} onChange={() => toggle(key)} className="accent-leaf" />{label}</label>)}</div>
        <div className="my-5 border-t border-ink/10" /><h3 className="text-xs font-bold uppercase tracking-wider text-ink/50">Tingkat risiko</h3>
        <div className="mt-3 space-y-2 text-sm">{[["#538b50", "Rendah"], ["#e5a33b", "Sedang"], ["#bd5545", "Tinggi"]].map(([color, label]) => <p key={label} className="flex items-center gap-2"><i className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />{label}</p>)}</div>
        <p className="mt-5 rounded-xl bg-cream p-3 text-xs leading-5 text-ink/60">Batas wilayah belum tersedia. Lingkaran kecamatan bersifat ilustratif. Kejadian tanpa koordinat tidak ditampilkan di peta.</p>
      </aside>
    </div></Notice>
  </div>;
}

function AreasPage() {
  const remote = useRemote("/areas");
  return <div><PageHeading eyebrow="Data wilayah" title="Kecamatan Pangkalpinang" description="Ringkasan risiko dan komposisi luas area bahaya banjir pada tujuh kecamatan." />
    <Notice {...remote}>{remote.data?.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{remote.data.map((area) => <AreaCard key={area.area_id} area={area} />)}</div> : <EmptyState text="Data kecamatan belum tersedia." />}</Notice>
    <p className="mt-6 text-xs text-ink/50">Sumber data luas bahaya: KLHS RPJMD Kota Pangkalpinang 2025–2029 dan KRB BPBD 2023.</p>
  </div>;
}

function AreaCard({ area }) {
  const high = Number(area.area_high_ha || 0);
  const medium = Number(area.area_medium_ha || 0);
  const low = Number(area.area_low_ha || 0);
  return <Link to={`${areaPath}/${area.area_id}`} className="group rounded-2xl border border-ink/5 bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-start justify-between gap-3"><div><p className="text-xs text-ink/50">{area.district}</p><h3 className="mt-1 font-serif text-lg font-semibold">{area.area_name}</h3></div><RiskBadge level={area.risk_level} /></div>
    <div className="mt-6 grid grid-cols-2 gap-3"><MiniValue label="Total area" value={area.total_area_ha} /><MiniValue label="Kelas tinggi" value={area.area_high_ha} /></div>
    <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-stone-100"><span className="bg-green-500" style={{ width: `${low + medium + high ? low / (low + medium + high) * 100 : 0}%` }} /><span className="bg-amber-400" style={{ width: `${low + medium + high ? medium / (low + medium + high) * 100 : 0}%` }} /><span className="bg-red-500" style={{ width: `${low + medium + high ? high / (low + medium + high) * 100 : 0}%` }} /></div>
    <p className="mt-4 text-xs font-bold text-leaf group-hover:underline">Lihat rincian →</p>
  </Link>;
}

function MiniValue({ label, value }) {
  return <div><p className="text-xs text-ink/45">{label}</p><p className="mt-1 text-sm font-bold">{numberFormat.format(Number(value || 0))} <small className="font-normal text-ink/50">ha</small></p></div>;
}

function AreaDetail() {
  const { id } = useParams();
  const remote = useRemote(`/areas/${id}`);
  const area = remote.data;
  const chartData = useMemo(() => area ? [
    { name: "Tidak rawan", luas: Number(area.area_none_ha || 0), fill: "#8FAE7E" },
    { name: "Rendah", luas: Number(area.area_low_ha || 0), fill: "#538b50" },
    { name: "Sedang", luas: Number(area.area_medium_ha || 0), fill: "#e5a33b" },
    { name: "Tinggi", luas: Number(area.area_high_ha || 0), fill: "#bd5545" },
  ] : [], [area]);
  return <div><Link to={areaPath} className="mb-6 inline-block text-sm font-bold text-leaf">← Semua kecamatan</Link>
    <Notice {...remote}>{area && <><PageHeading eyebrow={area.district} title={area.area_name} description={area.description} action={<RiskBadge level={area.risk_level} />} />
      <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]"><div className="space-y-4">
        <div className="rounded-2xl bg-white p-5 shadow-soft"><p className="text-xs uppercase tracking-wider text-ink/45">Luas keseluruhan</p><p className="mt-2 font-serif text-3xl font-semibold">{numberFormat.format(Number(area.total_area_ha || 0))} ha</p></div>
        {chartData.map((item) => <div key={item.name} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-soft"><span className="flex items-center gap-2 text-sm"><i className="h-3 w-3 rounded-full" style={{ background: item.fill }} />{item.name}</span><b className="text-sm">{numberFormat.format(item.luas)} ha</b></div>)}
        <p className="text-xs leading-5 text-ink/50">Sumber: {area.data_source || "KLHS RPJMD 2025–2029, BPBD"}{area.data_year ? ` · ${area.data_year}` : ""}</p>
      </div><div className="rounded-2xl bg-white p-5 shadow-soft"><h2 className="font-serif text-xl font-semibold">Komposisi luas bahaya</h2><div className="mt-4 h-[330px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ left: 10, right: 12, top: 10, bottom: 10 }}><CartesianGrid strokeDasharray="3 3" stroke="#eee8dd" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><ChartTooltip formatter={(value) => [`${numberFormat.format(value)} ha`, "Luas"]} /><Area dataKey="luas" type="monotone" stroke="#4A6B3A" fill="#8FAE7E" fillOpacity={0.45} /></AreaChart></ResponsiveContainer></div></div></div>
    </>}</Notice>
  </div>;
}

function IncidentsPage() {
  const remote = useRemote("/incidents");
  return <div><PageHeading eyebrow="Catatan lapangan" title="Riwayat kejadian banjir" description="Peristiwa terdokumentasi beserta tinggi genangan, dampak, dan sumber informasi." />
    <Notice {...remote}>{remote.data?.length ? <div className="space-y-3">{remote.data.map((item) => <article key={item.incident_id} className="rounded-2xl bg-white p-5 shadow-soft sm:flex sm:items-start sm:justify-between sm:gap-6"><div><p className="text-xs font-bold uppercase tracking-wider text-bark">{formatDate(item.event_date)} · {item.district}</p><h2 className="mt-2 font-serif text-xl font-semibold">{item.location_name || "Lokasi belum dicantumkan"}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-ink/65">{item.impact_description || "Dampak belum tersedia."}</p><p className="mt-3 text-xs text-ink/45">Sumber: {item.source_name || "Belum dicantumkan"}</p></div><div className="mt-4 min-w-36 rounded-xl bg-cream p-4 sm:mt-0"><p className="text-xs text-ink/50">Kisaran tinggi air</p><p className="mt-1 font-bold">{waterRange(item)}</p></div></article>)}</div> : <EmptyState text="Belum ada riwayat kejadian." />}</Notice>
  </div>;
}

function SheltersPage() {
  const remote = useRemote("/evacuation-points");
  const [position, setPosition] = useState(null);
  const [geoError, setGeoError] = useState("");
  const sorted = useMemo(() => {
    const points = remote.data || [];
    if (!position) return points;
    return [...points].map((point) => ({ ...point, distance: point.latitude == null ? Infinity : distanceKm(position, { latitude: point.latitude, longitude: point.longitude }) })).sort((a, b) => a.distance - b.distance);
  }, [remote.data, position]);
  const locate = () => {
    if (!navigator.geolocation) { setGeoError("Peramban Anda tidak mendukung lokasi."); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setPosition({ latitude: coords.latitude, longitude: coords.longitude }); setGeoError(""); },
      () => setGeoError("Lokasi tidak dapat diakses. Periksa izin lokasi pada peramban Anda."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  return <div><PageHeading eyebrow="Tempat perlindungan" title="Posko evakuasi" description="Temukan posko, kapasitas, alamat, dan jarak dari lokasi Anda." action={<Button onClick={locate}>◎ Gunakan lokasi saya</Button>} />
    {geoError && <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{geoError}</p>}
    <Notice {...remote}>{sorted.length ? <div className="grid gap-4 md:grid-cols-2">{sorted.map((point) => <article key={point.point_id} className="rounded-2xl bg-white p-5 shadow-soft"><div className="flex items-start justify-between gap-3"><div><p className="text-xs text-leaf">{point.district}</p><h2 className="mt-1 font-serif text-xl font-semibold">{point.point_name}</h2></div>{Number.isFinite(point.distance) && <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-leaf">{point.distance.toFixed(1)} km</span>}</div><p className="mt-3 text-sm leading-6 text-ink/60">{point.address || "Alamat belum tersedia."}</p><div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink/60"><span>⌂ Kapasitas: {point.capacity ? `${numberFormat.format(point.capacity)} orang` : "Belum diketahui"}</span><span>☎ {point.contact_person || "Kontak belum tersedia"}</span></div>{point.latitude == null && <p className="mt-3 text-xs text-bark">Koordinat lokasi belum tersedia.</p>}</article>)}</div> : <EmptyState text="Belum ada posko yang tersedia." />}</Notice>
  </div>;
}

function ReportPage({ user }) {
  const areas = useRemote("/areas");
  const [picked, setPicked] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault();
    if (!user) { navigate("/masuk"); return; }
    const formElement = event.currentTarget;
    setError(""); setMessage("");
    const form = new FormData(event.currentTarget);
    if (picked) { form.append("latitude", picked.latitude); form.append("longitude", picked.longitude); }
    setSending(true);
    try {
      await api.post("/reports", form);
      setMessage("Laporan berhasil dikirim. Terima kasih telah membantu warga Pangkalpinang.");
      formElement.reset(); setPicked(null);
    } catch (e) { setError(apiError(e)); }
    finally { setSending(false); }
  };
  return <div><PageHeading eyebrow="Partisipasi warga" title="Laporkan kejadian banjir" description="Lengkapi informasi kejadian dan pilih titik perkiraan di peta. Laporan akan ditinjau oleh admin." />
    {message && <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-800">{message} <Link className="font-bold underline" to="/laporan-saya">Lihat laporan saya</Link></div>}
    {error && <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</div>}
    {!user && <div className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Anda perlu <Link to="/masuk" className="font-bold underline">masuk</Link> untuk mengirim laporan.</div>}
    <form onSubmit={submit} className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4 rounded-2xl bg-white p-5 shadow-soft">
        <label className="form-label">Kecamatan<select name="area_id" required className="form-control"><option value="">Pilih kecamatan</option>{(areas.data || []).map((area) => <option key={area.area_id} value={area.area_id}>{area.area_name}</option>)}</select></label>
        <label className="form-label">Deskripsi kejadian<textarea name="description" rows="5" required minLength="8" className="form-control" placeholder="Ceritakan kondisi, waktu kejadian, atau dampak yang terlihat…" /></label>
        <label className="form-label">Foto kejadian <span className="font-normal text-ink/40">(opsional, maks. 5 MB)</span><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="form-control file:mr-3 file:rounded-lg file:border-0 file:bg-cream file:px-3 file:py-2" /></label>
        <p className="rounded-xl bg-cream p-3 text-xs leading-5 text-ink/60">{picked ? `Titik dipilih: ${picked.latitude.toFixed(5)}, ${picked.longitude.toFixed(5)}` : "Pilih titik kejadian pada peta di sebelah kanan. Koordinat bersifat opsional."}</p>
        <Button type="submit" disabled={sending || areas.loading}>{sending ? "Mengirim…" : user ? "Kirim laporan" : "Masuk untuk melapor"}</Button>
      </div>
      <div className="h-[430px]"><MapView areas={areas.data || []} showAreas={false} showIncidents={false} showPoints={false} allowPick onPick={setPicked} pickedLocation={picked} /></div>
    </form>
  </div>;
}

function MyReports({ user }) {
  const remote = useRemote("/reports", Boolean(user));
  if (!user) return <AuthPrompt text="Masuk untuk melihat status laporan Anda." />;
  return <div><PageHeading eyebrow="Aktivitas Anda" title="Laporan saya" description="Pantau perkembangan laporan banjir yang pernah Anda kirim." />
    <Notice {...remote}>{remote.data?.length ? <div className="space-y-3">{remote.data.map((report) => <article key={report.report_id} className="rounded-2xl bg-white p-5 shadow-soft"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs text-ink/50">{formatDate(report.report_date)} · {report.district}</p><p className="mt-2 font-medium">{report.description}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${statuses[report.status]}`}>{report.status}</span></div>{report.photo_url &&     <a className="mt-3 inline-block text-xs font-bold text-leaf underline" href={`${apiOrigin}${report.photo_url}`} target="_blank" rel="noreferrer">Lihat foto</a>}</article>)}</div> : <EmptyState text="Anda belum mengirim laporan." />}</Notice>
  </div>;
}

function ProfilePage({ user }) {
  const remote = useRemote("/auth/me", Boolean(user));
  if (!user) return <AuthPrompt text="Masuk untuk melihat profil Anda." />;
  return <div className="mx-auto max-w-2xl"><PageHeading eyebrow="Akun Anda" title="Profil pengguna" description="Informasi akun yang digunakan untuk mengirim dan memantau laporan." />
    <Notice {...remote}>{remote.data && <div className="rounded-2xl bg-white p-6 shadow-soft sm:p-8">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-cream text-2xl text-leaf">{remote.data.full_name?.[0]?.toUpperCase() || "♙"}</div>
      <h2 className="mt-4 font-serif text-2xl font-semibold">{remote.data.full_name}</h2>
      <p className="mt-1 text-sm text-ink/55">{remote.data.email}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-cream p-4"><p className="text-xs text-ink/50">Peran akun</p><p className="mt-1 font-semibold">{remote.data.role === "admin" ? "Administrator" : "Masyarakat"}</p></div><div className="rounded-xl bg-cream p-4"><p className="text-xs text-ink/50">Terdaftar</p><p className="mt-1 font-semibold">{formatDate(remote.data.created_at)}</p></div></div>
      <Link to="/laporan-saya" className="mt-6 inline-block text-sm font-bold text-leaf underline">Lihat laporan saya →</Link>
    </div>}</Notice>
  </div>;
}

function AuthPage({ mode, onAuth }) {
  const isRegister = mode === "register";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setError(""); setBusy(true);
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try { const { data } = await api.post(isRegister ? "/auth/register" : "/auth/login", form); onAuth(data.data); }
    catch (e) { setError(apiError(e)); }
    finally { setBusy(false); }
  };
  return <div className="mx-auto max-w-md py-5"><div className="rounded-[26px] bg-white p-6 shadow-soft sm:p-9">
    <p className="text-xs font-bold uppercase tracking-[.18em] text-leaf">{isRegister ? "Bergabung" : "Selamat datang kembali"}</p>
    <h1 className="mt-2 font-serif text-3xl font-semibold">{isRegister ? "Buat akun warga" : "Masuk ke RuangBanjir"}</h1>
    <p className="mt-3 text-sm leading-6 text-ink/60">{isRegister ? "Akun diperlukan untuk mengirim laporan dan memantau statusnya." : "Masuk untuk mengirim laporan banjir atau mengelola informasi."}</p>
    {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <form className="mt-6 space-y-4" onSubmit={submit}>
      {isRegister && <label className="form-label">Nama lengkap<input name="full_name" required maxLength="100" className="form-control" /></label>}
      <label className="form-label">Email<input name="email" type="email" required className="form-control" /></label>
      <label className="form-label">Kata sandi<input name="password" type="password" required minLength="8" className="form-control" /></label>
      <Button className="w-full" disabled={busy}>{busy ? "Memproses…" : isRegister ? "Daftar" : "Masuk"}</Button>
    </form>
    <p className="mt-5 text-center text-sm text-ink/60">{isRegister ? "Sudah punya akun?" : "Belum punya akun?"} <Link className="font-bold text-leaf underline" to={isRegister ? "/masuk" : "/daftar"}>{isRegister ? "Masuk" : "Daftar"}</Link></p>
  </div></div>;
}

const resources = {
  areas: { label: "Kecamatan", endpoint: "/areas", id: "area_id", fields: [
    ["area_name", "Nama area"], ["district", "Kecamatan"], ["city", "Kota"], ["risk_level", "Tingkat risiko", "select", ["Rendah", "Sedang", "Tinggi"]],
    ["area_none_ha", "Luas tidak rawan (ha)", "number"], ["area_low_ha", "Luas risiko rendah (ha)", "number"], ["area_medium_ha", "Luas risiko sedang (ha)", "number"], ["area_high_ha", "Luas risiko tinggi (ha)", "number"], ["total_area_ha", "Total luas (ha)", "number"], ["description", "Deskripsi", "textarea"], ["data_source", "Sumber data"], ["data_year", "Tahun data", "number"],
  ] },
  incidents: { label: "Kejadian", endpoint: "/incidents", id: "incident_id", fields: [
    ["area_id", "ID kecamatan", "number"], ["event_date", "Tanggal kejadian", "date"], ["location_name", "Nama lokasi"], ["water_level_min_cm", "Tinggi minimum (cm)", "number"], ["water_level_max_cm", "Tinggi maksimum (cm)", "number"], ["impact_description", "Dampak", "textarea"], ["source_name", "Sumber"],
  ] },
  points: { label: "Posko", endpoint: "/evacuation-points", id: "point_id", fields: [
    ["area_id", "ID kecamatan", "number"], ["point_name", "Nama posko"], ["address", "Alamat", "textarea"], ["capacity", "Kapasitas", "number"], ["contact_person", "Kontak"],
  ] },
};

function AdminPage({ user }) {
  const [tab, setTab] = useState("ringkasan");
  const [refresh, setRefresh] = useState(0);
  const stats = useRemote("/stats", Boolean(user?.role === "admin"));
  const data = useRemote(tab === "reports" ? "/reports" : tab === "users" ? "/users" : resources[tab]?.endpoint || "/stats", Boolean(user?.role === "admin" && !["ringkasan"].includes(tab)));
  if (!user) return <AuthPrompt text="Masuk sebagai administrator untuk membuka panel pengelolaan." />;
  if (user.role !== "admin") return <div className="rounded-2xl bg-amber-50 p-5 text-sm text-amber-900">Halaman ini hanya untuk administrator.</div>;
  const tabs = [["ringkasan", "Ringkasan"], ["areas", "Kecamatan"], ["incidents", "Kejadian"], ["points", "Posko"], ["reports", "Laporan warga"], ["users", "Pengguna"]];
  const changeTab = (next) => { setTab(next); setRefresh((n) => n + 1); };
  return <div><PageHeading eyebrow="Ruang pengelola" title="Dashboard admin" description="Kelola data kerawanan, kejadian, posko evakuasi, dan laporan warga." />
    <div className="mb-6 flex gap-2 overflow-x-auto pb-2">{tabs.map(([key, label]) => <button key={key} onClick={() => changeTab(key)} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold ${tab === key ? "bg-leaf text-white" : "bg-white text-ink/65"}`}>{label}</button>)}</div>
    {tab === "ringkasan" ? <DashboardStats remote={stats} /> :
      tab === "reports" ? <AdminReports remote={data} onChanged={() => { setRefresh((n) => n + 1); stats.reload(); }} refresh={refresh} /> :
      tab === "users" ? <UsersTable remote={data} /> :
      <ResourceManager key={tab} resource={resources[tab]} remote={data} onChanged={() => { setRefresh((n) => n + 1); stats.reload(); }} refresh={refresh} />}
  </div>;
}

function DashboardStats({ remote }) {
  return <Notice {...remote}><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <StatCard label="Kecamatan" value={remote.data?.areas} note="Kecamatan terdaftar" icon="⌖" /><StatCard label="Kejadian" value={remote.data?.incidents} note="Riwayat banjir" icon="≈" />
    <StatCard label="Posko evakuasi" value={remote.data?.evacuation_points} note="Titik posko" icon="⌂" /><StatCard label="Pengguna" value={remote.data?.users} note="Akun terdaftar" icon="♙" />
  </div><h2 className="mb-3 mt-8 font-serif text-xl font-semibold">Laporan menurut status</h2><div className="grid gap-4 sm:grid-cols-3">{Object.entries(remote.data?.reports || {}).map(([status, value]) => <StatCard key={status} label={status} value={value} note="Laporan warga" icon="▤" />)}</div></Notice>;
}

function ResourceManager({ resource, remote, onChanged, refresh }) {
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [picked, setPicked] = useState(null);
  const [boundaryArea, setBoundaryArea] = useState("");
  const [boundaryError, setBoundaryError] = useState("");
  const rows = remote.data || [];
  const areaOptions = useRemote("/areas", resource !== resources.areas);
  useEffect(() => { setEditing(null); }, [refresh]);
  const begin = (item) => {
    setError(""); setSuccess(""); setPicked(item?.latitude != null ? { latitude: item.latitude, longitude: item.longitude } : null);
    const formData = item ? { ...item } : {};
    if (item?.event_date) formData.event_date = String(item.event_date).slice(0, 10);
    setEditing(formData);
  };
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    ["area_none_ha", "area_low_ha", "area_medium_ha", "area_high_ha", "total_area_ha", "data_year", "area_id", "water_level_min_cm", "water_level_max_cm", "capacity"].forEach((key) => {
      if (payload[key] === "") payload[key] = null;
      else if (payload[key] != null) payload[key] = Number(payload[key]);
    });
    if (picked && resource !== resources.areas) Object.assign(payload, picked);
    try {
      await api[editing[resource.id] ? "put" : "post"](`${resource.endpoint}${editing[resource.id] ? `/${editing[resource.id]}` : ""}`, payload);
      setSuccess(`${resource.label} berhasil disimpan.`); setEditing(null); remote.reload(); onChanged();
    } catch (e) { setError(apiError(e)); }
    finally { setSaving(false); }
  };
  const remove = async (item) => {
    if (!window.confirm(`Hapus ${item.area_name || item.location_name || item.point_name}?`)) return;
    setError(""); setSuccess("");
    try { await api.delete(`${resource.endpoint}/${item[resource.id]}`); setSuccess("Data berhasil dihapus."); remote.reload(); onChanged(); }
    catch (e) { setError(apiError(e)); }
  };
  const uploadBoundary = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !boundaryArea) { setBoundaryError("Pilih kecamatan dan file GeoJSON terlebih dahulu."); return; }
    setBoundaryError("");
    try {
      const geojson = JSON.parse(await file.text());
      await api.put(`/areas/${boundaryArea}/boundary`, { geojson });
      setBoundaryError(""); setSuccess("Batas GeoJSON berhasil disimpan."); remote.reload();
    } catch (e) { setBoundaryError(e.response ? apiError(e) : "File GeoJSON tidak valid."); }
    event.target.value = "";
  };
  return <div>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-xl font-semibold">Kelola {resource.label.toLowerCase()}</h2><Button onClick={() => begin(null)}>+ Tambah {resource.label}</Button></div>
    {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}{success && <p className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">{success}</p>}
    <Notice {...remote}>{editing && <form onSubmit={save} className="mb-5 rounded-2xl bg-white p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between"><h3 className="font-serif text-lg font-semibold">{editing[resource.id] ? "Ubah" : "Tambah"} {resource.label.toLowerCase()}</h3><button type="button" className="text-sm text-ink/50" onClick={() => setEditing(null)}>Tutup ×</button></div>
      <div className="grid gap-4 sm:grid-cols-2">{resource.fields.map(([key, label, type, options]) => <label key={key} className={`form-label ${type === "textarea" ? "sm:col-span-2" : ""}`}>{label}
        {key === "area_id" ? <select name={key} required className="form-control" defaultValue={editing[key] ?? ""}><option value="">Pilih kecamatan</option>{(areaOptions.data || []).map((area) => <option key={area.area_id} value={area.area_id}>{area.area_name}</option>)}</select> :
          type === "textarea" ? <textarea name={key} rows="3" className="form-control" defaultValue={editing[key] || ""} /> :
          type === "select" ? <select name={key} className="form-control" defaultValue={editing[key] || ""}><option value="">Pilih</option>{options.map((option) => <option key={option}>{option}</option>)}</select> :
          <input name={key} type={type || "text"} required={["area_name", "district", "event_date", "point_name"].includes(key)} step={type === "number" ? "any" : undefined} className="form-control" defaultValue={editing[key] ?? ""} />}
      </label>)}</div>
      {resource !== resources.areas && <div className="mt-4"><p className="mb-2 text-sm font-semibold">Titik lokasi {picked && <small className="font-normal text-leaf">· {picked.latitude.toFixed(5)}, {picked.longitude.toFixed(5)}</small>}</p><div className="h-[300px]"><MapView areas={rows} showAreas={false} showIncidents={false} showPoints={false} allowPick pickedLocation={picked} onPick={setPicked} /></div></div>}
      <div className="mt-5 flex gap-3"><Button disabled={saving}>{saving ? "Menyimpan…" : "Simpan"}</Button><button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-ink/10 px-5 py-3 text-sm">Batal</button></div>
    </form>}
    {resource === resources.areas && <div className="mb-5 rounded-2xl bg-white p-4 shadow-soft"><h3 className="font-semibold">Unggah batas kecamatan</h3><div className="mt-3 flex flex-wrap items-center gap-3"><select className="form-control max-w-xs" value={boundaryArea} onChange={(e) => setBoundaryArea(e.target.value)}><option value="">Pilih kecamatan</option>{rows.map((area) => <option key={area.area_id} value={area.area_id}>{area.area_name}</option>)}</select><input type="file" accept=".json,.geojson,application/geo+json,application/json" onChange={uploadBoundary} className="text-sm" /></div>{boundaryError && <p className="mt-2 text-xs text-red-700">{boundaryError}</p>}<p className="mt-2 text-xs text-ink/50">GeoJSON Polygon/Feature Polygon dengan koordinat longitude, latitude; ring harus tertutup.</p></div>}
    <div className="overflow-x-auto rounded-2xl bg-white shadow-soft"><table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-[#eee9df] text-xs uppercase text-ink/55"><tr><th className="px-4 py-3">Nama</th><th className="px-4 py-3">Wilayah / keterangan</th><th className="px-4 py-3">Lokasi</th><th className="px-4 py-3">Tindakan</th></tr></thead><tbody className="divide-y divide-ink/5">{rows.map((item) => <tr key={item[resource.id]}><td className="px-4 py-3 font-semibold">{item.area_name || item.location_name || item.point_name || "—"}</td><td className="px-4 py-3 text-ink/60">{item.district || item.impact_description || item.address || "—"}</td><td className="px-4 py-3 text-xs text-ink/50">{item.latitude != null ? `${item.latitude.toFixed(4)}, ${item.longitude.toFixed(4)}` : item.boundary ? "Poligon tersedia" : "Belum tersedia"}</td><td className="space-x-3 px-4 py-3 whitespace-nowrap"><button className="font-bold text-leaf" onClick={() => begin(item)}>Ubah</button><button className="font-bold text-red-700" onClick={() => remove(item)}>Hapus</button></td></tr>)}</tbody></table></div>
    </Notice>
  </div>;
}

function AdminReports({ remote, onChanged }) {
  const [error, setError] = useState("");
  const update = async (id, status) => {
    setError("");
    try { await api.put(`/reports/${id}/status`, { status }); remote.reload(); onChanged(); }
    catch (e) { setError(apiError(e)); }
  };
  return <div><h2 className="mb-4 font-serif text-xl font-semibold">Laporan warga</h2>{error && <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <Notice {...remote}>{remote.data?.length ? <div className="space-y-3">{remote.data.map((item) => <article key={item.report_id} className="rounded-2xl bg-white p-5 shadow-soft"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs text-ink/50">{item.full_name} · {item.district} · {formatDate(item.report_date)}</p><p className="mt-2 max-w-3xl text-sm">{item.description}</p>{item.latitude != null && <p className="mt-2 text-xs text-ink/45">Koordinat: {item.latitude}, {item.longitude}</p>}</div><select value={item.status} onChange={(e) => update(item.report_id, e.target.value)} className="form-control w-auto">{["Menunggu", "Diproses", "Selesai"].map((status) => <option key={status}>{status}</option>)}</select></div>{item.photo_url && <a href={`${apiOrigin}${item.photo_url}`} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-bold text-leaf underline">Lihat foto</a>}</article>)}</div> : <EmptyState text="Belum ada laporan warga." />}</Notice>
  </div>;
}

function UsersTable({ remote }) {
  return <div><h2 className="mb-4 font-serif text-xl font-semibold">Daftar pengguna</h2><Notice {...remote}><div className="overflow-x-auto rounded-2xl bg-white shadow-soft"><table className="w-full min-w-[540px] text-left text-sm"><thead className="bg-[#eee9df] text-xs uppercase text-ink/55"><tr><th className="px-4 py-3">Nama</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Peran</th><th className="px-4 py-3">Terdaftar</th></tr></thead><tbody className="divide-y divide-ink/5">{(remote.data || []).map((user) => <tr key={user.user_id}><td className="px-4 py-3 font-semibold">{user.full_name}</td><td className="px-4 py-3">{user.email}</td><td className="px-4 py-3">{user.role}</td><td className="px-4 py-3">{formatDate(user.created_at)}</td></tr>)}</tbody></table></div></Notice></div>;
}

function AuthPrompt({ text }) {
  return <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-soft"><h1 className="font-serif text-2xl font-semibold">Perlu masuk</h1><p className="mt-3 text-sm text-ink/60">{text}</p><Link to="/masuk" className="mt-5 inline-block rounded-xl bg-leaf px-5 py-3 text-sm font-bold text-white">Masuk</Link></div>;
}

function EmptyState({ text }) {
  return <div className="rounded-2xl border border-dashed border-ink/15 bg-white/60 p-10 text-center text-sm text-ink/55">{text}</div>;
}
function NotFound() {
  return <div className="py-16 text-center"><h1 className="font-serif text-3xl font-semibold">Halaman tidak ditemukan</h1><Link to="/" className="mt-4 inline-block font-bold text-leaf underline">Kembali ke beranda</Link></div>;
}
function formatDate(value) {
  if (!value) return "Tanggal tidak diketahui";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(date);
}
function waterRange(item) {
  const min = item.water_level_min_cm ?? item.water_level_cm;
  const max = item.water_level_max_cm ?? item.water_level_cm;
  if (min == null && max == null) return "Belum diketahui";
  if (min == null) return `Hingga ${max} cm`;
  if (max == null || Number(min) === Number(max)) return `${min} cm`;
  return `${min}–${max} cm`;
}
function distanceKm(a, b) {
  const radians = (value) => value * Math.PI / 180;
  const dLat = radians(b.latitude - a.latitude);
  const dLng = radians(b.longitude - a.longitude);
  const haversine = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export default App;
