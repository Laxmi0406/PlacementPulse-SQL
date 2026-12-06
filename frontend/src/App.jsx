import { useEffect, useState } from 'react';
import { GraduationCap, Users, BriefcaseBusiness, Building2, TrendingUp, RefreshCw, Search, Plus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function StatCard({ icon: Icon, label, value, note }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={19} /></div><strong>{value}</strong><small>{note}</small></article>;
}

export default function App() {
  const [overview, setOverview] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', department: 'ENTC', graduation_year: 2027, cgpa: 8 });

  async function loadData() {
    setLoading(true); setError('');
    try {
      const [o, d, s, c, j] = await Promise.all([
        fetch(API + '/api/analytics/overview'), fetch(API + '/api/analytics/departments'),
        fetch(API + '/api/students'), fetch(API + '/api/companies'), fetch(API + '/api/jobs')
      ]);
      for (const response of [o, d, s, c, j]) if (!response.ok) throw new Error('API request failed. Check that the backend and MySQL are running.');
      setOverview(await o.json()); setDepartments(await d.json());
      setStudents(await s.json()); setCompanies(await c.json()); setJobs(await j.json());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadData(); }, []);

  async function addStudent(e) {
    e.preventDefault(); setError('');
    try {
      const response = await fetch(API + '/api/students', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, graduation_year: Number(form.graduation_year), cgpa: Number(form.cgpa) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Could not add student');
      setShowForm(false); setForm({ full_name: '', email: '', department: 'ENTC', graduation_year: 2027, cgpa: 8 });
      loadData();
    } catch (e) { setError(e.message); }
  }

  const filtered = students.filter(s => (s.full_name + s.email + s.department).toLowerCase().includes(query.toLowerCase()));

  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><GraduationCap /></div><div><b>PlacementPulse</b><small>CAREER INTELLIGENCE</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <div className="nav-item active"><TrendingUp size={18}/> Overview</div>
      <div className="nav-item"><Users size={18}/> Students</div>
      <div className="nav-item"><Building2 size={18}/> Companies</div>
      <div className="nav-item"><BriefcaseBusiness size={18}/> Opportunities</div>
      <div className="sidebar-bottom"><span className="live-dot"/> API dashboard <small>Student placement insights</small></div>
    </aside>
    <section className="content">
      <header className="topbar"><div><div className="eyebrow">PLACEMENT MANAGEMENT / OVERVIEW</div><h1>Placement overview</h1><p>Track student outcomes and hiring activity in one place.</p></div><button className="refresh" onClick={loadData}><RefreshCw size={16}/> Refresh data</button></header>
      {error && <div className="alert">{error} <span>Start API at localhost:8000</span></div>}
      {loading && <div className="loading">Loading placement data…</div>}
      <div className="stats">
        <StatCard icon={Users} label="Total students" value={overview?.total_students ?? '—'} note="Registered student profiles"/>
        <StatCard icon={GraduationCap} label="Students placed" value={overview?.placed_students ?? '—'} note="Applications marked selected"/>
        <StatCard icon={TrendingUp} label="Placement rate" value={overview ? overview.placement_rate + '%' : '—'} note="Placed / total students"/>
        <StatCard icon={BriefcaseBusiness} label="Average package" value={overview ? '₹' + overview.average_package_lpa + ' LPA' : '—'} note={overview ? 'Highest: ₹' + overview.highest_package_lpa + ' LPA' : 'Selected applications only'}/>
      </div>
      <div className="section-grid">
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Department performance</h2><p>Student placement breakdown</p></div><span className="pill">BY DEPARTMENT</span></div>
          {departments.length ? <ResponsiveContainer width="100%" height={260}><BarChart data={departments} margin={{ top: 12, right: 12, left: -20, bottom: 4 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#263449"/><XAxis dataKey="department" tick={{ fill: '#9ba9bd', fontSize: 11 }} axisLine={false} tickLine={false}/><YAxis tick={{ fill: '#9ba9bd', fontSize: 11 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={{ background: '#172337', border: '1px solid #34445c', borderRadius: 10 }}/><Bar dataKey="total_students" name="Total students" fill="#526bff" radius={[5,5,0,0]}/><Bar dataKey="placed_students" name="Placed students" fill="#28c6a5" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer> : <div className="empty">Department analytics will appear when student records are added.</div>}
        </section>
        <section className="panel snapshot"><div className="panel-heading"><div><h2>Platform snapshot</h2><p>Current database records</p></div></div>
          <div className="snapshot-row"><span><Users size={17}/> Students</span><b>{students.length}</b></div>
          <div className="snapshot-row"><span><Building2 size={17}/> Companies</span><b>{companies.length}</b></div>
          <div className="snapshot-row"><span><BriefcaseBusiness size={17}/> Job openings</span><b>{jobs.length}</b></div>
          <div className="snapshot-note">Data is retrieved live from the FastAPI + MySQL backend.</div>
        </section>
      </div>
      <section className="panel students-panel"><div className="panel-heading student-heading"><div><h2>Student directory</h2><p>Manage registered student profiles</p></div><div className="table-actions"><label className="search"><Search size={16}/><input placeholder="Search students..." value={query} onChange={e => setQuery(e.target.value)}/></label><button className="primary" onClick={() => setShowForm(!showForm)}><Plus size={16}/> Add student</button></div></div>
        {showForm && <form className="student-form" onSubmit={addStudent}>
          <input required placeholder="Full name" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/>
          <input required type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
          <select value={form.department} onChange={e=>setForm({...form,department:e.target.value})}><option>ENTC</option><option>Computer Engineering</option><option>IT</option><option>Mechanical</option><option>Electrical</option></select>
          <input required type="number" min="2020" max="2100" placeholder="Graduation year" value={form.graduation_year} onChange={e=>setForm({...form,graduation_year:e.target.value})}/>
          <input required type="number" min="0" max="10" step="0.01" placeholder="CGPA" value={form.cgpa} onChange={e=>setForm({...form,cgpa:e.target.value})}/>
          <button className="primary" type="submit">Save student</button>
        </form>}
        <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>DEPARTMENT</th><th>GRADUATION</th><th>CGPA</th></tr></thead><tbody>
          {filtered.map(s=><tr key={s.id}><td><div className="person"><span className="avatar">{s.full_name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()}</span><span><b>{s.full_name}</b><small>{s.email}</small></span></div></td><td>{s.department}</td><td>{s.graduation_year}</td><td><span className="cgpa">{Number(s.cgpa).toFixed(2)}</span></td></tr>)}
          {!filtered.length && <tr><td colSpan="4" className="empty">No students found. Add a student or load the sample SQL data.</td></tr>}
        </tbody></table></div>
      </section>
      <footer>PLACEMENTPULSE <span>Built with React · FastAPI · MySQL</span></footer>
    </section>
  </main>;
}
