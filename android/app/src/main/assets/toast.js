/* TubeBoost Premium Floating Pill Toast Notification System */
(function() {
  // Inject container into DOM
  const container = document.createElement('div');
  container.id = 'tubeboost-toast-container';
  container.className = 'fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm pointer-events-none flex flex-col space-y-2';
  document.body.appendChild(container);

  // Sound effect generator using Web Audio API (Zero external assets, 100% Android 6+ support)
  function playHapticSound(type) {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'coin') {
        osc.frequency.setValueAtTime(987.77, audioCtx.currentTime); // B5 note
        osc.frequency.setValueAtTime(1318.51, audioCtx.currentTime + 0.08); // E6 note
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.25);
      } else if (type === 'success') {
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.3);
      }
    } catch(e) {}
  }

  window.showToast = function(title, message, type = 'success') {
    const toast = document.createElement('div');
    
    // Choose clean SVG vectors based on theme
    let iconSvg = '';
    let accentBorder = 'border-rose-500/40';
    let glowBg = 'from-slate-900 via-slate-900 to-rose-950/40';

    if (type === 'coin') {
      accentBorder = 'border-amber-500/50';
      glowBg = 'from-slate-900 via-slate-900 to-amber-950/40';
      iconSvg = `
        <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-slate-950 shadow-md shadow-amber-500/30 flex-shrink-0">
          <i class="fa-solid fa-coins text-sm"></i>
        </div>
      `;
      playHapticSound('coin');
    } else if (type === 'boost') {
      accentBorder = 'border-amber-400/60';
      glowBg = 'from-amber-950/50 via-slate-900 to-slate-900';
      iconSvg = `
        <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 to-yellow-300 flex items-center justify-center text-slate-950 shadow-md shadow-amber-500/30 flex-shrink-0 animate-pulse">
          <i class="fa-solid fa-bolt text-sm"></i>
        </div>
      `;
      playHapticSound('success');
    } else if (type === 'success') {
      accentBorder = 'border-emerald-500/50';
      glowBg = 'from-slate-900 via-slate-900 to-emerald-950/40';
      iconSvg = `
        <div class="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
          <i class="fa-solid fa-circle-check text-sm"></i>
        </div>
      `;
      playHapticSound('success');
    } else if (type === 'warning') {
      accentBorder = 'border-rose-500/60';
      glowBg = 'from-slate-900 via-slate-900 to-rose-950/60';
      iconSvg = `
        <div class="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 flex-shrink-0">
          <i class="fa-solid fa-triangle-exclamation text-sm"></i>
        </div>
      `;
    }

    toast.className = `pointer-events-auto transform -translate-y-5 opacity-0 transition-all duration-300 ease-out bg-gradient-to-r ${glowBg} border ${accentBorder} backdrop-blur-xl rounded-2xl p-3 shadow-2xl flex items-center space-x-3`;
    toast.innerHTML = `
      ${iconSvg}
      <div class="min-w-0 flex-1">
        <h4 class="text-xs font-black text-white leading-tight">${title}</h4>
        <p class="text-[11px] text-slate-300 leading-snug mt-0.5">${message}</p>
      </div>
      <button onclick="this.parentElement.remove()" class="text-slate-500 hover:text-white text-xs p-1">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    container.appendChild(toast);

    // Slide down transition
    setTimeout(() => {
      toast.classList.remove('-translate-y-5', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    }, 10);

    // Auto dismiss after 3.5 seconds
    setTimeout(() => {
      toast.classList.add('-translate-y-4', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  };
})();
