// Real-time Dynamic Network Guard (Instant Auto-Detect & Auto-Restore)
(function() {
  function updateNetworkStatus() {
    let overlay = document.getElementById('tubeboost-offline-overlay');

    if (!navigator.onLine) {
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'tubeboost-offline-overlay';
        overlay.className = 'fixed inset-0 z-[999] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-5 select-none transition-all duration-300';
        overlay.innerHTML = `
          <div class="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-rose-500/50 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center relative overflow-hidden animate-in fade-in zoom-in duration-300">
            
            <div class="w-16 h-16 rounded-3xl bg-rose-600/10 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-500 text-3xl mb-4 animate-bounce">
              <i class="fa-solid fa-wifi"></i>
            </div>

            <span class="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40 uppercase tracking-wider mb-2">
              <i class="fa-solid fa-triangle-exclamation text-rose-400 mr-1"></i>
              <span>Offline Detected</span>
            </span>

            <h3 class="text-lg font-black text-white leading-tight">You're Offline</h3>
            <p class="text-xs text-slate-300 mt-2 leading-relaxed">
              Please connect to the internet to continue watching videos and earning coins.
            </p>

            <div class="mt-4 p-3 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-center space-x-2">
              <i class="fa-solid fa-spinner fa-spin text-amber-400"></i>
              <span>Waiting for connection...</span>
            </div>
          </div>
        `;
        document.body.appendChild(overlay);
      }
    } else {
      // CONNECTION RESTORED! Auto-remove card instantly!
      if (overlay) {
        overlay.classList.add('opacity-0', 'scale-95');
        setTimeout(() => overlay.remove(), 250);
        if (window.showToast) {
          showToast("Connected!", "Internet connection restored. App is active.", "success");
        }
      }
    }
  }

  // Instant real-time listener: Triggers the exact second WiFi / Mobile Data is turned on/off!
  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);

  // Initial check on load
  document.addEventListener('DOMContentLoaded', updateNetworkStatus);
})();
