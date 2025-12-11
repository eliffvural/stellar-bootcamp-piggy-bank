import { Address, Contract, Networks, SorobanRpc, TransactionBuilder } from '@stellar/stellar-sdk'
import { useCallback, useEffect, useState } from 'react'
// DİREKT ALBEDO İMPORTU (Aracı yok, Kit yok)
import albedo from '@albedo-link/intent'
import './App.css'

// ---------------------------------------------------------
// AYARLAR
// ---------------------------------------------------------
const CONTRACT_ID = import.meta.env.VITE_CONTRACT_ID || 'CAPDHEROSC7NWRUAQIFB3TYJQIXBMZQAMXPC5YESWCXSF7RYJUIB7U2X'
const NETWORK_PASSPHRASE = import.meta.env.VITE_NETWORK_PASSPHRASE || Networks.TESTNET
const RPC_URL = import.meta.env.VITE_SOROBAN_RPC_URL || 'https://soroban-testnet.stellar.org'

function App() {
  const [connected, setConnected] = useState(false)
  const [publicKey, setPublicKey] = useState<string>('')
  
  const [contract, setContract] = useState<Contract | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  
  // Veriler
  const [token, setToken] = useState<string>('')
  const [beneficiary, setBeneficiary] = useState<string>('')
  const [parent, setParent] = useState<string>('')
  const [unlockTimestamp, setUnlockTimestamp] = useState<number>(0)
  const [balance, setBalance] = useState<string>('0')
  
  // Formlar
  const [depositAmount, setDepositAmount] = useState<string>('')
  const [newUnlockTimestamp, setNewUnlockTimestamp] = useState<string>('')
  const [initToken, setInitToken] = useState<string>('')
  const [initBeneficiary, setInitBeneficiary] = useState<string>('')
  const [initParent, setInitParent] = useState<string>('')
  const [initUnlockTimestamp, setInitUnlockTimestamp] = useState<string>('')

  useEffect(() => {
    try {
      setContract(new Contract(CONTRACT_ID))
    } catch (e) {
      console.error("Kontrat hatası:", e)
    }
  }, [])

  // ---------------------------------------------------------
  // 1. BAĞLANTI (ALBEDO POPUP)
  // ---------------------------------------------------------
  const connectWallet = async () => {
    setLoading(true)
    setError('')
    try {
      // Bu fonksiyon tarayıcıda yeni bir pencere açar
      // Antivirüsler bunu engelleyemez çünkü normal bir web sitesidir.
      const result = await albedo.publicKey({
        token: 'DappLogin' // İsteğe bağlı güvenlik tokenı
      })

      if (result.pubkey) {
        setPublicKey(result.pubkey)
        setConnected(true)
        if (!initParent) setInitParent(result.pubkey)
      }
    } catch (e: any) {
      setError(e.message || "Bağlantı penceresi kapatıldı veya hata oluştu.")
    } finally {
      setLoading(false)
    }
  }

  // ---------------------------------------------------------
  // 2. BİLGİLERİ YÜKLE
  // ---------------------------------------------------------
  const loadContractInfo = useCallback(async () => {
    if (!contract || !publicKey) return
    
    try {
      const server = new SorobanRpc.Server(RPC_URL)
      try {
        const tx = contract.call('get_token')
        const sim = await server.simulateTransaction(tx)
        
        if (SorobanRpc.isSimulationSuccess(sim)) {
          setIsInitialized(true)
          setToken(sim.result.toString().replace(/"/g, ''))

          const getVal = async (method: string) => {
             const op = contract.call(method)
             const res = await server.simulateTransaction(op)
             return SorobanRpc.isSimulationSuccess(res) ? res.result.toString().replace(/"/g, '') : ''
          }

          setBeneficiary(await getVal('get_beneficiary'))
          setParent(await getVal('get_parent'))
          setBalance(await getVal('balance'))
          const ts = await getVal('get_unlock_timestamp')
          setUnlockTimestamp(Number(ts) || 0)
        } else {
          setIsInitialized(false)
        }
      } catch (e) {
        setIsInitialized(false)
      }
    } catch (e) {
      console.error("Veri hatası:", e)
    }
  }, [contract, publicKey])

  useEffect(() => {
    if (connected) loadContractInfo()
  }, [connected, loadContractInfo])

  // ---------------------------------------------------------
  // 3. İŞLEM İMZALAMA (ALBEDO POPUP)
  // ---------------------------------------------------------
  const sendTx = async (operation: any, successMessage: string) => {
    if (!contract || !publicKey) return
    setLoading(true)
    setError('')

    try {
      const server = new SorobanRpc.Server(RPC_URL)
      const source = await server.getAccount(publicKey)

      const tx = new TransactionBuilder(source, {
        fee: '100',
        networkPassphrase: NETWORK_PASSPHRASE,
      }).addOperation(operation).setTimeout(30).build()

      const sim = await server.simulateTransaction(tx)
      if (SorobanRpc.isSimulationError(sim)) throw new Error(`Simülasyon Hatası: ${sim.error}`)

      const preparedTx = SorobanRpc.assembleTransaction(tx, sim).build()

      // ALBEDO İLE İMZALA
      // Bu kısım yine bir popup açar ve kullanıcıdan onay ister
      const result = await albedo.tx({
        xdr: preparedTx.toXDR(),
        network: NETWORK_PASSPHRASE
      })

      if (!result.signed_envelope_xdr) throw new Error("İmzalama reddedildi.")

      // İmzalı XDR'ı Albedo'dan alıp ağa gönderiyoruz
      const res = await server.sendTransaction(
          TransactionBuilder.fromXDR(result.signed_envelope_xdr, NETWORK_PASSPHRASE)
      )

      if (res.status === 'ERROR') throw new Error("Gönderim başarısız: " + JSON.stringify(res))

      await new Promise(r => setTimeout(r, 4000))
      await loadContractInfo()
      alert(successMessage)
      
      setDepositAmount('')
      setNewUnlockTimestamp('')

    } catch (e: any) {
      // Albedo hataları genelde nettir
      setError(e.message || "İşlem başarısız")
    } finally {
      setLoading(false)
    }
  }

  // --- HANDLERS ---
  const handleInitialize = () => {
    if (!contract) return
    const op = contract.call('initialize', {
      token: new Address(initToken),
      beneficiary: new Address(initBeneficiary),
      parent: new Address(initParent),
      unlock_timestamp: BigInt(initUnlockTimestamp)
    })
    sendTx(op, "Kurulum Tamamlandı!")
  }
  const handleDeposit = () => {
    if (!contract) return
    const op = contract.call('deposit', { from: new Address(publicKey), amount: BigInt(depositAmount) })
    sendTx(op, "Para Yatırıldı!")
  }
  const handleExtendLock = () => {
    if (!contract) return
    const op = contract.call('extend_lock', { new_unlock_timestamp: BigInt(newUnlockTimestamp) })
    sendTx(op, "Süre Uzatıldı!")
  }
  const handleWithdraw = () => {
    if (!contract) return
    const op = contract.call('withdraw', { to: new Address(publicKey) })
    sendTx(op, "Para Çekildi!")
  }

  const formatDate = (ts: number) => ts ? new Date(ts * 1000).toLocaleString('tr-TR') : 'Yok'
  const isUnlocked = () => unlockTimestamp && Date.now() / 1000 >= unlockTimestamp
  const futureTs = (years: number) => Math.floor(new Date().setFullYear(new Date().getFullYear() + years) / 1000).toString()

  return (
    <div className="app">
      <header className="app-header">
        <h1>🐷 Çocuk Kumbarası</h1>
        <p>Albedo Cüzdan Entegrasyonu</p>
      </header>

      <div className="container">
        {error && <div className="error-box">⚠️ {error}</div>}

        {!connected ? (
          <div className="card connect-card">
            <h2>Hoş Geldiniz</h2>
            <p style={{marginBottom: '20px', color: '#666'}}>
               Devam etmek için Albedo cüzdanını kullanın.<br/>
               (Web tabanlıdır, kurulum gerektirmez)
            </p>
            <button onClick={connectWallet} disabled={loading} className="btn-primary">
              {loading ? 'Pencere Açılıyor...' : 'Albedo ile Bağlan'}
            </button>
          </div>
        ) : (
          <>
            <div className="wallet-bar">
              <span>✅ {publicKey.substring(0, 6)}...{publicKey.slice(-4)}</span>
              <button onClick={() => setConnected(false)} className="btn-text">Çıkış</button>
            </div>

            {!isInitialized ? (
              <div className="card">
                <h2>🚀 Kurulum</h2>
                <div className="form-grid">
                  <input placeholder="Token (XLM/USDC)" value={initToken} onChange={e => setInitToken(e.target.value)} />
                  <input placeholder="Beneficiary (Çocuk)" value={initBeneficiary} onChange={e => setInitBeneficiary(e.target.value)} />
                  <input placeholder="Parent (Ebeveyn)" value={initParent} onChange={e => setInitParent(e.target.value)} />
                  <div className="date-input-group">
                    <input type="number" placeholder="Timestamp" value={initUnlockTimestamp} onChange={e => setInitUnlockTimestamp(e.target.value)} />
                    <button onClick={() => setInitUnlockTimestamp(futureTs(1))}>1 Yıl</button>
                  </div>
                  <button onClick={handleInitialize} disabled={loading} className="btn-success full-width">Başlat</button>
                </div>
              </div>
            ) : (
              <>
                <div className="stats-grid">
                  <div className="stat-card">
                     <label>Bakiye</label>
                     <strong>{balance}</strong>
                  </div>
                  <div className="stat-card">
                     <label>Tarih</label>
                     <strong>{formatDate(unlockTimestamp)}</strong>
                  </div>
                </div>

                <div className="actions-grid">
                  <div className="card action-card">
                    <h3>📥 Yatır</h3>
                    <input type="number" placeholder="Miktar" value={depositAmount} onChange={e => setDepositAmount(e.target.value)} />
                    <button onClick={handleDeposit} disabled={loading} className="btn-primary">Yatır</button>
                  </div>
                   <div className="card action-card">
                    <h3>💸 Çek</h3>
                    <button onClick={handleWithdraw} disabled={loading || !isUnlocked()} className="btn-success">Çek</button>
                  </div>
                </div>
                <button onClick={loadContractInfo} className="btn-secondary refresh-btn">Yenile</button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default App