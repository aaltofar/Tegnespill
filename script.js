let drawingSubject = '';
let timerInterval = null;
let timeRemaining = 180;
let timerDuration = 3;
let capturedPhotos = [];
let videoStream = null;
let db = null;

const startScreen = document.getElementById('startScreen');
const drawingScreen = document.getElementById('drawingScreen');
const captureScreen = document.getElementById('captureScreen');
const galleryScreen = document.getElementById('galleryScreen');

const drawingSubjectInput = document.getElementById('drawingSubject');
const timerValue = document.getElementById('timerValue');
const decreaseTimer = document.getElementById('decreaseTimer');
const increaseTimer = document.getElementById('increaseTimer');
const startBtn = document.getElementById('startBtn');
const subjectDisplay = document.getElementById('subjectDisplay');
const timerDisplay = document.getElementById('timer');
const skipTimerBtn = document.getElementById('skipTimerBtn');

const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const captureBtn = document.getElementById('captureBtn');
const finishBtn = document.getElementById('finishBtn');
const photoCounter = document.getElementById('photoCounter');

const gallery = document.getElementById('gallery');
const gallerySubject = document.getElementById('gallerySubject');
const downloadBtn = document.getElementById('downloadBtn');
const newGameBtn = document.getElementById('newGameBtn');

const historyScreen = document.getElementById('historyScreen');
const historyContainer = document.getElementById('historyContainer');

const tabNew = document.getElementById('tabNew');
const tabHistory = document.getElementById('tabHistory');

function showScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

decreaseTimer.addEventListener('click', () => {
    let current = parseInt(timerValue.textContent);
    if (current > 1) {
        timerValue.textContent = current - 1;
    }
});

increaseTimer.addEventListener('click', () => {
    let current = parseInt(timerValue.textContent);
    if (current < 60) {
        timerValue.textContent = current + 1;
    }
});

startBtn.addEventListener('click', () => {
    const subject = drawingSubjectInput.value.trim();
    if (!subject) {
        drawingSubjectInput.focus();
        return;
    }

    const minutes = parseInt(timerValue.textContent) || 3;
    timeRemaining = minutes * 60;
    timerDuration = minutes;

    drawingSubject = subject;
    subjectDisplay.textContent = drawingSubject;
    showScreen(drawingScreen);
    startTimer();
});

drawingSubjectInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        startBtn.click();
    }
});

function startTimer() {
    timerDisplay.textContent = formatTime(timeRemaining);
    timerDisplay.classList.remove('warning');

    timerInterval = setInterval(() => {
        timeRemaining--;
        timerDisplay.textContent = formatTime(timeRemaining);

        if (timeRemaining <= 30) {
            timerDisplay.classList.add('warning');
        }

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            endDrawing();
        }
    }, 1000);
}

skipTimerBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    endDrawing();
});

async function endDrawing() {
    showScreen(captureScreen);
    await startCamera();
}

async function startCamera() {
    try {
        videoStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
            audio: false
        });
        video.srcObject = videoStream;
    } catch (err) {
        alert('Kan ikke få tilgang til kameraet. Sjekk at du har gitt kameratillatelse.');
        console.error('Camera error:', err);
    }
}

function stopCamera() {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
}

