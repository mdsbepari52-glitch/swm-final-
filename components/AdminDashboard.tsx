
import React, { useState, useEffect } from 'react';
import { useStore, AppData, SINGLE_FILE_BACKEND } from '../store';
import { User, Role, Status } from '../types';

interface Props {
  activeTab: string;
  user: User;
  t: (key: any) => string;
  appData: AppData;
}

const AdminDashboard: React.FC<Props> = ({ activeTab, user, t, appData }) => {
  const store = useStore();
  const [scriptUrl, setScriptUrl] = useState(appData.config?.googleScriptUrl || '');
  const [isTesting, setIsTesting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copyStatus, setCopyStatus] = useState(false);
  const isVercelLive = window.location.hostname.includes('vercel.app');

  const [newUser, setNewUser] = useState({
    userId: '',
    name: '',
    passportIc: '',
    password: '',
    basicSalary: '',
    role: Role.WORKER,
    project: appData.projects[0]?.name || ''
  });

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopyStatus(true);
    setTimeout(() => setCopyStatus(false), 2000);
  };

  const handleSaveSettings = async () => {
    if (!scriptUrl.startsWith('https://script.google.com')) {
      alert("দয়া করে সঠিক গুগল স্ক্রিপ্ট লিঙ্ক দিন!");
      return;
    }
    setIsTesting(true);
    await store.update({ config: { ...appData.config, googleScriptUrl: scriptUrl } });
    setIsTesting(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.userId || !newUser.name) return alert("সব ঘর পূরণ করুন!");
    const existing = appData.users.find(u => u.userId.toString() === newUser.userId.toString());
    if (existing) return alert("এই আইডি অলরেডি আছে!");
    const userToAdd: User = {
      id: Date.now().toString(),
      userId: newUser.userId,
      name: newUser.name,
      passportIc: newUser.passportIc,
      password: newUser.password || '1234',
      basicSalary: Number(newUser.basicSalary) || 0,
      role: newUser.role,
      project: newUser.project,
      isFrozen: false
    };
    await store.update({ users: [...appData.users, userToAdd] });
    setNewUser({ userId: '', name: '', passportIc: '', password: '', basicSalary: '', role: Role.WORKER, project: appData.projects[0]?.name || '' });
    alert("শ্রমিক সফলভাবে যোগ হয়েছে! ✅");
  };

  if (activeTab === 'dashboard') {
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {isVercelLive && (
          <div className="bg-emerald-500 p-6 rounded-[2rem] text-white shadow-xl flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black uppercase">App is LIVE 🚀</h2>
              <p className="text-xs font-bold opacity-80">আপনার অ্যাপ এখন ইন্টারনেটে সফলভাবে পাবলিশ হয়েছে।</p>
            </div>
            <div className="bg-white/20 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest">Global Access</div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard title="Active Workers" value={appData.users.length} icon="👷" color="bg-blue-600" />
          <StatCard title="Pending Approvals" value={appData.attendance.filter(a => a.status === Status.PENDING).length} icon="⏳" color="bg-amber-500" />
          <StatCard title="Expenses (RM)" value={appData.expenses.filter(e => e.status === Status.APPROVED).reduce((a, b) => a + b.amount, 0)} icon="💰" color="bg-emerald-500" />
          <StatCard title="Sync Status" value={appData.config.googleScriptUrl ? "ONLINE" : "OFFLINE"} icon="☁️" color={appData.config.googleScriptUrl ? "bg-indigo-600" : "bg-slate-400"} />
        </div>

        {!appData.config.googleScriptUrl && (
          <div className="bg-blue-50 border-2 border-blue-200 rounded-[2.5rem] p-10">
            <h3 className="text-2xl font-black text-blue-900 mb-4">পরের ধাপ: ডাটাবেজ কানেক্ট করুন 🔗</h3>
            <p className="text-slate-700 font-bold text-sm leading-relaxed">
              অ্যাপটি লাইভ হয়েছে, কিন্তু ডাটা চিরস্থায়ীভাবে সেভ করার জন্য একটি গুগল স্প্রেডশীট লাগবে। নিচের বাটনে ক্লিক করে **Settings**-এ যান এবং নির্দেশিকা ফলো করুন।
            </p>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'registration') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
          <h2 className="text-xl font-black mb-6 uppercase tracking-tight">নতুন শ্রমিক যোগ করুন</h2>
          <form onSubmit={handleRegister} className="space-y-4">
            <InputGroup label="আইডি (ID)" value={newUser.userId} onChange={(v: string) => setNewUser({...newUser, userId: v})} />
            <InputGroup label="পুরো নাম" value={newUser.name} onChange={(v: string) => setNewUser({...newUser, name: v})} />
            <InputGroup label="বেতন (RM)" type="number" value={newUser.basicSalary} onChange={(v: string) => setNewUser({...newUser, basicSalary: v})} />
            <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black shadow-lg hover:shadow-2xl transition-all active:scale-95">
              শ্রমিক যোগ করুন ✅
            </button>
          </form>
        </div>
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
          <div className="p-8 border-b bg-slate-50 flex justify-between items-center">
            <span className="font-black text-slate-800 uppercase text-sm tracking-widest">শ্রমিক তালিকা</span>
            <span className="bg-slate-900 text-white text-[10px] px-3 py-1 rounded-full font-black">{appData.users.length} TOTAL</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b">
                  <th className="px-8 py-4">ID</th><th className="px-8 py-4">Name</th><th className="px-8 py-4">Project</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {appData.users.map(u => (
                  <tr key={u.id} className="hover:bg-blue-50 transition-colors">
                    <td className="px-8 py-4 font-black">{u.userId}</td>
                    <td className="px-8 py-4 font-bold text-slate-700">{u.name}</td>
                    <td className="px-8 py-4 font-black text-blue-600 text-xs">{u.project}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'settings') {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-right duration-500">
        <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
          <h2 className="text-2xl font-black uppercase flex items-center gap-3">
             <span className="text-blue-500">🌍</span> Share Your App
          </h2>
          <p className="text-slate-400 text-sm font-bold mt-2">আপনার শ্রমিকদের এই লিঙ্কটি হোয়াটসঅ্যাপে দিন:</p>
          <div className="mt-8 flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 w-full bg-slate-800 border border-slate-700 p-5 rounded-2xl font-mono text-[11px] text-blue-300 break-all">
              {window.location.href}
            </div>
            <button onClick={handleCopyLink} className={`w-full md:w-auto px-10 py-5 rounded-2xl font-black text-xs uppercase shadow-2xl transition-all ${copyStatus ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white active:scale-95'}`}>
              {copyStatus ? 'COPIED!' : 'COPY LINK'}
            </button>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100">
          <h3 className="text-xl font-black mb-6 uppercase flex items-center gap-2">
            <span className="text-indigo-600">☁️</span> Google Script Setup
          </h3>
          <ol className="space-y-4 mb-10 text-sm font-bold text-slate-600">
            <li className="flex gap-4"><span className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center text-[10px]">1</span> গুগল স্প্রেডশীট খুলুন -> Extensions -> Apps Script-এ যান।</li>
            <li className="flex gap-4"><span className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center text-[10px]">2</span> নিচের কোডটি কপি করে সেখানে পেস্ট করুন এবং 'Deploy' বাটনে ক্লিক করুন।</li>
            <li className="flex gap-4"><span className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center text-[10px]">3</span> Deploy করার পর যে 'Web App URL' পাবেন তা নিচের ঘরে বসান।</li>
          </ol>
          
          <InputGroup label="Google Web App URL" value={scriptUrl} onChange={setScriptUrl} />
          
          <button 
            onClick={handleSaveSettings} 
            disabled={isTesting}
            className={`w-full py-6 rounded-2xl font-black text-lg mt-6 shadow-xl transition-all active:scale-95 ${saveSuccess ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white'}`}
          >
            {isTesting ? 'SAVING...' : saveSuccess ? 'SAVED SUCCESSFULLY ✅' : 'SAVE CONFIGURATION'}
          </button>

          <div className="mt-10 p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex justify-between items-center mb-4">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Backend Code (Code.gs)</span>
               <button onClick={() => {navigator.clipboard.writeText(SINGLE_FILE_BACKEND); alert('Code Copied!');}} className="text-[10px] font-black text-blue-600 uppercase">Copy All</button>
            </div>
            <textarea readOnly className="w-full h-40 bg-white p-4 font-mono text-[10px] rounded-xl outline-none" value={SINGLE_FILE_BACKEND} />
          </div>
        </div>
      </div>
    );
  }

  return <div className="p-10 text-center font-black text-slate-300 italic">Section Loading...</div>;
};

const StatCard = ({ title, value, icon, color }: any) => (
  <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-50 hover:-translate-y-1 transition-all">
    <div className={`w-12 h-12 ${color} text-white rounded-2xl flex items-center justify-center text-xl mb-4 shadow-lg`}>{icon}</div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
    <p className="text-3xl font-black text-slate-900 mt-1">{value}</p>
  </div>
);

const InputGroup = ({ label, value, onChange, type = "text" }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-widest">{label}</label>
    <input type={type} className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl p-4 font-bold outline-none focus:border-blue-500 transition-all text-slate-700" value={value} onChange={e => onChange(e.target.value)} />
  </div>
);

export default AdminDashboard;
