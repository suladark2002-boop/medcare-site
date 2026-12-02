const DOCTORS = [
  { n: 'Асқар Нұрлан', s: 'Терапевт', e: '12 жыл тәжірибе' },
  { n: 'Әлия Серікқызы', s: 'Кардиолог', e: '9 жыл тәжірибе' },
  { n: 'Ерлан Бекұлы', s: 'Невролог', e: '15 жыл тәжірибе' },
  { n: 'Гүлмира Азатқызы', s: 'Педиатр', e: '7 жыл тәжірибе' }
];

const store = {
  get: (k) => JSON.parse(localStorage.getItem('medcare_' + k) || '[]'),
  set: (k, v) => localStorage.setItem('medcare_' + k, JSON.stringify(v))
};

let apiAvailable = location.protocol === 'file:' ? false : null;

async function detectApi() {
  if (apiAvailable === null) {
    try {
      const response = await fetch('api.php?resource=health');
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.toLowerCase().includes('application/json')) {
        apiAvailable = false;
      } else {
        const rows = await response.json();
        apiAvailable = Array.isArray(rows);
      }
    } catch (error) {
      apiAvailable = false;
    }
  }
  const status = document.getElementById('storageMode');
  if (status) {
    status.textContent = apiAvailable
      ? 'Деректер Docker-дегі MySQL базасында сақталады.'
      : 'Демо режимі: деректер тек осы браузерде сақталады.';
  }
  return apiAvailable;
}

async function loadRows(key) {
  if (!(await detectApi())) return store.get(key);
  const response = await fetch('api.php?resource=' + encodeURIComponent(key));
  if (!response.ok) throw new Error('Деректерді жүктеу қатесі: ' + response.status);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('Серверден келген дерек пішімі дұрыс емес');
  return rows;
}

async function saveRows(key, rows) {
  if (!(await detectApi())) {
    store.set(key, rows);
    return;
  }
  const response = await fetch('api.php?resource=' + encodeURIComponent(key), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(rows)
  });
  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.error || 'Деректерді сақтау қатесі');
  }
}

const storageNotice = document.getElementById('storageMode');
if (storageNotice) {
  detectApi().catch((error) => {
    storageNotice.textContent = 'Серверге қосылмады: ' + error.message;
  });
}

function esc(t) {
  const d = document.createElement('div');
  d.textContent = String(t);
  return d.innerHTML;
}

function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

// ---- Анимациялар ----
const io = new IntersectionObserver((items) => {
  items.forEach((i) => { if (i.isIntersecting) i.target.classList.add('in'); });
}, { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Жеке кабинет
const accountSection = document.getElementById('account');
if (accountSection) {
  const renderAccount = async () => {
    try {
      const appointments = await loadRows('appointments');
      const appointmentTotal = document.getElementById('appointmentTotal');
      if (appointmentTotal) appointmentTotal.textContent = appointments.length;

      const future = appointments
        .filter((item) => item.visit_at && new Date(item.visit_at) >= new Date())
        .sort((a, b) => new Date(a.visit_at) - new Date(b.visit_at))[0];
      if (future) {
        document.getElementById('nextAppointment').textContent = future.doctor;
        document.getElementById('nextAppointmentMeta').textContent =
          future.visit_at.replace('T', ' ') + ' · ' + future.name;
      }
    } catch (error) {
      // Демо деректерде кабинет HTML құрылымын сақтайды
    }

    try {
      const healthRows = await loadRows('health');
      if (healthRows.length) {
        const latest = healthRows[0];
        document.getElementById('latestHealth').textContent =
          latest.systolic + '/' + latest.diastolic + ' · ' + latest.pulse + ' соққы/мин';
        document.getElementById('latestHealthMeta').textContent =
          latest.date + ' · Салмақ: ' + latest.weight + ' кг';
      }
    } catch (error) {
      // Демо деректерде кабинет HTML құрылымын сақтайды
    }
  };
  renderAccount();
}

document.querySelectorAll('[data-count]').forEach((el) => {
  const end = Number(el.dataset.count);
  let cur = 0;
  const step = Math.max(1, Math.round(end / 60));
  const t = setInterval(() => {
    cur = Math.min(end, cur + step);
    el.textContent = cur;
    if (cur >= end) clearInterval(t);
  }, 20);
});

// Бейне оқу орталығы
const videoModal = document.getElementById('videoModal');
if (videoModal) {
  const lessonVideo = document.getElementById('lessonVideo');
  const videoModalTitle = document.getElementById('videoModalTitle');

  const closeVideo = () => {
    videoModal.classList.remove('open');
    videoModal.setAttribute('aria-hidden', 'true');
    lessonVideo.removeAttribute('src');
  };

  document.querySelectorAll('.lesson-card').forEach((card) => {
    card.querySelector('.lesson-play').addEventListener('click', () => {
      videoModalTitle.textContent = card.dataset.title;
      lessonVideo.src = 'https://www.youtube-nocookie.com/embed/' + card.dataset.video + '?autoplay=1&rel=0';
      videoModal.classList.add('open');
      videoModal.setAttribute('aria-hidden', 'false');
    });
  });

  document.getElementById('closeVideo').addEventListener('click', closeVideo);
  document.querySelectorAll('[data-close-video]').forEach((el) => el.addEventListener('click', closeVideo));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && videoModal.classList.contains('open')) closeVideo();
  });
}

