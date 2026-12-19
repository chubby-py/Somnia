// 安全呼叫 Lucide 圖示渲染，避免外部 CDN 暫時失效時影響主程式
    function safeRenderIcons() {
      try {
        if (typeof lucide !== 'undefined' && lucide.createIcons) {
          lucide.createIcons();
        }
      } catch (e) {
        console.warn('圖示庫載入延遲，使用文字降級顯示:', e);
      }
    }

    // --- 狀態管理 ---
    let currentTab = 'home';
    let isFullWidthGrid = false;
    let selectedEmotion = 'anxious';
    let searchQuery = '';
    let activeStoryId = null;

    // 故事館與示範聊天大廳子分頁 ('stories' | 'lobby')
    let storiesSubTab = 'stories';
    let activeChatPartnerId = 'mira';

    // 日誌與每週回饋子分頁 ('logs' | 'weekly')
    let journalSubTab = 'logs';

    // 睡眠日誌表單暫存狀態
    let logFormState = {
      preMood: '平靜放鬆',
      wakeFeeling: '神清氣爽'
    };

    // 音效合成器狀態
    let soundEnabled = false;
    let audioCtx = null;

    // 4-7-8 呼吸狀態引擎
    let breathingState = 'idle'; // idle, inhale, hold, exhale, completed
    let phaseTimer = 0;
    let targetCycles = 4;
    let currentCycle = 1;
    let timerInterval = null;
    let completedBreathingSessions = 3; // 本週已完成呼吸練習次數（供每週溫和回饋參考）

    // 睡眠日誌資料（包含睡前心情、睡眠時間、睡醒感受、夢境、自由寫）
    let sleepLogs = [
      {
        id: 1,
        date: '昨晚 · 週二',
        storyTitle: '凌晨三點的海',
        preMood: '思緒繁雜',
        sleepWindow: '00:45 - 07:30',
        sleepHours: 6.8,
        wakeFeeling: '還算安穩',
        dreamNote: '夢見站在退潮後的夜光沙灘，遠處有微弱的燈塔光束。',
        freeWrite: '睡前做了 4 輪 4-7-8 呼吸，原本一直想著明天的簡報，後來慢慢放下了。',
        durationMinutes: 3
      },
      {
        id: 2,
        date: '3天前 · 週日',
        storyTitle: '雨落之前',
        preMood: '工作課業累',
        sleepWindow: '23:50 - 07:40',
        sleepHours: 7.8,
        wakeFeeling: '神清氣爽',
        dreamNote: '似乎在一座漂浮在紫色雲層上的圖書館裡喝熱茶。',
        freeWrite: '週末讓自己徹底遠離訊息通知，睡醒覺得肩膀鬆了很多。',
        durationMinutes: 4
      }
    ];

    // 夢境故事館資料（保留完整四篇）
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
            <path d="M200 52 L30 180 L370 180 Z" fill="#FDE047" opacity="0.25" />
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
            <circle cx="250" cy="80" r="3" fill="#FFF" />
          </svg>`
      }
    ];

    const emotionsMap = {
      calm: { label: '平靜', icon: 'sparkles', color: 'text-[#4EE2EC]', quote: '心如止水，感受當下的寧靜與星光。', storyId: 'turtle-boat' },
      anxious: { label: '焦慮', icon: 'wind', color: 'text-[#B7A6F6]', quote: '焦慮不是敵人，只是大腦提醒你該休息的訊號。', storyId: 'midnight-sea' },
      tired: { label: '疲憊', icon: 'cloud-rain', color: 'text-[#FDE047]', quote: '卸下防備，你今天已經做得夠好了。', storyId: 'before-rain' },
      confused: { label: '混亂', icon: 'moon', color: 'text-sky-300', quote: '不需要立刻找到答案，允許思緒如海浪般沉澱。', storyId: 'jellyfish-galaxy' }
    };

    // 示範聊天大廳（公開靜態體驗版，不儲存任何資料）
    const demoLobbyUsers = [
      {
        id: 'mira',
        name: '林深 · 設計師',
        avatar: '🌙',
        badge: '剛結束加班',
        statusText: '正在聽《凌晨三點的海》',
        intro: '晚上好呀，剛交完設計提案，腦袋還在轉。你也還沒睡嗎？',
        messages: [
          { sender: 'them', time: '23:42', text: '哈囉，歡迎來到 Somnia 的深夜樹洞。我剛關掉電腦螢幕，眼睛還有點酸。' },
          { sender: 'me', time: '23:43', text: '辛苦了！我今天也是覺得腦袋停不下來。' },
          { sender: 'them', time: '23:44', text: '剛剛試了兩輪 4-7-8 呼吸，吐氣 8 秒的時候肩膀真的會自然沉下來。我們一起慢慢放鬆吧。' }
        ],
        quickReplies: [
          { prompt: '謝謝你，一起做個深呼吸吧', reply: '嗯嗯！把手機亮度調暗，跟著月亮球吸氣 4 秒、憋氣 7 秒、吐氣 8 秒，晚安囉 🌊' },
          { prompt: '加班真的好累，不想思考明天了', reply: '完全懂那種感覺。明天的事交給明天的自己，今晚的任務只有好好休息 ✨' }
        ]
      },
      {
        id: 'leo',
        name: '阿哲 · 研究所考生',
        avatar: '🦉',
        badge: '讀書夜貓',
        statusText: '剛完成 4 輪呼吸練習',
        intro: '準備論文跟考試容易心慌，來這裡吹吹虛擬海風。',
        messages: [
          { sender: 'them', time: '00:10', text: '嗨！念書念到半夜常常越躺越清醒，擔心自己進度落後。' },
          { sender: 'them', time: '00:11', text: '後來發現睡前寫幾句睡眠日誌，把擔心的事寫在紙上，大腦就不會一直重複提醒了。' }
        ],
        quickReplies: [
          { prompt: '我也常因為擔心進度睡不著', reply: '拍拍你！大腦只是想保護我們才一直提醒，告訴它「我記下來了，明天再處理」會好很多 🦉' },
          { prompt: '祝你考試與論文都順利！', reply: '謝謝你的祝福！也祝你今晚有個安穩深沉的好夢 🌠' }
        ]
      },
      {
        id: 'sora',
        name: '小空 · 深夜旅人',
        avatar: '🪼',
        badge: '失眠陪伴者',
        statusText: '在《深海水母》漫遊中',
        intro: '睡不著也沒關係，閉上眼睛讓身體躺平就是一種休息。',
        messages: [
          { sender: 'them', time: '01:05', text: '如果現在還睡不著，千萬不要責怪自己「怎麼還不睡」。' },
          { sender: 'them', time: '01:06', text: '睡眠心理學裡有個小秘密：越強迫自己入睡，交感神經反而越清醒。聽聽夜浪聲，發呆也很棒。' }
        ],
        quickReplies: [
          { prompt: '原來不強迫自己睡反而比較放鬆', reply: '沒錯～把「一定要睡著」換成「讓身體在床上好好充電」，壓力瞬間少一半 🪼' },
          { prompt: '夜浪聲聽起來真的很療癒', reply: '對吧！就像真的躺在無人的海邊看星星一樣，祝你今夜好眠 💫' }
        ]
      }
    ];

    // --- 背景星空 CANVAS 初始化 ---
    function initCanvas() {
      try {
        const canvas = document.getElementById('dream-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 400;
        let height = 800;

        function resize() {
          const container = document.getElementById('app-container');
          if (!container) return;
          width = canvas.width = container.clientWidth || window.innerWidth;
          height = canvas.height = container.clientHeight || window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        const stars = Array.from({ length: 65 }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.6 + 0.4,
          alpha: Math.random(),
          speed: Math.random() * 0.008 + 0.003
        }));

        function renderCanvas() {
          ctx.clearRect(0, 0, width, height);
          stars.forEach(s => {
            s.alpha += s.speed;
            if (s.alpha > 1 || s.alpha < 0.1) s.speed = -s.speed;
            ctx.beginPath();
            ctx.arc(s.x % width, s.y % height, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(183, 166, 246, ${Math.max(0.1, Math.min(0.95, s.alpha))})`;
            ctx.fill();
          });
          requestAnimationFrame(renderCanvas);
        }
        renderCanvas();
      } catch (err) {
        console.warn('Canvas 背景初始化略過:', err);
      }
    }

    // --- WEB AUDIO 夜浪白噪音合成器 ---
    async function toggleSound() {
      const toast = document.getElementById('audio-error-toast');
      if (toast) toast.classList.add('hidden');

      if (soundEnabled) {
        if (audioCtx) {
          try { await audioCtx.close(); } catch (e) {}
          audioCtx = null;
        }
        soundEnabled = false;
        updateSoundUI();
      } else {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) throw new Error('瀏覽器不支援 Web Audio');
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
          lfo.connect(lfoGain);
          lfoGain.connect(filter.frequency);

          const mainGain = audioCtx.createGain();
          mainGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
          mainGain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 2);

          whiteNoiseSource.connect(filter);
          filter.connect(mainGain);
          mainGain.connect(audioCtx.destination);

          whiteNoiseSource.start();
          lfo.start();

          soundEnabled = true;
          updateSoundUI();
        } catch (err) {
          console.error('夜浪聲啟動失敗:', err);
          if (toast) toast.classList.remove('hidden');
        }
      }
    }

    function updateSoundUI() {
      const btn = document.getElementById('sound-btn');
      const icon = document.getElementById('sound-icon');
      const text = document.getElementById('sound-text');
      if (!btn || !icon || !text) return;

      if (soundEnabled) {
        btn.className = "px-2.5 py-2 rounded-full transition-all duration-300 flex items-center gap-1.5 text-xs bg-[#4EE2EC]/20 text-[#4EE2EC] border border-[#4EE2EC]/40 shadow-[0_0_15px_rgba(78,226,236,0.3)] active:scale-95";
        icon.setAttribute('data-lucide', 'volume-2');
        text.innerText = "浪聲中";
      } else {
        btn.className = "px-2.5 py-2 rounded-full transition-all duration-300 flex items-center gap-1.5 text-xs bg-white/5 text-slate-400 hover:text-slate-200 border border-white/10 active:scale-95";
        icon.setAttribute('data-lucide', 'volume-x');
        text.innerText = "夜浪聲";
      }
      safeRenderIcons();
    }

    // --- 每週溫和回饋產生器（無打卡考核、無失敗提示） ---
    function generateGentleWeeklyReflection() {
      const totalLogs = sleepLogs.length;
      const avgHours = totalLogs > 0
        ? (sleepLogs.reduce((sum, item) => sum + (Number(item.sleepHours) || 0), 0) / totalLogs).toFixed(1)
        : 0;
      const totalBreathMinutes = sleepLogs.reduce((sum, item) => sum + (item.durationMinutes || 0), 0) + (completedBreathingSessions * 2);

      // 統計最常出現的睡前情緒
      const moodCounts = {};
      sleepLogs.forEach(l => {
        moodCounts[l.preMood] = (moodCounts[l.preMood] || 0) + 1;
      });
      const frequentMood = Object.keys(moodCounts).sort((a, b) => moodCounts[b] - moodCounts[a])[0] || '需要休息';

      let gentleMessage = '';
      if (totalLogs === 0) {
        gentleMessage = '這週你還沒寫下睡眠日誌，這完全沒關係。當你準備好時，Somnia 隨時在這裡為你留一盞小夜燈。';
      } else if (Number(avgHours) < 6.5) {
        gentleMessage = `這週你記錄了 ${totalLogs} 個夜晚，平均睡眠約 ${avgHours} 小時。面對「${frequentMood}」的日子，你依然願意花時間透過呼吸照顧自己，這已經非常珍貴了。週末若有機會，不妨讓自己多賴床二十分鐘。`;
      } else {
        gentleMessage = `這週你溫柔地記錄了 ${totalLogs} 篇睡眠軌跡，平均擁有 ${avgHours} 小時的休息時光。即使白天曾感到「${frequentMood}」，你依然在睡前為自己保留了一片寧靜的海。`;
      }

      return {
        totalLogs,
        avgHours,
        totalBreathMinutes,
        frequentMood,
        gentleMessage
      };
    }

    // --- 視圖渲染器 ---
    function renderView() {
      const main = document.getElementById('main-content');
      if (!main) return;
      main.innerHTML = '';

      // 1. 首頁：夢境入口
      if (currentTab === 'home') {
        const emoObj = emotionsMap[selectedEmotion] || emotionsMap.anxious;
        const recStory = storiesData.find(s => s.id === emoObj.storyId) || storiesData[0];

        main.innerHTML = `
          <div class="space-y-5 animate-fadeIn pb-2">
            <section class="space-y-3 pt-1">
              <div class="flex items-center justify-between">
                <p class="text-[11px] tracking-widest text-[#4EE2EC] uppercase font-semibold">深夜睡眠心理學角落</p>
                <button onclick="openCheckInModal()" class="text-[11px] text-[#FDE047] hover:underline flex items-center gap-1">
                  你今天累了嗎？ <i data-lucide="sparkles" class="w-3 h-3"></i>
                </button>
              </div>
              <h1 class="text-2xl font-serif text-white font-normal leading-snug">
                今夜的心情，<br />像哪一片夢境？
              </h1>

              <div class="grid grid-cols-4 gap-2.5 pt-1">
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

              <div class="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-xs text-slate-300 flex items-start gap-3 shadow-xl">
                <i data-lucide="sparkles" class="w-4 h-4 text-[#FDE047] shrink-0 mt-0.5"></i>
                <p class="italic leading-relaxed">${emoObj.quote}</p>
              </div>
            </section>

            <!-- 推薦夢境故事卡片 -->
            <section class="space-y-3">
              <div class="flex items-center justify-between">
                <h2 class="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <i data-lucide="moon" class="w-4 h-4 text-[#B7A6F6]"></i> 為你引航的夢境故事
                </h2>
                <button onclick="switchTab('stories')" class="text-xs text-[#4EE2EC] hover:underline flex items-center gap-0.5">
                  故事館與聊天大廳 <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
                </button>
              </div>

              <div class="group relative rounded-3xl p-4 overflow-hidden border border-white/20 bg-white/5 backdrop-blur-md shadow-2xl transition-all duration-300 hover:border-[#4EE2EC]/50 space-y-3">
                <div class="relative overflow-hidden rounded-2xl">
                  ${recStory.svgIllustration}
                  <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] tracking-wider font-semibold bg-[#0F0C20]/80 text-[#4EE2EC] backdrop-blur-md border border-[#4EE2EC]/40">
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

            <!-- 快捷功能入口列 -->
            <section class="grid grid-cols-2 gap-2.5">
              <button onclick="startBreathingSession(null)" class="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left flex items-center gap-3 transition-all active:scale-95">
                <div class="p-2 rounded-xl bg-[#4EE2EC]/20 text-[#4EE2EC] shrink-0">
                  <i data-lucide="wind" class="w-4 h-4"></i>
                </div>
                <div>
                  <h4 class="text-xs font-medium text-white">速效平靜呼吸</h4>
                  <p class="text-[10px] text-slate-400 mt-0.5">4-7-8 副交感放鬆</p>
                </div>
              </button>

              <button onclick="openSleepLogModalDirect()" class="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left flex items-center gap-3 transition-all active:scale-95">
                <div class="p-2 rounded-xl bg-[#B7A6F6]/20 text-[#B7A6F6] shrink-0">
                  <i data-lucide="pen-line" class="w-4 h-4"></i>
                </div>
                <div>
                  <h4 class="text-xs font-medium text-white">寫今夜睡眠日誌</h4>
                  <p class="text-[10px] text-slate-400 mt-0.5">記錄心情與夢境</p>
                </div>
              </button>
            </section>
          </div>`;
      }

      // 2. 4-7-8 呼吸分頁
      else if (currentTab === 'breathing') {
        const activeStory = storiesData.find(s => s.id === activeStoryId);
        const titleText = activeStory ? activeStory.title : 'Somnia 4-7-8 月光呼吸';
        const progressStroke = getProgressStroke();

        main.innerHTML = `
          <div class="h-full flex flex-col justify-between py-1 animate-fadeIn space-y-3">
            <div class="flex items-center justify-between">
              <button onclick="stopBreathingSession()" class="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-white/10 active:scale-95" title="重設">
                <i data-lucide="arrow-left" class="w-4 h-4"></i>
              </button>
              <div class="text-center">
                <h3 class="text-xs font-medium text-slate-200">${titleText}</h3>
                <p id="breath-cycle-text" class="text-[10px] text-slate-400">第 ${currentCycle} / ${targetCycles} 次循環 · 吸4 憋7 吐8</p>
              </div>
              <button onclick="restartBreathingSession()" class="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-white/10 active:scale-95" title="重新循環">
                <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
              </button>
            </div>

            <!-- 循環次數微調器 (僅在待機狀態顯示) -->
            ${breathingState === 'idle' ? `
              <div class="flex items-center justify-center gap-2 text-[11px] text-slate-300 bg-white/5 border border-white/10 rounded-2xl py-2 px-3">
                <span>設定循環次數：</span>
                ${[2, 3, 4, 5].map(num => `
                  <button onclick="setTargetCycles(${num})" class="px-2.5 py-1 rounded-lg transition-all ${targetCycles === num ? 'bg-[#4EE2EC] text-[#0F0C20] font-semibold' : 'bg-white/5 text-slate-400 hover:text-white'}">
                    ${num} 輪
                  </button>
                `).join('')}
              </div>
            ` : ''}

            <!-- 3D 月亮呼吸球與環形進度條 -->
            <div class="my-auto flex flex-col items-center justify-center relative py-3">
              <div id="breath-glow" class="absolute rounded-full transition-all duration-1000 blur-2xl opacity-40 ${
                breathingState === 'inhale' ? 'w-72 h-72 bg-[#4EE2EC]' :
                breathingState === 'hold' ? 'w-72 h-72 bg-[#B7A6F6]' :
                breathingState === 'exhale' ? 'w-48 h-48 bg-[#FDE047]' : 'w-56 h-56 bg-purple-900/40'
              }"></div>

              <div id="breath-orb-wrapper" class="relative w-60 h-60 rounded-full flex items-center justify-center breath-orb-smooth ${
                breathingState === 'inhale' ? 'breath-inhale' :
                breathingState === 'hold'   ? 'breath-hold' :
                breathingState === 'exhale' ? 'breath-exhale' : 'breath-idle'
              }">
                <svg class="absolute inset-0 w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" class="text-white/10" stroke-width="3" stroke="currentColor" fill="transparent"/>
                  <circle id="breath-progress-circle" cx="50" cy="50" r="45" class="text-[#4EE2EC] transition-all duration-1000 ease-linear" stroke-width="3.5" stroke-dasharray="283" stroke-dashoffset="${283 - progressStroke}" stroke-linecap="round" stroke="currentColor" fill="transparent"/>
                </svg>

                <div class="w-44 h-44 rounded-full relative overflow-hidden shadow-[inset_-12px_-12px_25px_rgba(0,0,0,0.7),0_0_30px_rgba(183,166,246,0.4)] bg-gradient-to-tr from-slate-400 via-slate-200 to-white flex items-center justify-center border border-white/30">
                  <div class="absolute top-5 left-7 w-9 h-9 rounded-full bg-slate-300/50 blur-[1px]"></div>
                  <div class="absolute bottom-8 right-8 w-12 h-12 rounded-full bg-slate-400/40 blur-[2px]"></div>

                  <div class="absolute inset-0 bg-[#0F0C20]/30 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-2 select-none">
                    <span id="breath-phase-label" class="text-[11px] tracking-widest text-[#4EE2EC] font-semibold drop-shadow">
                      ${breathingState === 'inhale' ? '吸氣 4 秒' :
                        breathingState === 'hold' ? '憋氣 7 秒' :
                        breathingState === 'exhale' ? '吐氣 8 秒' :
                        breathingState === 'completed' ? '平靜完成' : '準備呼吸'}
                    </span>
                    <div id="breath-timer-text" class="text-4xl font-serif text-white font-light mt-1 drop-shadow-md">
                      ${phaseTimer > 0 ? phaseTimer : '—'}
                    </div>
                  </div>
                </div>
              </div>

              <div class="mt-6 text-center px-5 max-w-xs space-y-1.5 select-none">
                <p id="breath-guide-quote" class="text-xs text-slate-300 leading-relaxed italic drop-shadow">
                  ${breathingState === 'inhale' ? '「用鼻子緩緩吸氣 4 秒，感受微光流淌入胸膛。」' :
                    breathingState === 'hold' ? '「輕柔憋氣 7 秒，讓氧氣與月光在體內靜靜停留。」' :
                    breathingState === 'exhale' ? '「用嘴巴慢慢吐氣 8 秒，將一整天的緊繃徹底釋放。」' :
                    breathingState === 'completed' ? '「做得很好。你的副交感神經已啟動，心靈如深海般沉穩。」' :
                    '放鬆雙肩與下巴，跟隨月亮球的節奏調整呼吸。'}
                </p>
              </div>
            </div>

            <div class="space-y-2.5 pb-1">
              ${breathingState === 'completed' ? `
                <div class="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center space-y-3 animate-fadeIn">
                  <i data-lucide="sparkles" class="w-7 h-7 text-[#4EE2EC] mx-auto"></i>
                  <div>
                    <h4 class="text-sm font-serif text-white font-medium">練習完成，心境安詳</h4>
                    <p class="text-xs text-slate-300 mt-1">本次練習已自動加入你的星空日誌與每週溫和回饋中。</p>
                  </div>
                  <button onclick="switchTab('journal')" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs hover:opacity-90 transition-all active:scale-95">
                    前往查看日誌與每週回饋
                  </button>
                </div>` : `
                <div class="flex items-center justify-center gap-3">
                  ${breathingState === 'idle' ? `
                    <button onclick="startBreathingEngine()" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs transition-all shadow-[0_0_20px_rgba(78,226,236,0.3)] flex items-center justify-center gap-2 active:scale-95">
                      <i data-lucide="play" class="w-4 h-4 fill-current"></i> 開始 4-7-8 月光呼吸
                    </button>` : `
                    <button onclick="stopBreathingSession()" class="w-full py-3 rounded-2xl bg-white/10 text-slate-200 border border-white/15 hover:bg-white/20 transition-all text-xs font-medium active:scale-95">
                      暫停 / 結束本次呼吸
                    </button>`}
                </div>`}
            </div>
          </div>`;
      }

      // 3. 故事館與示範聊天大廳分頁
      else if (currentTab === 'stories') {
        const filtered = storiesData.filter(s => s.title.includes(searchQuery) || s.tag.includes(searchQuery) || s.subtitle.includes(searchQuery));
        const activePartner = demoLobbyUsers.find(u => u.id === activeChatPartnerId) || demoLobbyUsers[0];

        main.innerHTML = `
          <div class="space-y-4 animate-fadeIn pb-2">
            <!-- 頂部切換器：夢境故事館 vs 深夜示範聊天大廳 -->
            <div class="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10">
              <button onclick="setStoriesSubTab('stories')" class="py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${storiesSubTab === 'stories' ? 'bg-gradient-to-r from-[#4EE2EC]/25 to-[#B7A6F6]/25 text-white border border-[#4EE2EC]/40 shadow' : 'text-slate-400 hover:text-slate-200'}">
                <i data-lucide="book-open" class="w-3.5 h-3.5 text-[#4EE2EC]"></i> 夢境故事館 (4)
              </button>
              <button onclick="setStoriesSubTab('lobby')" class="py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${storiesSubTab === 'lobby' ? 'bg-gradient-to-r from-[#4EE2EC]/25 to-[#B7A6F6]/25 text-white border border-[#B7A6F6]/40 shadow' : 'text-slate-400 hover:text-slate-200'}">
                <i data-lucide="message-circle" class="w-3.5 h-3.5 text-[#B7A6F6]"></i> 示範聊天大廳
              </button>
            </div>

            ${storiesSubTab === 'stories' ? `
              <!-- 夢境故事館內容 -->
              <div class="space-y-2">
                <p class="text-[11px] tracking-widest text-[#B7A6F6] uppercase font-semibold">睡前視覺引導童話</p>
                <h1 class="text-xl font-serif text-white font-normal">夢境故事館</h1>
                <p class="text-xs text-slate-400">當現實世界有點喘不過氣時，隨時在這裡沉入童話。看著圖像，放慢呼吸。</p>

                <div class="relative pt-1">
                  <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5"></i>
                  <input
                    type="text"
                    placeholder="搜尋故事名稱或壓力情境..."
                    value="${searchQuery}"
                    oninput="handleSearch(this.value)"
                    class="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#4EE2EC]/50 transition-colors"
                  />
                </div>
              </div>

              <div class="grid gap-4 ${isFullWidthGrid ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}">
                ${filtered.length === 0 ? `
                  <div class="col-span-full text-center py-10 text-slate-400 space-y-2">
                    <p class="text-xs">未找到符合「${searchQuery}」的夢境故事</p>
                  </div>` :
                  filtered.map(story => `
                    <div class="group rounded-3xl p-4 border border-white/15 bg-white/5 backdrop-blur-md shadow-2xl space-y-3 hover:border-[#4EE2EC]/40 transition-all">
                      <div class="relative overflow-hidden rounded-2xl">
                        ${story.svgIllustration}
                        <span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#0F0C20]/85 text-[#4EE2EC] text-[10px] border border-[#4EE2EC]/30">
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
                            <i data-lucide="clock" class="w-3 h-3 text-[#B7A6F6]"></i> 建議 ${story.recommendedCycles} 輪
                          </span>
                        </div>

                        <p class="text-xs text-slate-300 leading-relaxed">${story.intro}</p>

                        ${activeStoryId === story.id ? `
                          <div class="mt-3 p-4 rounded-2xl bg-[#090616]/90 border border-white/15 text-xs text-slate-200 leading-relaxed space-y-3 whitespace-pre-line animate-fadeIn">
                            ${story.fullStory}
                            <div class="flex gap-2 pt-2">
                              <button onclick="toggleStoryDetail('${story.id}')" class="px-3 py-2.5 rounded-xl bg-white/10 text-slate-300 text-xs">
                                收起全文
                              </button>
                              <button onclick="startBreathingSession('${story.id}')" class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs hover:opacity-90 transition-all flex items-center justify-center gap-1.5 shadow-lg active:scale-95">
                                <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i> 進入此夢境 4-7-8 呼吸
                              </button>
                            </div>
                          </div>` : `
                          <div class="pt-1 flex items-center gap-2">
                            <button onclick="toggleStoryDetail('${story.id}')" class="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium border border-white/10 transition-all flex items-center justify-center gap-1 active:scale-95">
                              <i data-lucide="book-open" class="w-3.5 h-3.5"></i> 閱讀完整故事
                            </button>
                            <button onclick="startBreathingSession('${story.id}')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs transition-all flex items-center justify-center gap-1 shadow-md active:scale-95">
                              <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i> 呼吸
                            </button>
                          </div>`}
                      </div>
                    </div>`).join('')}
              </div>
            ` : `
              <!-- 示範聊天大廳（公開靜態體驗版） -->
              <div class="space-y-3.5 animate-fadeIn">
                <!-- 明確標示示範體驗與隱私說明 -->
                <div class="p-3.5 rounded-2xl bg-[#FDE047]/10 border border-[#FDE047]/30 text-xs text-amber-100 space-y-1">
                  <div class="flex items-center gap-1.5 font-semibold text-[#FDE047]">
                    <i data-lucide="info" class="w-4 h-4 shrink-0"></i>
                    <span>公開靜態示範體驗（非真實即時連線）</span>
                  </div>
                  <p class="text-[11px] text-slate-300 leading-relaxed">
                    本聊天大廳為功能概念示範，所有角色與對話皆為預設情境體驗，<strong>不會連線至外部伺服器，也不會儲存或上傳您的任何對話資料</strong>。點選下方旅人即可體驗深夜陪伴對話。
                  </p>
                </div>

                <!-- 示範使用者選擇列 -->
                <div class="space-y-1.5">
                  <span class="text-[11px] text-slate-400 font-medium">點擊選擇深夜示範旅人：</span>
                  <div class="grid grid-cols-3 gap-2">
                    ${demoLobbyUsers.map(user => {
                      const isSelected = user.id === activePartner.id;
                      return `
                        <button onclick="selectDemoChatUser('${user.id}')" class="p-2.5 rounded-2xl border text-left transition-all active:scale-95 ${isSelected ? 'bg-white/15 border-[#4EE2EC] shadow-[0_0_15px_rgba(78,226,236,0.2)]' : 'bg-white/5 border-white/10 hover:bg-white/10'}">
                          <div class="flex items-center justify-between mb-1">
                            <span class="text-lg">${user.avatar}</span>
                            <span class="w-2 h-2 rounded-full bg-[#4EE2EC] opacity-80"></span>
                          </div>
                          <div class="text-[11px] font-medium text-white truncate">${user.name.split(' · ')[0]}</div>
                          <div class="text-[9px] text-slate-400 truncate">${user.badge}</div>
                        </button>`;
                    }).join('')}
                  </div>
                </div>

                <!-- 示範對話視窗 -->
                <div class="rounded-3xl bg-white/5 border border-white/15 p-4 space-y-3 backdrop-blur-md">
                  <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <div class="flex items-center gap-2.5">
                      <span class="text-2xl p-1.5 rounded-xl bg-white/5">${activePartner.avatar}</span>
                      <div>
                        <div class="text-xs font-medium text-white flex items-center gap-1.5">
                          ${activePartner.name}
                          <span class="px-1.5 py-0.5 rounded bg-white/10 text-[9px] text-slate-300">示範角色</span>
                        </div>
                        <div class="text-[10px] text-[#4EE2EC]">${activePartner.statusText}</div>
                      </div>
                    </div>
                  </div>

                  <!-- 對話訊息氣泡區 -->
                  <div id="demo-chat-messages" class="space-y-2.5 max-h-56 overflow-y-auto pr-1 scrollbar-none">
                    ${activePartner.messages.map(m => `
                      <div class="flex flex-col ${m.sender === 'me' ? 'items-end' : 'items-start'}">
                        <div class="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          m.sender === 'me'
                            ? 'bg-gradient-to-r from-[#4EE2EC]/25 to-[#B7A6F6]/25 border border-[#4EE2EC]/40 text-white rounded-br-sm'
                            : 'bg-[#090616]/80 border border-white/10 text-slate-200 rounded-bl-sm'
                        }">
                          ${m.text}
                        </div>
                        <span class="text-[9px] text-slate-500 mt-1 px-1">${m.time} · 示範對話</span>
                      </div>
                    `).join('')}
                  </div>

                  <!-- 互動示範回覆按鈕 -->
                  <div class="pt-2 border-t border-white/10 space-y-1.5">
                    <span class="text-[10px] text-slate-400 block">點選一句話體驗互動回應（重整即清空）：</span>
                    <div class="flex flex-col gap-1.5">
                      ${activePartner.quickReplies.map((qr, idx) => `
                        <button onclick="triggerDemoReply('${activePartner.id}', ${idx})" class="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-[#4EE2EC]/40 text-[11px] text-slate-200 transition-all flex items-center justify-between gap-2 active:scale-98">
                          <span>「${qr.prompt}」</span>
                          <i data-lucide="send" class="w-3 h-3 text-[#4EE2EC] shrink-0"></i>
                        </button>
                      `).join('')}
                    </div>
                  </div>
                </div>
              </div>
            `}
          </div>`;
      }

      // 4. 星空日誌與每週溫和回饋分頁
      else if (currentTab === 'journal') {
        const weekly = generateGentleWeeklyReflection();

        main.innerHTML = `
          <div class="space-y-4 animate-fadeIn pb-2">
            <div class="flex items-center justify-between">
              <div class="space-y-0.5">
                <p class="text-[11px] tracking-widest text-[#FDE047] uppercase font-semibold">微光睡眠軌跡</p>
                <h1 class="text-xl font-serif text-white font-normal">星空睡眠日誌</h1>
              </div>
              <button onclick="toggleSleepLogModal(true)" class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs transition-all flex items-center gap-1.5 shadow-lg active:scale-95">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i> 寫睡眠日誌
              </button>
            </div>

            <!-- 子分頁切換：睡眠日誌 vs 每週溫和回饋 -->
            <div class="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10">
              <button onclick="setJournalSubTab('logs')" class="py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${journalSubTab === 'logs' ? 'bg-white/15 text-white border border-white/20 shadow' : 'text-slate-400 hover:text-slate-200'}">
                <i data-lucide="book" class="w-3.5 h-3.5 text-[#4EE2EC]"></i> 睡眠日誌 (${sleepLogs.length})
              </button>
              <button onclick="setJournalSubTab('weekly')" class="py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${journalSubTab === 'weekly' ? 'bg-white/15 text-white border border-white/20 shadow' : 'text-slate-400 hover:text-slate-200'}">
                <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#FDE047]"></i> 每週溫和回饋
              </button>
            </div>

            ${journalSubTab === 'weekly' ? `
              <!-- 每週溫和回饋面板（無打卡考核、無失敗提示） -->
              <div class="space-y-3.5 animate-fadeIn">
                <div class="p-5 rounded-3xl bg-gradient-to-br from-[#1A1438] to-[#0E0B22] border border-[#B7A6F6]/30 shadow-2xl space-y-4">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-1 rounded-full bg-[#FDE047]/15 text-[#FDE047] text-[10px] font-medium">
                      本週心靈潮汐回顧
                    </span>
                    <i data-lucide="moon-star" class="w-5 h-5 text-[#B7A6F6]"></i>
                  </div>

                  <h2 class="text-lg font-serif text-white font-medium leading-snug">
                    謝謝你這週也努力生活了
                  </h2>

                  <p class="text-xs text-slate-200 leading-relaxed bg-white/5 p-3.5 rounded-2xl border border-white/10">
                    ${weekly.gentleMessage}
                  </p>

                  <!-- 溫和觀察指標（不設及格線、不評分） -->
                  <div class="grid grid-cols-3 gap-2 pt-1">
                    <div class="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                      <div class="text-[10px] text-slate-400">日誌陪伴</div>
                      <div class="text-base font-serif text-[#4EE2EC] mt-0.5">${weekly.totalLogs} 篇</div>
                    </div>
                    <div class="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                      <div class="text-[10px] text-slate-400">平均睡眠</div>
                      <div class="text-base font-serif text-[#B7A6F6] mt-0.5">${weekly.avgHours} hr</div>
                    </div>
                    <div class="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                      <div class="text-[10px] text-slate-400">呼吸練習</div>
                      <div class="text-base font-serif text-[#FDE047] mt-0.5">${completedBreathingSessions} 次</div>
                    </div>
                  </div>

                  <div class="p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-slate-300 flex items-start gap-2.5">
                    <i data-lucide="heart" class="w-4 h-4 text-[#FDE047] shrink-0 mt-0.5"></i>
                    <span>Somnia 溫柔提醒：這裡沒有連續天數中斷懲罰，也沒有「未達標」紅字。無論你這週睡得好不好，願意停下來關心自己，就是最棒的照顧。</span>
                  </div>
                </div>
              </div>
            ` : `
              <!-- 睡眠日誌列表 -->
              <div class="space-y-3 animate-fadeIn">
                <div class="p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-slate-300 flex items-center justify-between">
                  <span>記錄睡前心情、睡眠時間、睡醒感受與夢境</span>
                  <button onclick="setJournalSubTab('weekly')" class="text-[#FDE047] hover:underline shrink-0 ml-2">看每週回饋 →</button>
                </div>

                ${sleepLogs.length === 0 ? `
                  <div class="p-8 rounded-3xl border border-dashed border-white/15 bg-white/5 text-center space-y-3">
                    <h4 class="text-sm font-serif text-white font-medium">星空日誌目前一片靜謐</h4>
                    <p class="text-xs text-slate-400">寫下今晚的睡前心情或夢境片段，為自己留下一份溫柔紀錄。</p>
                    <button onclick="toggleSleepLogModal(true)" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4EE2EC] to-[#B7A6F6] text-[#0F0C20] font-semibold text-xs active:scale-95">
                      寫下第一篇睡眠日誌
                    </button>
                  </div>` :
                  sleepLogs.map(log => `
                    <div class="group p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-2.5 text-xs hover:border-white/20 transition-all">
                      <div class="flex items-center justify-between border-b border-white/10 pb-2">
                        <div class="flex items-center gap-2">
                          <span class="font-medium text-[#4EE2EC]">${log.date}</span>
                          <span class="px-2 py-0.5 rounded-full bg-white/10 text-[10px] text-slate-300">${log.storyTitle}</span>
                        </div>
                        <button onclick="deleteSleepLog(${log.id})" class="text-slate-500 hover:text-rose-400 transition-colors p-1" title="刪除">
                          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                      </div>

                      <!-- 睡眠關鍵標籤 -->
                      <div class="grid grid-cols-3 gap-1.5 text-[10px]">
                        <div class="p-2 rounded-xl bg-[#090616]/60 border border-white/5">
                          <span class="text-slate-400 block">睡前心情</span>
                          <span class="text-slate-200 font-medium mt-0.5 block">${log.preMood}</span>
                        </div>
                        <div class="p-2 rounded-xl bg-[#090616]/60 border border-white/5">
                          <span class="text-slate-400 block">睡眠時間</span>
                          <span class="text-[#B7A6F6] font-medium mt-0.5 block">${log.sleepWindow} (${log.sleepHours}h)</span>
                        </div>
                        <div class="p-2 rounded-xl bg-[#090616]/60 border border-white/5">
                          <span class="text-slate-400 block">睡醒感受</span>
                          <span class="text-[#FDE047] font-medium mt-0.5 block">${log.wakeFeeling}</span>
                        </div>
                      </div>

                      ${log.dreamNote ? `
                        <div class="p-2.5 rounded-xl bg-[#B7A6F6]/10 border border-[#B7A6F6]/20 text-[11px] text-slate-200">
                          <span class="text-[#B7A6F6] font-medium">☁️ 夢境片段：</span>${log.dreamNote}
                        </div>
                      ` : ''}

                      <p class="text-slate-200 leading-relaxed pt-0.5">${log.freeWrite}</p>
                    </div>`).join('')}
              </div>
            `}
          </div>`;
      }

      safeRenderIcons();
    }

    // --- 導覽與事件處理 ---
    function switchTab(tab) {
      if (tab !== 'breathing' && timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        breathingState = 'idle';
      }

      currentTab = tab;
      ['home', 'breathing', 'stories', 'journal'].forEach(t => {
        const btn = document.getElementById(`nav-${t}`);
        if (!btn) return;
        if (t === tab) {
          btn.className = "flex flex-col items-center justify-center py-1.5 rounded-xl transition-all text-[#4EE2EC] font-medium active:scale-95";
        } else {
          btn.className = "flex flex-col items-center justify-center py-1.5 rounded-xl transition-all text-slate-400 hover:text-slate-200 active:scale-95";
        }
      });
      renderView();
    }

    function setStoriesSubTab(sub) {
      storiesSubTab = sub;
      renderView();
    }

    function setJournalSubTab(sub) {
      journalSubTab = sub;
      renderView();
    }

    function selectDemoChatUser(userId) {
      activeChatPartnerId = userId;
      renderView();
    }

    function triggerDemoReply(userId, replyIdx) {
      const partner = demoLobbyUsers.find(u => u.id === userId);
      if (!partner || !partner.quickReplies[replyIdx]) return;
      const chosen = partner.quickReplies[replyIdx];
      const now = new Date();
      const timeStr = `${now.getHours()}:${now.getMinutes() < 10 ? '0' : ''}${now.getMinutes()}`;

      partner.messages.push({ sender: 'me', time: timeStr, text: chosen.prompt });
      partner.messages.push({ sender: 'them', time: timeStr, text: chosen.reply });
      renderView();

      const chatBox = document.getElementById('demo-chat-messages');
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
    }

    function toggleLayoutMode() {
      isFullWidthGrid = !isFullWidthGrid;
      const container = document.getElementById('app-container');
      const icon = document.getElementById('layout-icon');
      if (!container) return;

      if (isFullWidthGrid) {
        container.className = "w-full min-h-screen md:min-h-[90vh] md:rounded-3xl max-w-5xl shadow-2xl bg-[#0F0C20] overflow-hidden relative flex flex-col transition-all duration-500 border border-indigo-900/40";
        if (icon) icon.setAttribute('data-lucide', 'minimize-2');
      } else {
        container.className = "w-full max-w-md h-screen md:h-[850px] md:rounded-[48px] shadow-[0_0_60px_rgba(78,226,236,0.15)] bg-[#0F0C20] overflow-hidden relative flex flex-col transition-all duration-500 border border-indigo-900/40";
        if (icon) icon.setAttribute('data-lucide', 'maximize-2');
      }
      safeRenderIcons();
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
      const modal = document.getElementById('checkin-modal');
      if (modal) modal.classList.add('hidden');
    }

    function openCheckInModal() {
      const modal = document.getElementById('checkin-modal');
      if (modal) modal.classList.remove('hidden');
    }

    // --- 4-7-8 呼吸引擎 ---
    function setTargetCycles(num) {
      targetCycles = num;
      currentCycle = 1;
      renderView();
    }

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
      renderView();
      runBreathingLoop();
    }

    function restartBreathingSession() {
      clearInterval(timerInterval);
      currentCycle = 1;
      breathingState = 'inhale';
      renderView();
      runBreathingLoop();
    }

    function stopBreathingSession() {
      clearInterval(timerInterval);
      breathingState = 'idle';
      phaseTimer = 0;
      renderView();
    }

    function triggerHaptic(pattern = 40) {
      if (typeof window !== 'undefined' && 'navigator' in window && window.navigator.vibrate) {
        try { window.navigator.vibrate(pattern); } catch (e) {}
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
        updateBreathingPhaseUI();
        timerInterval = setInterval(() => {
          phaseTimer--;
          if (phaseTimer <= 0) {
            breathingState = 'hold';
            runBreathingLoop();
          } else {
            updateTimerUI();
          }
        }, 1000);
      } else if (breathingState === 'hold') {
        triggerHaptic([30, 50, 30]);
        phaseTimer = 7;
        updateBreathingPhaseUI();
        timerInterval = setInterval(() => {
          phaseTimer--;
          if (phaseTimer <= 0) {
            breathingState = 'exhale';
            runBreathingLoop();
          } else {
            updateTimerUI();
          }
        }, 1000);
      } else if (breathingState === 'exhale') {
        triggerHaptic(60);
        phaseTimer = 8;
        updateBreathingPhaseUI();
        timerInterval = setInterval(() => {
          phaseTimer--;
          if (phaseTimer <= 0) {
            if (currentCycle >= targetCycles) {
              breathingState = 'completed';
              completedBreathingSessions++;
              triggerHaptic([100, 50, 100]);
              const now = new Date();
              const timeStr = `${now.getHours()}:${now.getMinutes() < 10 ? '0' : ''}${now.getMinutes()}`;
              const activeStory = storiesData.find(s => s.id === activeStoryId);
              sleepLogs.unshift({
                id: Date.now(),
                date: `今天 ${timeStr}`,
                storyTitle: activeStory ? activeStory.title : '自主 4-7-8 呼吸',
                preMood: emotionsMap[selectedEmotion] ? emotionsMap[selectedEmotion].label : '準備休息',
                sleepWindow: '準備就寢',
                sleepHours: 7.5,
                wakeFeeling: '平靜舒緩',
                dreamNote: '',
                freeWrite: `完成了 ${targetCycles} 輪 4-7-8 月光呼吸練習，讓身體慢慢進入適合入睡的節奏。`,
                durationMinutes: Math.max(1, Math.round((targetCycles * 19) / 60))
              });
              renderView();
            } else {
              currentCycle++;
              const cycleEl = document.getElementById('breath-cycle-text');
              if (cycleEl) cycleEl.innerText = `第 ${currentCycle} / ${targetCycles} 次循環 · 吸4 憋7 吐8`;
              breathingState = 'inhale';
              runBreathingLoop();
            }
          } else {
            updateTimerUI();
          }
        }, 1000);
      }
    }

    function updateTimerUI() {
      const timerEl = document.getElementById('breath-timer-text');
      const circleEl = document.getElementById('breath-progress-circle');
      if (timerEl) timerEl.innerText = phaseTimer > 0 ? phaseTimer : '—';
      if (circleEl) circleEl.setAttribute('stroke-dashoffset', 283 - getProgressStroke());
    }

    function updateBreathingPhaseUI() {
      const glowEl = document.getElementById('breath-glow');
      const orbEl = document.getElementById('breath-orb-wrapper');
      const labelEl = document.getElementById('breath-phase-label');
      const quoteEl = document.getElementById('breath-guide-quote');

      if (glowEl) {
        glowEl.className = `absolute rounded-full transition-all duration-1000 blur-2xl opacity-40 ${
          breathingState === 'inhale' ? 'w-72 h-72 bg-[#4EE2EC]' :
          breathingState === 'hold' ? 'w-72 h-72 bg-[#B7A6F6]' :
          breathingState === 'exhale' ? 'w-56 h-56 bg-[#FDE047]' : 'w-56 h-56 bg-purple-900/40'
        }`;
      }

      if (orbEl) {
        orbEl.className = `relative w-60 h-60 rounded-full flex items-center justify-center breath-orb-smooth ${
          breathingState === 'inhale' ? 'breath-inhale' :
          breathingState === 'hold'   ? 'breath-hold' :
          breathingState === 'exhale' ? 'breath-exhale' : 'breath-idle'
        }`;
      }

      if (labelEl) {
        labelEl.innerText =
          breathingState === 'inhale' ? '吸氣 4 秒' :
          breathingState === 'hold' ? '憋氣 7 秒' :
          breathingState === 'exhale' ? '吐氣 8 秒' : '準備呼吸';
      }

      if (quoteEl) {
        quoteEl.innerText =
          breathingState === 'inhale' ? '「用鼻子緩緩吸氣 4 秒，感受微光流淌入胸膛。」' :
          breathingState === 'hold' ? '「輕柔憋氣 7 秒，讓氧氣與月光在體內靜靜停留。」' :
          breathingState === 'exhale' ? '「用嘴巴慢慢吐氣 8 秒，將一整天的緊繃徹底釋放。」' :
          '放鬆雙肩與下巴，跟隨月亮球的節奏調整呼吸。';
      }

      updateTimerUI();
    }

    // --- 睡眠日誌彈窗控制 ---
    function openSleepLogModalDirect() {
      switchTab('journal');
      setJournalSubTab('logs');
      toggleSleepLogModal(true);
    }

    function toggleSleepLogModal(show) {
      const modal = document.getElementById('sleep-log-modal');
      if (!modal) return;
      if (show) modal.classList.remove('hidden');
      else modal.classList.add('hidden');
    }

    function selectLogFormOption(field, val) {
      logFormState[field] = val;
      const btns = document.querySelectorAll(`.log-${field}-btn`);
      btns.forEach(btn => {
        const isMatch = btn.getAttribute('data-val') === val;
        if (field === 'preMood') {
          btn.className = isMatch
            ? 'log-preMood-btn py-2 px-1 rounded-xl bg-[#4EE2EC]/20 border border-[#4EE2EC] text-[#4EE2EC] font-medium transition-all'
            : 'log-preMood-btn py-2 px-1 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 transition-all';
        } else {
          btn.className = isMatch
            ? 'log-wakeFeeling-btn py-2 px-2 rounded-xl bg-[#B7A6F6]/20 border border-[#B7A6F6] text-[#B7A6F6] font-medium transition-all'
            : 'log-wakeFeeling-btn py-2 px-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 transition-all';
        }
      });
    }

    function handleSaveSleepLog(e) {
      e.preventDefault();
      const sleepWindow = document.getElementById('log-sleep-window').value.trim() || '00:00 - 07:00';
      const sleepHours = parseFloat(document.getElementById('log-sleep-hours').value) || 7;
      const dreamNote = document.getElementById('log-dream-note').value.trim();
      const freeWrite = document.getElementById('log-free-write').value.trim();
      if (!freeWrite) return;

      const now = new Date();
      const timeStr = `${now.getHours()}:${now.getMinutes() < 10 ? '0' : ''}${now.getMinutes()}`;

      sleepLogs.unshift({
        id: Date.now(),
        date: `今天 ${timeStr}`,
        storyTitle: '深夜睡眠日誌',
        preMood: logFormState.preMood,
        sleepWindow,
        sleepHours,
        wakeFeeling: logFormState.wakeFeeling,
        dreamNote,
        freeWrite,
        durationMinutes: 2
      });

      document.getElementById('log-dream-note').value = '';
      document.getElementById('log-free-write').value = '';
      toggleSleepLogModal(false);
      journalSubTab = 'logs';
      renderView();
    }

    function deleteSleepLog(id) {
      sleepLogs = sleepLogs.filter(l => l.id !== id);
      renderView();
    }

    // --- 關於 / 個人資料彈窗控制 ---
    function toggleAboutModal(show) {
      const modal = document.getElementById('about-modal');
      if (!modal) return;
      if (show) {
        modal.classList.remove('hidden');
        safeRenderIcons();
      } else {
        modal.classList.add('hidden');
      }
    }

    // --- 啟動初始化 (DOMContentLoaded 與 onload 雙重確保立即渲染不黑屏) ---
    function bootstrapApp() {
      initCanvas();
      renderView();
      safeRenderIcons();
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootstrapApp);
    } else {
      bootstrapApp();
    }
