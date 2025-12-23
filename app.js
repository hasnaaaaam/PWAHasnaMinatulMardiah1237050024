// ========== SERVICE WORKER REGISTRATION ==========
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('✅ Service Worker berhasil didaftar:', registration.scope);
                showStatus('Service Worker aktif');
            })
            .catch(err => {
                console.error('❌ Service Worker gagal didaftar:', err);
                showStatus('Service Worker tidak tersedia', 'error');
            });
    });
}

// ========== STATUS MESSAGE HANDLER ==========
function showStatus(message, type = 'success') {
    const statusMsg = document.getElementById('status-message');
    if (statusMsg) {
        statusMsg.textContent = message;
        statusMsg.className = `status ${type}`;
        if (type === 'success') {
            setTimeout(() => {
                statusMsg.textContent = '';
            }, 3000);
        }
    }
}

// ========== PUSH NOTIFICATIONS ==========
const notifyBtn = document.getElementById('notify-btn');

if (notifyBtn) {
    notifyBtn.addEventListener('click', () => {
        if (!('Notification' in window)) {
            showStatus('Browser tidak mendukung notifikasi', 'error');
            return;
        }

        if (Notification.permission === 'granted') {
            sendNotification();
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    sendNotification();
                } else {
                    showStatus('Izin notifikasi ditolak', 'error');
                }
            });
        } else {
            showStatus('Notifikasi sudah ditolak sebelumnya', 'error');
        }
    });
}

function sendNotification() {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
            type: 'SHOW_NOTIFICATION',
            title: 'Halo dari PWA! 🎉',
            options: {
                body: 'Aplikasi ini dapat diakses secara offline dan dapat diinstal di perangkat Anda.',
                icon: 'images/icons/icon-192x192.svg',
                badge: 'images/icons/icon-192x192.svg',
                tag: 'pwa-notification',
                requireInteraction: false
            }
        });
        showStatus('Notifikasi dikirim!');
    } else {
        new Notification('Halo dari PWA! 🎉', {
            body: 'Aplikasi ini dapat diakses secara offline dan dapat diinstal di perangkat Anda.',
            icon: 'images/icons/icon-192x192.svg'
        });
        showStatus('Notifikasi dikirim!');
    }
}

// ========== INSTALL BUTTON ==========
let deferredPrompt;
const installBtn = document.getElementById('install-btn');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) {
        installBtn.style.display = 'block';
    }
});

if (installBtn) {
    installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) {
            showStatus('Aplikasi sudah terinstal', 'info');
            return;
        }

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`Pilihan pengguna: ${outcome}`);
        deferredPrompt = null;
        installBtn.style.display = 'none';
    });
}

window.addEventListener('appinstalled', () => {
    console.log('✅ PWA berhasil diinstal');
    showStatus('Aplikasi berhasil diinstal!');
    deferredPrompt = null;
});

// ========== ONLINE/OFFLINE STATUS ==========
window.addEventListener('online', () => {
    console.log('✅ Kembali online');
    showStatus('Kembali terhubung ke internet', 'success');
});

window.addEventListener('offline', () => {
    console.log('❌ Offline');
    showStatus('Offline - gunakan cache yang tersedia', 'warning');
});

// Cek status awal
if (!navigator.onLine) {
    showStatus('Anda sedang offline', 'warning');
}
