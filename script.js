const display = document.getElementById('display');
const startPauseBtn = document.getElementById('startPause');
const lapBtn = document.getElementById('lap');
const resetBtn = document.getElementById('reset');
const lapsContainer = document.getElementById('laps');
const stopBtn = document.getElementById('stop');
const themeToggle = document.getElementById('themeToggle');

let startTime = 0; // performance.now() when started
let elapsedBefore = 0; // ms elapsed before current run
let running = false;
let rafId = null;
let lapList = [];
let stopped = false;

function formatTime(ms){
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = Math.floor(ms % 1000);
    return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${String(milliseconds).padStart(3,'0')}`;
}

function renderDisplay(ms){
    display.textContent = formatTime(ms);
}

function tick(){
    const now = performance.now();
    const elapsed = now - startTime + elapsedBefore;
    renderDisplay(elapsed);
    rafId = requestAnimationFrame(tick);
}

function start(){
    if(running) return;
    running = true;
    startTime = performance.now();
    rafId = requestAnimationFrame(tick);
    startPauseBtn.textContent = 'Pause';
    startPauseBtn.setAttribute('aria-pressed','true');
    lapBtn.disabled = false;
    resetBtn.disabled = false;
    stopBtn.disabled = false;
}

function pause(){
    if(!running) return;
    running = false;
    cancelAnimationFrame(rafId);
    elapsedBefore += performance.now() - startTime;
    startPauseBtn.textContent = 'Start';
    startPauseBtn.setAttribute('aria-pressed','false');
}

function reset(){
    cancelAnimationFrame(rafId);
    running = false;
    startTime = 0;
    elapsedBefore = 0;
    lapList = [];
    renderDisplay(0);
    lapsContainer.innerHTML = '';
    startPauseBtn.textContent = 'Start';
    startPauseBtn.setAttribute('aria-pressed','false');
    lapBtn.disabled = true;
    resetBtn.disabled = true;
    stopBtn.disabled = true;
    startPauseBtn.disabled = false;
    stopped = false;
}

function stop(){
    // stop and lock until reset
    if(stopped) return;
    if(running){
        cancelAnimationFrame(rafId);
        elapsedBefore += performance.now() - startTime;
    }
    running = false;
    stopped = true;
    // disable resume and lap, keep the final time shown
    startPauseBtn.disabled = true;
    lapBtn.disabled = true;
    stopBtn.disabled = true;
}

function addLap(){
    if(!running) return;
    const now = performance.now();
    const elapsed = now - startTime + elapsedBefore;
    lapList.unshift(elapsed);
    renderLaps();
}

function renderLaps(){
    lapsContainer.innerHTML = '';
    lapList.forEach((ms, i) => {
        const div = document.createElement('div');
        div.className = 'lap';
        const idx = document.createElement('div');
        idx.className = 'index';
        idx.textContent = `Lap ${lapList.length - i}`;
        const t = document.createElement('div');
        t.className = 'time';
        t.textContent = formatTime(ms);
        div.appendChild(idx);
        div.appendChild(t);
        lapsContainer.appendChild(div);
    });
}

startPauseBtn.addEventListener('click', ()=>{
    if(!running) start(); else pause();
});

lapBtn.addEventListener('click', addLap);
resetBtn.addEventListener('click', reset);
stopBtn.addEventListener('click', stop);

function applyTheme(theme){
    // add transition helper class then remove shortly after for smooth visuals
    document.body.classList.add('theme-transition');
    setTimeout(()=>document.body.classList.remove('theme-transition'),420);
    document.body.setAttribute('data-theme', theme);
    try{ localStorage.setItem('stopwatch_theme', theme); }catch(e){}
    if(themeToggle){
        themeToggle.textContent = theme === 'dark' ? '🌙' : '☀️';
        themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
    }
}

function initTheme(){
    const saved = (()=>{try{return localStorage.getItem('stopwatch_theme')}catch(e){return null}})();
    let theme = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    applyTheme(theme);
}

if(themeToggle){
    themeToggle.addEventListener('click', ()=>{
        const current = document.body.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
    });
}

// keyboard shortcuts: Space/Enter toggle, L lap, R reset
document.addEventListener('keydown',(e)=>{
    if(e.code === 'Space' || e.key === 'Enter'){
        e.preventDefault();
        if(!running) start(); else pause();
    } else if(e.key.toLowerCase() === 'l'){
        addLap();
    } else if(e.key.toLowerCase() === 'r'){
        reset();
    }
});

// Initialize
renderDisplay(0);
lapBtn.disabled = true;
resetBtn.disabled = true;
stopBtn.disabled = true;
// theme init
initTheme();