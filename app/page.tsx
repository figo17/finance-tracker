'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [category, setCategory] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // State untuk mode edit
  const [editId, setEditId] = useState<string | null>(null);

  const fetchTransactions = async () => {
    const { data } = await supabase.from('transactions').select('*').order('created_at', { ascending: false });
    if (data) setTransactions(data);
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Perhitungan Saldo
  const totalIncome = transactions.filter(t => t.type === 'INCOME').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'EXPENSE').reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;

  const handleSimpan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (editId) {
      // Mode Edit (Update data yang sudah ada)
      await supabase
        .from('transactions')
        .update({ amount: parseFloat(amount), type, category })
        .eq('id', editId);
    } else {
      // Mode Baru (Insert data baru)
      await supabase
        .from('transactions')
        .insert([{ amount: parseFloat(amount), type, category }]);
    }
    
    // Reset Form
    setAmount('');
    setCategory('');
    setEditId(null);
    setType('EXPENSE');
    
    fetchTransactions();
    setIsLoading(false);
  };

  const handleEditClick = (trx: any) => {
    setEditId(trx.id);
    setAmount(trx.amount.toString());
    setType(trx.type);
    setCategory(trx.category);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Yakin ingin menghapus transaksi ini?')) {
      await supabase.from('transactions').delete().eq('id', id);
      fetchTransactions();
      
      // Jika yang dihapus sedang diedit, reset formnya
      if (editId === id) {
        setEditId(null);
        setAmount('');
        setCategory('');
      }
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setAmount('');
    setCategory('');
    setType('EXPENSE');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 lg:p-12">
      <div className="max-w-5xl mx-auto">
        
        {/* Header & Saldo */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
            Pencatatan Keuangan
          </h1>
          <div className="bg-blue-600 text-white rounded-2xl p-6 shadow-lg inline-block w-full max-w-md">
            <p className="text-sm font-medium opacity-80 mb-1">Total Saldo Saat Ini</p>
            <h2 className="text-4xl font-extrabold mb-4">Rp {balance.toLocaleString('id-ID')}</h2>
            <div className="flex justify-between text-sm border-t border-blue-400 pt-3">
              <div>
                <p className="opacity-80">Pemasukan</p>
                <p className="font-semibold">+ Rp {totalIncome.toLocaleString('id-ID')}</p>
              </div>
              <div className="text-right">
                <p className="opacity-80">Pengeluaran</p>
                <p className="font-semibold">- Rp {totalExpense.toLocaleString('id-ID')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Kolom Kiri: Form Input */}
          <div className="bg-white p-6 rounded-2xl shadow-md h-fit border border-gray-200">
            <h2 className="text-xl font-semibold mb-5 text-gray-700">
              {editId ? 'Edit Transaksi' : 'Tambah Transaksi'}
            </h2>
            <form onSubmit={handleSimpan} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Jenis Transaksi</label>
                <select 
                  className="w-full border border-gray-300 p-3 rounded-xl text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={type} 
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="EXPENSE">Pengeluaran</option>
                  <option value="INCOME">Pemasukan</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Nominal (Rp)</label>
                <input 
                  type="number" 
                  placeholder="Contoh: 50000" 
                  required
                  className="w-full border border-gray-300 p-3 rounded-xl text-gray-900 bg-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={amount} 
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Kategori</label>
                <input 
                  type="text" 
                  placeholder="Contoh: Beli Bensin" 
                  required
                  className="w-full border border-gray-300 p-3 rounded-xl text-gray-900 bg-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>

              <div className="flex gap-2 mt-2">
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold p-3 rounded-xl transition-all shadow-sm disabled:bg-blue-400 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Menyimpan...' : (editId ? 'Update Transaksi' : 'Simpan')}
                </button>
                
                {editId && (
                  <button 
                    type="button"
                    onClick={cancelEdit}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold p-3 rounded-xl transition-all"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Kolom Kanan: Riwayat Transaksi */}
          <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
            <h2 className="text-xl font-semibold mb-5 text-gray-700">Riwayat Terakhir</h2>
            
            <div className="flex flex-col gap-3 overflow-y-auto max-h-[450px] pr-2">
              {transactions.length === 0 ? (
                <p className="text-gray-500 text-center italic mt-10">Belum ada transaksi.</p>
              ) : (
                transactions.map((trx) => (
                  <div key={trx.id} className="group p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <p className="font-bold text-gray-800">{trx.category}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(trx.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric', month: 'long', year: 'numeric'
                          })}
                        </p>
                      </div>
                      <span className={`font-bold ${trx.type === 'INCOME' ? 'text-green-600' : 'text-red-500'}`}>
                        {trx.type === 'INCOME' ? '+' : '-'} Rp {trx.amount.toLocaleString('id-ID')}
                      </span>
                    </div>
                    
                    {/* Tombol Edit & Delete (muncul saat di-hover / tap) */}
                    <div className="flex gap-3 justify-end text-sm opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEditClick(trx)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(trx.id)}
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}