// Қабылдау саны тек нақты жазылу оқиғаларымен өзгереді
const appointmentCount = document.getElementById('appointmentCount');
if (appointmentCount) {
  const baseCount = Number(appointmentCount.dataset.liveAppointments) || 128;
  const countKey = 'medcare_liveAppointmentCount';
  let liveCount = Number(localStorage.getItem(countKey));
  if (!Number.isFinite(liveCount) || liveCount < baseCount || liveCount > baseCount + 1000) liveCount = baseCount;

  const saveLiveCount = () => {
    localStorage.setItem(countKey, String(liveCount));
  };

  const animateCountTo = (end) => {
    const start = Number(appointmentCount.textContent.replace(/\D/g, '')) || liveCount;
    const duration = 700;
    const startedAt = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(start + (end - start) * eased);
      appointmentCount.textContent = value.toLocaleString('kk-KZ');
      if (progress < 1) requestAnimationFrame(tick);
    };
    appointmentCount.classList.add('count-bump');
    setTimeout(() => appointmentCount.classList.remove('count-bump'), 700);
    requestAnimationFrame(tick);
  };

  animateCountTo(liveCount);
  saveLiveCount();

  setInterval(() => {
    liveCount += 1;
    saveLiveCount();
    animateCountTo(liveCount);
  }, 60000);

  window.addEventListener('appointment-added', () => {
    liveCount += 1;
    saveLiveCount();
    animateCountTo(liveCount);
  });

  window.addEventListener('appointment-deleted', () => {
    liveCount = Math.max(baseCount, liveCount - 1);
    saveLiveCount();
    animateCountTo(liveCount);
  });
}

