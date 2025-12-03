# 🐷 Çocuk Kumbarası Projesi - Devam Rehberi

## 📍 Şu Anki Durum

✅ **Tamamlananlar:**
- Smart contract geliştirildi ve testnet'e deploy edildi
- Frontend arayüzü oluşturuldu ve responsive yapıldı
- Freighter cüzdan entegrasyonu yapıldı
- Kontrat ID: `CAPDHEROSC7NWRUAQIFB3TYJQIXBMZQAMXPC5YESWCXSF7RYJUIB7U2X`

## 🚀 Sonraki Adımlar

### 1. Kontratı Initialize Etme

Kontratı kullanmaya başlamak için önce **initialize** etmen gerekiyor. İki yöntem var:

#### Yöntem A: Stellar CLI ile (Terminal)

```powershell
# 1. Token kontratını deploy et (eğer yoksa)
cd temp-soroban-examples/token
stellar contract build
stellar contract deploy --wasm target/wasm32v1-none/release/token.wasm --source-account piggybank-deployer --network testnet --alias test-token

# 2. Token kontrat ID'sini al
stellar keys address test-token  # veya kontrat ID'sini kopyala

# 3. Unix timestamp hesapla (örnek: 1 yıl sonra)
# PowerShell'de:
$futureDate = (Get-Date).AddYears(1)
$timestamp = [Math]::Floor([decimal]($futureDate - (Get-Date "1970-01-01")).TotalSeconds)
Write-Host "Unlock timestamp: $timestamp"

# 4. Kontratı initialize et
stellar contract invoke `
  --id piggybank `
  --source-account piggybank-deployer `
  --network testnet `
  -- initialize `
  --token <TOKEN_CONTRACT_ID> `
  --beneficiary GCIV2TJGWRHVIL6WHOO25K3AFJPBUMKUQBONNBYN34ORRLAS7Y3RWA5D `
  --parent GCQTK746FAGQM5YNXBNLU3SCEPGCDGQ26NSKCAYBG5JDQDLI7L5IPB45 `
  --unlock_timestamp $timestamp
```

#### Yöntem B: Frontend Arayüzü ile (Yakında)

Frontend'e initialize fonksiyonu eklenebilir. Şu an için CLI kullan.

### 2. Token Kontratı Oluşturma

Eğer token kontratın yoksa, Soroban examples'dan deploy edebilirsin:

```powershell
cd temp-soroban-examples/token
stellar contract build
stellar contract deploy --wasm target/wasm32v1-none/release/token.wasm --source-account piggybank-deployer --network testnet --alias my-token
```

### 3. Frontend'de İşlemler

#### Para Yatırma (Deposit)
1. Freighter cüzdanını bağla
2. "Para Yatır" bölümüne git
3. Miktar gir
4. "Para Yatır" butonuna tıkla
5. Freighter'da işlemi onayla

#### Kilit Uzatma (Extend Lock) - Sadece Parent
1. Parent hesabıyla bağlan
2. "Kilit Uzat" bölümüne git
3. Yeni Unix timestamp gir (mevcut olandan büyük olmalı)
4. "Kilit Uzat" butonuna tıkla
5. Freighter'da işlemi onayla

#### Para Çekme (Withdraw) - Sadece Beneficiary, Kilit Açıldıktan Sonra
1. Beneficiary hesabıyla bağlan
2. Kilit açılma tarihinin geçtiğinden emin ol
3. "Para Çek" bölümüne git
4. "Para Çek" butonuna tıkla
5. Freighter'da işlemi onayla

### 4. Unix Timestamp Hesaplama

Kilit tarihi için Unix timestamp gerekiyor. Hesaplama yöntemleri:

**PowerShell:**
```powershell
# 1 yıl sonra
$futureDate = (Get-Date).AddYears(1)
$timestamp = [Math]::Floor([decimal]($futureDate - (Get-Date "1970-01-01")).TotalSeconds)

# Belirli bir tarih
$targetDate = Get-Date "2026-12-31"
$timestamp = [Math]::Floor([decimal]($targetDate - (Get-Date "1970-01-01")).TotalSeconds)
```

**Online Araçlar:**
- https://www.unixtimestamp.com/
- https://epochconverter.com/

**JavaScript:**
```javascript
// 1 yıl sonra
const oneYearLater = new Date();
oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
const timestamp = Math.floor(oneYearLater.getTime() / 1000);
```

### 5. Test Senaryoları

