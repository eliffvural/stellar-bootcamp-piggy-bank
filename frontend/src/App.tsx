import { useState, useEffect } from 'react'
import { Contract, Networks, SorobanRpc, Address } from '@stellar/stellar-sdk'
import * as FreighterApi from '@stellar/freighter-api'
import './App.css'

// TypeScript için window tipi
declare global {
  interface Window {
    freighterApi?: any
  }
}

// Kontrat adresi (testnet'te deploy edilen kontrat)
const CONTRACT_ID = 'CAPDHEROSC7NWRUAQIFB3TYJQIXBMZQAMXPC5YESWCXSF7RYJUIB7U2X'
const NETWORK = Networks.TESTNET
const RPC_URL = 'https://soroban-testnet.stellar.org'

function App() {
  const [connected, setConnected] = useState(false)
  const [publicKey, setPublicKey] = useState<string>('')
  const [contract, setContract] = useState<Contract | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [isInitialized, setIsInitialized] = useState(false)
  
  // Kontrat bilgileri
  const [token, setToken] = useState<string>('')
  const [beneficiary, setBeneficiary] = useState<string>('')
  const [parent, setParent] = useState<string>('')
  const [unlockTimestamp, setUnlockTimestamp] = useState<number>(0)
  const [balance, setBalance] = useState<string>('0')
  
  // Form state
  const [depositAmount, setDepositAmount] = useState<string>('')
  const [newUnlockTimestamp, setNewUnlockTimestamp] = useState<string>('')
  
  // Initialize form state
  const [initToken, setInitToken] = useState<string>('')
  const [initBeneficiary, setInitBeneficiary] = useState<string>('')
  const [initParent, setInitParent] = useState<string>('')
  const [initUnlockTimestamp, setInitUnlockTimestamp] = useState<string>('')

  useEffect(() => {
    checkConnection()
    initializeContract()
  }, [])

  useEffect(() => {
    if (connected && contract) {
      loadContractInfo()
    }
  }, [connected, contract])

  // Debug: connected ve actions durumunu logla
  useEffect(() => {
    console.log('Connected:', connected)
    console.log('Is Initialized:', isInitialized)
    console.log('Public Key:', publicKey)
  }, [connected, isInitialized, publicKey])

  const checkConnection = async () => {
    try {
      // Freighter API kontrolü
      if (typeof FreighterApi.isConnected !== 'function') {
        console.log('Freighter API not available')
        return
      }

      const isFreighterConnected = await FreighterApi.isConnected()
      if (isFreighterConnected) {
        // getPublicKey kullan
        if (typeof FreighterApi.getPublicKey === 'function') {
          const publicKey = await FreighterApi.getPublicKey()
          if (publicKey) {
            setConnected(true)
            setPublicKey(publicKey)
            if (!initParent) setInitParent(publicKey)
          }
        }
      }
    } catch (err) {
      // Sessizce hata yok say - extension yüklü olmayabilir
      console.log('Freighter not connected:', err)
    }
  }

  const initializeContract = () => {
    try {
      const contractInstance = new Contract(CONTRACT_ID)
      setContract(contractInstance)
    } catch (err) {
      setError('Kontrat başlatılamadı: ' + (err as Error).message)
    }
  }

  const loadContractInfo = async () => {
    if (!contract) return
    
    try {
      setError('')
      const server = new SorobanRpc.Server(RPC_URL)
      
      // Önce token'ı kontrol et - eğer bu başarılı olursa kontrat initialize edilmiş
      try {
        const tokenOp = contract.call('get_token')
        const tokenSim = await server.simulateTransaction(tokenOp)
        if (tokenSim.result) {
          setToken(tokenSim.result.toString())
          setIsInitialized(true)
          
          // Diğer bilgileri de yükle
          try {
            const beneficiaryOp = contract.call('get_beneficiary')
            const beneficiarySim = await server.simulateTransaction(beneficiaryOp)
            if (beneficiarySim.result) {
              setBeneficiary(beneficiarySim.result.toString())
            }
          } catch (e) {
            console.log('Beneficiary not loaded:', e)
          }
          
          try {
            const parentOp = contract.call('get_parent')
            const parentSim = await server.simulateTransaction(parentOp)
            if (parentSim.result) {
              setParent(parentSim.result.toString())
            }
          } catch (e) {
            console.log('Parent not loaded:', e)
          }
          
          try {
            const unlockOp = contract.call('get_unlock_timestamp')
            const unlockSim = await server.simulateTransaction(unlockOp)
            if (unlockSim.result) {
              setUnlockTimestamp(Number(unlockSim.result) || 0)
            }
          } catch (e) {
            console.log('Unlock timestamp not loaded:', e)
          }
          
          try {
            const balanceOp = contract.call('balance')
            const balanceSim = await server.simulateTransaction(balanceOp)
            if (balanceSim.result) {
              setBalance(balanceSim.result.toString())
            }
          } catch (e) {
            console.log('Balance not loaded:', e)
          }
        } else {
          setIsInitialized(false)
        }
      } catch (err: any) {
        // Kontrat henüz initialize edilmemiş
        setIsInitialized(false)
        setToken('')
        setBeneficiary('')
        setParent('')
        setUnlockTimestamp(0)
        setBalance('0')
      }
    } catch (err: any) {
      console.error('Load contract info error:', err)
      setIsInitialized(false)
    }
  }

  const connectWallet = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Freighter API'den direkt getPublicKey kullan
      // getPublicKey otomatik olarak izin ister
      const publicKey = await FreighterApi.getPublicKey()
      
      if (publicKey) {
        setConnected(true)
        setPublicKey(publicKey)
        if (!initParent) setInitParent(publicKey)
        console.log('Wallet connected successfully:', publicKey)
      } else {
        setError('Freighter cüzdanı bulunamadı veya izin verilmedi. Lütfen Freighter extension\'ını yükleyin ve sayfayı yenileyin: https://freighter.app/')
      }
    } catch (err: any) {
      const errorMsg = err?.message || 'Bilinmeyen hata'
      console.error('Connect wallet error:', err)
      console.error('Error details:', {
        message: errorMsg,
        stack: err?.stack,
        name: err?.name
      })
      
      // Daha açıklayıcı hata mesajları
      if (errorMsg.includes('User rejected') || errorMsg.includes('denied') || errorMsg.includes('rejected')) {
        setError('Cüzdan bağlantısı reddedildi. Lütfen Freighter cüzdanınızda izin verin.')
      } else if (errorMsg.includes('not found') || errorMsg.includes('undefined') || errorMsg.includes('is not a function')) {
        setError('Freighter cüzdanı bulunamadı. Lütfen Freighter extension\'ını yükleyin: https://freighter.app/')
      } else {
        setError('Cüzdan bağlantısı başarısız: ' + errorMsg + '. Console\'u kontrol edin (F12).')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleInitialize = async () => {
    if (!contract || !publicKey || !initToken || !initBeneficiary || !initParent || !initUnlockTimestamp) {
      setError('Lütfen tüm alanları doldurun')
      return
    }

    try {
      setLoading(true)
      setError('')
      
      const server = new SorobanRpc.Server(RPC_URL)
      const sourceAccount = await server.getAccount(publicKey)
      
      const tokenAddress = new Address(initToken)
      const beneficiaryAddress = new Address(initBeneficiary)
      const parentAddress = new Address(initParent)
      
      const operation = contract.call('initialize', {
        token: tokenAddress,
        beneficiary: beneficiaryAddress,
        parent: parentAddress,
        unlock_timestamp: BigInt(initUnlockTimestamp)
      })
      
      const transaction = new SorobanRpc.TransactionBuilder(sourceAccount, {
        fee: '100',
        networkPassphrase: NETWORK,
      })
        .addOperation(operation)
        .setTimeout(30)
        .build()
      
      const signedTx = await FreighterApi.setAllowed({
        transaction: transaction.toXDR(),
        network: NETWORK,
      })
      
      const txResult = await server.sendTransaction(signedTx)
      console.log('Initialize transaction:', txResult)
      
      setTimeout(() => {
        loadContractInfo()
      }, 3000)
      
      alert('Kontrat başarıyla initialize edildi!')
      setInitToken('')
      setInitBeneficiary('')
      setInitParent('')
      setInitUnlockTimestamp('')
    } catch (err) {
      setError('Initialize hatası: ' + (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleDeposit = async () => {
    if (!contract || !publicKey || !depositAmount) {
      setError('Lütfen miktar girin')
      return
    }

    if (!isInitialized) {
      setError('Önce kontratı initialize etmelisiniz')
      return
    }

    try {
      setLoading(true)
      setError('')
      
      const server = new SorobanRpc.Server(RPC_URL)
      const sourceAccount = await server.getAccount(publicKey)
      const fromAddress = new Address(publicKey)
      
      const operation = contract.call('deposit', {
        from: fromAddress,
        amount: BigInt(depositAmount)
      })
      
      const transaction = new SorobanRpc.TransactionBuilder(sourceAccount, {
        fee: '100',
        networkPassphrase: NETWORK,
      })
        .addOperation(operation)
        .setTimeout(30)
        .build()
      
      const signedTx = await FreighterApi.setAllowed({
        transaction: transaction.toXDR(),
        network: NETWORK,
      })
      
      const txResult = await server.sendTransaction(signedTx)
      console.log('Deposit transaction:', txResult)
      
      setTimeout(() => {
        loadContractInfo()
      }, 2000)
      
      setDepositAmount('')
      alert('Para yatırma işlemi başlatıldı!')
    } catch (err) {
      setError('Para yatırma hatası: ' + (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleExtendLock = async () => {
    if (!contract || !publicKey || !newUnlockTimestamp) {
      setError('Lütfen yeni kilit tarihi girin')
      return
    }

    if (!isInitialized) {
      setError('Önce kontratı initialize etmelisiniz')
      return
    }

    try {
      setLoading(true)
      setError('')
      
      const server = new SorobanRpc.Server(RPC_URL)
      const sourceAccount = await server.getAccount(publicKey)
      
      const operation = contract.call('extend_lock', {
        new_unlock_timestamp: BigInt(newUnlockTimestamp)
      })
      
      const transaction = new SorobanRpc.TransactionBuilder(sourceAccount, {
        fee: '100',
        networkPassphrase: NETWORK,
      })
        .addOperation(operation)
        .setTimeout(30)
        .build()
      
      const signedTx = await FreighterApi.setAllowed({
        transaction: transaction.toXDR(),
        network: NETWORK,
      })
      
      const txResult = await server.sendTransaction(signedTx)
      console.log('Extend lock transaction:', txResult)
      
      setTimeout(() => {
        loadContractInfo()
      }, 2000)
      
      setNewUnlockTimestamp('')
      alert('Kilit uzatma işlemi başlatıldı!')
    } catch (err) {
      setError('Kilit uzatma hatası: ' + (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleWithdraw = async () => {
    if (!contract || !publicKey) {
      setError('Cüzdan bağlı değil')
      return
    }

    if (!isInitialized) {
      setError('Önce kontratı initialize etmelisiniz')
      return
    }

    try {
      setLoading(true)
      setError('')
      
      const server = new SorobanRpc.Server(RPC_URL)
      const sourceAccount = await server.getAccount(publicKey)
      const toAddress = new Address(publicKey)
      
      const operation = contract.call('withdraw', {
        to: toAddress
      })
      
      const transaction = new SorobanRpc.TransactionBuilder(sourceAccount, {
        fee: '100',
        networkPassphrase: NETWORK,
      })
        .addOperation(operation)
        .setTimeout(30)
        .build()
      
      const signedTx = await FreighterApi.setAllowed({
        transaction: transaction.toXDR(),
        network: NETWORK,
      })
      
      const txResult = await server.sendTransaction(signedTx)
      console.log('Withdraw transaction:', txResult)
      
      setTimeout(() => {
        loadContractInfo()
      }, 2000)
      
      alert('Para çekme işlemi başlatıldı!')
    } catch (err) {
      setError('Para çekme hatası: ' + (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (timestamp: number) => {
    if (!timestamp) return 'Henüz ayarlanmamış'
    return new Date(Number(timestamp) * 1000).toLocaleString('tr-TR')
  }

  const isUnlocked = () => {
    if (!unlockTimestamp) return false
    return Date.now() / 1000 >= unlockTimestamp
  }

  const calculateFutureTimestamp = (years: number) => {
    const futureDate = new Date()
    futureDate.setFullYear(futureDate.getFullYear() + years)
    return Math.floor(futureDate.getTime() / 1000).toString()
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🐷 Çocuk Kumbarası (PiggyBank)</h1>
        <p>Zaman Kilitli Tasarruf Uygulaması</p>
      </header>

      <div className="container">
        {!connected ? (
          <div className="connect-section">
            <h2>Cüzdan Bağlantısı</h2>
            <p>Uygulamayı kullanmak için Freighter cüzdanınızı bağlayın</p>
            <button onClick={connectWallet} disabled={loading} className="btn-primary">
              {loading ? 'Bağlanıyor...' : 'Freighter Cüzdanını Bağla'}
            </button>
          </div>
        ) : (
          <>
            <div className="wallet-info">
              <h3>Bağlı Cüzdan</h3>
              <p className="address">{publicKey}</p>
              <button onClick={() => setConnected(false)} className="btn-secondary">
                Bağlantıyı Kes
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {!isInitialized && (
              <div className="initialize-section">
                <h2>🚀 Kontratı Initialize Et</h2>
                <p className="info-text">Kontratı kullanmaya başlamak için önce initialize etmelisiniz. Initialize edildikten sonra aşağıdaki işlemleri kullanabilirsiniz.</p>
                
                <div className="form-group">
                  <label>Token Kontrat Adresi:</label>
                  <input
                    type="text"
                    placeholder="Token kontrat ID'si (örn: CAPD...)"
                    value={initToken}
                    onChange={(e) => setInitToken(e.target.value)}
                    className="input"
                  />
                  <small>Testnet'te deploy edilmiş bir token kontrat ID'si girin</small>
                </div>

                <div className="form-group">
                  <label>Beneficiary (Çocuk) Adresi:</label>
                  <input
                    type="text"
                    placeholder="Beneficiary adresi"
                    value={initBeneficiary}
                    onChange={(e) => setInitBeneficiary(e.target.value)}
                    className="input"
                  />
                </div>

                <div className="form-group">
                  <label>Parent (Ebeveyn) Adresi:</label>
                  <input
                    type="text"
                    placeholder="Parent adresi"
                    value={initParent}
                    onChange={(e) => setInitParent(e.target.value)}
                    className="input"
                  />
                  <small>Varsayılan: Bağlı cüzdan adresiniz</small>
                </div>

                <div className="form-group">
                  <label>Kilit Açılma Timestamp:</label>
                  <input
                    type="number"
                    placeholder="Unix timestamp (örn: 1735689600)"
                    value={initUnlockTimestamp}
                    onChange={(e) => setInitUnlockTimestamp(e.target.value)}
                    className="input"
                  />
                  <div className="timestamp-helpers">
                    <button 
                      type="button"
                      onClick={() => setInitUnlockTimestamp(calculateFutureTimestamp(1))}
                      className="btn-timestamp"
                    >
                      1 Yıl Sonra
                    </button>
                    <button 
                      type="button"
                      onClick={() => setInitUnlockTimestamp(calculateFutureTimestamp(5))}
                      className="btn-timestamp"
                    >
                      5 Yıl Sonra
                    </button>
                    <button 
                      type="button"
                      onClick={() => setInitUnlockTimestamp(calculateFutureTimestamp(10))}
                      className="btn-timestamp"
                    >
                      10 Yıl Sonra
                    </button>
                  </div>
                  <small>Unix timestamp (saniye cinsinden). Örnek: 1 yıl sonra için butona tıklayın.</small>
                </div>

                <button 
                  onClick={handleInitialize} 
                  disabled={loading || !initToken || !initBeneficiary || !initParent || !initUnlockTimestamp}
                  className="btn-primary btn-large"
                >
                  {loading ? 'İşleniyor...' : 'Kontratı Initialize Et'}
                </button>
              </div>
            )}

            {isInitialized && (
              <div className="contract-info">
                  <h2>Kontrat Bilgileri</h2>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Token Adresi:</label>
                      <span>{token || 'Henüz ayarlanmamış'}</span>
                    </div>
                    <div className="info-item">
                      <label>Beneficiary (Çocuk):</label>
                      <span>{beneficiary || 'Henüz ayarlanmamış'}</span>
                    </div>
                    <div className="info-item">
                      <label>Parent (Ebeveyn):</label>
                      <span>{parent || 'Henüz ayarlanmamış'}</span>
                    </div>
                    <div className="info-item">
                      <label>Kilit Açılma Tarihi:</label>
                      <span>{formatDate(unlockTimestamp)}</span>
                    </div>
                    <div className="info-item">
                      <label>Mevcut Bakiye:</label>
                      <span className="balance">{balance} token</span>
                    </div>
                    <div className="info-item">
                      <label>Durum:</label>
                      <span className={isUnlocked() ? 'status-unlocked' : 'status-locked'}>
                        {isUnlocked() ? '🔓 Kilit Açıldı' : '🔒 Kilitli'}
                      </span>
                    </div>
                  </div>
                </div>
            )}

            {/* İşlemler her zaman görünür - cüzdan bağlıyken */}
            {connected && (
              <div className="actions-section" style={{ display: 'block', marginTop: '2rem' }}>
                <h2 style={{ marginBottom: '1.5rem', color: '#333', fontSize: '1.8rem' }}>💼 İşlemler</h2>
                <div className="actions" style={{ display: 'grid', visibility: 'visible' }}>
                <div className="action-card">
                  <h3>💰 Para Yatır</h3>
                  <p>Kumbara içine para yatırın</p>
                {!isInitialized && (
                  <div className="warning-box">
                    ⚠️ Önce kontratı initialize etmelisiniz
                  </div>
                )}
                <input
                  type="number"
                  placeholder="Miktar"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="input"
                  disabled={!isInitialized}
                />
                <button 
                  onClick={handleDeposit} 
                  disabled={loading || !depositAmount || !isInitialized} 
                  className="btn-primary"
                >
                  {loading ? 'İşleniyor...' : 'Para Yatır'}
                </button>
              </div>

              <div className="action-card">
                <h3>⏰ Kilit Uzat</h3>
                <p>Kilit süresini uzatın (sadece ebeveyn)</p>
                {!isInitialized && (
                  <div className="warning-box">
                    ⚠️ Önce kontratı initialize etmelisiniz
                  </div>
                )}
                {isInitialized && publicKey !== parent && (
                  <div className="warning-box">
                    ⚠️ Sadece parent (ebeveyn) bu işlemi yapabilir
                  </div>
                )}
                <input
                  type="number"
                  placeholder="Yeni Unix Timestamp"
                  value={newUnlockTimestamp}
                  onChange={(e) => setNewUnlockTimestamp(e.target.value)}
                  className="input"
                  disabled={!isInitialized || publicKey !== parent}
                />
                <button 
                  onClick={handleExtendLock} 
                  disabled={loading || !newUnlockTimestamp || !isInitialized || publicKey !== parent} 
                  className="btn-primary"
                >
                  {loading ? 'İşleniyor...' : 'Kilit Uzat'}
                </button>
              </div>

              <div className="action-card">
                <h3>💸 Para Çek</h3>
                <p>Kilit açıldıktan sonra parayı çekin (sadece beneficiary)</p>
                {!isInitialized && (
                  <div className="warning-box">
                    ⚠️ Önce kontratı initialize etmelisiniz
                  </div>
                )}
                {isInitialized && publicKey !== beneficiary && (
                  <div className="warning-box">
                    ⚠️ Sadece beneficiary (çocuk) bu işlemi yapabilir
                  </div>
                )}
                {isInitialized && publicKey === beneficiary && !isUnlocked() && (
                  <div className="warning-box">
                    ⚠️ Kilit henüz açılmadı. Kilit tarihi: {formatDate(unlockTimestamp)}
                  </div>
                )}
                <button 
                  onClick={handleWithdraw} 
                  disabled={loading || !isInitialized || publicKey !== beneficiary || !isUnlocked()} 
                  className="btn-success"
                >
                  {loading ? 'İşleniyor...' : 'Para Çek'}
                </button>
              </div>
              </div>
      </div>
            )}

            {isInitialized && (
              <div className="refresh-section">
                <button onClick={loadContractInfo} className="btn-secondary">
                  🔄 Bilgileri Yenile
        </button>
              </div>
            )}
          </>
        )}
      </div>

      <footer className="app-footer">
        <p>Stellar Soroban Testnet • Kontrat ID: {CONTRACT_ID.substring(0, 20)}...</p>
      </footer>
    </div>
  )
}

export default App
