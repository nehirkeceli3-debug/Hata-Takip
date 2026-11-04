
document.addEventListener("DOMContentLoaded", function () {

    const tbody = document.getElementById("hataTabloGovdesi");
    const aramaKutusu = document.getElementById("hataArama");
    const sonucMesaji = document.getElementById("sonucMesaji");
    const oncelikFiltresi = document.getElementById("oncelikFiltresi");

    const hataDetayi = document.getElementById("hataDetayi");
    const hataDuzenleme = document.getElementById("hataDuzenleme");
    const kaydetButonu = document.getElementById("kaydetButonu");

    if (!tbody) return;

    // Verileri oku
    function hatalariOku() {
        try {
            const veriler = JSON.parse(localStorage.getItem("hatalar") || "[]");
            return Array.isArray(veriler) ? veriler : [];
        } catch (error) {
            console.error("Hata kayıtları okunamadı:", error);
            return [];
        }
    }

    let hatalar = hatalariOku();
    let duzenlenenID = null;

    // Verileri kaydet
    function kaydet() {
        localStorage.setItem("hatalar", JSON.stringify(hatalar));
    }

    // Türkçe karakterleri koruyarak küçük harfe çevir
    function normalleştir(deger) {
        return String(deger ?? "").toLocaleLowerCase("tr-TR");
    }

    // Tarihi düzenle
    function tarihiGoster(tarih) {
        if (!tarih) return "-";

        const metin = String(tarih);

        if (/^\d{4}-\d{2}-\d{2}$/.test(metin)) {
            const [yil, ay, gun] = metin.split("-");
            return `${gun}.${ay}.${yil}`;
        }

        return metin;
    }

    // Etiket sınıflarını belirle
    function etiketSinifi(deger) {
        const metin = normalleştir(deger);

        const siniflar = {
            "yüksek": "yuksek",
            "orta": "orta",
            "düşük": "dusuk",
            "açık": "acik",
            "inceleniyor": "inceleniyor",
            "çözüldü": "cozuldu",
            "cozuldu": "cozuldu"
        };

        return siniflar[metin] || "";
    }

    // Tablo hücresi oluştur
    function hucreEkle(satir, deger, tur = "") {
        const hucre = document.createElement("td");

        if (tur) {
            const etiket = document.createElement("span");
            etiket.className = `${tur} ${etiketSinifi(deger)}`;
            etiket.textContent = deger || "-";
            hucre.appendChild(etiket);
        } else {
            hucre.textContent = deger || "-";
        }

        satir.appendChild(hucre);
    }

    // Tabloyu oluştur
    function tabloyuGoster() {
        tbody.innerHTML = "";

        hatalar.forEach(hata => {
            const satir = document.createElement("tr");
            satir.dataset.id = String(hata.id);

            hucreEkle(satir, hata.id);
            hucreEkle(satir, hata.baslik);
            hucreEkle(satir, hata.oncelik, "oncelik");
            hucreEkle(satir, hata.durum, "durum");
            hucreEkle(satir, tarihiGoster(hata.tarih));

            const islemler = document.createElement("td");

            const detay = document.createElement("button");
            detay.type = "button";
            detay.textContent = "Detay";
            detay.className = "detay-baglantisi";

            const duzenle = document.createElement("button");
            duzenle.type = "button";
            duzenle.textContent = "Düzenle";
            duzenle.className = "duzenle-butonu";

            const sil = document.createElement("button");
            sil.type = "button";
            sil.textContent = "Sil";
            sil.className = "sil-butonu";

            islemler.append(detay, duzenle, sil);
            satir.appendChild(islemler);
            tbody.appendChild(satir);
        });

        filtrele();
    }

    // Arama ve filtreleme
    function filtrele() {
        const aranan = normalleştir(aramaKutusu?.value.trim() || "");
        const secilenOncelik = oncelikFiltresi?.value || "tum";

        let gorunen = 0;

        [...tbody.rows].forEach(satir => {
            const hata = hatalar.find(
                kayit => String(kayit.id) === satir.dataset.id
            );

            if (!hata) {
                satir.hidden = true;
                return;
            }

            const aranacakMetin = normalleştir(
                `${hata.id} ${hata.baslik} ${hata.aciklama}`
            );

            const aramaUygun = aranacakMetin.includes(aranan);

            const oncelikUygun =
                secilenOncelik === "tum" ||
                normalleştir(hata.oncelik) === normalleştir(secilenOncelik);

            const goster = aramaUygun && oncelikUygun;

            satir.hidden = !goster;

            if (goster) gorunen++;
        });

        if (sonucMesaji) {
            sonucMesaji.style.display = gorunen === 0 ? "block" : "none";

            sonucMesaji.textContent = hatalar.length === 0
                ? "Henüz kayıtlı hata bulunmuyor."
                : "Aradığınız kriterlere uygun hata bulunamadı.";
        }
    }

    // Detay alanlarını güncelle
    function alanYaz(id, metin) {
        const alan = document.getElementById(id);
        if (alan) alan.textContent = metin;
    }

    // Panel kapat
    function panelleriKapat() {
        if (hataDetayi) hataDetayi.style.display = "none";
        if (hataDuzenleme) hataDuzenleme.style.display = "none";
    }

    // Arama ve filtre olayları
    if (aramaKutusu) {
        aramaKutusu.addEventListener("input", filtrele);
    }

    if (oncelikFiltresi) {
        oncelikFiltresi.addEventListener("change", filtrele);
    }

    // Tablo işlemleri
    tbody.addEventListener("click", function (event) {

        const buton = event.target.closest("button");
        const satir = event.target.closest("tr");

        if (!buton || !satir) return;

        const hata = hatalar.find(
            kayit => String(kayit.id) === satir.dataset.id
        );

        if (!hata) return;

        // DETAY
        if (buton.classList.contains("detay-baglantisi")) {

            alanYaz("detayBaslik", `Hata Başlığı: ${hata.baslik || "-"}`);
            alanYaz("detayAciklama", `Açıklama: ${hata.aciklama || "-"}`);
            alanYaz("detayOncelik", `Öncelik: ${hata.oncelik || "-"}`);
            alanYaz("detayDurum", `Durum: ${hata.durum || "-"}`);
            alanYaz("detayTarih", `Tarih: ${tarihiGoster(hata.tarih)}`);

            if (hataDetayi) {
                hataDetayi.style.display = "block";
                hataDetayi.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest"
                });
            }

            if (hataDuzenleme) {
                hataDuzenleme.style.display = "none";
            }
        }

        // DÜZENLE
        if (buton.classList.contains("duzenle-butonu")) {

            duzenlenenID = hata.id;

            document.getElementById("duzenleBaslik").value =
                hata.baslik || "";

            document.getElementById("duzenleAciklama").value =
                hata.aciklama || "";

            document.getElementById("duzenleOncelik").value =
                hata.oncelik || "Orta";

            document.getElementById("duzenleDurum").value =
                hata.durum || "Açık";

            if (hataDetayi) hataDetayi.style.display = "none";

            if (hataDuzenleme) {
                hataDuzenleme.style.display = "block";
                hataDuzenleme.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        }

        // SİL
        if (buton.classList.contains("sil-butonu")) {

            const onay = confirm(
                `"${hata.baslik}" başlıklı hata kaydını silmek istiyor musunuz?`
            );

            if (!onay) return;

            hatalar = hatalar.filter(
                kayit => String(kayit.id) !== String(hata.id)
            );

            kaydet();
            tabloyuGoster();
            panelleriKapat();

            duzenlenenID = null;
        }
    });

    // DÜZENLEMEYİ KAYDET
    if (kaydetButonu) {
        kaydetButonu.addEventListener("click", function () {

            const hata = hatalar.find(
                kayit => String(kayit.id) === String(duzenlenenID)
            );

            if (!hata) return;

            const baslik = document
                .getElementById("duzenleBaslik")
                .value.trim();

            const aciklama = document
                .getElementById("duzenleAciklama")
                .value.trim();

            if (!baslik) {
                alert("Hata başlığı boş bırakılamaz.");
                return;
            }

            hata.baslik = baslik;
            hata.aciklama = aciklama;
            hata.oncelik = document.getElementById("duzenleOncelik").value;
            hata.durum = document.getElementById("duzenleDurum").value;

            kaydet();
            tabloyuGoster();
            panelleriKapat();

            duzenlenenID = null;

            alert("Hata kaydı başarıyla güncellendi.");
        });
    }

    // İlk açılış
    tabloyuGoster();

});
