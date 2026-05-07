let ethProvider = null;
let solProvider = null;
let bnbProvider = null;

let ethReady = false;
let solReady = false;
let bnbReady = false;

let ethAccount = null;
let solAccount = null;
let bnbAccount = null;

function detectEthereum() {
    if (typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask) {
        ethProvider = window.ethereum;
        updateChainUI('eth', 'connected', 'Connected');
        connectEthereum();
        return true;
    }
    updateChainUI('eth', 'missing', 'Not found');
    return false;
}

function detectSolana() {
    if (typeof window.solana !== 'undefined' && window.solana.isPhantom) {
        solProvider = window.solana;
        updateChainUI('sol', 'connected', 'Connected');
        connectSolana();
        return true;
    }
    if (typeof window.solflare !== 'undefined' && window.solflare.isSolflare) {
        solProvider = window.solflare;
        updateChainUI('sol', 'connected', 'Connected');
        connectSolana();
        return true;
    }
    updateChainUI('sol', 'missing', 'Not found');
    return false;
}

function detectBnb() {
    if (typeof window.BinanceChain !== 'undefined') {
        bnbProvider = window.BinanceChain;
        updateChainUI('bnb', 'connected', 'Connected');
        connectBnb();
        return true;
    }
    if (typeof window.ethereum !== 'undefined' && window.ethereum.isTrust) {
        bnbProvider = window.ethereum;
        updateChainUI('bnb', 'connected', 'Connected');
        connectBnb();
        return true;
    }
    updateChainUI('bnb', 'missing', 'Not found');
    return false;
}

async function connectEthereum() {
    if (!ethProvider) return;
    try {
        const accounts = await ethProvider.request({ method: 'eth_requestAccounts' });
        if (accounts && accounts.length > 0) {
            ethAccount = accounts[0];
            ethReady = true;
            updateChainUI('eth', 'connected', 'Connected');
            await fetchEthBalance();
        } else {
            updateChainUI('eth', 'failed', 'No account');
        }
    } catch (e) {
        if (e.code === 4001) {
            updateChainUI('eth', 'failed', 'Declined');
        } else {
            updateChainUI('eth', 'failed', 'Error');
        }
    }
    checkAllReady();
}

async function connectSolana() {
    if (!solProvider) return;
    try {
        if (!solProvider.publicKey) {
            await solProvider.connect({ onlyIfTrusted: false });
        }
        if (solProvider.publicKey) {
            solAccount = solProvider.publicKey.toString();
            solReady = true;
            updateChainUI('sol', 'connected', 'Connected');
            await fetchSolBalance();
        } else {
            updateChainUI('sol', 'failed', 'No account');
        }
    } catch (e) {
        if (e.code === 4001 || e.message?.includes('rejected')) {
            updateChainUI('sol', 'failed', 'Declined');
        } else {
            updateChainUI('sol', 'failed', 'Error');
        }
    }
    checkAllReady();
}

async function connectBnb() {
    if (!bnbProvider) return;
    try {
        const accounts = await bnbProvider.request({ method: 'eth_requestAccounts' });
        if (accounts && accounts.length > 0) {
            bnbAccount = accounts[0];
            bnbReady = true;
            updateChainUI('bnb', 'connected', 'Connected');
            await fetchBnbBalance();
        } else {
            updateChainUI('bnb', 'failed', 'No account');
        }
    } catch (e) {
        if (e.code === 4001) {
            updateChainUI('bnb', 'failed', 'Declined');
        } else {
            updateChainUI('bnb', 'failed', 'Error');
        }
    }
    checkAllReady();
}

function detectAllProviders() {
    detectEthereum();
    detectSolana();
    detectBnb();
    checkAllReady();
}