captureBtn.addEventListener('click', () => {
    if (capturedPhotos.length >= 2 && captureBtn.textContent === 'Ta bilde på nytt') {
        capturedPhotos.pop();
        photoCounter.textContent = `${capturedPhotos.length}/2 bilder tatt`;
        captureBtn.textContent = 'Ta bilde';
        finishBtn.style.display = 'none';
        return;
    }

    if (!video.videoWidth || !video.videoHeight) {
        alert('Kameraet laster fortsatt. Vent litt og prøv igjen.');
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL('image/jpeg', 0.9);
    capturedPhotos.push(imageData);

    photoCounter.textContent = `${capturedPhotos.length}/2 bilder tatt`;

    if (capturedPhotos.length >= 2) {
        finishBtn.style.display = 'block';
        captureBtn.textContent = 'Ta bilde på nytt';
    }

    canvas.style.display = 'block';
    setTimeout(() => {
        canvas.style.display = 'none';
    }, 100);
});

finishBtn.addEventListener('click', async () => {
    stopCamera();
    await saveDrawing();
    displayGallery();
    showScreen(galleryScreen);
});

function displayGallery() {
    gallerySubject.textContent = `"${drawingSubject}" (${timerDuration} min)`;
    gallery.innerHTML = '';

    capturedPhotos.forEach((photo, index) => {
        const item = document.createElement('div');
        item.className = 'gallery-item';

        const img = document.createElement('img');
        img.src = photo;

        const label = document.createElement('div');
        label.className = 'gallery-item-label';
        label.textContent = `Tegning ${index + 1}`;

        item.appendChild(img);
        item.appendChild(label);
        gallery.appendChild(item);
    });
}

downloadBtn.addEventListener('click', () => {
    capturedPhotos.forEach((photo, index) => {
        const link = document.createElement('a');
        link.href = photo;
        link.download = `${drawingSubject.replace(/\s+/g, '_')}_drawing_${index + 1}.jpg`;
        link.click();
    });
});

newGameBtn.addEventListener('click', () => {
    drawingSubject = '';
    capturedPhotos = [];
    drawingSubjectInput.value = '';
    photoCounter.textContent = '0/2 bilder tatt';
    captureBtn.textContent = 'Ta bilde';
    finishBtn.style.display = 'none';

    stopCamera();

    tabNew.classList.add('active');
    tabHistory.classList.remove('active');

    showScreen(startScreen);
    drawingSubjectInput.focus();
});

function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('TegnespillDB', 1);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('drawings')) {
                const objectStore = db.createObjectStore('drawings', { keyPath: 'id', autoIncrement: true });
                objectStore.createIndex('timestamp', 'timestamp', { unique: false });
            }
        };
    });
}

async function saveDrawing() {
    if (!db || capturedPhotos.length === 0) return;

    const drawing = {
        subject: drawingSubject,
        photos: capturedPhotos,
        duration: timerDuration,
        timestamp: Date.now()
    };

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['drawings'], 'readwrite');
        const objectStore = transaction.objectStore('drawings');
        const request = objectStore.add(drawing);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function getAllDrawings() {
    if (!db) return [];

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['drawings'], 'readonly');
        const objectStore = transaction.objectStore('drawings');
        const request = objectStore.getAll();

        request.onsuccess = () => {
            const drawings = request.result;
            drawings.sort((a, b) => b.timestamp - a.timestamp);
            resolve(drawings);
        };
        request.onerror = () => reject(request.error);
    });
}

async function deleteDrawing(id) {
    if (!db) return;

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['drawings'], 'readwrite');
        const objectStore = transaction.objectStore('drawings');
        const request = objectStore.delete(id);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

window.addEventListener('load', async () => {
    await initDB();
    drawingSubjectInput.focus();
});

tabNew.addEventListener('click', () => {
    tabNew.classList.add('active');
    tabHistory.classList.remove('active');
    showScreen(startScreen);
});

tabHistory.addEventListener('click', async () => {
    tabHistory.classList.add('active');
    tabNew.classList.remove('active');
    await displayHistory();
    showScreen(historyScreen);
});

async function displayHistory() {
    const drawings = await getAllDrawings();
    historyContainer.innerHTML = '';

    if (drawings.length === 0) {
        historyContainer.innerHTML = '<p class="instruction">Ingen tegninger ennå!</p>';
        return;
    }

    drawings.forEach((drawing) => {
        const section = document.createElement('div');
        section.className = 'history-section';

        const header = document.createElement('div');
        header.className = 'history-header';

        const title = document.createElement('h3');
        const duration = drawing.duration || 3;
        title.textContent = `${drawing.subject} (${duration} min)`;

        const date = document.createElement('span');
        date.className = 'history-date';
        const dateObj = new Date(drawing.timestamp);
        date.textContent = dateObj.toLocaleDateString('nb-NO', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = 'Slett';
        deleteBtn.onclick = async () => {
            if (confirm('Er du sikker på at du vil slette denne tegningen?')) {
                await deleteDrawing(drawing.id);
                await displayHistory();
            }
        };

        header.appendChild(title);
        header.appendChild(date);
        header.appendChild(deleteBtn);

        const galleryDiv = document.createElement('div');
        galleryDiv.className = 'gallery';

        drawing.photos.forEach((photo, index) => {
            const item = document.createElement('div');
            item.className = 'gallery-item';

            const img = document.createElement('img');
            img.src = photo;

            const label = document.createElement('div');
            label.className = 'gallery-item-label';
            label.textContent = `Tegning ${index + 1}`;

            item.appendChild(img);
            item.appendChild(label);
            galleryDiv.appendChild(item);
        });

        section.appendChild(header);
        section.appendChild(galleryDiv);
        historyContainer.appendChild(section);
    });
}
