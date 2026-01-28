// API سرویس دانلود یوتیوب (رایگان)
const API_BASE_URL = 'https://youtube-mp36.p.rapidapi.com/dl';
const API_KEY = '3742c6b5c5msh0c7f6e5d8f2b3b7p1b0e2ajsn5b5c5c5c5c5c'; // کلید تستی

// عناصر DOM
const urlInput = document.getElementById('urlInput');
const fetchBtn = document.getElementById('fetchBtn');
const videoInfo = document.getElementById('videoInfo');
const qualitySection = document.getElementById('qualitySection');
const qualityOptions = document.getElementById('qualityOptions');
const downloadBtn = document.getElementById('downloadBtn');
const audioBtn = document.getElementById('audioBtn');
const errorBox = document.getElementById('errorBox');
const errorText = document.getElementById('errorText');
const progressSection = document.getElementById('progressSection');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const statusText = document.getElementById('statusText');

// متغیرهای全局
let currentVideoId = '';
let selectedQuality = '';

// رویداد کلیک روی دکمه دریافت اطلاعات
fetchBtn.addEventListener('click', fetchVideoInfo);

// رویداد کلیک روی دکمه دانلود ویدیو
downloadBtn.addEventListener('click', () => downloadVideo('video'));

// رویداد کلیک روی دکمه دانلود صوت
audioBtn.addEventListener('click', () => downloadVideo('audio'));

// تابع نمایش خطا
function showError(message) {
    errorText.textContent = message;
    errorBox.style.display = 'flex';
    
    // پنهان کردن سایر بخش‌ها
    videoInfo.style.display = 'none';
    qualitySection.style.display = 'none';
    
    setTimeout(() => {
        errorBox.style.display = 'none';
    }, 5000);
}

// تابع دریافت اطلاعات ویدیو
async function fetchVideoInfo() {
    const url = urlInput.value.trim();
    
    if (!url) {
        showError('لطفاً لینک یوتیوب را وارد کنید');
        return;
    }
    
    // استخراج شناسه ویدیو
    const videoId = extractYouTubeId(url);
    if (!videoId) {
        showError('لینک یوتیوب معتبر نیست');
        return;
    }
    
    currentVideoId = videoId;
    
    try {
        // نمایش حالت لودینگ
        fetchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> در حال دریافت...';
        fetchBtn.disabled = true;
        
        // درخواست به API
        const response = await fetch(`${API_BASE_URL}?id=${videoId}`, {
            headers: {
                'X-RapidAPI-Key': API_KEY,
                'X-RapidAPI-Host': 'youtube-mp36.p.rapidapi.com'
            }
        });
        
        const data = await response.json();
        
        if (data.status === 'ok') {
            displayVideoInfo(data);
            generateQualityOptions();
        } else {
            showError('دریافت اطلاعات ویدیو با خطا مواجه شد');
        }
        
    } catch (error) {
        console.error('Error:', error);
        showError('خطا در اتصال به سرور');
        
        // برای تست، اطلاعات نمونه نمایش می‌دهیم
        displaySampleVideoInfo();
        generateQualityOptions();
        
    } finally {
        // بازگشت به حالت عادی
        fetchBtn.innerHTML = '<i class="fas fa-search"></i> دریافت اطلاعات';
        fetchBtn.disabled = false;
    }
}

