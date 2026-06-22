const express = require('express');
const pino = require('pino');
const fs = require('fs-extra');
const path = require('path');
const { 
    default: makeWASocket, 
    useMultiFileAuthState, 
    delay, 
    DisconnectReason 
} = require('@whiskeysockets/baileys');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const SESSIONS_DIR = path.join(__dirname, 'sessions');
fs.ensureDirSync(SESSIONS_DIR);

const activeBots = {};

async function startUserBot(sessionId) {
    const sessionPath = path.join(SESSIONS_DIR, sessionId);
    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false
    });

    activeBots[sessionId] = sock;
    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const from = msg.key.remoteJid;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        const command = text.trim().toLowerCase();

        if (command === '.menu') {
            const menuText = `*👋 سلام! میں آپ کا اسسٹنٹ بوٹ ہوں*\n\n` +
                             `*🤖 دستیاب کمانڈز:*\n` +
                             `• .ping (بوٹ کی سپیڈ چیک کریں)\n` +
                             `• .repo (بوٹ کا سورس کوڈ)\n` +
                             `• .autoreact (آن/آف)\n` +
                             `• .antilink (گروپ پروٹیکشن)\n\n` +
                             `⚡ _بوٹ کامیابی سے رن ہو رہا ہے!_`;
            await sock.sendMessage(from, { text: menuText }, { quoted: msg });
        }

        if (command === '.ping') {
            await sock.sendMessage(from, { text: '🚀 *پونگ!* بوٹ ایکٹو ہے۔' }, { quoted: msg });
        }
        
        if (command === '.repo') {
            await sock.sendMessage(from, { text: '📂 *مین ریپو:* https://github.com/moeedcontact-a11y/Moeed-Md' }, { quoted: msg });
        }
    });

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) startUserBot(sessionId);
        }
    });

    return sock;
}

