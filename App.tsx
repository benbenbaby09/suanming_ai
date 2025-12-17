
import React, { useState, useRef, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Button } from './components/Button';
import { AppState, ReadingType, AnalysisResult, UploadState, BaziInput, Language } from './types';
import { performReading, generateSpeech } from './services/geminiService';
import { getConfig } from './services/configService';
import { UI_TEXT } from './constants';
import { AdminPanel } from './components/AdminPanel';
import { Camera, Hand, ScanFace, X, ChevronRight, Star, AlertCircle, RefreshCcw, Compass, Calendar, Upload, Clock, ShoppingBag, Gem, ArrowRight, Lock, Volume2, Square, User, Mic, Minimize2, MessageSquare, CreditCard, CheckCircle2, Loader2, ArrowLeft, Truck, ShieldCheck, Settings, Quote } from 'lucide-react';

const App = () => {
  const [language, setLanguage] = useState<Language>('zh');
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [readingType, setReadingType] = useState<ReadingType | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>({ image: null, previewUrl: null });
  const [baziInput, setBaziInput] = useState<BaziInput>({ birthDate: '', birthTime: '', gender: 'male' });
  const [userContext, setUserContext] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  
  // Dynamic loading text needs to be state to animate, but derived from language
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  
  // Audio State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false); 

  // Payment State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  // Helper to get current translations
  const t = UI_TEXT[language];

  const handleStart = (type: ReadingType) => {
    setReadingType(type);
    setAppState(AppState.INPUT);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setUploadState({ image: file, previewUrl: url });
    }
  };

  const handleAnalyze = async () => {
    if (!readingType) return;
    
    // Validation
    if (readingType !== ReadingType.BAZI && !uploadState.image) return;
    if (readingType === ReadingType.BAZI && (!baziInput.birthDate || !baziInput.birthTime)) return;

    setAppState(AppState.ANALYZING);
    
    // Start loading animation loop
    const interval = setInterval(() => {
      setLoadingTextIndex(prev => (prev + 1) % t.loading.texts.length);
    }, 1500);

    try {
      const analysis = await performReading(readingType, language, uploadState.image, baziInput, userContext);
      setResult(analysis);
      clearInterval(interval);
      setAppState(AppState.RESULT);
    } catch (error) {
      console.error(error);
      clearInterval(interval);
      setAppState(AppState.ERROR);
    }
  };

  const resetApp = () => {
    stopAudio();
    setAppState(AppState.HOME);
    setReadingType(null);
    setUploadState({ image: null, previewUrl: null });
    setBaziInput({ birthDate: '', birthTime: '', gender: 'male' });
    setUserContext("");
    setResult(null);
    audioBufferRef.current = null;
    setShowAvatarModal(false);
    setShowPaymentModal(false);
    setPaymentStatus('idle');
  };

  const showPickerSafe = (e: React.MouseEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    if (typeof target.showPicker === 'function') {
      try {
        target.showPicker();
      } catch (err) {
        console.warn('showPicker failed', err);
      }
    }
  };

  // --- AUDIO LOGIC ---
  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
    }
    return audioContextRef.current;
  };

  const decodePCM = (ctx: AudioContext, base64: string): AudioBuffer => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const int16Data = new Int16Array(bytes.buffer);
    const float32Data = new Float32Array(int16Data.length);
    for (let i = 0; i < int16Data.length; i++) {
      float32Data[i] = int16Data[i] / 32768.0;
    }

    const buffer = ctx.createBuffer(1, float32Data.length, 24000);
    buffer.copyToChannel(float32Data, 0);
    return buffer;
  };

  const toggleSpeech = async () => {
    if (!showAvatarModal) {
      setShowAvatarModal(true);
    }

    if (isPlaying) {
      stopAudio();
      return;
    }

    const ctx = initAudioContext();

    if (audioBufferRef.current) {
      playBuffer(ctx, audioBufferRef.current);
      return;
    }

    if (!result) return;
    
    setIsAudioLoading(true);
    try {
      const textToRead = `${result.summary}。 ${t.result.headers.advice}：${result.advice}`;
      const base64Audio = await generateSpeech(textToRead, language);
      const buffer = decodePCM(ctx, base64Audio);
      audioBufferRef.current = buffer;
      playBuffer(ctx, buffer);
    } catch (e) {
      console.error("Playback failed", e);
      setIsAudioLoading(false);
    }
  };

  const playBuffer = (ctx: AudioContext, buffer: AudioBuffer) => {
    if (sourceNodeRef.current) {
        try { sourceNodeRef.current.stop(); } catch(e){}
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.onended = () => setIsPlaying(false);
    source.start();
    sourceNodeRef.current = source;
    setIsPlaying(true);
    setIsAudioLoading(false);
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      try { sourceNodeRef.current.stop(); } catch(e){}
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
    setIsAudioLoading(false);
  };
  
  useEffect(() => {
    return () => stopAudio();
  }, []);

  // --- RENDER HELPERS ---
  const getProductImage = (result: AnalysisResult) => {
      // Try to find the image from the config (localStorage) if we have a match
      const config = getConfig(language);
      if (config.products && result.lucky_item) {
          const match = config.products.find(p => p.name.includes(result.lucky_item.name) || result.lucky_item.name.includes(p.name));
          if (match && match.imageUrl) return match.imageUrl;
      }
      // Fallback
      return `https://source.unsplash.com/800x800/?crystal,spiritual,gemstone,${result.lucky_item.type}`;
  };

  // --- COMPONENT: FORTUNE CARD ---
  const FortuneCard = ({ label, content, color }: { label: string, content: string, color: 'pink' | 'blue' | 'amber' }) => (
    <div className={`p-4 rounded-xl border backdrop-blur-sm transition-all hover:bg-opacity-20 ${
      color === 'pink' ? 'border-pink-500/30 bg-pink-500/10 text-pink-100' :
      color === 'blue' ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-100' :
      'border-amber-500/30 bg-amber-500/10 text-amber-100'
    }`}>
       <h4 className={`text-xs font-bold uppercase tracking-widest mb-2 ${
         color === 'pink' ? 'text-pink-400' :
         color === 'blue' ? 'text-indigo-400' :
         'text-amber-400'
       }`}>{label}</h4>
       <p className="text-sm leading-relaxed opacity-90 text-justify">{content}</p>
    </div>
  );

  // --- COMPONENT: MENU BUTTON ---
  const MenuButton = ({ type, icon: Icon, title, desc, colorClass }: any) => (
    <button 
      onClick={() => handleStart(type)}
      className={`group relative overflow-hidden rounded-2xl bg-opacity-20 backdrop-blur-sm border border-white/10 p-4 text-left transition-all hover:scale-[1.02] hover:border-white/30 hover:bg-opacity-30 ${colorClass}`}
    >
       <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full blur-2xl opacity-20 transition-all group-hover:opacity-40 bg-current`} />
       <div className="relative z-10 flex flex-col h-full justify-between">
         <div className="flex justify-between items-start mb-2">
           <div className="p-2.5 rounded-full bg-white/10 w-fit">
             <Icon className="w-6 h-6 text-white" />
           </div>
           <ChevronRight className="w-4 h-4 text-white/50 group-hover:translate-x-1 transition-transform" />
         </div>
         <div>
           <h3 className="text-lg font-bold text-white tracking-wide">{title}</h3>
           <p className="text-xs text-white/70">{desc}</p>
         </div>
       </div>
    </button>
  );

  // --- COMPONENT: PAYMENT MODAL ---
  const PaymentModal = () => {
    if (!showPaymentModal || !result?.lucky_item) return null;

    const handlePay = () => {
      setPaymentStatus('processing');
      // Simulate payment processing
      setTimeout(() => {
        setPaymentStatus('success');
      }, 2000);
    };

    const handleClose = () => {
      setShowPaymentModal(false);
      setPaymentStatus('idle'); // Reset for next time
    };

    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-sm relative overflow-hidden shadow-2xl">
           
           {/* Header */}
           <div className="p-4 border-b border-white/10 flex justify-between items-center bg-slate-800/50">
             <h3 className="text-white font-bold">{t.payment.title}</h3>
             <button onClick={handleClose} className="text-slate-400 hover:text-white">
               <X className="w-5 h-5" />
             </button>
           </div>

           <div className="p-6 space-y-6">
             {paymentStatus === 'success' ? (
                // SUCCESS STATE
                <div className="flex flex-col items-center text-center space-y-4 py-4 animate-fade-in-up">
                  <div className="w-16 h-16 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center border border-green-500/30">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-2">{t.payment.successTitle}</h4>
                    <p className="text-sm text-slate-300">{t.payment.successDesc}</p>
                  </div>
                  <Button fullWidth onClick={handleClose} className="mt-4">
                    {t.payment.close}
                  </Button>
                </div>
             ) : (
                // PAYMENT FORM STATE
                <>
                  {/* Item Details */}
                  <div className="flex gap-4 items-center bg-slate-800/50 p-3 rounded-xl border border-white/5">
                    <div className="w-16 h-16 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
                      <Gem className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{t.payment.itemLabel}</p>
                      <h4 className="font-bold text-amber-200">{result.lucky_item.name}</h4>
                      <p className="text-lg font-bold text-white mt-0.5">{result.lucky_item.price_range}</p>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="space-y-3">
                    <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
                       <CreditCard className="w-4 h-4" /> {t.payment.cardLabel}
                    </label>
                    <div className="space-y-3">
                      <input 
                        type="text" 
                        placeholder="0000 0000 0000 0000" 
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors tracking-widest"
                        disabled={paymentStatus === 'processing'}
                      />
                      <div className="flex gap-3">
                        <input 
                          type="text" 
                          placeholder="MM/YY" 
                          className="w-1/2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors text-center"
                          disabled={paymentStatus === 'processing'}
                        />
                        <input 
                          type="text" 
                          placeholder="CVC" 
                          className="w-1/2 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors text-center"
                          disabled={paymentStatus === 'processing'}
                        />
                      </div>
                    </div>
                  </div>

                  <Button fullWidth onClick={handlePay} disabled={paymentStatus === 'processing'} variant="primary">
                    {paymentStatus === 'processing' ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> {t.payment.processing}
                      </span>
                    ) : (
                      t.payment.payBtn
                    )}
                  </Button>
                </>
             )}
           </div>

        </div>
      </div>
    );
  };

  // --- COMPONENT: DIGITAL AVATAR MODAL ---
  const DigitalAvatarModal = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    
    useEffect(() => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.play().catch(e => console.error("Video play error", e));
            } else {
                videoRef.current.pause();
            }
        }
    }, [isPlaying]);

    if (!showAvatarModal) return null;

    return (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 backdrop-blur-2xl animate-fade-in">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-600/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/20 rounded-full blur-[100px] animate-pulse delay-1000"></div>

        <button 
          onClick={() => setShowAvatarModal(false)} 
          className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white/60 hover:text-white hover:bg-white/20 transition-all z-20"
        >
          <X size={28} />
        </button>

        <div className="flex flex-col items-center gap-10 w-full max-w-md px-6 relative z-10">
          <div className="relative group">
            <div className={`absolute -inset-4 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 blur-xl opacity-40 transition-all duration-300 ${isPlaying ? 'animate-spin-slow opacity-60' : 'opacity-20'}`}></div>
            <div className={`relative w-72 h-72 rounded-full border-4 border-indigo-400/30 shadow-2xl overflow-hidden transition-transform duration-700 ease-in-out ${isPlaying ? 'scale-105' : 'scale-100'}`}>
               <video 
                 ref={videoRef}
                 src="https://videos.pexels.com/video-files/2882348/2882348-hd_1920_1080_30fps.mp4" 
                 className={`w-full h-full object-cover transition-all duration-[2s] ${isPlaying ? 'brightness-110 contrast-110 scale-110' : 'brightness-90 grayscale-[30%]'}`}
                 loop
                 muted
                 playsInline
               />
               <div className={`absolute inset-0 bg-gradient-to-t from-indigo-900/60 to-transparent mix-blend-overlay ${isPlaying ? 'animate-pulse' : 'opacity-0'}`}></div>
            </div>

            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-indigo-500/50 px-4 py-1.5 rounded-full flex items-center gap-2 shadow-lg backdrop-blur-md">
              <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-400 animate-ping' : 'bg-slate-500'}`}></div>
              <span className="text-xs font-bold text-indigo-100 uppercase tracking-widest">
                {isAudioLoading ? t.avatar.connecting : isPlaying ? t.avatar.speaking : t.avatar.online}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-6 w-full">
            <div className="h-16 flex items-end justify-center gap-1.5 w-full max-w-[200px]">
              {isPlaying ? (
                <>
                  <div className="w-1.5 bg-indigo-400 rounded-full animate-[bounce_0.5s_infinite] h-8"></div>
                  <div className="w-1.5 bg-indigo-400 rounded-full animate-[bounce_0.7s_infinite] h-12"></div>
                  <div className="w-1.5 bg-indigo-400 rounded-full animate-[bounce_0.4s_infinite] h-6"></div>
                  <div className="w-1.5 bg-purple-400 rounded-full animate-[bounce_0.6s_infinite] h-14"></div>
                  <div className="w-1.5 bg-indigo-400 rounded-full animate-[bounce_0.5s_infinite] h-8"></div>
                  <div className="w-1.5 bg-indigo-400 rounded-full animate-[bounce_0.8s_infinite] h-4"></div>
                </>
              ) : (
                <div className="w-full h-0.5 bg-slate-700/50 rounded-full"></div>
              )}
            </div>

            <p className="text-slate-400 text-sm font-medium text-center max-w-xs animate-pulse">
               {isPlaying ? t.avatar.statusText : t.avatar.startPrompt}
            </p>

            <div className="flex gap-4">
              <Button 
                onClick={toggleSpeech} 
                className="!rounded-full !w-16 !h-16 !p-0 flex items-center justify-center !text-xl shadow-[0_0_30px_rgba(79,70,229,0.4)]"
                disabled={isAudioLoading}
              >
                 {isAudioLoading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                 ) : isPlaying ? (
                    <Square fill="currentColor" className="w-6 h-6" />
                 ) : (
                    <Mic className="w-7 h-7" />
                 )}
              </Button>
            </div>

            <button onClick={() => setShowAvatarModal(false)} className="text-slate-500 text-xs flex items-center gap-1 hover:text-slate-300 transition-colors">
              <Minimize2 className="w-3 h-3" />
              {t.avatar.background}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --- RENDER CONTENT ---
  
  // VIEW: ADMIN PANEL (Full Desktop View)
  if (appState === AppState.ADMIN) {
    return (
      <AdminPanel 
        language={language} 
        setLanguage={setLanguage} // Pass setLanguage to allow admin to toggle language
        onClose={() => setAppState(AppState.HOME)} 
      />
    );
  }

  // VIEW: MOBILE APP
  return (
    <Layout currentLang={language} onToggleLang={setLanguage} onAdminClick={() => setAppState(AppState.ADMIN)}>
       {/* APP VIEWS */}
       {appState === AppState.HOME && (
          <div className="flex-1 flex flex-col justify-center space-y-8 animate-fade-in relative">
            <div className="text-center space-y-3 mt-4">
              <h2 className="text-4xl font-light text-slate-100 tracking-wider">
                {t.heroTitle} <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">{t.heroTitleHighlight}</span>
              </h2>
              <p className="text-slate-400 text-sm max-w-[280px] mx-auto leading-relaxed whitespace-pre-wrap">
                {t.heroSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full">
              <MenuButton 
                type={ReadingType.FACE} 
                icon={ScanFace} 
                title={t.menu.FACE.title}
                desc={t.menu.FACE.desc}
                colorClass="bg-indigo-900 border-indigo-500/30 text-indigo-400"
              />
              <MenuButton 
                type={ReadingType.PALM} 
                icon={Hand} 
                title={t.menu.PALM.title}
                desc={t.menu.PALM.desc}
                colorClass="bg-purple-900 border-purple-500/30 text-purple-400"
              />
              <MenuButton 
                type={ReadingType.FENG_SHUI} 
                icon={Compass} 
                title={t.menu.FENG_SHUI.title}
                desc={t.menu.FENG_SHUI.desc}
                colorClass="bg-teal-900 border-teal-500/30 text-teal-400"
              />
               <MenuButton 
                type={ReadingType.BAZI} 
                icon={Calendar} 
                title={t.menu.BAZI.title}
                desc={t.menu.BAZI.desc}
                colorClass="bg-rose-900 border-rose-500/30 text-rose-400"
              />
            </div>
          </div>
       )}

       {/* INPUT, ANALYZING, RESULT, DETAIL VIEWS would go here inside renderContent logic normally, 
           but we've just inlined HOME for clarity and kept rest in similar structure or inline them.
           To keep code clean, let's just delegate back to the original render logic for non-admin states. 
       */}
       {appState !== AppState.HOME && (() => {
          // --- VIEW: INPUT ---
          if (appState === AppState.INPUT) {
            const isBazi = readingType === ReadingType.BAZI;
            const isFengShui = readingType === ReadingType.FENG_SHUI;
            const title = readingType ? t.input.titles[readingType] : t.input.titles.default;
            const instructions = readingType ? t.input.instructions[readingType] : t.input.instructions.default;

            return (
              <div className="flex-1 flex flex-col space-y-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <button onClick={resetApp} className="p-2 text-slate-400 hover:text-white transition-colors">
                    <X className="w-6 h-6" />
                  </button>
                  <h3 className="text-lg font-medium text-white tracking-wide">{title}</h3>
                  <div className="w-10"></div>
                </div>

                <div className="flex-1 flex flex-col justify-center space-y-6">
                  {!isBazi ? (
                    <div className="relative w-full aspect-[3/4] max-h-[320px] bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-700 hover:border-indigo-500/50 transition-colors flex flex-col items-center justify-center overflow-hidden group">
                      {uploadState.previewUrl ? (
                        <>
                          <img src={uploadState.previewUrl} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="text-white text-sm font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-md">{t.input.changePhoto}</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-6 space-y-4">
                          <div className="w-20 h-20 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-slate-500 group-hover:scale-110 transition-transform duration-300">
                            {isFengShui ? <Compass className="w-10 h-10" /> : <Camera className="w-10 h-10" />}
                          </div>
                          <div className="space-y-2">
                            <p className="text-slate-300 font-medium">{t.input.uploadPrompt}</p>
                            <p className="text-slate-500 text-xs px-8 leading-relaxed">{instructions}</p>
                          </div>
                        </div>
                      )}
                      <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} />
                    </div>
                  ) : (
                    <div className="bg-slate-900/50 rounded-2xl border border-white/10 p-6 space-y-6 backdrop-blur-sm">
                       <div className="space-y-2">
                         <label className="text-sm text-indigo-300 font-medium ml-1">{t.input.gender}</label>
                         <div className="flex gap-4">
                           {['male', 'female'].map((g) => (
                             <button
                               key={g}
                               onClick={() => setBaziInput({...baziInput, gender: g as 'male'|'female'})}
                               className={`flex-1 py-3 rounded-xl border transition-all ${
                                 baziInput.gender === g 
                                 ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/30' 
                                 : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                               }`}
                             >
                               {g === 'male' ? t.input.male : t.input.female}
                             </button>
                           ))}
                         </div>
                       </div>
                       <div className="space-y-2">
                         <label className="text-sm text-indigo-300 font-medium ml-1">{t.input.birthDate}</label>
                         <div className="relative group">
                           <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-400 transition-colors pointer-events-none">
                             <Calendar className="w-5 h-5" />
                           </div>
                           <input 
                              type="date" 
                              required
                              className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all appearance-none cursor-pointer"
                              value={baziInput.birthDate}
                              onChange={(e) => setBaziInput({...baziInput, birthDate: e.target.value})}
                              onClick={showPickerSafe}
                           />
                         </div>
                       </div>
                       <div className="space-y-2">
                         <label className="text-sm text-indigo-300 font-medium ml-1">{t.input.birthTime}</label>
                         <div className="relative group">
                           <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-400 transition-colors pointer-events-none">
                             <Clock className="w-5 h-5" />
                           </div>
                           <input 
                              type="time" 
                              required
                              className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all appearance-none cursor-pointer"
                              value={baziInput.birthTime}
                              onChange={(e) => setBaziInput({...baziInput, birthTime: e.target.value})}
                              onClick={showPickerSafe}
                           />
                         </div>
                       </div>
                    </div>
                  )}
                  <div className="space-y-2 animate-fade-in-up">
                    <label className="text-sm text-indigo-300 font-medium ml-1 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      {t.input.userContextLabel}
                    </label>
                    <textarea
                      className="w-full bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-none h-24 text-sm"
                      placeholder={t.input.userContextPlaceholder}
                      value={userContext}
                      onChange={(e) => setUserContext(e.target.value)}
                    />
                  </div>
                  <div className="w-full space-y-3 pt-2">
                    <Button 
                      fullWidth 
                      onClick={handleAnalyze} 
                      disabled={isBazi ? (!baziInput.birthDate || !baziInput.birthTime) : !uploadState.image}
                    >
                      {isBazi ? t.input.analyzeBtn.bazi : t.input.analyzeBtn.default}
                    </Button>
                  </div>
                </div>
              </div>
            );
          }
          // --- VIEW: ANALYZING ---
          if (appState === AppState.ANALYZING) {
            return (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
                <div className="relative">
                  <div className="w-28 h-28 rounded-full border-4 border-indigo-500/20 animate-spin-slow"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-t-amber-400/80 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
                  <div className="absolute inset-2 rounded-full border-4 border-b-purple-500/80 border-t-transparent border-l-transparent border-r-transparent animate-spin-reverse"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl animate-pulse">☯</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <h3 className="text-xl font-medium text-white tracking-widest">{t.loading.texts[loadingTextIndex]}</h3>
                  <p className="text-sm text-slate-400">{t.loading.subtext}</p>
                </div>
              </div>
            );
          }
          // --- VIEW: PRODUCT DETAIL (New) ---
          if (appState === AppState.PRODUCT_DETAIL && result?.lucky_item) {
            return (
              <div className="flex-1 flex flex-col space-y-6 animate-fade-in pb-8">
                 <DigitalAvatarModal />
                 <PaymentModal />
                 <div className="flex items-center gap-4 py-2">
                   <button 
                     onClick={() => setAppState(AppState.RESULT)} 
                     className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                   >
                     <ArrowLeft className="w-5 h-5" />
                   </button>
                   <h2 className="text-lg font-bold text-white">{t.productDetail.title}</h2>
                 </div>
                 <div className="w-full aspect-square rounded-2xl overflow-hidden relative shadow-2xl border border-white/10 group">
                   <img 
                     src={getProductImage(result)} 
                     alt={result.lucky_item.name}
                     className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                     onError={(e) => {
                       (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1596468138663-718608677c7f?auto=format&fit=crop&q=80&w=800";
                     }}
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                   <div className="absolute bottom-6 left-6 right-6">
                      <div className="flex justify-between items-end">
                        <div>
                          <span className="text-amber-400 text-xs font-bold uppercase tracking-widest bg-amber-500/20 px-2 py-1 rounded mb-2 inline-block border border-amber-500/30">
                            {result.lucky_item.type}
                          </span>
                          <h1 className="text-3xl font-bold text-white mb-1 leading-tight">{result.lucky_item.name}</h1>
                        </div>
                      </div>
                   </div>
                 </div>
                 <div className="flex items-center justify-between bg-slate-800/50 p-4 rounded-xl border border-white/5">
                    <div>
                      <span className="text-slate-400 text-xs block mb-1">Price</span>
                      <span className="text-2xl font-bold text-white">{result.lucky_item.price_range}</span>
                    </div>
                    <div className="flex items-center gap-2 text-green-400 text-xs font-medium">
                      <Truck className="w-4 h-4" /> {t.productDetail.shipping}
                    </div>
                 </div>
                 <div className="space-y-6">
                    <div className="bg-slate-900/40 p-5 rounded-xl border-l-2 border-indigo-500">
                      <h3 className="text-indigo-300 font-bold mb-3 flex items-center gap-2">
                        <Star className="w-4 h-4" /> {t.productDetail.descriptionTitle}
                      </h3>
                      <p className="text-slate-300 leading-relaxed text-sm text-justify">
                        {result.lucky_item.description}
                      </p>
                    </div>
                    <div className="bg-slate-900/40 p-5 rounded-xl border-l-2 border-amber-500">
                      <h3 className="text-amber-300 font-bold mb-3 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" /> {t.productDetail.whyTitle}
                      </h3>
                      <p className="text-slate-300 leading-relaxed text-sm text-justify">
                        {result.advice}
                      </p>
                    </div>
                 </div>
                 <div className="fixed bottom-0 left-0 right-0 p-4 bg-slate-950/80 backdrop-blur-xl border-t border-white/10 z-50 flex justify-center">
                    <div className="w-full max-w-md">
                      <Button fullWidth onClick={() => setShowPaymentModal(true)} className="shadow-lg shadow-amber-600/20">
                        <ShoppingBag className="w-5 h-5 mr-2" />
                        {t.productDetail.addToCart}
                      </Button>
                    </div>
                 </div>
                 <div className="h-20"></div>
              </div>
            );
          }
          // --- VIEW: RESULT ---
          if (appState === AppState.RESULT && result) {
            return (
              <>
                <DigitalAvatarModal />
                <div className="space-y-6 pb-6 animate-fade-in-up">
                  <div className="flex justify-between items-start">
                     <div>
                        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 to-amber-500">
                          {result.title}
                        </h2>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                            {readingType && t.result.readingLabels[readingType]}
                          </span>
                          <span className="text-[10px] text-slate-500">{new Date().toLocaleDateString(t.result.dateLocale)}</span>
                        </div>
                     </div>
                     <button onClick={resetApp} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white border border-white/5">
                       <RefreshCcw className="w-4 h-4" />
                     </button>
                  </div>
                  <div 
                     onClick={() => setShowAvatarModal(true)}
                     className="bg-slate-900/60 p-4 rounded-2xl border border-white/10 flex items-center gap-4 relative overflow-hidden cursor-pointer hover:bg-slate-800/60 transition-colors group"
                  >
                     <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 blur-[40px] rounded-full group-hover:bg-indigo-600/20 transition-colors"></div>
                     <div className="relative shrink-0">
                       <div className={`w-14 h-14 rounded-full p-[2px] transition-all duration-300 ${isPlaying ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-slate-700 group-hover:bg-indigo-500'}`}>
                         <img 
                           src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?fit=crop&w=200&h=200&q=80" 
                           alt="Master" 
                           className="w-full h-full rounded-full object-cover border-2 border-slate-900"
                         />
                       </div>
                       {isPlaying && (
                          <span className="absolute -bottom-1 -right-1 bg-green-500 text-slate-900 rounded-full p-1 border-2 border-slate-900 animate-bounce">
                            <Mic className="w-3 h-3" />
                          </span>
                       )}
                     </div>
                     <div className="flex-1 z-10">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white tracking-wide">{t.result.masterName}</h4>
                          {isPlaying && <span className="text-[10px] text-green-400 animate-pulse">● {t.result.masterStatus.speaking}</span>}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 group-hover:text-indigo-300 transition-colors">{t.result.masterStatus.tapHint}</p>
                     </div>
                     <div className="p-2 rounded-full bg-white/5 text-slate-400 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                        <Volume2 className="w-5 h-5" />
                     </div>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900/40 border border-indigo-500/20 rounded-xl p-5 shadow-lg relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/10 rounded-bl-full -mr-4 -mt-4"></div>
                     <p className="text-indigo-100 text-sm leading-7 font-medium relative z-10 text-justify">
                       {result.summary}
                     </p>
                  </div>

                  {/* Master's Advice - Moved Here */}
                  <div className="bg-gradient-to-br from-amber-950/40 to-orange-900/20 border border-amber-500/20 rounded-xl p-5 text-center relative overflow-hidden">
                     <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
                     <h4 className="text-amber-400 font-serif text-lg mb-3 flex items-center justify-center gap-2 relative z-10">
                        <Quote className="w-4 h-4 rotate-180" /> {t.result.headers.advice}
                     </h4>
                     <p className="text-amber-100/90 text-sm font-medium leading-relaxed italic relative z-10">
                       "{result.advice}"
                     </p>
                  </div>

                  {result.lucky_item && (
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent border border-amber-500/30 p-1">
                      <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">
                        {t.result.luckyItem.badge}
                      </div>
                      <div className="bg-slate-900/80 rounded-xl p-5 backdrop-blur-sm">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-3 rounded-full bg-amber-500/20 text-amber-400">
                            <Gem className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-amber-200 font-bold text-lg">{result.lucky_item.name}</h3>
                            <p className="text-amber-500/80 text-xs uppercase tracking-wide">{result.lucky_item.type}</p>
                          </div>
                          <div className="ml-auto text-right">
                            <span className="block text-xl font-bold text-white">{result.lucky_item.price_range}</span>
                          </div>
                        </div>
                        <p className="text-sm text-slate-300 mb-5 leading-relaxed">
                          {result.lucky_item.description}
                        </p>
                        <button 
                          onClick={() => setAppState(AppState.PRODUCT_DETAIL)}
                          className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl font-bold text-white shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 transition-all flex items-center justify-center gap-2"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          {t.result.luckyItem.buyBtn}
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="space-y-4">
                     <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2 border-b border-white/10 pb-2">
                       <ScanFace className="w-4 h-4 text-amber-400" /> 
                       {t.result.headers.details}
                     </h3>
                     <div className="grid gap-3">
                       {result.details.map((detail, idx) => (
                         <div key={idx} className="bg-slate-900/50 rounded-lg p-4 border-l-2 border-purple-500/50 hover:border-purple-500 transition-colors">
                           <h4 className="text-purple-300 font-bold text-sm mb-1.5">{detail.trait}</h4>
                           <p className="text-slate-300 text-xs leading-relaxed text-justify">{detail.description}</p>
                         </div>
                       ))}
                     </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2 border-b border-white/10 pb-2">
                       <Star className="w-4 h-4 text-amber-400" /> 
                       {t.result.headers.fortune}
                    </h3>
                    <div className="space-y-3">
                      <FortuneCard label={t.result.fortuneLabels.love} content={result.fortune.love} color="pink" />
                      <FortuneCard label={t.result.fortuneLabels.career} content={result.fortune.career} color="blue" />
                      <FortuneCard label={t.result.fortuneLabels.wealth} content={result.fortune.wealth} color="amber" />
                    </div>
                  </div>
                  <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-white font-bold flex items-center gap-2">
                        <Lock className="w-4 h-4 text-indigo-400" />
                        {t.result.headers.premium}
                      </h3>
                      <span className="text-indigo-400 font-bold">{t.result.price}</span>
                    </div>
                    <ul className="text-xs text-slate-400 space-y-2">
                      {t.result.premiumFeatures.map((feat, idx) => (
                        <li key={idx} className="flex gap-2 items-center"><div className="w-1 h-1 bg-indigo-500 rounded-full"/> {feat}</li>
                      ))}
                    </ul>
                    <Button variant="secondary" fullWidth className="text-sm">
                      {t.result.premiumBtn}
                    </Button>
                  </div>
                   <Button variant="outline" fullWidth onClick={resetApp}>
                     {t.result.retryBtn}
                   </Button>
                   <p className="text-[10px] text-center text-slate-600 mt-8 leading-4 whitespace-pre-wrap">
                     {t.result.disclaimer}
                   </p>
                </div>
              </>
            );
          }
          // --- VIEW: ERROR ---
          if (appState === AppState.ERROR) {
            return (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                <div className="p-4 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                  <AlertCircle className="w-12 h-12" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">{t.error.title}</h3>
                  <p className="text-slate-400 text-sm max-w-xs mx-auto whitespace-pre-wrap">
                    {t.error.desc}
                  </p>
                </div>
                <Button onClick={resetApp}>{t.error.retry}</Button>
              </div>
            );
          }
          return null;
       })()}
    </Layout>
  );
};

export default App;