// BioScan тексеру панелі
const scanButton = document.getElementById('scanButton');
if (scanButton) {
  const scanPanel = document.querySelector('.medical-scan');
  const scanStatus = document.getElementById('scanStatus');
  const scanPulse = document.getElementById('scanPulse');
  const scanPressure = document.getElementById('scanPressure');
  const scanProgress = document.querySelector('.scan-progress');
  const scanProgressFill = document.getElementById('scanProgress');
  const scanButtonLabel = scanButton.querySelector('span');

  const setScanProgress = (value) => {
    if (!scanProgress || !scanProgressFill) return;
    scanProgress.setAttribute('aria-valuenow', String(value));
    scanProgressFill.style.width = value + '%';
  };

  const renderScan = async () => {
    try {
      const rows = await loadRows('health');
      if (!rows.length) {
        scanPulse.textContent = '—';
        scanPressure.textContent = '—';
        scanStatus.textContent = 'Көрсетуге сақталған өлшем жоқ';
        return false;
      }
      const current = rows[0];
      scanPulse.textContent = current.pulse ?? '—';
      scanPressure.textContent = current.systolic && current.diastolic
        ? current.systolic + '/' + current.diastolic
        : '—';
      scanStatus.textContent = current.date ? 'Соңғы жазба: ' + current.date : 'Сақталған өлшем табылды';
      return true;
    } catch (error) {
      scanPulse.textContent = '—';
      scanPressure.textContent = '—';
      scanStatus.textContent = 'Сақталған деректерге қосылмады';
      return false;
    }
  };

  document.querySelectorAll('.scan-point').forEach((point) => {
    point.addEventListener('click', () => {
      document.querySelectorAll('.scan-point').forEach((item) => {
        item.setAttribute('aria-pressed', 'false');
      });
      point.setAttribute('aria-pressed', 'true');
      const title = document.getElementById('scanRegionTitle');
      const description = document.getElementById('scanRegionDescription');
      if (title) title.textContent = point.dataset.region;
      if (description) description.textContent = point.dataset.info || '';
    });
  });

  scanButton.addEventListener('click', async () => {
    if (scanPanel.classList.contains('scanning')) return;
    scanPanel.classList.add('scanning');
    scanPanel.setAttribute('aria-busy', 'true');
    scanButton.disabled = true;
    scanButtonLabel.textContent = 'Демо орындалып жатыр…';
    setScanProgress(0);
    scanStatus.textContent = 'Сақталған көрсеткіштер жаңартылуда…';
    const hasSavedMetrics = await renderScan();

    const stages = [
      'Пульс дерегі жаңартылуда…',
      'Қысым дерегі жаңартылуда…',
      'Демо көрінісі дайындалуда…'
    ];
    for (let i = 0; i < stages.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 650));
      scanStatus.textContent = stages[i];
      setScanProgress(Math.round(((i + 1) / stages.length) * 100));
    }

    scanStatus.textContent = hasSavedMetrics
      ? 'Сақталған өлшем көрсетілді · демо режимі'
      : 'Өлшем жоқ · алдымен денсаулық дерегін енгізіңіз';
    scanButton.disabled = false;
    scanButtonLabel.textContent = 'Қайталап көру';
    scanPanel.classList.remove('scanning');
    scanPanel.removeAttribute('aria-busy');
    toast('BioScan демо аяқталды');
  });

  // Камера тек пайдаланушы батырманы басқанда сұралады; фото серверге жіберілмейді.
  const camera = document.getElementById('scanCamera');
  const cameraPreview = document.getElementById('cameraPreview');
  const photoPreview = document.getElementById('scanPhotoPreview');
  const photoCanvas = document.getElementById('scanPhotoCanvas');
  const cameraPlaceholder = document.getElementById('cameraPlaceholder');
  const startCamera = document.getElementById('startCamera');
  const capturePhoto = document.getElementById('capturePhoto');
  const stopCamera = document.getElementById('stopCamera');
  const cameraStatus = document.getElementById('cameraStatus');
  const cameraResult = document.getElementById('cameraResult');
  let cameraStream = null;
  let photoScanTimer = null;

  const releaseCamera = () => {
    if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    if (camera) {
      camera.pause();
      camera.srcObject = null;
      camera.hidden = true;
    }
    if (capturePhoto) capturePhoto.disabled = true;
    if (stopCamera) stopCamera.hidden = true;
    if (startCamera) startCamera.hidden = false;
  };

  if (startCamera && camera && capturePhoto && cameraStatus) {
    startCamera.addEventListener('click', async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        cameraStatus.textContent = window.isSecureContext
          ? 'Бұл браузер камераны ашуды қолдамайды.'
          : 'Камераны ашу үшін сайтты localhost немесе HTTPS арқылы іске қосыңыз.';
        return;
      }
      startCamera.disabled = true;
      cameraStatus.textContent = 'Камераға рұқсат күтілуде…';
      try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        camera.srcObject = cameraStream;
        camera.hidden = false;
        if (cameraPlaceholder) cameraPlaceholder.hidden = true;
        if (photoPreview) photoPreview.hidden = true;
        if (cameraResult) cameraResult.hidden = true;
        await camera.play();
        capturePhoto.disabled = false;
        if (stopCamera) stopCamera.hidden = false;
        startCamera.hidden = true;
        cameraStatus.textContent = 'Кадрға түсіп, «Фотоға түсіру» батырмасын басыңыз.';
      } catch (error) {
        releaseCamera();
        startCamera.disabled = false;
        if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
          cameraStatus.textContent = 'Камераға рұқсат берілмеді. Браузер рұқсатынан кейін қайта көріңіз.';
        } else if (error.name === 'NotFoundError') {
          cameraStatus.textContent = 'Құрылғыдан камера табылмады.';
        } else {
          cameraStatus.textContent = 'Камера ашылмады. Қолданылып тұрмағанын тексеріп, қайта көріңіз.';
        }
      }
    });

    capturePhoto.addEventListener('click', () => {
      if (!cameraStream || !camera.videoWidth) return;
      photoCanvas.width = camera.videoWidth;
      photoCanvas.height = camera.videoHeight;
      photoCanvas.getContext('2d').drawImage(camera, 0, 0, photoCanvas.width, photoCanvas.height);
      photoPreview.src = photoCanvas.toDataURL('image/jpeg', 0.9);
      photoPreview.hidden = false;
      if (cameraPlaceholder) cameraPlaceholder.hidden = true;
      if (cameraPreview) cameraPreview.classList.add('is-scanning');
      if (cameraResult) cameraResult.hidden = true;
      releaseCamera();
      startCamera.disabled = false;
      startCamera.textContent = 'Қайта түсіру';
      cameraStatus.textContent = 'Фото осы бетте дайындалды; сыртқа жіберілген жоқ.';
      window.clearTimeout(photoScanTimer);
      photoScanTimer = window.setTimeout(() => {
        if (cameraPreview) cameraPreview.classList.remove('is-scanning');
        if (cameraResult) cameraResult.hidden = false;
        cameraStatus.textContent = 'Көрнекі демо аяқталды.';
      }, 1500);
    });

    if (stopCamera) stopCamera.addEventListener('click', () => {
      releaseCamera();
      if (cameraPlaceholder) cameraPlaceholder.hidden = false;
      startCamera.disabled = false;
      cameraStatus.textContent = 'Камера жабылды.';
    });
    window.addEventListener('pagehide', releaseCamera);
  }

  renderScan();
}

