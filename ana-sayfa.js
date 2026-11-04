
document.addEventListener("DOMContentLoaded", function () {

    // LocalStorage verilerini güvenli şekilde oku
    function kayitlariOku(anahtar) {
        try {
            const veri = JSON.parse(localStorage.getItem(anahtar) || "[]");
            return Array.isArray(veri) ? veri : [];
        } catch (hata) {
            console.error("Kayıt okunamadı:", anahtar, hata);
            return [];
        }
    }

    // Hata kayıtları
    const hatalar = kayitlariOku("hatalar");

    const toplamHata = hatalar.length;

    const cozulenHata = hatalar.filter(hata =>
        String(hata.durum || "")
            .toLocaleLowerCase("tr-TR")
            .includes("çözüld")
    ).length;

    const bekleyenHata = toplamHata - cozulenHata;

    // Hata kartlarını güncelle
    const toplamHataAlani = document.getElementById("toplamHata");
    const cozulenHataAlani = document.getElementById("cozulenHata");
    const bekleyenHataAlani = document.getElementById("bekleyenHata");

    if (toplamHataAlani) toplamHataAlani.textContent = toplamHata;
    if (cozulenHataAlani) cozulenHataAlani.textContent = cozulenHata;
    if (bekleyenHataAlani) bekleyenHataAlani.textContent = bekleyenHata;

    // Son eklenen hataları göster
    const hataTablosu = document.getElementById("sonHatalarTablosu");

    if (hataTablosu) {
        hataTablosu.innerHTML = "";

        const sonHatalar = [...hatalar]
            .sort((a, b) => {
                const tarihA = new Date(a.tarih || 0).getTime() || 0;
                const tarihB = new Date(b.tarih || 0).getTime() || 0;
                return tarihB - tarihA;
            })
            .slice(0, 5);

        if (sonHatalar.length === 0) {
            const satir = document.createElement("tr");
            const hucre = document.createElement("td");

            hucre.colSpan = 4;
            hucre.textContent = "Henüz hata kaydı bulunmuyor.";

            satir.appendChild(hucre);
            hataTablosu.appendChild(satir);
        } else {
            sonHatalar.forEach(hata => {
                const satir = document.createElement("tr");

                [
                    hata.id,
                    hata.baslik,
                    hata.oncelik,
                    hata.durum
                ].forEach(deger => {
                    const hucre = document.createElement("td");
                    hucre.textContent = deger || "-";
                    satir.appendChild(hucre);
                });

                hataTablosu.appendChild(satir);
            });
        }
    }

    // Test çalıştırmalarını oku
    const testler = kayitlariOku("testCalistirmalari");

    function sonucuDuzenle(test) {
        return String(
            test.sonuc ||
            test.testSonucu ||
            test.durum ||
            ""
        ).trim().toLocaleLowerCase("tr-TR");
    }

    const basariliTestler = testler.filter(test => {
        const sonuc = sonucuDuzenle(test);
        return sonuc === "başarılı" || sonuc === "basarili";
    });

    const basarisizTestler = testler.filter(test => {
        const sonuc = sonucuDuzenle(test);
        return sonuc === "başarısız" || sonuc === "basarisiz";
    });

    const toplamTest = testler.length;
    const basariliTest = basariliTestler.length;
    const basarisizTest = basarisizTestler.length;

    const testOrani = toplamTest > 0
        ? Math.round((basariliTest / toplamTest) * 100)
        : 0;

    // Test kartlarını güncelle
    const toplamTestAlani = document.getElementById("toplamTest");
    const basariliTestAlani = document.getElementById("basariliTest");
    const basarisizTestAlani = document.getElementById("basarisizTest");

    if (toplamTestAlani) toplamTestAlani.textContent = toplamTest;
    if (basariliTestAlani) basariliTestAlani.textContent = basariliTest;
    if (basarisizTestAlani) basarisizTestAlani.textContent = basarisizTest;

    // Başarı oranı
    const oranAlani = document.getElementById("basariOrani");

    if (oranAlani) {
        oranAlani.textContent = "%" + testOrani;
    }

    // Donut grafik
    const donut = document.getElementById("testBasariDonut");
    const donutYazi = document.getElementById("donutTestOrani");

    if (donut) {
        donut.style.background =
            `conic-gradient(#22c55e 0% ${testOrani}%, #e5e7eb ${testOrani}% 100%)`;
    }

    if (donutYazi) {
        donutYazi.textContent = "%" + testOrani;
    }

    // Grafik açıklamaları
    const basariliAciklama =
        document.getElementById("basariliTestAciklama");

    const basarisizAciklama =
        document.getElementById("basarisizTestAciklama");

    const toplamAciklama =
        document.getElementById("toplamTestAciklama");

    if (basariliAciklama) {
        basariliAciklama.textContent = basariliTest + " Başarılı Test";
    }

    if (basarisizAciklama) {
        basarisizAciklama.textContent = basarisizTest + " Başarısız Test";
    }

    if (toplamAciklama) {
        toplamAciklama.textContent = "Toplam " + toplamTest + " test sonucu";
    }

});
