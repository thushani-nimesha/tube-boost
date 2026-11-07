// TubeBoost Production Cloud Engine (Firebase Firestore v10 + Local Cache)
// Project: tubeboost-3a5ca

const firebaseConfig = {
  apiKey: "AIzaSyDMy4Dt2zxjLhtox43DG5o9tFG1wAyiIYw",
  authDomain: "tubeboost-3a5ca.firebaseapp.com",
  projectId: "tubeboost-3a5ca",
  storageBucket: "tubeboost-3a5ca.firebasestorage.app",
  messagingSenderId: "56290977347",
  appId: "1:56290977347:web:8fc1cdff5505a5032d16f6",
  measurementId: "G-QH6BPXRTNV"
};

const DEFAULT_SETTINGS = {
  watchReward: 30,             // 3 Minutes (180s) = 30 Coins
  watchDurationSec: 180,       // 3 Minutes mandatory
  extraMinuteReward: 5,        // Extra 1 min = +5 Coins
  likeReward: 15,
  commentReward: 20,
  subReward: 35,
  costPerView: 75,             // 20 Views = 1,500 Coins
  costPerLike: 25,
  costPerSub: 50,
  costPerComment: 30,
  boostFlatCost: 500,
  welcomeBonus: 50             // 1st Sign-in bonus
};

const DEFAULT_APP_VERSION = {
  currentClientVersion: "1.0.0",
  latestVersion: "1.0.0",
  forceUpdate: true,
  releaseNotes: "New update available with performance improvements, bug fixes & faster coins!",
  downloadUrl: "https://github.com/thushani-nimesha/tube-boost/releases/latest/download/TubeBoost-v1.0.0.apk",
  repoUrl: "https://api.github.com/repos/thushani-nimesha/tube-boost/releases/latest"
};