// ----------------------------------------------------
// 🚀 ہائی لیول اینیمیٹڈ فرنٹ اینڈ ویب سائٹ
// ----------------------------------------------------
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="ur">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>MOEEDxTECH - Premium Pair Panel</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
        <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
                font-family: 'Poppins', sans-serif; 
                background: linear-gradient(-45deg, #0f2027, #203a43, #2c5364, #130cb7);
                background-size: 400% 400%;
                animation: gradientBG 15s ease infinite;
                color: white; 
                display: flex; 
                justify-content: center; 
                align-items: center; 
                min-height: 100vh;
                padding: 20px;
            }
            @keyframes gradientBG {
                0% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
                100% { background-position: 0% 50%; }
            }
            .card { 
                background: rgba(255, 255, 255, 0.05); 
                padding: 40px 30px; 
                border-radius: 24px; 
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5); 
                backdrop-filter: blur(20px); 
                border: 1px solid rgba(255, 255, 255, 0.1); 
                text-align: center; 
                width: 100%;
                max-width: 400px; 
                position: relative;
                overflow: hidden;
            }
            .card::before {
                content: '';
                position: absolute;
                top: -50%;
                left: -50%;
                width: 200%;
                height: 200%;
                background: linear-gradient(45deg, transparent, rgba(0, 255, 204, 0.1), transparent);
                transform: rotate(45deg);
                animation: shine 4s infinite;
            }
            @keyframes shine {
                0% { transform: translate(-50%, -50%) rotate(45deg); }
                100% { transform: translate(50%, 50%) rotate(45deg); }
            }
            h2 { 
                font-size: 26px;
                margin-bottom: 10px; 
                color: #00ffcc; 
                text-shadow: 0 0 15px rgba(0,255,204,0.6);
                letter-spacing: 1px;
            }
            p { font-size: 13px; color: #b0c4de; margin-bottom: 25px; line-height: 1.5; }
            
            /* Input Box */
            .input-group { position: relative; margin-bottom: 25px; }
            input { 
                width: 100%; 
                padding: 15px; 
                border: 2px solid rgba(255,255,255,0.1); 
                border-radius: 12px; 
                font-size: 16px; 
                outline: none; 
                background: rgba(0,0,0,0.3); 
                color: #fff; 
                text-align: center; 
                transition: 0.3s;
            }
            input:focus { border-color: #00ffcc; box-shadow: 0 0 15px rgba(0,255,204,0.3); }

            /* Slide Button Container */
            .slide-container {
                position: relative;
                width: 100%;
                height: 60px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                border: 1px solid rgba(255,255,255,0.2);
                overflow: hidden;
            }
            .slide-text {
                font-size: 15px;
                color: rgba(255,255,255,0.7);
                user-select: none;
                pointer-events: none;
                z-index: 1;
            }
            .slider-btn {
                position: absolute;
                left: 2px;
                width: 56px;
                height: 56px;
                background: #00ffcc;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #0f2027;
                cursor: pointer;
                transition: background 0.3s;
                z-index: 2;
                box-shadow: 0 0 10px rgba(0,255,204,0.5);
            }
            .slider-btn i { font-size: 20px; }

            /* Code Display Box */
            .code-box { 
                display: none; 
                margin-top: 25px; 
                padding: 18px; 
                background: rgba(0,0,0,0.5); 
                border-radius: 12px; 
                border: 2px dashed #ff007f; 
                font-size: 26px; 
                font-weight: bold; 
                letter-spacing: 4px; 
                color: #ff007f; 
                text-shadow: 0 0 10px rgba(255,0,127,0.6); 
                cursor: pointer; 
                animation: popIn 0.3s ease;
            }
            @keyframes popIn { 0% { transform: scale(0.9); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
            .loading { display: none; color: #ffcc00; margin-top: 20px; font-weight: bold; font-size: 14px; }

            /* Divider */
            .divider { margin: 30px 0 20px 0; border-top: 1px solid rgba(255,255,255,0.1); position: relative; }
            .divider span { position: absolute; top: -10px; left: 50%; transform: translateX(-50%); background: #182e3e; padding: 0 10px; font-size: 11px; color: #7f8c8d; border-radius: 10px; }

            /* Social Buttons */
            .social-buttons { display: flex; justify-content: center; gap: 15px; }
            .social-btn { 
                width: 45px; 
                height: 45px; 
                border-radius: 50%; 
                display: flex; 
                justify-content: center; 
                align-items: center; 
                color: white; 
                font-size: 20px; 
                text-decoration: none; 
                transition: 0.3s; 
                box-shadow: 0 4px 10px rgba(0,0,0,0.3);
            }
            .social-btn.whatsapp { background: #25D366; }
            .social-btn.whatsapp:hover { background: #20ba5a; transform: translateY(-3px); box-shadow: 0 6px 15px rgba(37,211,102,0.4); }
            .social-btn.youtube { background: #FF0000; }
            .social-btn.youtube:hover { background: #cc0000; transform: translateY(-3px); box-shadow: 0 6px 15px rgba(255,0,0,0.4); }
        </style>
    </head>
    <body>

        <div class="card">
            <h2>𝐌𝐎𝐄𝐄𝐃𝐱𝐓𝐄𝐂𝐇 𝐁𝐎𝐓</h2>
            <p>اپنا واٹس ایپ نمبر کنٹری کوڈ کے ساتھ لکھیں اور سلائیڈ کر کے پیئرنگ کوڈ حاصل کریں۔</p>
            
            <div class="input-group">
                <input type="text" id="phone" placeholder="923123456789">
            </div>

            <div class="slide-container" id="slideContainer">
                <span class="slide-text" id="slideText">سلائیڈ کر کے کوڈ لیں <i class="fa-solid fa-angles-right"></i></span>
                <div class="slider-btn" id="sliderBtn">
                    <i class="fa-solid fa-arrow-right" id="arrowIcon"></i>
                </div>
            </div>

            <div id="loading" class="loading">⏳ سرور جوڑ رہا ہے، براہ کرم 5 سیکنڈ انتظار کریں...</div>
            <div id="codeBox" class="code-box" onclick="copyCode()" title="کاپی کرنے کے لیے کلک کریں"></div>

            <div class="divider"><span>ہمارے سوشل چینلز</span></div>

            <div class="social-buttons">
                <a href="https://chat.whatsapp.com/your-group-link" target="_blank" class="social-btn whatsapp" title="WhatsApp Group">
                    <i class="fa-brands fa-whatsapp"></i>
                </a>
                <a href="https://youtube.com/@your-channel" target="_blank" class="social-btn youtube" title="YouTube Channel">
                    <i class="fa-brands fa-youtube"></i>
                </a>
            </div>
        </div>

        <script>
            const slider = document.getElementById('sliderBtn');
            const container = document.getElementById('slideContainer');
            const text = document.getElementById('slideText');
            const arrow = document.getElementById('arrowIcon');
            let isDragging = false;
            let startX = 0;
            let maxRight = container.clientWidth - slider.clientWidth - 4;

            // Touch & Mouse Events for Slide Button
            slider.addEventListener('mousedown', startDrag);
            slider.addEventListener('touchstart', startDrag);
            window.addEventListener('mousemove', drag);
            window.addEventListener('touchmove', drag);
            window.addEventListener('mouseup', endDrag);
            window.addEventListener('touchend', endDrag);

            function startDrag(e) {
                if (document.getElementById('phone').value.trim() === "") {
                    alert('براہ کرم پہلے فون نمبر درج کریں!');
                    return;
                }
                isDragging = true;
                startX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
                slider.style.transition = 'none';
            }

            function drag(e) {
                if (!isDragging) return;
                const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
                let deltaX = clientX - startX;
                if (deltaX < 0) deltaX = 0;
                if (deltaX > maxRight) deltaX = maxRight;
                slider.style.left = deltaX + '2px';

                // Fade out text while sliding
                text.style.opacity = 1 - (deltaX / maxRight);
            }

            function endDrag() {
                if (!isDragging) return;
                isDragging = false;
                const currentLeft = parseInt(slider.style.left) || 0;

                if (currentLeft >= maxRight - 10) {
                    // Swiped fully
                    slider.style.left = maxRight + 'px';
                    slider.style.background = '#00ffcc';
                    arrow.className = 'fa-solid fa-check';
                    container.style.pointerEvents = 'none'; // Disable sliding again
                    getPairingCode();
                } else {
                    // Reset
                    slider.style.transition = 'left 0.3s ease';
                    slider.style.left = '2px';
                    text.style.opacity = 1;
                }
            }

            async function getPairingCode() {
                const phoneInput = document.getElementById('phone').value.trim();
                const loading = document.getElementById('loading');
                const codeBox = document.getElementById('codeBox');

                container.style.display = 'none';
                loading.style.display = 'block';
                codeBox.style.display = 'none';

                try {
                    const response = await fetch('/pair?phone=' + phoneInput);
                    const data = await response.json();

                    loading.style.display = 'none';

                    if(data.code) {
                        codeBox.innerText = data.code;
                        codeBox.style.display = 'block';
                    } else {
                        alert(data.message || data.error);
                        resetSlider();
                    }
                } catch (err) {
                    loading.style.display = 'none';
                    alert('سرور سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں!');
                    resetSlider();
                }
            }

            function resetSlider() {
                container.style.display = 'flex';
                container.style.pointerEvents = 'auto';
                slider.style.left = '2px';
                text.style.opacity = 1;
                arrow.className = 'fa-solid fa-arrow-right';
            }

            function copyCode() {
                const code = document.getElementById('codeBox').innerText;
                navigator.clipboard.writeText(code);
                alert('کوڈ کاپی ہو گیا ہے! اسے اپنے واٹس ایپ پر لنک کریں۔');
            }
        </script>
    </body>
    </html>
    `);
});

app.get('/pair', async (req, res) => {
    let phone = req.query.phone;
    if (!phone) return res.status(400).json({ error: 'براہ کرم فون نمبر فراہم کریں' });

    phone = phone.replace(/[^0-9]/g, '');
    const sessionId = `session_${phone}`;
    const sessionPath = path.join(SESSIONS_DIR, sessionId);

    if (fs.existsSync(sessionPath)) {
        fs.removeSync(sessionPath);
    }

    try {
        const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
        const sock = makeWASocket({
            auth: state,
            logger: pino({ level: 'silent' }),
            printQRInTerminal: false
        });

        await delay(5000);

        if (!sock.authState.creds.registered) {
            const code = await sock.requestPairingCode(phone);
            startUserBot(sessionId);
            return res.json({ code: code });
        } else {
            return res.json({ message: "یہ نمبر پہلے سے لنکڈ ہے!" });
        }

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "کوڈ جنریٹ کرنے میں مسئلہ آیا ہے۔" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 مین سرور پورٹ ${PORT} پر چل رہا ہے!`);
    if (fs.existsSync(SESSIONS_DIR)) {
        const files = fs.readdirSync(SESSIONS_DIR);
        files.forEach(file => {
            if (file.startsWith('session_')) {
                startUserBot(file);
            }
        });
    }
});