// Басты беттегі пульс картасы соңғы сақталған өлшемді көрсетеді
const heroPulse = document.getElementById('heroPulse');
if (heroPulse) {
  const renderHeroPulse = async () => {
    try {
      const rows = await loadRows('health');
      const pulse = rows.length ? Number(rows[0].pulse) : 72;
      heroPulse.textContent = pulse;
      const status = document.getElementById('heroPulseStatus');
      if (status) {
        status.textContent = pulse >= 50 && pulse <= 100 ? 'Қалыпты' : 'Назар аударыңыз';
        status.classList.toggle('warn', pulse < 50 || pulse > 100);
        status.classList.toggle('good', pulse >= 50 && pulse <= 100);
      }
      const wave = document.querySelector('.pulse-line');
      if (wave) {
        const duration = Math.max(0.8, Math.min(1.8, 60 / Math.max(pulse, 40)));
        wave.style.animationDuration = duration + 's';
      }
    } catch (error) {
      // Демо мәні өзгеріссіз қалады
    }
  };
  renderHeroPulse();
}

// Wellness cards expand their information in place.
document.querySelectorAll('[data-orbit-toggle]').forEach((button) => {
  const detail = document.getElementById(button.getAttribute('aria-controls'));
  const hint = button.querySelector('[data-orbit-hint]');
  if (!detail) return;
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    detail.hidden = expanded;
    if (hint) hint.textContent = expanded ? 'Ақпарат үшін басыңыз' : 'Жасыру';
  });
});

