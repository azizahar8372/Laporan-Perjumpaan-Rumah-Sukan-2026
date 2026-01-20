
import React, { useState, ChangeEvent, useEffect } from 'react';
import { FileText, Image as ImageIcon, Plus, Trash2, Download, CheckCircle2, Share2, Copy, Check } from 'lucide-react';
import { generateReportPDF } from './services/pdfService';
import { ReportData } from './types';

const App: React.FC = () => {
  const [data, setData] = useState<ReportData>({
    rumahSukan: '',
    tarikh: '',
    masa: '',
    tempat: '',
    kehadiran: '',
    aktiviti: '',
    sivik: '',
    senaraiGuru: '',
    images: []
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Load data from URL parameters on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const newData: Partial<ReportData> = {};
    
    (Object.keys(data) as Array<keyof ReportData>).forEach(key => {
      if (key !== 'images') {
        const val = params.get(key);
        if (val) newData[key] = val;
      }
    });

    if (Object.keys(newData).length > 0) {
      setData(prev => ({ ...prev, ...newData }));
    }
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 6 - data.images.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots) as File[];

    filesToProcess.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setData(prev => ({
          ...prev,
          images: [...prev.images, reader.result as string].slice(0, 6)
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleGeneratePDF = async () => {
    setIsGenerating(true);
    try {
      await generateReportPDF(data);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Gagal menjana PDF. Sila cuba lagi.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateShareLink = () => {
    const params = new URLSearchParams();
    (Object.keys(data) as Array<keyof ReportData>).forEach(key => {
      if (key !== 'images' && data[key]) {
        params.set(key, data[key] as string);
      }
    });
    
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    });
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header Section */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src="https://i.postimg.cc/9XvYqP97/smktb-logo.png" 
              alt="Logo SMK Tanjong Bunga" 
              className="h-16 w-auto object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://picsum.photos/200/200";
              }}
            />
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-gray-800 tracking-tight">SMK TANJONG BUNGA</h1>
              <p className="text-sm font-medium text-blue-600">SISTEM PELAPORAN DIGITAL</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={generateShareLink}
              title="Salin pautan untuk dikongsi"
              className={`flex items-center gap-2 px-4 py-3 rounded-lg font-bold transition-all border-2 ${
                copySuccess 
                ? 'bg-green-50 border-green-500 text-green-600' 
                : 'bg-white border-gray-200 text-gray-600 hover:border-blue-500 hover:text-blue-600'
              }`}
            >
              {copySuccess ? <Check size={20} /> : <Share2 size={20} />}
              <span className="hidden md:inline">{copySuccess ? 'PAUTAN DISALIN' : 'KONGSI PAUTAN'}</span>
            </button>

            <button
              onClick={handleGeneratePDF}
              disabled={isGenerating}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all shadow-md ${
                isGenerating 
                ? 'bg-gray-400 cursor-not-allowed text-white' 
                : 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'
              }`}
            >
              {isGenerating ? (
                <span className="animate-pulse">MENJANA...</span>
              ) : (
                <>
                  <Download size={20} />
                  <span className="hidden md:inline">JANA PDF</span>
                  <span className="md:hidden">PDF</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8">
        {copySuccess && (
          <div className="mb-6 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center justify-between animate-bounce">
            <div className="flex items-center gap-2">
              <Check size={20} />
              <span className="font-bold">Pautan telah disalin ke clipboard!</span>
            </div>
            <p className="text-xs opacity-80">Anda boleh tampal dan hantar di WhatsApp.</p>
          </div>
        )}

        <div className="mb-8">
          <h2 className="text-2xl font-black text-gray-900 border-l-4 border-blue-600 pl-4 uppercase">
            LAPORAN PERJUMPAAN RUMAH SUKAN 2026
          </h2>
          <p className="text-gray-500 mt-1 pl-5">Lengkapkan maklumat di bawah untuk menjana laporan rasmi.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Rumah Sukan</label>
                  <select
                    name="rumahSukan"
                    value={data.rumahSukan}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white"
                  >
                    <option value="">-- Sila Pilih Rumah Sukan --</option>
                    <option value="Rumah Biru">Rumah Biru</option>
                    <option value="Rumah Hijau">Rumah Hijau</option>
                    <option value="Rumah Kuning">Rumah Kuning</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Tarikh</label>
                  <input
                    type="date"
                    name="tarikh"
                    value={data.tarikh}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Masa</label>
                  <input
                    type="text"
                    name="masa"
                    value={data.masa}
                    onChange={handleInputChange}
                    placeholder="Contoh: 2:00 PM - 4:00 PM"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Bil. Kehadiran</label>
                  <input
                    type="text"
                    name="kehadiran"
                    value={data.kehadiran}
                    onChange={handleInputChange}
                    placeholder="Contoh: 45 orang"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Tempat</label>
                <input
                  type="text"
                  name="tempat"
                  value={data.tempat}
                  onChange={handleInputChange}
                  placeholder="Contoh: Dewan Perdana / Padang Sekolah"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Aktiviti</label>
                <textarea
                  name="aktiviti"
                  value={data.aktiviti}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Huraikan aktiviti yang dijalankan..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Sivik & Nilai Murni</label>
                <input
                  type="text"
                  name="sivik"
                  value={data.sivik}
                  onChange={handleInputChange}
                  placeholder="Contoh: Kerjasama, Berdisiplin"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Senarai Nama Guru</label>
                <textarea
                  name="senaraiGuru"
                  value={data.senaraiGuru}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Senaraikan nama guru yang hadir..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Image Upload Section */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <ImageIcon size={20} className="text-blue-600" />
                  GAMBAR AKTIVITI
                </h3>
                <span className="text-xs font-medium px-2 py-1 bg-blue-50 text-blue-600 rounded-full">
                  {data.images.length}/6
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                {data.images.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-gray-200">
                    <img src={img} alt={`Upload ${idx}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeImage(idx)}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                
                {data.images.length < 6 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-gray-50 hover:border-blue-400 transition-all text-gray-400 hover:text-blue-500">
                    <Plus size={24} />
                    <span className="text-xs font-bold uppercase tracking-tight">Muat Naik</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                  </label>
                )}
              </div>
              
              <p className="text-[10px] text-gray-400 text-center font-medium">
                * Format JPG/PNG. Maksimum 6 gambar.
              </p>
            </div>

            <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-200">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle2 size={24} />
                <h4 className="font-bold">Panduan Laporan</h4>
              </div>
              <ul className="text-sm space-y-2 opacity-90 font-medium">
                <li>• Pastikan tarikh dan masa tepat</li>
                <li>• Gunakan pautan kongsi untuk hantar draf</li>
                <li>• Muat naik gambar yang jelas</li>
                <li>• Semak senarai guru</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Action for Mobile */}
      <div className="md:hidden fixed bottom-6 right-6 left-6 z-50 flex gap-2">
        <button
          onClick={generateShareLink}
          className="bg-white text-gray-700 font-bold p-4 rounded-2xl shadow-2xl flex items-center justify-center border-2 border-gray-100 active:scale-95"
        >
          <Share2 size={24} />
        </button>
        <button
          onClick={handleGeneratePDF}
          disabled={isGenerating}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-2xl flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          {isGenerating ? 'MENJANA PDF...' : 'JANA PDF'}
        </button>
      </div>
    </div>
  );
};

export default App;
