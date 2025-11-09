// script.js - simple frontend-only chat (no API). You can later wire to server.
// Basic features:
// - animated background (canvas)
// - add messages to chat
// - "assistant" replies with a simple echo + small canned responses
// - clear and download chat

const chatEl = document.getElementById('chat');
const form = document.getElementById('form');
const input = document.getElementById('input');
const clearBtn = document.getElementById('clearBtn');
const downloadBtn = document.getElementById('downloadBtn');

const conversation = [];

function appendMessage(role, text){
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  const meta = document.createElement('span');
  meta.className = 'meta';
  meta.textContent = role === 'user' ? 'Siz' : 'dr4x0n GPT';
  const content = document.createElement('div');
  content.className = 'content';
  content.textContent = text;
  div.appendChild(meta);
  div.appendChild(content);
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
}

form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const text = input.value.trim();
  if(!text) return;
  appendMessage('user', text);
  conversation.push({role:'user', content:text});
  input.value = '';
  // show typing indicator
  const typing = document.createElement('div');
  typing.className = 'msg assistant';
  typing.innerHTML = '<span class="meta">dr4x0n GPT</span><div class="content">...javob yozilmoqda</div>';
  chatEl.appendChild(typing);
  chatEl.scrollTop = chatEl.scrollHeight;

  // Simulate processing then reply
  setTimeout(()=>{
    typing.remove();
    // Simple canned / echo reply logic
    let reply = generateReply(text);
    appendMessage('assistant', reply);
    conversation.push({role:'assistant', content:reply});
  }, 800 + Math.random()*800);
});

clearBtn.addEventListener('click', ()=>{
  chatEl.innerHTML = '';
  conversation.length = 0;
});

downloadBtn.addEventListener('click', ()=>{
  const blob = new Blob([conversation.map(m=>`${m.role.toUpperCase()}: ${m.content}`).join('\n\n')], {type:'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dr4x0n-chat.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// simple reply generator (replace with API call later)
function generateReply(userText){
  const low = userText.toLowerCase();
  if(low.includes('salom') || low.includes('salomlar')) return 'Salom! Qanday yordam bera olaman?';
  if(low.includes('yordam') || low.includes('qanday')) return 'Qanday yordam kerak? Aniqroq yozsangiz, tezroq yordam beraman.';
  if(low.includes('github')) return 'Repo yaratmoqchimisiz? Men index.html, style.css va script.js fayllarini tayyorlab qoʻydim.';
  // default: short echo + hint
  return `Siz: "${userText}"\n\nMen: Bu frontend demo javobi. Agar xohlasangiz, men bu sahifani OpenAI API bilan bog'lab beraman (server bilan).`;
}

/* ---------- animated background (matrix-like dots + lines) ---------- */
const canvas = document.getElementById('bg');
const ctx = canvas.getContext('2d');
let W, H, dots;

function resize(){
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
  initDots();
}
addEventListener('resize', resize);

function initDots(){
  dots = [];
  const count = Math.round((W*H)/90000) + 40;
  for(let i=0;i<count;i++){
    dots.push({
      x: Math.random()*W,
      y: Math.random()*H,
      vx: (Math.random()-0.5)*0.4,
      vy: (Math.random()-0.5)*0.4,
      r: 0.6 + Math.random()*1.6
    });
  }
}
function step(){
  ctx.clearRect(0,0,W,H);
  // subtle vignette
  const grd = ctx.createRadialGradient(W/2,H/2,Math.min(W,H)/6, W/2,H/2, Math.max(W,H));
  grd.addColorStop(0, 'rgba(0,0,0,0)');
  grd.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = grd;
  ctx.fillRect(0,0,W,H);

  // draw dotted network
  for(let i=0;i<dots.length;i++){
    const d = dots[i];
    d.x += d.vx;
    d.y += d.vy;
    if(d.x<0||d.x>W) d.vx*=-1;
    if(d.y<0||d.y>H) d.vy*=-1;
    // draw dot
    ctx.beginPath();
    ctx.arc(d.x,d.y,d.r,0,Math.PI*2);
    ctx.fillStyle = 'rgba(0,255,153,0.08)';
    ctx.fill();

    // connect nearby
    for(let j=i+1;j<dots.length;j++){
      const e = dots[j];
      const dx = d.x-e.x, dy = d.y-e.y;
      const dist = Math.sqrt(dx*dx+dy*dy);
      if(dist<120){
        ctx.strokeStyle = `rgba(0,255,153,${1 - dist/120})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(d.x,d.y);
        ctx.lineTo(e.x,e.y);
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(step);
}
resize();
step();
