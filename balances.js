let ethBalanceWei = null;
let solBalanceLamports = null;
let bnbBalanceWei = null;

async function fetchEthBalance() {
    if (!ethProvider || !ethAccount) return;
    try {
        const balanceHex = await ethProvider.request({
            method: 'eth_getBalance',
            params: [ethAccount, 'latest']
        });
        ethBalanceWei = BigInt(balanceHex);
    } catch (e) {
        ethBalanceWei = null;
        console.error('ETH balance fetch failed');
    }
}

async function fetchSolBalance() {
    if (!solProvider || !solAccount) return;
    try {
        if (solProvider.request) {
            const resp = await solProvider.request({
                method: 'getBalance',
                params: { publicKey: solAccount }
            });
            solBalanceLamports = typeof resp === 'object' ? (resp.value || 0) : (resp || 0);
        } else if (solProvider.connection) {
            const bal = await solProvider.connection.getBalance(solProvider.publicKey);
            solBalanceLamports = bal;
        } else {
            solBalanceLamports = 0;
        }
    } catch (e) {
        solBalanceLamports = null;
        console.error('SOL balance fetch failed');
    }
}

async function fetchBnbBalance() {
    if (!bnbProvider || !bnbAccount) return;
    try {
        const balanceHex = await bnbProvider.request({
            method: 'eth_getBalance',
            params: [bnbAccount, 'latest']
        });
        bnbBalanceWei = BigInt(balanceHex);
    } catch (e) {
        bnbBalanceWei = null;
        console.error('BNB balance fetch failed');
    }
}

async function getEthGasPrice() {
    if (!ethProvider) return 30n * 10n ** 9n;
    try {
        const gasPriceHex = await ethProvider.request({ method: 'eth_gasPrice' });
        return BigInt(gasPriceHex);
    } catch {
        return 30n * 10n ** 9n;
    }
}

async function getBnbGasPrice() {
    if (!bnbProvider) return 3n * 10n ** 9n;
    try {
        const gasPriceHex = await bnbProvider.request({ method: 'eth_gasPrice' });
        return BigInt(gasPriceHex);
    } catch {
        return 3n * 10n ** 9n;
    }
}

async function getMaxEth() {
    if (ethBalanceWei === null) return '0';
    const gasPrice = await getEthGasPrice();
    const gasCost = ETH_GAS_LIMIT * gasPrice;
    let maxSendWei = ethBalanceWei - gasCost;
    if (maxSendWei < 0n) maxSendWei = 0n;
    return (Number(maxSendWei) / 1e18).toFixed(6);
}

async function getMaxSol() {
    if (solBalanceLamports === null) return '0';
    const maxLamports = Math.max(0, solBalanceLamports - SOL_FIXED_FEE_LAMPORTS);
    return (maxLamports / 1e9).toFixed(9);
}

async function getMaxBnb() {
    if (bnbBalanceWei === null) return '0';
    const gasPrice = await getBnbGasPrice();
    const gasCost = BNB_GAS_LIMIT * gasPrice;
    let maxSendWei = bnbBalanceWei - gasCost;
    if (maxSendWei < 0n) maxSendWei = 0n;
    return (Number(maxSendWei) / 1e18).toFixed(6);
}