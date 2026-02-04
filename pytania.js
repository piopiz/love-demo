// javascript - zastąp zawartość `pytania.js`
document.addEventListener('DOMContentLoaded', () => {
    const qEl = document.querySelector('.main-pytanka-pytanie');
    const parentInput = document.querySelector('.main-pytanka-input');
    const errEl = document.querySelector('.main-pytanka-blad');

    // przygotuj input i przycisk (jeśli nie ma)
    let input = parentInput.querySelector('.input-odpowiedz');
    let submit = parentInput.querySelector('.input-submit');

    if (!input) {
        input = document.createElement('input');
        input.type = 'text';
        input.className = 'input-odpowiedz';
        parentInput.insertBefore(input, parentInput.firstChild);
    }
    if (!submit) {
        submit = document.createElement('input');
        submit.type = 'submit';
        submit.className = 'input-submit';
        submit.value = 'OKEJ';
        parentInput.appendChild(submit);
    }

    const bgMusic = new Audio('sound/temperatura.mp3'); // <- zmień nazwę pliku jeśli inna
    bgMusic.loop = true;
    bgMusic.volume = 0.25;

    let musicStarted = false;
    async function startMusicOnce() {
        if (musicStarted) return;
        musicStarted = true;
        try {
            await bgMusic.play();
        } catch (e) {
            musicStarted = false;
        }
    }

    // stany
    let stage = 'name';
    let emptyCount = 0;
    let dateWrongCount = 0;
    let spalanieWrongCount = 0;
    let loveWrongCount = 0;
    let valentineNoCount = 0;

    let rescueIconEl = null;

    function ensureRescueIcon() {
        if (!errEl) return null;
        if (rescueIconEl && rescueIconEl.isConnected) return rescueIconEl;

        rescueIconEl = document.createElement('button');
        rescueIconEl.type = 'button';
        rescueIconEl.className = 'rescue-icon';
        rescueIconEl.textContent = '🛟';
        rescueIconEl.title = 'Kliknij';
        Object.assign(rescueIconEl.style, {
            marginLeft: '10px',
            cursor: 'pointer',
            border: 'none',
            background: 'transparent',
            fontSize: '22px',
            lineHeight: '1',
            padding: '0'
        });

        rescueIconEl.addEventListener('click', () => {
            alert('ZA DUŻO ci chyba pali na bani');
        });

        errEl.appendChild(rescueIconEl);
        return rescueIconEl;
    }

    function hideRescueIcon() {
        if (rescueIconEl && rescueIconEl.isConnected) {
            rescueIconEl.remove();
        }
    }

    function maybeShowRescueIcon(errorCount) {
        if (errorCount === 2) ensureRescueIcon();
    }

    let loveWrap = null;
    let loveSlider = null;
    let loveValueLabel = null;
    let loveNudgeAnimId = null;


    let valentineWrap = null;
    let btnYes = null;
    let btnNo = null;

    function removeValentineButtonsIfAny() {
        if (valentineWrap && valentineWrap.isConnected) valentineWrap.remove();
        valentineWrap = null;
        btnYes = null;
        btnNo = null;
    }


    function ensureTextInputMode() {
        if (loveWrap && loveWrap.isConnected) loveWrap.remove();
        loveWrap = null;
        loveSlider = null;
        loveValueLabel = null;

        removeValentineButtonsIfAny();

        if (!input || !input.isConnected) {
            input = document.createElement('input');
            input.type = 'text';
            input.className = 'input-odpowiedz';
            parentInput.insertBefore(input, parentInput.firstChild);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSubmit();
                }
            });
        }
        input.style.display = '';
        submit.style.display = '';
    }

    function ensureLoveSliderMode() {
        removeValentineButtonsIfAny();
        if (input) input.style.display = 'none';
        submit.style.display = '';

        if (!loveWrap || !loveWrap.isConnected) {
            loveWrap = document.createElement('div');
            loveWrap.className = 'love-wrap';
            Object.assign(loveWrap.style, {
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%'
            });

            loveSlider = document.createElement('input');
            loveSlider.type = 'range';
            loveSlider.min = '0';
            loveSlider.max = '100';
            loveSlider.value = '0';
            loveSlider.className = 'love-slider';
            Object.assign(loveSlider.style, {
                flex: '1',
                transformOrigin: '50% 50%',
                transition: 'transform 700ms cubic-bezier(0.2, 0.9, 0.2, 1)'
            });

            loveValueLabel = document.createElement('div');
            loveValueLabel.className = 'love-label';
            loveValueLabel.textContent = '0%';
            Object.assign(loveValueLabel.style, {
                minWidth: '52px',
                textAlign: 'right',
                fontWeight: '700'
            });

            loveSlider.addEventListener('input', () => {
                loveValueLabel.textContent = `${loveSlider.value}%`;
            });

            loveWrap.appendChild(loveSlider);
            loveWrap.appendChild(loveValueLabel);

            parentInput.insertBefore(loveWrap, submit);
        }
    }

    function stopLoveNudge() {
        if (loveNudgeAnimId) {
            cancelAnimationFrame(loveNudgeAnimId);
            loveNudgeAnimId = null;
        }
    }


    function nudgeLoveToward100(strengthStep) {
        if (!loveSlider) return;

        stopLoveNudge();

        const current = Number(loveSlider.value);
        const remaining = 100 - current;

        const deg = Math.min(18, 2 + strengthStep * 2.5);
        loveSlider.style.transform = `rotate(${deg}deg)`;

        const push = Math.max(1, Math.round(remaining * Math.min(0.35, 0.08 + strengthStep * 0.04)));
        const target = Math.min(100, current + push);

        const durationMs = 900 + strengthStep * 180;
        const start = performance.now();
        const startVal = current;
        const delta = target - startVal;

        loveSlider.disabled = true;

        function easeOut(t) {
            return 1 - Math.pow(1 - t, 3);
        }

        function frame(now) {
            const t = Math.min(1, (now - start) / durationMs);
            const v = Math.round(startVal + delta * easeOut(t));
            loveSlider.value = String(v);
            if (loveValueLabel) loveValueLabel.textContent = `${loveSlider.value}%`;

            if (t < 1) {
                loveNudgeAnimId = requestAnimationFrame(frame);
            } else {
                loveSlider.disabled = false;

                if (Number(loveSlider.value) >= 99) {
                    loveSlider.value = '100';
                    if (loveValueLabel) loveValueLabel.textContent = `100%`;
                }
            }
        }

        loveNudgeAnimId = requestAnimationFrame(frame);
    }

    function ensureValentineButtonsMode() {
        if (input) input.style.display = 'none';
        submit.style.display = 'none';

        if (loveWrap && loveWrap.isConnected) loveWrap.remove();
        loveWrap = null;
        loveSlider = null;
        loveValueLabel = null;
        stopLoveNudge();

        if (!valentineWrap || !valentineWrap.isConnected) {
            valentineWrap = document.createElement('div');
            valentineWrap.className = 'valentine-wrap';
            Object.assign(valentineWrap.style, {
                display: 'flex',
                gap: '14px',
                alignItems: 'center',
                justifyContent: 'center',
                width: 'min(520px, 92%)',
                position: 'relative',
                padding: '10px',
                boxSizing: 'border-box'
            });

            btnYes = document.createElement('button');
            btnYes.type = 'button';
            btnYes.textContent = 'TAK';
            Object.assign(btnYes.style, {
                border: 'none',
                borderRadius: '16px',
                padding: '14px 24px',
                fontWeight: '800',
                fontSize: '18px',
                cursor: 'pointer',
                background: 'linear-gradient(to right, #e53935 0%, #e35d5b 51%, #e53935 100%)',
                color: '#fff',
                boxShadow: '0 10px 26px rgba(0,0,0,0.25)',
                transition: 'transform 320ms cubic-bezier(.2,.9,.3,1)',
                transformOrigin: 'center',
                position: 'relative',
                zIndex: '2'
            });

            btnNo = document.createElement('button');
            btnNo.type = 'button';
            btnNo.textContent = 'NIE';
            Object.assign(btnNo.style, {
                border: 'none',
                borderRadius: '16px',
                padding: '14px 24px',
                fontWeight: '800',
                fontSize: '18px',
                cursor: 'pointer',
                background: 'rgba(255,255,255,0.92)',
                color: '#b4523a',
                boxShadow: '0 10px 26px rgba(0,0,0,0.18)',
                transition: 'transform 320ms cubic-bezier(.2,.9,.3,1)',
                position: 'relative',
                zIndex: '1'
            });

            btnNo.addEventListener('click', () => {
                valentineNoCount++;
                showError('NAWET NIE PRZEGINAJ!');

                const scale = Math.min(7, 1 + valentineNoCount * 0.55);
                const shift = Math.min(26, valentineNoCount * 4);
                btnYes.style.transform = `translateX(${shift}px) scale(${scale})`;

            });

            btnYes.addEventListener('click', () => {
                showFinalScreen();
            });

            valentineWrap.appendChild(btnYes);
            valentineWrap.appendChild(btnNo);
            parentInput.insertBefore(valentineWrap, submit);
        }
    }

    function showFinalScreen() {
        document.body.innerHTML = '';

        const wrap = document.createElement('div');
        Object.assign(wrap.style, {
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '18px',
            textAlign: 'center',
            padding: '24px',
            boxSizing: 'border-box',
            background: 'transparent',
            color: '#fff',
            fontFamily: "'Open Sans', sans-serif"
        });

        const img = document.createElement('img');
        img.src = 'img/end.gif';
        img.alt = 'Serduszko';
        Object.assign(img.style, {
            width: 'min(220px, 55vw)',
            height: 'auto',
            filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.25))'
        });

        const text = document.createElement('div');
        text.textContent = 'DZIEKUJEEE KOCHAM CIE';
        Object.assign(text.style, {
            fontSize: 'clamp(22px, 4vw, 40px)',
            fontWeight: '900',
            letterSpacing: '0.03em',
            textShadow: '0 10px 24px rgba(0,0,0,0.25)'
        });

        wrap.appendChild(img);
        wrap.appendChild(text);
        document.body.appendChild(wrap);
    }

    function showError(text) {
        if (errEl) errEl.textContent = text;
    }

    function clearError() {
        if (errEl) errEl.textContent = '';
        hideRescueIcon();
    }

    function showBlackFarewell() {
        const overlay = document.createElement('div');
        overlay.textContent = 'Pomyliłaś stronki koleżanko';
        startMusicOnce();
        Object.assign(overlay.style, {
            position: 'fixed',
            inset: '0',
            background: '#000',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '48px',
            fontWeight: '700',
            zIndex: 99999
        });
        document.body.appendChild(overlay);
    }

    function toNameStage() {
        stage = 'name';
        ensureTextInputMode();
        qEl.textContent = 'Jak masz na imię?';
        input.value = '';
        input.placeholder = '';
        submit.value = 'OKEJ';
        clearError();
        input.focus();
    }

    function toDateStage() {
        stage = 'date';
        ensureTextInputMode();
        qEl.textContent = 'Najważniejsza data';
        input.value = '';
        input.placeholder = 'DD.MM.YYYY';
        submit.value = 'OKEJ';
        clearError();
        input.focus();
    }

    function toSpalanieStage() {
        stage = 'spalanie';
        ensureTextInputMode();
        qEl.textContent = 'Ah, taka jesteś mocna? To pa teraz - ile pali opelek?';
        input.value = '';
        input.placeholder = '';
        submit.value = 'OKEJ';
        clearError();
        input.focus();
    }

    function toLoveStage() {
        stage = 'love';
        clearError();
        qEl.textContent = 'Jak bardzo mnie kochasz?';
        submit.value = 'OKEJ';
        ensureLoveSliderMode();
        loveSlider.value = loveSlider.value || '0';
        if (loveValueLabel) loveValueLabel.textContent = `${loveSlider.value}%`;
        loveSlider.style.transform = 'rotate(0deg)';
        loveSlider.focus();
    }

    function toValentineStage() {
        stage = 'valentine';
        clearError();
        qEl.textContent = 'Czy zostaniesz moją walentynką';
        ensureValentineButtonsMode();
    }

    function finishWithThanks() {
        stage = 'done';
        qEl.textContent = 'Dziękuję ♥';
        if (parentInput) parentInput.innerHTML = '';
        clearError();
    }

    // initial
    toNameStage();

    function handleSubmit() {
        clearError();
        const val = input ? input.value.trim() : '';

        if (stage === 'name') {
            if (!val) {
                emptyCount++;
                if (emptyCount === 1) showError('Nie no, tak nie do mnie 🥶');
                else if (emptyCount === 2) showError('Zaraz się pogniewamy 😡');
                else if (emptyCount === 3) showError('NO WPISZ IMIE 🤬');
                else {
                    showError('No to pa teraz, ja mam czas 🤠');
                    emptyCount = 4;
                }

                return;
            }

            const allowed = ['julka', 'julcia', 'julia'];
            if (allowed.includes(val.toLowerCase())) {
                toDateStage();
                return;
            } else {
                showBlackFarewell();
                return;
            }
        }

        if (stage === 'date') {
            const expected = '06.11.2021';
            if (val !== expected) {
                dateWrongCount++;
                if (dateWrongCount === 1) showError('Rozumiem że klawiatura zamuliła, spróbuj jeszcze raz 🐒');
                else if (dateWrongCount === 2) showError('No wymienimy te bateryjki 🎱');
                else if (dateWrongCount === 3) showError('I co myslisz że coś zabawnego będzie dalej? 🥸');
                else if (dateWrongCount === 4) showError('Nie będzie! Ostatnia próba i zaraz wylatujesz z teleturnieju 😱😱');
                else {
                    showBlackFarewell();
                    return;
                }
                return;
            }

            toSpalanieStage();
            return;
        }

        if (stage === 'spalanie') {
            const expected = ['za dużo', 'w chuj', 'dużo', '10'];
            if (!expected.includes(val.toLowerCase())) {
                spalanieWrongCount++;
                if (spalanieWrongCount === 1) showError('Nie no weź mnie nie rozsmieszaj 🐒');
                else if (spalanieWrongCount === 2) showError('Teraz to dowaliłaś (tak btw. fajne te koło ratunkowe nie? >)');
                else if (spalanieWrongCount === 3) showError('A w tej bajce były smoki? 🥸');
                else if (spalanieWrongCount === 4) showError('NO ZA DUŻO - PO PROSTU  ZA DUŻO  😱😱');
                else {
                    showBlackFarewell();
                    return;
                }

                maybeShowRescueIcon(spalanieWrongCount);
                return;
            }

            toLoveStage();
            return;
        }

        if (stage === 'love') {
            const loveVal = loveSlider ? Number(loveSlider.value) : 0;

            if (loveVal !== 100) {
                loveWrongCount++;

                if (loveWrongCount === 1) showError('Ale dzisiaj halny daje');
                else if (loveWrongCount === 2) showError('Wooooo Pani, trzymaj rusztowanie...');
                else if (loveWrongCount === 3) showError('EEEE LECI TO');
                else showError('Ale generalnie przegiełaś teraz');

                nudgeLoveToward100(loveWrongCount);
                return;
            }

            toValentineStage();
            return;
        }

        if (stage === 'valentine') {
            return;
        }
    }

    submit.addEventListener('click', (e) => {
        e.preventDefault();
        handleSubmit();
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSubmit();
        }
    });

    input.focus();
});