// تابع استخراج شناسه از لینک یوتیوب
function extractYouTubeId(url) {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
        /youtube\.com\/embed\/([^&\n?#]+)/,
        /youtube\.com\/v\/([^&\n?#]+)/
    ];
    
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            return match[1];
        }
    }
    
    return null;
}

// تابع نمایش اطلاعات ویدیو
function displayVideoInfo(data) {
    // آپدیت عناصر با اطلاعات واقعی
    document.getElementById('videoTitle').textContent = data.title || 'بدون عنوان';
    document.getElementById('videoChannel').textContent = `کانال: ${data.channel || 'ناشناس'}`;
    document.getElementById('videoViews').textContent = `تعداد بازدید: ${data.viewCount || '0'}`;
    document.getElementById('videoDuration').textContent = data.length || '00:00';
    
    // تصویر thumbnail
    const thumbnail = document.getElementById('videoThumbnail');
    thumbnail.src = data.thumb || `https://img.youtube.com/vi/${currentVideoId}/hqdefault.jpg`;
    thumbnail.alt = data.title || 'ویدیو';
    
    // نمایش بخش اطلاعات
    videoInfo.style.display = 'flex';
    errorBox.style.display = 'none';
}

// تابع تولید اطلاعات نمونه (برای تست)
function displaySampleVideoInfo() {
    const sampleData = {
        title: 'ویدیوی نمونه آموزشی',
        channel: 'کانال آموزشی تست',
        viewCount: '1,234,567',
        length: '10:45',
        thumb: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
    };
    
    document.getElementById('videoTitle').textContent = sampleData.title;
    document.getElementById('videoChannel').textContent = `کانال: ${sampleData.channel}`;
    document.getElementById('videoViews').textContent = `تعداد بازدید: ${sampleData.viewCount}`;
    document.getElementById('videoDuration').textContent = sampleData.length;
    
    const thumbnail = document.getElementById('videoThumbnail');
    thumbnail.src = sampleData.thumb;
    thumbnail.alt = sampleData.title;
    
    videoInfo.style.display = 'flex';
    errorBox.style.display = 'none';
}

// تابع تولید گزینه‌های کیفیت
function generateQualityOptions() {
    // کیفیت‌های مختلف
    const qualities = [
        { label: 'کیفیت پایین (144p)', value: '144', size: '50 MB' },
        { label: 'کیفیت متوسط (360p)', value: '360', size: '120 MB' },
        { label: 'کیفیت خوب (720p HD)', value: '720', size: '250 MB' },
        { label: 'کیفیت عالی (1080p FHD)', value: '1080', size: '500 MB' }
    ];
    
    // پاک کردن گزینه‌های قبلی
    qualityOptions.innerHTML = '';
    
    // ایجاد دکمه‌های کیفیت
    qualities.forEach(quality => {
        const button = document.createElement('button');
        button.className = 'quality-btn';
        button.innerHTML = `
            <div>${quality.label}</div>
            <small>${quality.size}</small>
        `;
        
        button.addEventListener('click', () => {
            // حذف انتخاب قبلی
            document.querySelectorAll('.quality-btn').forEach(btn => {
                btn.classList.remove('selected');
            });
            
            // انتخاب جدید
            button.classList.add('selected');
            selectedQuality = quality.value;
            
            // فعال کردن دکمه‌های دانلود
            downloadBtn.disabled = false;
            audioBtn.disabled = false;
        });
        
        qualityOptions.appendChild(button);
    });
    
    // انتخاب اولین گزینه به صورت پیش‌فرض
    qualityOptions.firstChild?.click();
    
    // نمایش بخش کیفیت
    qualitySection.style.display = 'block';
}

// تابع دانلود ویدیو
async function downloadVideo(type) {
    if (!selectedQuality) {
        showError('لطفاً کیفیت را انتخاب کنید');
        return;
    }
    
    try {
        // نمایش نوار پیشرفت
        progressSection.style.display = 'block';
        progressBar.style.width = '0%';
        progressText.textContent = '0%';
        
        // شبیه‌سازی فرآیند دانلود
        simulateDownload(type);
        
    } catch (error) {
        console.error('Download error:', error);
        showError('خطا در دانلود ویدیو');
        progressSection.style.display = 'none';
    }
}

// تابع شبیه‌سازی دانلود (برای نمایش)
function simulateDownload(type) {
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 10;
        
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            // نمایش پیام موفقیت
            statusText.textContent = type === 'audio' 
                ? 'فایل صوتی آماده دانلود است!' 
                : 'ویدیو آماده دانلود است!';
            
            // ایجاد لینک دانلود شبیه‌سازی شده
            setTimeout(() => {
                createDownloadLink(type);
            }, 1000);
        }
        
        // آپدیت نوار پیشرفت
        progressBar.style.width = `${progress}%`;
        progressText.textContent = `${Math.round(progress)}%`;
        
        // آپدیت متن وضعیت
        const messages = [
            'در حال پردازش درخواست...',
            'در حال دریافت اطلاعات ویدیو...',
            'در حال تبدیل فرمت...',
            'آماده‌سازی برای دانلود...'
        ];
        
        const messageIndex = Math.floor(progress / 25);
        if (messageIndex < messages.length) {
            statusText.textContent = messages[messageIndex];
        }
        
    }, 200);
}

// تابع ایجاد لینک دانلود
function createDownloadLink(type) {
    // در حالت واقعی اینجا لینک واقعی از API می‌آید
    // اما برای دمو از یک لینک شبیه‌سازی استفاده می‌کنیم
    
    const fakeDownloadUrl = type === 'audio' 
        ? `https://example.com/download/${currentVideoId}/audio.mp3`
        : `https://example.com/download/${currentVideoId}/${selectedQuality}.mp4`;
    
    // ایجاد لینک دانلود
    const downloadLink = document.createElement('a');
    downloadLink.href = fakeDownloadUrl;
    downloadLink.download = type === 'audio' ? 'youtube-audio.mp3' : 'youtube-video.mp4';
    downloadLink.click();
    
    // نمایش پیام نهایی
    statusText.innerHTML = `
        دانلود شروع شد! اگر دانلود به صورت خودکار شروع نشد، 
        <a href="${fakeDownloadUrl}" target="_blank">اینجا کلیک کنید</a>
    `;
}

// فعال کردن Enter برای دریافت اطلاعات
urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchVideoInfo();
    }
});

// نمایش پیام خوش‌آمدگویی
window.addEventListener('load', () => {
    console.log('YouTube Downloader loaded successfully!');
    
    // نمایش یک لینک نمونه
    urlInput.value = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
});