// Күнтізбе
const calendarGrid = document.getElementById('calendarGrid');
if (calendarGrid) {
  const calendarTitle = document.getElementById('calendarTitle');
  const selectedDateText = document.getElementById('calendarSelectedDate');
  const selectedDateNote = document.getElementById('calendarSelectedNote');
  const calendarBookLink = document.getElementById('calendarBookLink');
  const monthNames = [
    'Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым',
    'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан'
  ];
  const weekNames = ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'];
  const isoDate = (date) => date.getFullYear() + '-' +
    String(date.getMonth() + 1).padStart(2, '0') + '-' +
    String(date.getDate()).padStart(2, '0');
  const today = new Date();
  let selectedCalendarDate = isoDate(today);
  let calendarDate = new Date(today.getFullYear(), today.getMonth(), 1);

  const updateSelection = (bookedCounts) => {
    if (!selectedDateText || !selectedDateNote || !calendarBookLink) return;
    const [year, month, day] = selectedCalendarDate.split('-').map(Number);
    const selectedDate = new Date(year, month - 1, day);
    const count = bookedCounts.get(selectedCalendarDate) || 0;
    selectedDateText.textContent = weekNames[selectedDate.getDay()] + ', ' +
      day + ' ' + monthNames[month - 1] + ' ' + year;
    selectedDateNote.textContent = count
      ? count + ' қабылдау белгіленген.'
      : selectedCalendarDate < isoDate(new Date())
        ? 'Бұл күн өтіп кетті.'
        : 'Әзірге бұл күнге жазылу жоқ.';
    calendarBookLink.href = 'appointment.html?date=' + encodeURIComponent(selectedCalendarDate);
    calendarBookLink.hidden = selectedCalendarDate < isoDate(new Date());
  };

  const renderCalendar = async () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    calendarTitle.textContent = monthNames[month] + ' ' + year;

    let appointments = [];
    try {
      appointments = await loadRows('appointments');
    } catch (error) {
      appointments = [];
    }
    const bookedCounts = new Map();
    appointments.forEach((item) => {
      const date = item.visit_at ? item.visit_at.slice(0, 10) : '';
      if (date) bookedCounts.set(date, (bookedCounts.get(date) || 0) + 1);
    });

    let html = weekNames.map((day) => '<span class="weekday">' + day + '</span>').join('');
    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const previousMonthDays = new Date(year, month, 0).getDate();

    for (let i = firstDay - 1; i >= 0; i--) {
      html += '<span class="day outside" aria-hidden="true">' + (previousMonthDays - i) + '</span>';
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const isToday = iso === isoDate(new Date());
      const isSelected = iso === selectedCalendarDate;
      const bookedCount = bookedCounts.get(iso) || 0;
      let classes = 'day';
      if (isToday) classes += ' today';
      if (isSelected) classes += ' selected';
      if (bookedCount) classes += ' booked';
      const spoken = day + ' ' + monthNames[month] + ' ' + year +
        (isToday ? ', бүгін' : '') +
        (bookedCount ? ', қабылдау саны ' + bookedCount : '');
      html += '<button class="' + classes + '" type="button" data-date="' + iso +
        '" aria-label="' + spoken + '" aria-pressed="' + isSelected + '">' + day + '</button>';
    }
    const usedCells = firstDay + daysInMonth;
    const remaining = (7 - (usedCells % 7)) % 7;
    for (let day = 1; day <= remaining; day++) {
      html += '<span class="day outside" aria-hidden="true">' + day + '</span>';
    }
    calendarGrid.innerHTML = html;
    updateSelection(bookedCounts);
  };

  calendarGrid.addEventListener('click', (event) => {
    const dayButton = event.target.closest('button[data-date]');
    if (!dayButton) return;
    selectedCalendarDate = dayButton.dataset.date;
    renderCalendar();
  });

  document.getElementById('calendarPrev').addEventListener('click', () => {
    calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
    selectedCalendarDate = isoDate(calendarDate);
    renderCalendar();
  });
  document.getElementById('calendarNext').addEventListener('click', () => {
    calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
    selectedCalendarDate = isoDate(calendarDate);
    renderCalendar();
  });
  renderCalendar();
}
// ---- Дәрігерлер ----
const docBox = document.getElementById('doctors');
if (docBox) {
  docBox.innerHTML = DOCTORS.map((d, i) =>
    '<button class="glass doc reveal" type="button" data-i="' + i + '" aria-pressed="false"><span class="ava">' + esc(d.n.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')) + '</span><h3>' +
    esc(d.n) + '</h3><p>' + esc(d.s) + '</p><small>' + esc(d.e) + '</small><span class="doc-hint">Мәліметін көру <i aria-hidden="true">↗</i></span></button>'
  ).join('');
  docBox.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  const doctorInput = document.getElementById('doctor');
  const doctorDetails = document.getElementById('doctorDetails');
  const doctorDetailInitials = document.getElementById('doctorDetailInitials');
  const doctorDetailName = document.getElementById('doctorDetailName');
  const doctorDetailSpecialty = document.getElementById('doctorDetailSpecialty');
  const doctorDetailExperience = document.getElementById('doctorDetailExperience');
  const doctorDetailAction = document.getElementById('doctorDetailAction');

  const selectDoctor = (index) => {
    const d = DOCTORS[index];
    if (!d) return;
    docBox.querySelectorAll('.doc').forEach((card) => {
      const selected = Number(card.dataset.i) === index;
      card.classList.toggle('sel', selected);
      card.setAttribute('aria-pressed', String(selected));
    });
    if (doctorInput) doctorInput.value = d.s + ' — ' + d.n;
    if (doctorDetails) doctorDetails.hidden = false;
    if (doctorDetailInitials) doctorDetailInitials.textContent = d.n.split(/\s+/).map((part) => part[0]).slice(0, 2).join('');
    if (doctorDetailName) doctorDetailName.textContent = d.n;
    if (doctorDetailSpecialty) doctorDetailSpecialty.textContent = d.s;
    if (doctorDetailExperience) doctorDetailExperience.textContent = d.e;
    if (doctorDetailAction) {
      doctorDetailAction.href = doctorInput ? '#appointmentForm' : 'appointment.html?doctor=' + (index + 1);
      doctorDetailAction.textContent = doctorInput ? 'Жазылу формасына өту' : 'Қабылдауға жазылу';
    }
  };

  docBox.addEventListener('click', (e) => {
    const card = e.target.closest('.doc');
    if (!card) return;
    selectDoctor(Number(card.dataset.i));
  });

  const requestedDoctor = Number(new URLSearchParams(location.search).get('doctor')) - 1;
  if (Number.isInteger(requestedDoctor) && requestedDoctor >= 0 && requestedDoctor < DOCTORS.length) selectDoctor(requestedDoctor);
}

// ---- Жазылу беті ----
const appForm = document.getElementById('appointmentForm');
if (appForm) {
  const appointmentDateInput = document.getElementById('date');
  const requestedDate = new URLSearchParams(location.search).get('date');
  if (appointmentDateInput && requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
    const [year, month, day] = requestedDate.split('-').map(Number);
    const checkedDate = new Date(year, month - 1, day);
    if (checkedDate.getFullYear() === year && checkedDate.getMonth() === month - 1 && checkedDate.getDate() === day) {
      appointmentDateInput.value = requestedDate + 'T09:00';
    }
  }
  const render = async () => {
    const rows = await loadRows('appointments');
    document.getElementById('appointmentList').innerHTML = rows.map((r, i) =>
      '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.phone) + '</td><td>' + esc(r.doctor) + '</td><td>' +
      esc(r.visit_at.replace('T', ' ')) + '</td><td><button class="del" data-i="' + i + '" title="Өшіру">✕</button></td></tr>'
    ).join('');
  };

  appForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(appForm));
    if (new Date(data.visit_at) < new Date()) { toast('Өткен уақытқа жазылуға болмайды'); return; }
    try {
      const rows = await loadRows('appointments');
      rows.unshift(data);
      await saveRows('appointments', rows);
    } catch (error) {
      toast(error.message);
      return;
    }
    appForm.reset();
    document.querySelectorAll('.doc').forEach((c) => c.classList.remove('sel'));
    toast('Сіз сәтті жазылдыңыз!');
    window.dispatchEvent(new CustomEvent('appointment-added'));
    render().catch((error) => toast(error.message));
  });

  document.getElementById('appointmentList').addEventListener('click', async (e) => {
    const b = e.target.closest('.del');
    if (!b) return;
    try {
      const rows = await loadRows('appointments');
      rows.splice(Number(b.dataset.i), 1);
      await saveRows('appointments', rows);
      window.dispatchEvent(new CustomEvent('appointment-deleted'));
      render().catch((error) => toast(error.message));
    } catch (error) {
      toast(error.message);
    }
  });
  render().catch((error) => toast(error.message));
}

