'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null); // ເກັບຂໍ້ມູນຜູ້ໃຊ້ທີ່ລັອກອິນ
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: '🔴 ດ່ວນທີ່ສຸດ',
    date: '',
    status: 'todo',
  });

  // ກວດສອບການລັອກອິນ ແລະ ດຶງຂໍ້ມູນ
  useEffect(() => {
    const checkUserAndFetchTasks = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push('/'); // ຖ້າຍັງບໍ່ລັອກອິນ ໃຫ້ໄລ່ກັບໄປໜ້າທຳອິດ
      } else {
        setUser(session.user);
        fetchTasks(session.user.id); // ສົ່ງ ID ຜູ້ໃຊ້ໄປດຶງເອົາສະເພາະວຽກຂອງລາວ
      }
    };
    checkUserAndFetchTasks();
  }, []);

  const fetchTasks = async (userId: string) => {
    setLoading(true);
    // ດຶງຂໍ້ມູນໂດຍກັ່ນຕອງເອົາສະເພາະວຽກທີ່ມີ user_id ກົງກັບຄົນທີ່ລັອກອິນ
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('id', { ascending: false });
    if (error) console.error('Error fetching:', error);
    else setTasks(data || []);
    setLoading(false);
  };

  const handleSaveTask = async () => {
    if (!formData.title) {
      alert('ກະລຸນາໃສ່ຊື່ໜ້າວຽກກ່ອນບັນທຶກ!');
      return;
    }

    // ແນບ ID ຂອງຜູ້ໃຊ້ເຂົ້າໄປນຳ ເພື່ອໃຫ້ຮູ້ວ່າວຽກນີ້ເປັນຂອງໃຜ
    const taskDataToSave = { ...formData, user_id: user.id };

    if (editingId) {
      const { error } = await supabase
        .from('tasks')
        .update(taskDataToSave)
        .eq('id', editingId);
      if (error) console.error('Error updating:', error);
    } else {
      const { error } = await supabase.from('tasks').insert([taskDataToSave]);
      if (error) console.error('Error inserting:', error);
    }

    fetchTasks(user.id);
    closeModal();
  };

  const handleDeleteTask = async () => {
    if (confirm('ທ່ານຕ້ອງການລົບໜ້າວຽກນີ້ແທ້ຫຼືບໍ່?')) {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', editingId);
      if (error) console.error('Error deleting:', error);
      fetchTasks(user.id);
      closeModal();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/'); // ອອກຈາກລະບົບແລ້ວກັບໄປໜ້າທຳອິດ
  };

  // --- ສ່ວນຂອງການລາກ-ວາງ (Drag & Drop) ແລະ ອື່ນໆຍັງຄືເກົ່າ ---
  const handleDragStart = (e: React.DragEvent, id: number) => {
    e.dataTransfer.setData('taskId', id.toString());
  };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = async (e: React.DragEvent, newStatus: string) => {
    const droppedTaskId = parseInt(e.dataTransfer.getData('taskId'));
    setTasks(
      tasks.map((task) =>
        task.id === droppedTaskId ? { ...task, status: newStatus } : task
      )
    );
    await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', droppedTaskId);
  };

  const openEditModal = (task: any) => {
    setEditingId(task.id);
    setFormData({
      title: task.title,
      description: task.description,
      priority: task.priority,
      date: task.date,
      status: task.status,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      priority: '🔴 ດ່ວນທີ່ສຸດ',
      date: '',
      status: 'todo',
    });
  };

  const getPriorityStyle = (priority: string) => {
    if (priority.includes('ດ່ວນ'))
      return 'bg-red-500/10 text-red-400 border-red-500/20';
    if (priority.includes('ສຳຄັນ'))
      return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
  };

  const todoTasks = tasks.filter((t) => t.status === 'todo');
  const inprogressTasks = tasks.filter((t) => t.status === 'inprogress');
  const doneTasks = tasks.filter((t) => t.status === 'done');

  if (loading || !user)
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center">
        ກຳລັງກວດສອບສິດການເຂົ້າເຖິງ...
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6">
      <header className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-emerald-400">
            Dashboard ຂອງຂ້ອຍ
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            ບັນຊີຜູ້ໃຊ້: {user.email}
          </p>
        </div>
        <div className="flex gap-3">
          {/* ປຸ່ມອອກຈາກລະບົບໃໝ່ */}
          <button
            onClick={handleLogout}
            className="bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 px-4 py-2 rounded-xl text-sm font-medium transition"
          >
            ອອກຈາກລະບົບ
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2 rounded-xl text-sm font-bold transition shadow-lg shadow-emerald-500/20"
          >
            + ສ້າງໜ້າວຽກໃໝ່
          </button>
        </div>
      </header>

      {/* --- ກະດານໜ້າວຽກ (ໃຊ້ Code ເດີມ) --- */}
      <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ຖັນທີ 1: ຄ້າງຄາ */}
        <div
          className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50 flex flex-col"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'todo')}
        >
          <h2 className="font-bold mb-5 flex items-center justify-between text-slate-200">
            <span>ຄ້າງຄາ (To Do)</span>
            <span className="bg-slate-700 px-2.5 py-1 rounded-md text-xs">
              {todoTasks.length}
            </span>
          </h2>
          <div className="space-y-4 flex-1">
            {todoTasks.map((task) => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                className="bg-slate-800 p-5 rounded-xl border border-slate-600 cursor-grab active:cursor-grabbing hover:border-emerald-400 hover:-translate-y-1 transition duration-200 shadow-lg relative group"
              >
                <button
                  onClick={() => openEditModal(task)}
                  className="absolute top-3 right-3 text-slate-400 hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition"
                >
                  ✏️
                </button>
                <h3 className="font-semibold mb-2 text-white text-lg pr-6">
                  {task.title}
                </h3>
                <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                  {task.description}
                </p>
                <div className="flex justify-between items-center text-xs font-medium">
                  <span
                    className={`px-2.5 py-1 rounded-md border ${getPriorityStyle(
                      task.priority
                    )}`}
                  >
                    {task.priority}
                  </span>
                  <span className="text-slate-400">⏱️ {task.date || '-'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ຖັນທີ 2: ກຳລັງເຮັດ */}
        <div
          className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50 flex flex-col"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'inprogress')}
        >
          <h2 className="font-bold mb-5 flex items-center justify-between text-slate-200">
            <span>ກຳລັງເຮັດ (In Progress)</span>
            <span className="bg-slate-700 px-2.5 py-1 rounded-md text-xs">
              {inprogressTasks.length}
            </span>
          </h2>
          <div className="space-y-4 flex-1">
            {inprogressTasks.map((task) => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                className="bg-slate-800 p-5 rounded-xl border border-slate-600 cursor-grab active:cursor-grabbing hover:border-emerald-400 hover:-translate-y-1 transition duration-200 shadow-lg border-l-4 border-l-yellow-400 relative group"
              >
                <button
                  onClick={() => openEditModal(task)}
                  className="absolute top-3 right-3 text-slate-400 hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition"
                >
                  ✏️
                </button>
                <h3 className="font-semibold mb-2 text-white text-lg pr-6">
                  {task.title}
                </h3>
                <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                  {task.description}
                </p>
                <div className="flex justify-between items-center text-xs font-medium">
                  <span
                    className={`px-2.5 py-1 rounded-md border ${getPriorityStyle(
                      task.priority
                    )}`}
                  >
                    {task.priority}
                  </span>
                  <span className="text-slate-400">⏱️ {task.date || '-'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ຖັນທີ 3: ສຳເລັດແລ້ວ */}
        <div
          className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50 flex flex-col"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'done')}
        >
          <h2 className="font-bold mb-5 flex items-center justify-between text-slate-200">
            <span>ສຳເລັດ (Done)</span>
            <span className="bg-slate-700 px-2.5 py-1 rounded-md text-xs">
              {doneTasks.length}
            </span>
          </h2>
          <div className="space-y-4 flex-1">
            {doneTasks.map((task) => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                className="bg-slate-800 p-5 rounded-xl border border-slate-600 cursor-grab active:cursor-grabbing hover:border-emerald-400 transition duration-200 shadow-lg opacity-60 border-l-4 border-l-emerald-500 relative group"
              >
                <button
                  onClick={() => openEditModal(task)}
                  className="absolute top-3 right-3 text-slate-400 hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition"
                >
                  ✏️
                </button>
                <h3 className="font-semibold mb-2 text-white text-lg line-through pr-6">
                  {task.title}
                </h3>
                <div className="flex justify-between items-center text-xs font-medium">
                  <span
                    className={`px-2.5 py-1 rounded-md border ${getPriorityStyle(
                      task.priority
                    )}`}
                  >
                    {task.priority}
                  </span>
                  <span className="text-slate-400 line-through">
                    ⏱️ {task.date || '-'}
                  </span>
                </div>
              </div>
            ))}
            {doneTasks.length === 0 && (
              <div className="h-32 border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center text-slate-500">
                ລາກວຽກມາປ່ອຍທີ່ນີ້
              </div>
            )}
          </div>
        </div>
      </main>

      {/* --- ປ່ອງ Modal --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 w-full max-w-xl rounded-2xl border border-slate-600 shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-700">
              <h2 className="text-xl font-bold text-emerald-400">
                {editingId ? 'ແກ້ໄຂໜ້າວຽກ' : 'ສ້າງໜ້າວຽກໃໝ່'}
              </h2>
              <button
                onClick={closeModal}
                className="text-slate-400 hover:text-red-400 transition text-3xl leading-none"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  ຊື່ໜ້າວຽກ <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                  placeholder="ເຊັ່ນ: ກຽມເອກະສານປະຊຸມ..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  ລາຍລະອຽດວຽກ
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition h-24 resize-none"
                  placeholder="ອະທິບາຍໜ້າວຽກຂອງທ່ານ..."
                ></textarea>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    ສະຖານະ
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                  >
                    <option value="todo">ຄ້າງຄາ (To Do)</option>
                    <option value="inprogress">ກຳລັງເຮັດ (In Progress)</option>
                    <option value="done">ສຳເລັດ (Done)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    ຄວາມສຳຄັນ
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                  >
                    <option>🔴 ດ່ວນທີ່ສຸດ</option>
                    <option>🟡 ສຳຄັນ</option>
                    <option>🔵 ທົ່ວໄປ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    ວັນກຳນົດສົ່ງ
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>
            <div className="p-5 border-t border-slate-700 flex justify-between items-center bg-slate-800/50">
              <div>
                {editingId && (
                  <button
                    onClick={handleDeleteTask}
                    className="text-red-400 hover:text-red-300 text-sm font-medium px-2 py-1 rounded hover:bg-red-500/10 transition"
                  >
                    🗑️ ລົບວຽກນີ້
                  </button>
                )}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={closeModal}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-700 transition"
                >
                  ຍົກເລີກ
                </button>
                <button
                  onClick={handleSaveTask}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition shadow-lg shadow-emerald-500/20"
                >
                  {editingId ? 'ບັນທຶກການແກ້ໄຂ' : 'ບັນທຶກໜ້າວຽກ'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
