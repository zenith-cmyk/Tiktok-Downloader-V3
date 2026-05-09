// Konfigurasi - GANTI INI DENGAN URL BACKEND LO
const API_BASE_URL = 'https://www.tikwm.com'; // Ganti dengan URL backend lo

// DOM Elements
const downloadForm = document.getElementById('downloadForm');
const urlInput = document.getElementById('urlInput');
const submitBtn = document.getElementById('submitBtn');
const resultDiv = document.getElementById('result');
const errorDiv = document.getElementById('error');
const errorMessage = document.getElementById('errorMessage');
const loadingDiv = document.getElementById('loading');
const videoPreview = document.getElementById('videoPreview');
const thumbnailPreview = document.getElementById('thumbnailPreview');
const playOverlay = document.getElementById('playOverlay');
const authorName = document.getElementById('authorName');
const likeCount = document.getElementById('likeCount');
const downloadBtn = document.getElementById('downloadBtn');
const downloadAudioBtn = document.getElementById('downloadAudioBtn');

let videoData = null;

// Generate random filename biar ga bentrok
function generateRandomFilename(extension) {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 10);
    const randomNum = Math.floor(Math.random() * 10000);
    return `tiktok_${timestamp}_${randomString}_${randomNum}.${extension}`;
}

// Validation TikTok URL
function isValidTikTokUrl(url) {
    const tiktokRegex = /^https?:\/\/(www\.)?(tiktok\.com|vt\.tiktok\.com)\/.+/;
    return tiktokRegex.test(url);
}

// Show/Hide functions
function showLoading() {
    loadingDiv.classList.remove('hidden');
    resultDiv.classList.add('hidden');
    errorDiv.classList.add('hidden');
}

function showResult(data) {
    loadingDiv.classList.add('hidden');
    errorDiv.classList.add('hidden');
    resultDiv.classList.remove('hidden');
    videoData = data;
}

function showError(message) {
    loadingDiv.classList.add('hidden');
    resultDiv.classList.add('hidden');
    errorDiv.classList.remove('hidden');
    errorMessage.textContent = message;
}

function hideAll() {
    loadingDiv.classList.add('hidden');
    resultDiv.classList.add('hidden');
    errorDiv.classList.add('hidden');
}

// Update UI with video data
function updateVideoUI(data) {
    // Set thumbnail
    if (data.thumbnail) {
        thumbnailPreview.src = data.thumbnail;
        thumbnailPreview.style.display = 'block';
    }

    // Set video source
    if (data.videoUrl) {
        videoPreview.src = data.videoUrl;
    }

    // Video info
    if (data.author) {
        authorName.textContent = data.author;
    } else {
        authorName.parentElement.style.display = 'none';
    }

    if (data.likes) {
        likeCount.textContent = formatNumber(data.likes);
    } else {
        likeCount.parentElement.style.display = 'none';
    }
}

// Format number
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// Handle form submit
downloadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const url = urlInput.value.trim();
    
    // Reset
    hideAll();
    
    // Validation
    if (!url) {
        showError('Mohon masukkan link video TikTok');
        return;
    }
    
    if (!isValidTikTokUrl(url)) {
        showError('Link TikTok tidak valid!');
        return;
    }
    
    // Show loading
    showLoading();
    submitBtn.disabled = true;
    
    try {
        // ============================================
        // BAGIAN INI YANG HARUS DISESUAIKAN DENGAN BACKEND LO
        // ============================================
    // 1. Fetch dari TikWM API (GET request)
    const response = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`);
    
    // 2. Parse JSON response
    const res = await response.json();
    
    // 3. Validasi response
    if (res.code !== 0) {
        throw new Error(res.msg || 'Gagal download video');
    }
    
    // 4. Mapping data buat UI
    const videoInfo = {
        videoUrl: res.data.play,
        audioUrl: res.data.music,
        thumbnail: res.data.cover,
        author: res.data.author?.nickname || '@unknown',
        likes: null
    };
    
    // 5. Update UI
    updateVideoUI(videoInfo);
    showResult(videoInfo);
    
} catch (error) {
    showError(error.message || 'Gagal memproses video');
}
        
        const videoInfo = data.data;
        
        // Update UI
        updateVideoUI(videoInfo);
        showResult(videoInfo);
        
    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'Terjadi kesalahan. Coba lagi nanti.');
    } finally {
        submitBtn.disabled = false;
    }
});

// Play video on thumbnail click
playOverlay.addEventListener('click', () => {
    if (videoPreview.src) {
        videoPreview.classList.add('active');
        playOverlay.style.display = 'none';
        videoPreview.play().catch(e => console.log('Autoplay blocked'));
    }
});

videoPreview.addEventListener('pause', () => {
    if (videoPreview.currentTime === 0 || videoPreview.ended) {
        videoPreview.classList.remove('active');
        playOverlay.style.display = 'block';
    }
});

videoPreview.addEventListener('click', () => {
    if (videoPreview.paused) {
        videoPreview.play();
        playOverlay.style.display = 'none';
    } else {
        videoPreview.pause();
        playOverlay.style.display = 'block';
        videoPreview.classList.remove('active');
    }
});

// Download buttons dengan random filename
downloadBtn.addEventListener('click', () => {
    if (!videoData || !videoData.videoUrl) {
        showError('URL video tidak tersedia');
        return;
    }
    
    const filename = generateRandomFilename('mp4');
    downloadFile(videoData.videoUrl, filename);
});

downloadAudioBtn.addEventListener('click', () => {
    if (!videoData || !videoData.audioUrl) {
        showError('URL audio tidak tersedia');
        return;
    }
    
    const filename = generateRandomFilename('mp3');
    downloadFile(videoData.audioUrl, filename);
});

// Helper function to download file
async function downloadFile(url, filename) {
    try {
        // Cara 1: Fetch dulu, convert ke blob, baru download
        // Ini lebih reliable dan support semua browser
        const response = await fetch(url);
        const blob = await response.blob();
        
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // Cleanup blob URL setelah beberapa detik
        setTimeout(() => {
            window.URL.revokeObjectURL(blobUrl);
        }, 3000);
        
    } catch (error) {
        console.error('Download error:', error);
        
        // Cara 2: Fallback kalo fetch gagal (CORS issue)
        // Langsung redirect ke URL
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}

// Auto paste from clipboard kalo ada
window.addEventListener('load', async () => {
    try {
        const text = await navigator.clipboard.readText();
        if (isValidTikTokUrl(text)) {
            urlInput.value = text;
            urlInput.focus();
        }
    } catch (err) {
        // Clipboard access denied atau kosong
    }
});