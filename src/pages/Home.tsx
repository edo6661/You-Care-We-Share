import { useState } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { Search, ArrowLeft, Fingerprint, Cpu } from 'lucide-react';
import { DATA_LOLOS } from '../constants/dataLolos';
import MemoryOrbs3D from '../components/MemoryOrbs3D';

import joyImg from '../assets/inside-out-characters/joy.webp';
import sadnessImg from '../assets/inside-out-characters/sadness.webp';
import angerImg from '../assets/inside-out-characters/anger.webp';
import disgustImg from '../assets/inside-out-characters/disgust.webp';
import fearImg from '../assets/inside-out-characters/fear.webp';

type Status = 'idle' | 'loading' | 'success' | 'failed';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 }
  }
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring", bounce: 0.5 } }
};
const Home = () => {
  const [searchName, setSearchName] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchName.trim()) return;

    setStatus('loading');

    setTimeout(() => {
      const sanitizedInput = searchName.trim().replace(/\s+/g, ' ').toLowerCase();
      const isAccepted = DATA_LOLOS.some(
        (nama) => nama.toLowerCase() === sanitizedInput
      );
      setStatus(isAccepted ? 'success' : 'failed');
    }, 3500);
  };

  const resetSearch = () => {
    setStatus('idle');
    setSearchName('');
  };

  return (
    <div className="relative w-full h-screen flex items-center justify-center p-4 overflow-hidden">
      <MemoryOrbs3D status={status} />

      <motion.div
        className="absolute inset-0 pointer-events-none z-0 mix-blend-screen"
        animate={{
          backgroundColor: status === 'success' ? 'rgba(253, 224, 71, 0.08)' :
            status === 'failed' ? 'rgba(96, 165, 250, 0.08)' : 'rgba(0,0,0,0)'
        }}
        transition={{ duration: 1.5 }}
      />

      <motion.div
        layout
        className={`hq-console state-${status} rounded-[var(--radius-card)] p-8 sm:p-10 w-full max-w-md relative z-10 min-h-[480px] flex flex-col justify-center border-t border-white/10`}
      >
        <AnimatePresence mode="wait">
          {status === 'idle' && (
            <motion.div
              key="idle"
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
              variants={containerVariants}
            >
              <div className="text-center mb-8">
                <div className="flex justify-center items-end gap-3 mb-6 h-16">
                  {[
                    { img: angerImg, scale: 0.9 },
                    { img: fearImg, scale: 0.9 },
                    { img: joyImg, scale: 1.2 },
                    { img: disgustImg, scale: 0.9 },
                    { img: sadnessImg, scale: 0.9 }
                  ].map((char, i) => (
                    <motion.div
                      key={i}
                      variants={itemVariants}
                      animate={{ y: [0, -8, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: 3 + (i * 0.2),
                        delay: i * 0.15,
                        ease: "easeInOut"
                      }}
                    >
                      <img
                        src={char.img}
                        alt="emotion"
                        className="w-10 h-10 sm:w-12 sm:h-12 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                        style={{ transform: `scale(${char.scale})` }}
                      />
                    </motion.div>
                  ))}
                </div>

                <motion.h1 variants={itemVariants} className="text-3xl font-bold tracking-widest mb-2 font-heading">
                  You <span className="text-transparent bg-clip-text bg-gradient-to-r from-joy via-fear to-sadness animate-pulse">Care We Share</span>
                </motion.h1>
                <motion.p variants={itemVariants} className="text-foreground-muted text-sm px-4">
                  Sistem Analisis Memori Jangka Panjang. Identifikasi subjek diperlukan.
                </motion.p>
              </div>

              <motion.form variants={itemVariants} onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="relative flex items-center group scanner-input rounded-[var(--radius-btn)] transition-all">
                  <Search className="absolute left-4 text-foreground-muted w-5 h-5 group-focus-within:text-joy transition-colors z-10" />
                  <input
                    type="text"
                    value={searchName}
                    onChange={(e) => setSearchName(e.target.value)}
                    placeholder="Masukkan nama subjek..."
                    className="w-full bg-black/40 border border-white/10 rounded-[var(--radius-btn)] py-4 pl-12 pr-12 text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-joy/50 focus:bg-black/60 transition-all duration-300 shadow-[inset_0_2px_15px_rgba(0,0,0,0.5)] font-medium"
                    required
                  />
                  <div className="absolute right-4 text-white/20 group-focus-within:text-joy/50 transition-colors pointer-events-none">
                    <Fingerprint className="w-5 h-5" />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="relative w-full overflow-hidden bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 text-black font-extrabold py-4 rounded-[var(--radius-btn)] uppercase tracking-widest text-sm shadow-[0_0_20px_rgba(253,224,71,0.3)] group"
                >
                  <motion.div
                    className="absolute inset-0 bg-white/30"
                    initial={{ x: "-100%" }}
                    whileHover={{ x: "100%" }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                  />
                  <span className="relative z-10 font-heading flex items-center justify-center gap-2">
                    <Cpu className="w-4 h-4" /> Tarik Memori Inti
                  </span>
                </motion.button>
              </motion.form>
            </motion.div>
          )}

          {status === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex flex-col items-center justify-center text-center py-4"
            >
              <div className="relative w-24 h-48 mb-8 rounded-full border border-white/10 bg-gradient-to-b from-black/80 to-black/20 shadow-[inset_0_0_50px_rgba(0,0,0,0.9)] overflow-hidden flex items-center justify-center">
                <div className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-t from-joy/20 to-transparent opacity-50 animate-pulse" />

                {/* Garis Sci-Fi */}
                <div className="absolute inset-y-0 w-full flex justify-between px-2 opacity-20">
                  <div className="w-[1px] h-full bg-white/50" />
                  <div className="w-[1px] h-full bg-white/50" />
                </div>

                {/* Orb yang tersedot naik */}
                <motion.div
                  className="w-12 h-12 rounded-full absolute bg-white"
                  style={{ boxShadow: "0 0 30px #fff, 0 0 60px #fde047, inset 0 0 15px #ca8a04" }}
                  animate={{ y: [100, -150], scale: [0.8, 1.2, 0.8] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "circIn" }}
                />
              </div>

              <motion.h2
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="text-xl font-bold font-heading tracking-[0.2em]"
              >
                EKSTRAKSI MEMORI...
              </motion.h2>
              <p className="text-foreground-muted text-sm mt-3 px-4">
                Memindai brankas *Long Term Memory* untuk <span className="text-white font-semibold">"{searchName}"</span>.
              </p>
            </motion.div>
          )}

          {status === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", bounce: 0.5, duration: 0.8 }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                animate={{ y: [0, -15, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="relative mb-6 mt-4"
              >
                <div className="absolute inset-0 bg-joy/40 blur-[60px] rounded-full scale-150 animate-pulse" />
                <motion.img
                  src={joyImg}
                  alt="Joy"
                  className="w-48 h-48 object-contain relative z-10 drop-shadow-[0_15px_35px_rgba(253,224,71,0.8)]"
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", bounce: 0.6, delay: 0.2 }}
                />
              </motion.div>
              <h2 className="text-3xl font-black text-joy mb-3 drop-shadow-[0_0_20px_rgba(253,224,71,0.6)] font-heading uppercase tracking-wider">
                Memori Emas!
              </h2>
              <p className="text-foreground mb-8 text-base">
                Luar biasa! Akses <strong>{searchName}</strong> disetujui. Joy sedang mengambil alih panel kontrol!
              </p>
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: "rgba(253,224,71,0.1)" }}
                whileTap={{ scale: 0.95 }}
                onClick={resetSearch}
                className="flex items-center gap-2 px-8 py-4 rounded-[var(--radius-btn)] border border-joy/40 hover:border-joy text-sm font-bold tracking-wider transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> KEMBALI
              </motion.button>
            </motion.div>
          )}

          {status === 'failed' && (
            <motion.div
              key="failed"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", bounce: 0.4, duration: 0.8 }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="relative mb-6 mt-4"
              >
                <div className="absolute inset-0 bg-sadness/30 blur-[60px] rounded-full scale-150" />
                <motion.img
                  src={sadnessImg}
                  alt="Sadness"
                  className="w-48 h-48 object-contain relative z-10 drop-shadow-[0_15px_35px_rgba(96,165,250,0.6)]"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1 }}
                />
              </motion.div>
              <h2 className="text-3xl font-black text-sadness mb-3 drop-shadow-[0_0_20px_rgba(96,165,250,0.5)] font-heading uppercase tracking-wider">
                Memori Pudar
              </h2>
              <p className="text-foreground-muted mb-8 text-base">
                Arsip <strong>{searchName}</strong> tidak ditemukan. Sadness menyentuh memori ini dan membuatnya menjadi biru...
              </p>
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: "rgba(96,165,250,0.1)" }}
                whileTap={{ scale: 0.95 }}
                onClick={resetSearch}
                className="flex items-center gap-2 px-8 py-4 rounded-[var(--radius-btn)] border border-sadness/40 hover:border-sadness text-sm font-bold tracking-wider transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> KEMBALI
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Home;