#### Senaryo 1: Tam Akış Testi
1. ✅ Kontratı initialize et
2. ✅ Parent olarak para yatır
3. ✅ Başka bir hesaptan da para yatır
4. ✅ Parent olarak kilit uzat
5. ✅ Kilit tarihi geçene kadar bekle (veya timestamp'i geçmiş bir tarih kullan)
6. ✅ Beneficiary olarak para çek

#### Senaryo 2: Hata Senaryoları
1. ❌ Kilit açılmadan beneficiary para çekmeye çalış (başarısız olmalı)
2. ❌ Beneficiary olarak kilit uzatmaya çalış (başarısız olmalı)
3. ❌ Parent olarak kilit kısaltmaya çalış (başarısız olmalı)
4. ❌ Başka biri para çekmeye çalış (başarısız olmalı)

### 6. Frontend İyileştirmeleri (Opsiyonel)

#### Eklenebilecek Özellikler:
- [ ] Initialize fonksiyonu frontend'e ekle
- [ ] Transaction durumu gösterimi (pending, success, error)
- [ ] Transaction geçmişi
- [ ] Loading spinner'ları
- [ ] Toast notification'lar
- [ ] Dark mode
- [ ] Çoklu dil desteği
- [ ] Grafik ve istatistikler
- [ ] QR kod ile adres paylaşımı

### 7. Kontrat Bilgilerini Kontrol Etme

```powershell
# Kontrat bilgilerini görüntüle
stellar contract invoke --id piggybank --source-account piggybank-deployer --network testnet -- get_token
stellar contract invoke --id piggybank --source-account piggybank-deployer --network testnet -- get_beneficiary
stellar contract invoke --id piggybank --source-account piggybank-deployer --network testnet -- get_parent
stellar contract invoke --id piggybank --source-account piggybank-deployer --network testnet -- get_unlock_timestamp
stellar contract invoke --id piggybank --source-account piggybank-deployer --network testnet -- balance
```

### 8. Hesapları Yönetme

```powershell
# Tüm hesapları listele
stellar keys ls

# Hesap adresini görüntüle
stellar keys address piggybank-deployer
stellar keys address test-beneficiary
stellar keys address test-parent

# Hesap bakiyesini kontrol et
stellar keys balance piggybank-deployer --network testnet
```

### 9. Sorun Giderme

#### Problem: "Contract not initialized"
**Çözüm:** Kontratı initialize et (yukarıdaki adımları takip et)

#### Problem: "Insufficient balance"
**Çözüm:** Hesabı fonla:
```powershell
stellar keys fund <hesap-adi> --network testnet
```

#### Problem: "Not unlocked"
**Çözüm:** Kilit tarihi henüz gelmemiş. Ya bekle ya da kilit uzat.

#### Problem: "Must extend lock"
**Çözüm:** Kilit sadece ileriye uzatılabilir. Daha büyük bir timestamp kullan.

#### Problem: Frontend'de işlem çalışmıyor
**Çözüm:** 
- Freighter cüzdanının yüklü ve açık olduğundan emin ol
- Testnet network'ünde olduğundan emin ol
- Browser console'da hataları kontrol et

### 10. Mainnet'e Geçiş (İleride)

Mainnet'e geçmeden önce:
1. ✅ Testnet'te tüm senaryoları test et
2. ✅ Güvenlik audit yap (opsiyonel)
3. ✅ Yeterli XLM'e sahip ol
4. ✅ Kontratı mainnet'e deploy et
5. ✅ Frontend'i mainnet'e yönlendir

## 📚 Faydalı Kaynaklar

- **Stellar Dokümantasyon:** https://developers.stellar.org/
- **Soroban Dokümantasyon:** https://soroban.stellar.org/docs
- **Freighter Cüzdan:** https://freighter.app/
- **Stellar Explorer:** https://stellar.expert/
- **Soroban Examples:** https://github.com/stellar/soroban-examples

## 🎯 Öncelikli Görevler

1. **Token kontratını deploy et**
2. **Kontratı initialize et**
3. **Test senaryolarını çalıştır**
4. **Frontend'de işlemleri test et**

## 💡 İpuçları

- Her işlemden sonra kontrat bilgilerini yenile
- Transaction hash'lerini kaydet (ileride referans için)
- Testnet'te bol bol test yap
- Hata mesajlarını oku ve anla
- Unix timestamp hesaplarken dikkatli ol (saniye cinsinden)

---

**Hazırlayan:** Emel Taşocak  
**Tarih:** 2025  
**Proje:** Stellar Bootcamp - Çocuk Kumbarası (PiggyBank)

