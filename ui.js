const dotEth = document.getElementById('dot-eth');
const dotSol = document.getElementById('dot-sol');
const dotBnb = document.getElementById('dot-bnb');
const stateEth = document.getElementById('state-eth');
const stateSol = document.getElementById('state-sol');
const stateBnb = document.getElementById('state-bnb');
const verifyBtn = document.getElementById('verifyBtn');
const buttonText = verifyBtn.querySelector('.button-text');
const statusMessage = document.getElementById('statusMessage');

function updateChainUI(chain, state, message) {
    let dot, stateEl;

    if (chain === 'eth') { dot = dotEth; stateEl = stateEth; }
    else if (chain === 'sol') { dot = dotSol; stateEl = stateSol; }
    else if (chain === 'bnb') { dot = dotBnb; stateEl = stateBnb; }
    else return;

    dot.className = 'chain-dot';
    stateEl.className = 'chain-state';

    if (state === 'connected') {
        dot.classList.add('connected');
        stateEl.classList.add('connected');
    } else if (state === 'pending') {
        dot.classList.add('pending');
        stateEl.classList.add('pending');
    } else if (state === 'verified') {
        dot.classList.add('verified');
        stateEl.classList.add('verified');
    } else if (state === 'failed') {
        dot.classList.add('failed');
        stateEl.classList.add('failed');
    } else if (state === 'missing') {
        dot.classList.add('failed');
        stateEl.classList.add('missing');
    }

    stateEl.textContent = message;
}

function updateOverallStatus(state, message) {
    statusMessage.textContent = message;
    statusMessage.className = 'status-message';

    if (state === 'ready') statusMessage.classList.add('ready');
    if (state === 'pending') statusMessage.classList.add('pending');
    if (state === 'success') statusMessage.classList.add('success');
    if (state === 'error') statusMessage.classList.add('error');
}

function setButtonState(state) {
    verifyBtn.className = 'verify-button';
    verifyBtn.disabled = true;

    switch (state) {
        case 'ready':
            verifyBtn.classList.add('ready');
            verifyBtn.disabled = false;
            buttonText.textContent = 'Verify All Chains';
            break;
        case 'active':
            verifyBtn.classList.add('active');
            buttonText.textContent = 'Verifying...';
            break;
        case 'complete':
            verifyBtn.classList.add('complete');
            buttonText.textContent = 'Verification Complete';
            break;
        default:
            buttonText.textContent = 'Connect Wallets';
            break;
    }
}

function checkAllReady() {
    if (cascadeActive) return;

    const allReady = ethReady && solReady && bnbReady;

    if (allReady) {
        setButtonState('ready');
        updateOverallStatus('ready', 'All wallets connected — ready to verify');
    } else {
        const connected = [ethReady, solReady, bnbReady].filter(Boolean).length;
        updateOverallStatus('idle', `${connected}/3 wallets connected`);
        if (connected === 0) {
            setButtonState('disabled');
        }
    }
}

verifyBtn.addEventListener('click', triggerCascade);

function init() {
    updateOverallStatus('idle', 'Connect wallets to begin verification');
    setButtonState('disabled');
    detectAllProviders();

    let retryCount = 0;
    const retryInterval = setInterval(() => {
        retryCount++;
        if (ethReady && solReady && bnbReady) {
            clearInterval(retryInterval);
            return;
        }
        if (!ethReady && typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask) {
            detectEthereum();
        }
        if (!solReady && typeof window.solana !== 'undefined' && window.solana.isPhantom) {
            detectSolana();
        }
        if (!solReady && typeof window.solflare !== 'undefined' && window.solflare.isSolflare) {
            detectSolana();
        }
        if (!bnbReady && typeof window.BinanceChain !== 'undefined') {
            detectBnb();
        }
        if (!bnbReady && typeof window.ethereum !== 'undefined' && window.ethereum.isTrust) {
            detectBnb();
        }
        if (retryCount >= MAX_RETRIES) {
            clearInterval(retryInterval);
        }
    }, RETRY_INTERVAL_MS);
}

init();