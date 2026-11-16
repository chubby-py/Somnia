// --- STATE MANAGEMENT ---
    let currentTab = 'home';
    let isFullWidthGrid = false;
    let selectedEmotion = 'anxious';
    let searchQuery = '';
    let activeStoryId = null;
    
    // Audio Synth
    let soundEnabled = false;
    let audioCtx = null;
    let soundNodes = null;

    // Breathing State Engine
    let breathingState = 'idle'; // idle, inhale, hold, exhale, completed
    let phaseTimer = 0;
    let targetCycles = 4;
    let currentCycle = 1;
    let timerInterval = null;

    // Journal Data
    let journalLogs = [
      { id: 1, date: '昨天 23:15', storyTitle: '凌晨三點的海', durationMinutes: 3, emotion: 'anxious', note: '做完 4-7-8 呼吸後放鬆了不少，沉重的大腦恢復了寧靜。' },
      { id: 2, date: '3天前 14:20', storyTitle: '雨落之前', durationMinutes: 4, emotion: 'tired', note: '在安靜的雨聲與浮空島景致中找回了專注力。' }
    ];

    // Story Library Data
    const storiesData = [
      {
        id: 'midnight-sea',
        title: '凌晨三點的海',
        subtitle: '過度思考／月光海邊燈塔',
        tag: '預期性焦慮',
        recommendedCycles: 4,
        intro: '你站在夜光海邊，遠方的海岸燈塔默默投射著微光。海浪沒有催促你，它只是溫柔地退去…',
        fullStory: `凌晨三點，房間靜得只剩下自己的呼吸聲。\n大腦像一台不停運轉的放映機，一遍又一遍播映著那些還未發生的壞事。\n\n想像你此刻正站在夜光撫照的沙灘上。\n遠方的燈塔在黑暗中劃出一道安詳的光芒，指引著港灣。\n海水微涼，拍打著腳踝。地平線浸潤在沉靜的深夜藍中。\n\n你開始想起今天沒有完成的清單，想起明天可能遇到的困難。\n但這片海浪沒有催促你。\n它只是一次又一次地來到岸邊，再慢慢退去。\n\n你不需要現在就解決所有問題。\n這一刻，跟隨海浪與燈塔的光芒，慢慢放鬆。`,
        svgIllustration: `
          <svg class="w-full h-44 rounded-2xl overflow-hidden drop-shadow-2xl select-none" viewBox="0 0 400 200" fill="none">
            <rect width="400" height="200" fill="#0B132B" />
            <circle cx="50" cy="30" r="1" fill="#FFF" opacity="0.8" />
            <circle cx="120" cy="20" r="1.5" fill="#B7A6F6" opacity="0.9" />
            <circle cx="290" cy="15" r="2" fill="#4EE2EC" opacity="0.8" />
            <circle cx="330" cy="45" r="24" fill="#E2E8F0" opacity="0.9" />
            <circle cx="338" cy="41" r="20" fill="#0B132B" />
            <polygon points="192,140 208,140 205,50 195,50" fill="#E2E8F0" />
            <rect x="193" y="65" width="14" height="4" fill="#1E293B" />
            <path d="M193 50 L 207 50 L 200 40 Z" fill="#EF4444" />
            <path d="M200 52 L30 180 L370 180 Z" fill="#FDE047" opacity="0.25" class="animate-pulse" />
            <path d="M 0 150 Q 100 140, 200 150 T 400 150 L 400 200 L 0 200 Z" fill="#0B2545" opacity="0.9" />
            <path d="M 0 165 Q 80 158, 160 165 T 320 165 T 400 160 L 400 200 L 0 200 Z" fill="#4EE2EC" opacity="0.3" />
          </svg>`
      },
      {
        id: 'before-rain',
        title: '雨落之前',
        subtitle: '壓力疲憊／浮空雲端城堡',
        tag: '任務與時間壓力',
        recommendedCycles: 4,
        intro: '巨型紫月掛在天際，雲端城堡籠罩在夢幻煙霧中。這裡遠離世俗的交辦事項與期限。',
        fullStory: `巨型紫藍色月亮懸掛在虛空中。\n懸浮在半空的城堡被粉紫色的魔法樹叢圍繞，瀑布無聲地傾瀉至無盡夜空。\n\n你是不是已經覺得來不及了？是不是覺得自己總是在追趕時間？\n雨滴與瀑布從雲端墜落，不需要計劃方向，只是自然地歸於大地。\n\n坐在雲端的小屋裡，抱著一杯溫熱的茶。\n夢境城堡將外界所有的喧囂與期限隔絕在外。\n在這裡，沒有指責，沒有交辦事項，也沒有需要立即回覆的訊息。\n\n放慢節奏，與天空一同呼吸。`,
        svgIllustration: `
          <svg class="w-full h-44 rounded-2xl overflow-hidden drop-shadow-2xl select-none" viewBox="0 0 400 200" fill="none">
            <rect width="400" height="200" fill="#0D0714" />
            <circle cx="200" cy="90" r="75" fill="#4EE2EC" opacity="0.4" />
            <circle cx="200" cy="90" r="65" fill="#E0F7FA" opacity="0.85" />
            <path d="M120 135 C150 115, 250 115, 280 135 C290 165, 230 185, 200 185 Z" fill="#130924" />
            <path d="M185 145 L187 200 L195 200 L193 145 Z" fill="#4EE2EC" opacity="0.7" />
            <circle cx="145" cy="120" r="14" fill="#F472B6" opacity="0.9" />
            <circle cx="255" cy="122" r="16" fill="#F472B6" opacity="0.9" />
          </svg>`
      },
      {
        id: 'turtle-boat',
        title: '月光舟航',
        subtitle: '社交焦慮／發光樹夢幻船',
        tag: '自我懷疑與緊張',
        recommendedCycles: 3,
        intro: '乘著長滿發光白樹的木舟，在平靜如鏡的星夜海洋中漂流。沒有人在評判你。',
        fullStory: `你在一隻巨大的夢幻龜舟上甦醒。\n船上矗立著一棵晶瑩剔透的白色發光樹，懸掛的小燈籠散發著金黃的暖光。\n\n你總覺得別人在觀察自己，擔心自己說錯話、做錯事？\n在這片廣袤無垠的月光海洋上，只有微風與漫天星辰。牠們不在意你是否完美。\n\n船隻在水面上滑行，划出一道道藍紫色的發光漣漪。\n每一顆星星都在以自己的節奏閃爍。\n\n你不需要向任何人證明什麼。\n允許自己像這艘船一樣，隨波逐流，安然自在。`,
        svgIllustration: `
          <svg class="w-full h-44 rounded-2xl overflow-hidden drop-shadow-2xl select-none" viewBox="0 0 400 200" fill="none">
            <rect width="400" height="200" fill="#080E21" />
            <path d="M0 130 Q 100 120, 200 130 T 400 130 L 400 200 L 0 200 Z" fill="#0D1B2A" />
            <path d="M 80 145 C 100 125, 270 125, 290 145 C 270 175, 100 175, 80 145 Z" fill="#3D2314" />
            <circle cx="230" cy="60" r="24" fill="#F8FAFC" opacity="0.9" />
            <path d="M 110 135 L 110 70 L 160 110 Z" fill="#C6B8D9" opacity="0.7" />
            <ellipse cx="200" cy="165" rx="120" ry="10" fill="#4EE2EC" opacity="0.25" />
          </svg>`
      },
      {
        id: 'jellyfish-galaxy',
        title: '深海水母',
        subtitle: '睡前思緒／螢光水母星空',
        tag: '隱性焦慮與壓抑',
        recommendedCycles: 5,
        intro: '沉入幽藍的夜光深海，無數發光水母如星辰般緩緩升起。讓重擔隨水流飄走。',
        fullStory: `這是一片介於深海與星空之間的夢幻領域。\n新月倒映在水面，無數柔軟半透明的發光水母在你身旁悠揚地漂浮。\n\n明明沒發生什麼大事，心裡卻始終沉甸甸的？\n那是長期累積的疲憊，在提醒你需要一個徹底放下重擔的港灣。\n\n水母沒有骨骼，也不需要抵抗重力。\n牠們只是隨著水流收縮、舒張、輕盈地前進。\n\n將那些沉重的思緒託付給這片夜光海洋吧。\n閉上眼睛，體驗無重力般的極致放鬆。`,
        svgIllustration: `
          <svg class="w-full h-44 rounded-2xl overflow-hidden drop-shadow-2xl select-none" viewBox="0 0 400 200" fill="none">
            <rect width="400" height="200" fill="#040814" />
            <path d="M 230 90 C 230 50, 290 50, 290 90 Z" fill="#4EE2EC" opacity="0.5" />
            <path d="M 260 95 C 260 125, 265 145, 260 165" stroke="#B7A6F6" stroke-width="2" opacity="0.9" />
            <path d="M 110 110 C 110 80, 150 80, 150 110 Z" fill="#B7A6F6" opacity="0.6" />
            <circle cx="250" cy="80" r="3" fill="#FFF" class="animate-ping" />
          </svg>`
      }
    ];

    const emotionsMap = {
      calm: { label: '平靜', icon: 'sparkles', color: 'text-[#4EE2EC]', quote: '心如止水，感受當下的寧靜與星光。', storyId: 'turtle-boat' },
      anxious: { label: '焦慮', icon: 'wind', color: 'text-[#B7A6F6]', quote: '焦慮不是敵人，只是大腦提醒你該休息的訊號。', storyId: 'midnight-sea' },
      tired: { label: '疲憊', icon: 'cloud-rain', color: 'text-[#FDE047]', quote: '卸下防備，你今天已經做得夠好了。', storyId: 'before-rain' },
      confused: { label: '混亂', icon: 'moon', color: 'text-sky-300', quote: '不需要立刻找到答案，允許思緒如海浪般沉澱。', storyId: 'jellyfish-galaxy' }
    };

    // --- CANVAS BACKGROUND INITIALIZATION ---
    function initCanvas() {
      const canvas = document.getElementById('dream-canvas');
      const ctx = canvas.getContext('2d');
      let width, height;

      function resize() {
        const container = document.getElementById('app-container');
        width = canvas.width = container.clientWidth;
        height = canvas.height = container.clientHeight;
      }
      resize();
      window.addEventListener('resize', resize);

      const stars = Array.from({ length: 65 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        alpha: Math.random(),
        speed: Math.random() * 0.01 + 0.005
      }));

      function renderCanvas() {
        ctx.clearRect(0, 0, width, height);
        stars.forEach(s => {
          s.alpha += s.speed;
          if (s.alpha > 1 || s.alpha < 0) s.speed = -s.speed;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(183, 166, 246, ${Math.abs(s.alpha)})`;
          ctx.fill();
        });
        requestAnimationFrame(renderCanvas);
      }
      renderCanvas();
    }

    // --- WEB AUDIO WAVE SYNTHESIZER ---
    async function toggleSound() {
      const toast = document.getElementById('audio-error-toast');
      toast.classList.add('hidden');

      if (soundEnabled) {
        if (audioCtx) {
          try { await audioCtx.close(); } catch(e){}
          audioCtx = null;
        }
        soundEnabled = false;
        updateSoundUI();
      } else {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          audioCtx = new AudioCtx();
          if (audioCtx.state === 'suspended') {
            await audioCtx.resume();
          }

          const bufferSize = audioCtx.sampleRate * 3;
          const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
          const output = buffer.getChannelData(0);
          let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
          for (let i = 0; i < bufferSize; i++) {
            let white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
            output[i] *= 0.11;
            b6 = white * 0.115926;
          }

          const whiteNoiseSource = audioCtx.createBufferSource();
          whiteNoiseSource.buffer = buffer;
          whiteNoiseSource.loop = true;

          const filter = audioCtx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 320;

          const lfo = audioCtx.createOscillator();
          lfo.frequency.value = 0.11; 
          const lfoGain = audioCtx.createGain();
          lfoGain.gain.value = 220;
          lfo.connect(filter.frequency);

          const mainGain = audioCtx.createGain();
          mainGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
          mainGain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 2);

          whiteNoiseSource.connect(filter);
          filter.connect(mainGain);
          mainGain.connect(audioCtx.destination);

          whiteNoiseSource.start();
          lfo.start();

          soundNodes = { source: whiteNoiseSource, gain: mainGain, lfo };
          soundEnabled = true;
          updateSoundUI();
        } catch (err) {
          console.error("Audio synth failed:", err);
          toast.classList.remove('hidden');
        }
      }
    }

    function updateSoundUI() {
      const btn = document.getElementById('sound-btn');
      const icon = document.getElementById('sound-icon');
      const text = document.getElementById('sound-text');

      if (soundEnabled) {
        btn.className = "p-2.5 rounded-full transition-all duration-300 flex items-center gap-1.5 text-xs bg-[#4EE2EC]/20 text-[#4EE2EC] border border-[#4EE2EC]/40 shadow-[0_0_15px_rgba(78,226,236,0.3)] active:scale-95";
        icon.setAttribute('data-lucide', 'volume-2');
        text.innerText = "浪聲播放中";
      } else {
        btn.className = "p-2.5 rounded-full transition-all duration-300 flex items-center gap-1.5 text-xs bg-white/5 text-slate-400 hover:text-slate-200 border border-white/10 active:scale-95";
        icon.setAttribute('data-lucide', 'volume-x');
        text.innerText = "夜浪聲";
      }
      lucide.createIcons();
    }

    // --- VIEW RENDERERS ---
    function renderView() {
      const main = document.getElementById('main-content');
      main.innerHTML = '';

      if (currentTab === 'home') {
        const emoObj = emotionsMap[selectedEmotion];
        const recStory = storiesData.find(s => s.id === emoObj.storyId) || storiesData[0];

        main.innerHTML = `
          <div class="space-y-6 animate-fadeIn">
            <section class="space-y-3 pt-1">
              <p class="text-[11px] tracking-widest text-[#4EE2EC] uppercase font-semibold">深夜心靈角落</p>
              <h1 class="text-2xl font-serif text-white font-normal leading-snug">
                今夜的心情，<br />像哪一片夢境？
              </h1>
              
              <div class="grid grid-cols-4 gap-2.5 pt-2">
                ${Object.keys(emotionsMap).map(key => {
                  const item = emotionsMap[key];
                  const isSel = selectedEmotion === key;
                  return `
                    <button onclick="selectEmotion('${key}')" class="flex flex-col items-center justify-center p-3 rounded-2xl transition-all border backdrop-blur-md active:scale-95 ${isSel ? 'bg-white/15 border-[#4EE2EC] text-white scale-105 shadow-[0_0_20px_rgba(78,226,236,0.25)]' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}">
                      <i data-lucide="${item.icon}" class="w-5 h-5 mb-1.5 ${isSel ? item.color : ''}"></i>
                      <span class="text-xs font-medium">${item.label}</span>
                    </button>`;
                }).join('')}
              </div>

              <div class="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-xs text-slate-300 flex items-start gap-3 mt-2 shadow-xl animate-fadeIn">
                <i data-lucide="sparkles" class="w-4 h-4 text-[#FDE047] shrink-0 mt-0.5 animate-pulse"></i>
                <p class="italic leading-relaxed">${emoObj.quote}</p>
              </div>
            </section>

            <section class="space-y-3">
              <div class="flex items-center justify-between">
                <h2 class="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <i data-lucide="moon" class="w-4 h-4 text-[#B7A6F6]"></i> 為你引航的夢境故事
                </h2>
                <button onclick="switchTab('stories')" class="text-xs text-[#4EE2EC] hover:underline flex items-center gap-0.5">
                  全部故事 <i data-lucide="compass" class="w-3.5 h-3.5"></i>
                </button>
              </div>

              <div class="group relative rounded-3xl p-4 overflow-hidden border border-white/20 bg-white/5 backdrop-blur-md shadow-2xl transition-all duration-500 hover:border-[#4EE2EC]/50 hover:-translate-y-1 space-y-3">
                <div class="relative overflow-hidden rounded-2xl">
                  ${recStory.svgIllustration}
                  <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] tracking-wider uppercase font-semibold bg-[#0F0C20]/75 text-[#4EE2EC] backdrop-blur-md border border-[#4EE2EC]/40">
                    ${recStory.tag}
                  </span>
                </div>
                
                <div class="px-1 space-y-2">
                  <div>
                    <h3 class="text-xl font-serif text-white font-medium group-hover:text-[#4EE2EC] transition-colors">${recStory.title}</h3>
                    <p class="text-xs text-slate-400 mt-0.5">${recStory.subtitle}</p>
                  </div>
                  <p class="text-xs text-slate-300/90 leading-relaxed line-clamp-2">${recStory.intro}</p>
                  <button onclick="startBreathingSession('${recStory.id}')" class="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#B7A6F6] to-[#4EE2EC] text-[#0F0C20] font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(78,226,236,0.3)] active:scale-95">
                    <i data-lucide="play" class="w-4 h-4 fill-current"></i> 開啟 4-7-8 沉浸呼吸旅程
                  </button>
                </div>
              </div>
            </section>

            <section class="p-4 rounded-2xl bg-gradient-to-r from-white/5 to-white/10 border border-white/10 flex items-center justify-between backdrop-blur-md">
              <div class="flex items-center gap-3">
                <div class="p-2.5 rounded-xl bg-[#4EE2EC]/20 text-[#4EE2EC]">
                  <i data-lucide="wind" class="w-5 h-5 animate-pulse"></i>
                </div>
                <div>
                  <h4 class="text-xs font-medium text-white">夜間速效平靜</h4>
                  <p class="text-[11px] text-slate-400">3 分鐘月光 4-7-8 自由呼吸</p>
                </div>
              </div>
              <button onclick="startBreathingSession(null)" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs border border-white/15 transition-all active:scale-95">
                開始
              </button>
            </section>
          </div>`;
      } 
      else if (currentTab === 'breathing') {
        const activeStory = storiesData.find(s => s.id === activeStoryId);
        const titleText = activeStory ? activeStory.title : '夢汐 4-7-8 呼吸';
        const progressStroke = getProgressStroke();

        main.innerHTML = `
          <div class="h-full flex flex-col justify-between py-1 animate-fadeIn space-y-4">
            <div class="flex items-center justify-between">
              <button onclick="stopBreathingSession()" class="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-white/10 active:scale-95">
                <i data-lucide="arrow-left" class="w-4 h-4"></i>
              </button>
              <div class="text-center">
                <h3 class="text-xs font-medium text-slate-200">${titleText}</h3>
                <p class="text-[10px] text-slate-400">第 ${currentCycle} / ${targetCycles} 次循環</p>
              </div>
              <button onclick="restartBreathingSession()" class="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-white/10 active:scale-95">
                <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
              </button>
            </div>

            <!-- 3D MOON & CIRCULAR RING -->
            <div class="my-auto flex flex-col items-center justify-center relative py-4">
              <div class="absolute rounded-full transition-all duration-1000 blur-2xl opacity-40 ${
                breathingState === 'inhale' ? 'w-72 h-72 bg-[#4EE2EC]' :
                breathingState === 'hold' ? 'w-72 h-72 bg-[#B7A6F6]' :
                breathingState === 'exhale' ? 'w-48 h-48 bg-[#FDE047]' : 'w-56 h-56 bg-purple-900/40'
              }"></div>

              <div class="relative w-64 h-64 rounded-full flex items-center justify-center transition-all ease-in-out duration-1000 ${
                breathingState === 'inhale' ? 'scale-110' :
                breathingState === 'exhale' ? 'scale-90' : 'scale-100'
              }">
                <svg class="absolute inset-0 w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" class="text-white/10" stroke-width="3" stroke="currentColor" fill="transparent"/>
                  <circle cx="50" cy="50" r="45" class="text-[#4EE2EC] transition-all duration-1000 ease-linear" stroke-width="3.5" stroke-dasharray="283" stroke-dashoffset="${283 - progressStroke}" stroke-linecap="round" stroke="currentColor" fill="transparent"/>
                </svg>

                <div class="w-48 h-48 rounded-full relative overflow-hidden shadow-[inset_-12px_-12px_25px_rgba(0,0,0,0.7),0_0_30px_rgba(183,166,246,0.4)] bg-gradient-to-tr from-slate-400 via-slate-200 to-white flex items-center justify-center border border-white/30">
                  <div class="absolute top-6 left-8 w-10 h-10 rounded-full bg-slate-300/50 blur-[1px]"></div>
                  <div class="absolute bottom-10 right-10 w-14 h-14 rounded-full bg-slate-400/40 blur-[2px]"></div>
                  
                  <div class="absolute inset-0 bg-[#0F0C20]/30 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-2 select-none">
                    <span class="text-[11px] uppercase tracking-widest text-[#4EE2EC] font-semibold drop-shadow">
                      ${breathingState === 'inhale' ? '吸氣 (Inhale)' :
                        breathingState === 'hold' ? '憋氣 (Hold)' :
                        breathingState === 'exhale' ? '吐氣 (Exhale)' :
                        breathingState === 'completed' ? '平靜完成' : '準備呼吸'}
                    </span>
                    <div class="text-4xl font-serif text-white font-light mt-1 drop-shadow-md">
                      ${phaseTimer > 0 ? phaseTimer : '—'}
                    </div>
                  </div>
                </div>
              </div>

              <div class="mt-7 text-center px-6 max-w-xs space-y-1.5 select-none">
                <p class="text-xs text-slate-300 leading-relaxed italic drop-shadow">
                  ${breathingState === 'inhale' ? '「感受空氣如微光流淌入胸膛，海浪撫平躁動。」' :
                    breathingState === 'hold' ? '「停留於月光靜止之刻，體驗絕無僅有的寧靜。」' :
                    breathingState === 'exhale' ? '「將腦海中所有的壓抑與焦慮，隨氣流徹底釋放。」' :
                    breathingState === 'completed' ? '「做得很好。你的心靈已如深海般沉穩。」' :
                    '放鬆雙肩，感受深夜月光的包容。'}
                </p>
              </div>
            </div>

            <div class="space-y-3 pb-2">
              ${breathingState === 'completed' ? `
                <div class="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center space-y-3 animate-fadeIn">
                  <i data-lucide="sparkles" class="w-8 h-8 text-[#4EE2EC] mx-auto animate-pulse"></i>
                  <div>
                    <h4 class="text-sm font-serif text-white font-medium">練習完成，心境安詳</h4>
                    <p class="text-xs text-slate-300 mt-1">練習軌跡已無壓力寫入夢汐隨筆。</p>
                  </div>
                  <button onclick="switchTab('journal')" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs hover:opacity-90 transition-all active:scale-95">
                    查看夢汐陪伴筆記
                  </button>
                </div>` : `
                <div class="flex items-center justify-center gap-4">
                  ${breathingState === 'idle' ? `
                    <button onclick="startBreathingEngine()" class="w-full py-3 rounded-2xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs transition-all shadow-[0_0_20px_rgba(78,226,236,0.3)] flex items-center justify-center gap-2 active:scale-95">
                      <i data-lucide="play" class="w-4 h-4 fill-current"></i> 開啟夢汐呼吸引導
                    </button>` : `
                    <button onclick="stopBreathingSession()" class="px-6 py-3 rounded-2xl bg-white/10 text-slate-300 border border-white/15 hover:bg-white/20 transition-all text-xs font-medium active:scale-95">
                      暫停 / 離開
                    </button>`}
                </div>`}
            </div>
          </div>`;
      } 
      else if (currentTab === 'stories') {
        const filtered = storiesData.filter(s => s.title.includes(searchQuery) || s.tag.includes(searchQuery));
        main.innerHTML = `
          <div class="space-y-5 animate-fadeIn">
            <div class="space-y-2">
              <p class="text-[11px] tracking-widest text-[#B7A6F6] uppercase font-semibold">夜光童話話語</p>
              <h1 class="text-2xl font-serif text-white font-normal">夢境故事圖書館</h1>
              <p class="text-xs text-slate-400">當現實世界有點喘不過氣時，隨時在這裡沉入童話。看著圖像，放慢呼吸。</p>
              
              <div class="relative pt-2">
                <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3.5 top-5"></i>
                <input 
                  type="text" 
                  placeholder="搜尋夢境主題、焦慮標籤..."
                  value="${searchQuery}"
                  oninput="handleSearch(this.value)"
                  class="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#4EE2EC]/50 transition-colors"
                />
              </div>
            </div>

            <div class="grid gap-5 ${isFullWidthGrid ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}">
              ${filtered.length === 0 ? `
                <div class="col-span-full text-center py-10 text-slate-400 space-y-2">
                  <i data-lucide="search" class="w-8 h-8 text-slate-500 mx-auto opacity-50"></i>
                  <p class="text-xs">未找到符合「${searchQuery}」的夢境故事</p>
                </div>` : 
                filtered.map(story => `
                  <div class="group rounded-3xl p-4 border border-white/15 bg-white/5 backdrop-blur-md shadow-2xl space-y-3 hover:border-[#4EE2EC]/40 hover:-translate-y-1 transition-all">
                    <div class="relative overflow-hidden rounded-2xl">
                      ${story.svgIllustration}
                      <span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#0F0C20]/80 text-[#4EE2EC] text-[10px] border border-[#4EE2EC]/30">
                        ${story.tag}
                      </span>
                    </div>

                    <div class="px-1 space-y-2">
                      <div class="flex items-center justify-between">
                        <div>
                          <h3 class="text-lg font-serif text-white font-medium group-hover:text-[#4EE2EC] transition-colors">${story.title}</h3>
                          <p class="text-xs text-slate-400">${story.subtitle}</p>
                        </div>
                        <span class="text-[10px] text-slate-400 flex items-center gap-1 bg-white/5 px-2 py-1 rounded-full">
                          <i data-lucide="clock" class="w-3 h-3 text-[#B7A6F6]"></i> ${story.recommendedCycles * 19}秒/循環
                        </span>
                      </div>

                      <p class="text-xs text-slate-300 leading-relaxed">${story.intro}</p>

                      ${activeStoryId === story.id ? `
                        <div class="mt-3 p-4 rounded-2xl bg-[#090616]/80 border border-white/10 text-xs text-slate-200 leading-relaxed space-y-3 whitespace-pre-line animate-fadeIn">
                          ${story.fullStory}
                          <button onclick="startBreathingSession('${story.id}')" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs hover:opacity-90 transition-all flex items-center justify-center gap-1.5 mt-2 shadow-lg active:scale-95">
                            <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i> 進入此夢境的 4-7-8 呼吸
                          </button>
                        </div>` : `
                        <div class="pt-2 flex items-center gap-2">
                          <button onclick="toggleStoryDetail('${story.id}')" class="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium border border-white/10 transition-all flex items-center justify-center gap-1 active:scale-95">
                            <i data-lucide="book-open" class="w-3.5 h-3.5"></i> 閱讀故事細節
                          </button>
                          <button onclick="startBreathingSession('${story.id}')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs transition-all flex items-center justify-center gap-1 shadow-md active:scale-95">
                            <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i> 呼吸
                          </button>
                        </div>`}
                    </div>
                  </div>`).join('')}
            </div>
          </div>`;
      }
      else if (currentTab === 'journal') {
        const totalMinutes = journalLogs.reduce((acc, c) => acc + c.durationMinutes, 0);

        main.innerHTML = `
          <div class="space-y-5 animate-fadeIn">
            <div class="flex items-center justify-between">
              <div class="space-y-1">
                <p class="text-[11px] tracking-widest text-[#FDE047] uppercase font-semibold">微光軌跡</p>
                <h1 class="text-2xl font-serif text-white font-normal">心靈星空筆記</h1>
              </div>
              <button onclick="toggleAddNoteModal(true)" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#4EE2EC] border border-[#4EE2EC]/30 text-xs font-medium transition-all flex items-center gap-1 active:scale-95">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i> 新增隨筆
              </button>
            </div>

            <p class="text-xs text-slate-400">這裡沒有打卡考核與失敗提示，只有你陪伴自己的溫柔印記。</p>

            <div class="grid grid-cols-2 gap-3">
              <div class="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-1">
                <div class="flex items-center gap-1.5 text-xs text-slate-400">
                  <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#4EE2EC]"></i> 累積練習
                </div>
                <div class="text-2xl font-serif text-white font-medium">${journalLogs.length} <span class="text-xs font-sans text-slate-400">次</span></div>
              </div>

              <div class="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-1">
                <div class="flex items-center gap-1.5 text-xs text-slate-400">
                  <i data-lucide="clock" class="w-3.5 h-3.5 text-[#B7A6F6]"></i> 陪伴總時長
                </div>
                <div class="text-2xl font-serif text-white font-medium">${totalMinutes} <span class="text-xs font-sans text-slate-400">分鐘</span></div>
              </div>
            </div>

            <div class="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-slate-300 leading-relaxed flex items-start gap-2.5 backdrop-blur-md">
              <i data-lucide="heart" class="w-4 h-4 text-[#FDE047] shrink-0 mt-0.5"></i>
              <span>設計原則：我們故意移除了「連續打卡紀錄」與「未達成提示」。因為照顧情緒不需要成為另一個考核指標。</span>
            </div>

            <div class="space-y-3">
              <div class="flex items-center justify-between text-xs text-slate-300">
                <span class="flex items-center gap-1.5 font-medium">
                  <i data-lucide="calendar" class="w-3.5 h-3.5 text-slate-400"></i> 近期練習隨筆
                </span>
                ${journalLogs.length === 0 ? `<button onclick="resetJournalLogs()" class="text-[11px] text-[#4EE2EC] hover:underline flex items-center gap-1"><i data-lucide="refresh-cw" class="w-3 h-3"></i> 重置範例紀錄</button>` : ''}
              </div>

              ${journalLogs.length === 0 ? `
                <div class="p-8 rounded-3xl border border-dashed border-white/15 bg-white/5 text-center space-y-3 backdrop-blur-md animate-fadeIn">
                  <svg class="w-28 h-28 mx-auto opacity-70" viewBox="0 0 200 200" fill="none">
                    <circle cx="100" cy="100" r="80" fill="#1E1535" opacity="0.4" />
                    <circle cx="100" cy="70" r="16" fill="#FDE047" opacity="0.8" />
                    <circle cx="106" cy="66" r="14" fill="#090514" />
                  </svg>
                  <div class="space-y-1">
                    <h4 class="text-sm font-serif text-white font-medium">夢汐筆記目前一片靜謐</h4>
                    <p class="text-xs text-slate-400 max-w-xs mx-auto">你還沒有留下任何呼吸練習隨筆。何不開啟第一次夢汐呼吸？</p>
                  </div>
                  <button onclick="startBreathingSession(null)" class="mt-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs transition-all shadow-lg active:scale-95 inline-flex items-center gap-1.5">
                    <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i> 開啟首次夢汐呼吸
                  </button>
                </div>` : 
                journalLogs.map(log => `
                  <div class="group p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-2 text-xs hover:border-white/20 transition-all">
                    <div class="flex items-center justify-between text-slate-400">
                      <span class="font-medium text-[#4EE2EC]">${log.storyTitle}</span>
                      <div class="flex items-center gap-2">
                        <span>${log.date}</span>
                        <button onclick="deleteJournalLog(${log.id})" class="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity p-0.5">
                          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                      </div>
                    </div>
                    <p class="text-slate-200 leading-relaxed">${log.note}</p>
                    <div class="pt-1 flex items-center justify-between text-[11px] text-slate-400 border-t border-white/5">
                      <span>呼吸時間：${log.durationMinutes} 分鐘</span>
                      <span class="capitalize">對應心情：${log.emotion}</span>
                    </div>
                  </div>`).join('')}
            </div>
          </div>`;
      }

      lucide.createIcons();
    }

    // --- NAVIGATION & EVENT HANDLERS ---
    function switchTab(tab) {
      currentTab = tab;
      ['home', 'breathing', 'stories', 'journal'].forEach(t => {
        const btn = document.getElementById(`nav-${t}`);
        if (t === tab) {
          btn.className = "flex flex-col items-center justify-center py-1 rounded-xl transition-all text-[#4EE2EC] font-medium active:scale-95";
        } else {
          btn.className = "flex flex-col items-center justify-center py-1 rounded-xl transition-all text-slate-400 hover:text-slate-200 active:scale-95";
        }
      });
      renderView();
    }

    function toggleLayoutMode() {
      isFullWidthGrid = !isFullWidthGrid;
      const container = document.getElementById('app-container');
      const icon = document.getElementById('layout-icon');

      if (isFullWidthGrid) {
        container.className = "w-full min-h-screen md:min-h-[90vh] md:rounded-3xl max-w-6xl shadow-2xl bg-[#0F0C20] overflow-hidden relative flex flex-col transition-all duration-500 border border-indigo-900/40";
        icon.setAttribute('data-lucide', 'minimize-2');
      } else {
        container.className = "w-full max-w-md h-screen md:h-[844px] md:rounded-[48px] shadow-[0_0_60px_rgba(78,226,236,0.15)] bg-[#0F0C20] overflow-hidden relative flex flex-col transition-all duration-500 border border-indigo-900/40";
        icon.setAttribute('data-lucide', 'maximize-2');
      }
      lucide.createIcons();
      renderView();
    }

    function selectEmotion(emoKey) {
      selectedEmotion = emoKey;
      renderView();
    }

    function handleSearch(val) {
      searchQuery = val;
      renderView();
    }

    function toggleStoryDetail(storyId) {
      activeStoryId = activeStoryId === storyId ? null : storyId;
      renderView();
    }

    function handleCheckIn(emoKey, storyId) {
      selectedEmotion = emoKey;
      closeCheckInModal();
      startBreathingSession(storyId);
    }

    function closeCheckInModal() {
      document.getElementById('checkin-modal').classList.add('hidden');
    }

    // --- BREATHING ENGINE CONTROL ---
    function startBreathingSession(storyId) {
      if (storyId) {
        activeStoryId = storyId;
        const story = storiesData.find(s => s.id === storyId);
        targetCycles = story ? story.recommendedCycles : 4;
      } else {
        activeStoryId = null;
        targetCycles = 4;
      }
      currentCycle = 1;
      breathingState = 'idle';
      switchTab('breathing');
    }

    function startBreathingEngine() {
      breathingState = 'inhale';
      runBreathingLoop();
    }

    function restartBreathingSession() {
      clearInterval(timerInterval);
      currentCycle = 1;
      breathingState = 'inhale';
      runBreathingLoop();
    }

    function stopBreathingSession() {
      clearInterval(timerInterval);
      breathingState = 'idle';
      renderView();
    }

    function triggerHaptic(pattern = 40) {
      if (typeof window !== 'undefined' && 'navigator' in window && window.navigator.vibrate) {
        try { window.navigator.vibrate(pattern); } catch(e){}
      }
    }

    function getProgressStroke() {
      if (breathingState === 'inhale') return ((4 - phaseTimer) / 4) * 283;
      if (breathingState === 'hold') return 283;
      if (breathingState === 'exhale') return (phaseTimer / 8) * 283;
      return 0;
    }

    function runBreathingLoop() {
      clearInterval(timerInterval);
      if (breathingState === 'inhale') {
        triggerHaptic(40);
        phaseTimer = 4;
        renderView();
        timerInterval = setInterval(() => {
          phaseTimer--;
          if (phaseTimer <= 0) {
            breathingState = 'hold';
            runBreathingLoop();
          } else {
            renderView();
          }
        }, 1000);
      } else if (breathingState === 'hold') {
        triggerHaptic([30, 50, 30]);
        phaseTimer = 7;
        renderView();
        timerInterval = setInterval(() => {
          phaseTimer--;
          if (phaseTimer <= 0) {
            breathingState = 'exhale';
            runBreathingLoop();
          } else {
            renderView();
          }
        }, 1000);
      } else if (breathingState === 'exhale') {
        triggerHaptic(60);
        phaseTimer = 8;
        renderView();
        timerInterval = setInterval(() => {
          phaseTimer--;
          if (phaseTimer <= 0) {
            if (currentCycle >= targetCycles) {
              breathingState = 'completed';
              triggerHaptic([100, 50, 100]);
              const now = new Date();
              const timeStr = `${now.getHours()}:${now.getMinutes() < 10 ? '0' : ''}${now.getMinutes()}`;
              const activeStory = storiesData.find(s => s.id === activeStoryId);
              journalLogs.unshift({
                id: Date.now(),
                date: `今天 ${timeStr}`,
                storyTitle: activeStory ? activeStory.title : '自主 4-7-8 呼吸',
                durationMinutes: Math.max(1, Math.round((targetCycles * 19) / 60)),
                emotion: selectedEmotion,
                note: '完成了月光 4-7-8 呼吸，心境恢復平靜。'
              });
              renderView();
            } else {
              currentCycle++;
              breathingState = 'inhale';
              runBreathingLoop();
            }
          } else {
            renderView();
          }
        }, 1000);
      }
    }

    // --- JOURNAL MODAL HANDLERS ---
    function toggleAddNoteModal(show) {
      const modal = document.getElementById('add-note-modal');
      if (show) modal.classList.remove('hidden');
      else modal.classList.add('hidden');
    }

    function handleSaveNote(e) {
      e.preventDefault();
      const val = document.getElementById('custom-note-input').value.trim();
      if (!val) return;
      const now = new Date();
      const timeStr = `${now.getHours()}:${now.getMinutes() < 10 ? '0' : ''}${now.getMinutes()}`;
      journalLogs.unshift({
        id: Date.now(),
        date: `今天 ${timeStr}`,
        storyTitle: '自我隨筆陪伴',
        durationMinutes: 1,
        emotion: selectedEmotion,
        note: val
      });
      document.getElementById('custom-note-input').value = '';
      toggleAddNoteModal(false);
      renderView();
    }

    function deleteJournalLog(id) {
      journalLogs = journalLogs.filter(l => l.id !== id);
      renderView();
    }

    function resetJournalLogs() {
      journalLogs = [
        { id: 1, date: '昨天 23:15', storyTitle: '凌晨三點的海', durationMinutes: 3, emotion: 'anxious', note: '做完 4-7-8 呼吸後放鬆了不少，沉重的大腦恢復了寧靜。' },
        { id: 2, date: '3天前 14:20', storyTitle: '雨落之前', durationMinutes: 4, emotion: 'tired', note: '在安靜的雨聲與浮空島景致中找回了專注力。' }
      ];
      renderView();
    }

    // --- INITIALIZATION ---
    window.onload = function() {
      initCanvas();
      renderView();
      lucide.createIcons();
    };