const TubeStore = {
  isFirebaseReady: false,
  firestoreDb: null,

  async initFirebase() {
    if (this.isFirebaseReady) return;
    try {
      if (typeof window.firebase !== "undefined" && window.firebase.initializeApp) {
        if (!window.firebase.apps || window.firebase.apps.length === 0) {
          window.firebase.initializeApp(firebaseConfig);
        }
        this.firestoreDb = window.firebase.firestore();
        this.isFirebaseReady = true;
        console.log("🔥 Firebase Firestore connected successfully to tubeboost-3a5ca");

        // Set up real-time listener for Settings
        this.firestoreDb.collection("system").doc("settings").onSnapshot(doc => {
          if (doc.exists) {
            localStorage.setItem("tubeboost_settings", JSON.stringify(doc.data()));
            window.dispatchEvent(new Event("tubeboost_sync"));
          }
        }, err => console.warn("Firestore settings sync error:", err));

        // Set up real-time listener for App Version
        this.firestoreDb.collection("system").doc("version").onSnapshot(doc => {
          if (doc.exists) {
            localStorage.setItem("tubeboost_version_control", JSON.stringify(doc.data()));
            window.dispatchEvent(new Event("tubeboost_sync"));
          }
        }, err => console.warn("Firestore version sync error:", err));

        // Real-time listener for Campaigns
        this.firestoreDb.collection("campaigns").onSnapshot(snapshot => {
          const campaigns = [];
          snapshot.forEach(doc => {
            campaigns.push({ id: doc.id, ...doc.data() });
          });
          // Sort boosted first, then latest
          campaigns.sort((a, b) => {
            if (a.isBoosted && !b.isBoosted) return -1;
            if (!a.isBoosted && b.isBoosted) return 1;
            return (b.createdAt || 0) - (a.createdAt || 0);
          });
          localStorage.setItem("tubeboost_campaigns", JSON.stringify(campaigns));
          window.dispatchEvent(new Event("tubeboost_sync"));
        }, err => console.warn("Firestore campaigns sync error:", err));

        // Real-time listener for Users
        this.firestoreDb.collection("users").onSnapshot(snapshot => {
          const users = [];
          snapshot.forEach(doc => {
            users.push({ id: doc.id, ...doc.data() });
          });
          localStorage.setItem("tubeboost_users", JSON.stringify(users));
          window.dispatchEvent(new Event("tubeboost_sync"));
        }, err => console.warn("Firestore users sync error:", err));

      }
    } catch (e) {
      console.warn("Firebase Init Fallback:", e);
    }
  },

  getSettings() {
    const raw = localStorage.getItem("tubeboost_settings");
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  },

  async saveSettings(settings) {
    localStorage.setItem("tubeboost_settings", JSON.stringify(settings));
    window.dispatchEvent(new Event("tubeboost_sync"));
    if (this.isFirebaseReady && this.firestoreDb) {
      try {
        await this.firestoreDb.collection("system").doc("settings").set(settings, { merge: true });
      } catch (e) {
        console.error("Firestore saveSettings error:", e);
      }
    }
  },

  getAppVersion() {
    const raw = localStorage.getItem("tubeboost_version_control");
    return raw ? JSON.parse(raw) : DEFAULT_APP_VERSION;
  },

  async saveAppVersion(ver) {
    localStorage.setItem("tubeboost_version_control", JSON.stringify(ver));
    window.dispatchEvent(new Event("tubeboost_sync"));
    if (this.isFirebaseReady && this.firestoreDb) {
      try {
        await this.firestoreDb.collection("system").doc("version").set(ver, { merge: true });
      } catch (e) {
        console.error("Firestore saveAppVersion error:", e);
      }
    }
  },

  getUsers() {
    const raw = localStorage.getItem("tubeboost_users");
    return raw ? JSON.parse(raw) : [];
  },

  saveUsers(users) {
    localStorage.setItem("tubeboost_users", JSON.stringify(users));
    window.dispatchEvent(new Event("tubeboost_sync"));
  },

  getCurrentUser() {
    const currentId = localStorage.getItem("tubeboost_current_user");
    if (!currentId) return null;
    const users = this.getUsers();
    return users.find(u => u.id === currentId) || null;
  },

  setCurrentUser(userId) {
    if (!userId) {
      localStorage.removeItem("tubeboost_current_user");
    } else {
      localStorage.setItem("tubeboost_current_user", userId);
    }
    window.dispatchEvent(new Event("tubeboost_sync"));
  },

  // Real Google Profile Registration synchronized to Firestore & Local
  async googleAuthSync(googleProfile) {
    const users = this.getUsers();
    let user = users.find(u => u.email.toLowerCase() === googleProfile.email.toLowerCase());
    let isFirstTime = false;

    if (!user) {
      isFirstTime = true;
      const cleanId = "usr_" + (googleProfile.email.replace(/[^a-zA-Z0-9]/g, "_") || Date.now());
      user = {
        id: cleanId,
        name: googleProfile.name,
        email: googleProfile.email,
        avatar: googleProfile.avatar || "",
        channelName: googleProfile.name + " Channel",
        coins: 50, // 50 coins welcome bonus
        role: "creator",
        status: "active",
        hasClaimedWelcomeBonus: true,
        joinedAt: new Date().toISOString().split('T')[0],
        youtubeConnected: true
      };
      users.push(user);
    } else {
      user.youtubeConnected = true;
      if (googleProfile.avatar) user.avatar = googleProfile.avatar;
      if (googleProfile.name) user.name = googleProfile.name;
    }

    this.saveUsers(users);
    this.setCurrentUser(user.id);

    // Sync to Firestore
    if (this.isFirebaseReady && this.firestoreDb) {
      try {
        await this.firestoreDb.collection("users").doc(user.id).set(user, { merge: true });
      } catch (e) {
        console.error("Firestore user sync error:", e);
      }
    }

    return {
      user: user,
      isFirstTime: isFirstTime
    };
  },

  async updateUserCoins(userId, delta) {
    const users = this.getUsers();
    const user = users.find(u => u.id === userId);
    if (user) {
      user.coins = Math.max(0, (user.coins || 0) + delta);
      this.saveUsers(users);

      if (this.isFirebaseReady && this.firestoreDb) {
        try {
          await this.firestoreDb.collection("users").doc(userId).update({
            coins: user.coins
          });
        } catch (e) {
          console.error("Firestore updateUserCoins error:", e);
        }
      }
      return user.coins;
    }
    return null;
  },

  async setUserStatus(userId, status) {
    const users = this.getUsers();
    const user = users.find(u => u.id === userId);
    if (user) {
      user.status = status;
      this.saveUsers(users);

      if (this.isFirebaseReady && this.firestoreDb) {
        try {
          await this.firestoreDb.collection("users").doc(userId).update({
            status: status
          });
        } catch (e) {
          console.error("Firestore setUserStatus error:", e);
        }
      }
    }
  },

  getCampaigns() {
    const raw = localStorage.getItem("tubeboost_campaigns");
    return raw ? JSON.parse(raw) : [];
  },

  saveCampaigns(campaigns) {
    localStorage.setItem("tubeboost_campaigns", JSON.stringify(campaigns));
    window.dispatchEvent(new Event("tubeboost_sync"));
  },

  async addCampaign(camp) {
    const camps = this.getCampaigns();
    camps.unshift(camp);
    this.saveCampaigns(camps);

    if (this.isFirebaseReady && this.firestoreDb) {
      try {
        await this.firestoreDb.collection("campaigns").doc(camp.id).set(camp);
      } catch (e) {
        console.error("Firestore addCampaign error:", e);
      }
    }
  },

  async updateCampaignStatus(campId, status) {
    const camps = this.getCampaigns();
    const camp = camps.find(c => c.id === campId);
    if (camp) {
      camp.status = status;
      this.saveCampaigns(camps);

      if (this.isFirebaseReady && this.firestoreDb) {
        try {
          await this.firestoreDb.collection("campaigns").doc(campId).update({ status });
        } catch (e) {
          console.error("Firestore updateCampaignStatus error:", e);
        }
      }
    }
  },

  async deleteCampaign(campId) {
    const camps = this.getCampaigns().filter(c => c.id !== campId);
    this.saveCampaigns(camps);

    if (this.isFirebaseReady && this.firestoreDb) {
      try {
        await this.firestoreDb.collection("campaigns").doc(campId).delete();
      } catch (e) {
        console.error("Firestore deleteCampaign error:", e);
      }
    }
  },

  async incrementCampaignProgress(campId, type = "view") {
    const camps = this.getCampaigns();
    const camp = camps.find(c => c.id === campId);
    if (camp) {
      if (type === "view") {
        camp.completedViews = (camp.completedViews || 0) + 1;
        if (camp.completedViews >= camp.targetViews) {
          camp.status = "completed";
        }
      } else if (type === "like") {
        camp.completedLikes = (camp.completedLikes || 0) + 1;
      } else if (type === "sub") {
        camp.completedSubs = (camp.completedSubs || 0) + 1;
      }
      this.saveCampaigns(camps);

      if (this.isFirebaseReady && this.firestoreDb) {
        try {
          await this.firestoreDb.collection("campaigns").doc(campId).update({
            completedViews: camp.completedViews || 0,
            completedLikes: camp.completedLikes || 0,
            completedSubs: camp.completedSubs || 0,
            status: camp.status
          });
        } catch (e) {
          console.error("Firestore incrementCampaignProgress error:", e);
        }
      }
    }
  }
};

if (typeof window !== "undefined") {
  window.TubeStore = TubeStore;
  // Initialize Firebase when store loads
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => TubeStore.initFirebase());
  } else {
    TubeStore.initFirebase();
  }
}

