"use client";
import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // ຟັງຊັນສະໝັກສະມາຊິກ
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      alert('ເກີດຂໍ້ຜິດພາດ: ' + error.message);
    } else {
      alert('ສະໝັກສະມາຊິກສຳເລັດ! ລະບົບກຳລັງພາທ່ານເຂົ້າສູ່ Dashboard...');
      router.push('/dashboard');
    }
    setLoading(false);
  };

  // ຟັງຊັນເຂົ້າສູ່ລະບົບ
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert('ອີເມວ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ!');
    } else {
      router.push('/dashboard'); // ລັອກອິນຜ່ານແລ້ວ ໃຫ້ປ່ຽນໜ້າໄປທີ່ Dashboard
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-slate-800 w-full max-w-md p-8 rounded-2xl border border-slate-700 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-400 mb-2">Task Tracker</h1>
          <p className="text-slate-400">ເຂົ້າສູ່ລະບົບເພື່ອຈັດການໜ້າວຽກຂອງທ່ານ</p>
        </div>

        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">ອີເມວ (Email)</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition" 
              placeholder="example@mail.com" 
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">ລະຫັດຜ່ານ (Password)</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition" 
              placeholder="••••••••" 
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button 
              onClick={handleSignUp}
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold bg-slate-700 hover:bg-slate-600 text-white transition disabled:opacity-50"
            >
              ລົງທະບຽນໃໝ່
            </button>
            <button 
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition shadow-lg shadow-emerald-500/20 disabled:opacity-50"
            >
              ເຂົ້າສູ່ລະບົບ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}