// ---- Денсаулық беті ----
const healthForm = document.getElementById('healthForm');
if (healthForm) {
  const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
  const bad = (r) => r.systolic >= 140 || r.diastolic >= 90 || r.pulse > 100 || r.pulse < 50;

  const drawChart = (rows) => {
    const svg = document.getElementById('chart');
    const data = rows.slice(0, 10).reverse();
    if (data.length < 2) {
      svg.innerHTML = '<text x="300" y="130" fill="#8da2c0" text-anchor="middle">Кемінде 2 өлшем қосыңыз</text>';
      return;
    }
    const line = (key, color) => {
      const pts = data.map((r, i) => {
        const x = 40 + (i * 520) / (data.length - 1);
        const y = 230 - ((r[key] - 40) / 140) * 200;
        return x.toFixed(1) + ',' + y.toFixed(1);
      });
      const dots = pts.map((p) => '<circle cx="' + p.split(',')[0] + '" cy="' + p.split(',')[1] + '" r="4" fill="' + color + '"/>').join('');
      return '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linecap="round"/>' + dots;
    };
    let grid = '';
    for (let i = 0; i < 5; i++) {
      const y = 30 + i * 50;
      grid += '<line x1="40" x2="560" y1="' + y + '" y2="' + y + '" stroke="rgba(255,255,255,0.08)"/>';
    }
    svg.innerHTML = grid + line('pulse', '#19e3c1') + line('systolic', '#4d7cff');
  };

  const render = async () => {
    const rows = await loadRows('health');
    document.getElementById('healthList').innerHTML = rows.map((r, i) =>
      '<tr><td>' + esc(r.date) + '</td><td>' + r.pulse + '</td><td>' + r.systolic + '/' + r.diastolic + '</td><td>' +
      r.weight + ' кг</td><td>' + (bad(r) ? '<span class="warn">Назар аударыңыз</span>' : '<span class="ok">Қалыпты</span>') +
      '</td><td><button class="del" data-i="' + i + '" title="Өшіру">✕</button></td></tr>'
    ).join('');
    const p = avg(rows.map((r) => Number(r.pulse)));
    const s = avg(rows.map((r) => Number(r.systolic)));
    const d = avg(rows.map((r) => Number(r.diastolic)));
    document.getElementById('avgPulse').textContent = p ? p + ' соққы/мин' : '—';
    document.getElementById('avgBp').textContent = s ? s + '/' + d : '—';
    document.getElementById('lastWeight').textContent = rows.length ? rows[0].weight + ' кг' : '—';
    if (rows.length) {
      const h = rows[0].height / 100;
      document.getElementById('bmi').textContent = (rows[0].weight / (h * h)).toFixed(1);
    } else {
      document.getElementById('bmi').textContent = '—';
    }
    drawChart(rows);
  };

  healthForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const num = (id) => Number(document.getElementById(id).value);
    try {
      const rows = await loadRows('health');
      rows.unshift({
        date: new Date().toISOString().slice(0, 10),
        pulse: num('pulse'), systolic: num('systolic'), diastolic: num('diastolic'),
        weight: num('weight'), height: num('height')
      });
      await saveRows('health', rows);
    } catch (error) {
      toast(error.message);
      return;
    }
    healthForm.reset();
    toast('Көрсеткіштер сақталды');
    render().catch((error) => toast(error.message));
  });

  document.getElementById('healthList').addEventListener('click', async (e) => {
    const b = e.target.closest('.del');
    if (!b) return;
    try {
      const rows = await loadRows('health');
      rows.splice(Number(b.dataset.i), 1);
      await saveRows('health', rows);
      render().catch((error) => toast(error.message));
    } catch (error) {
      toast(error.message);
    }
  });

  document.getElementById('demoBtn').addEventListener('click', async () => {
    const demo = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      demo.push({ date: d, pulse: 68 + ((i * 7) % 18), systolic: 114 + ((i * 5) % 24), diastolic: 74 + ((i * 3) % 14), weight: 72 - i * 0.2, height: 175 });
    }
    try {
      await saveRows('health', demo);
    } catch (error) {
      toast(error.message);
      return;
    }
    toast('Демо деректер қосылды');
    render().catch((error) => toast(error.message));
  });
  render().catch((error) => toast(error.message));
}

