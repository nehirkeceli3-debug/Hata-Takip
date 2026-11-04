
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("testFormu");
    const testAdi = document.getElementById("testAdi");
    const testAciklamasi = document.getElementById("testAciklamasi");
    const testAdimlari = document.getElementById("testAdimlari");
    const beklenenSonuc = document.getElementById("beklenenSonuc");

    const tablo = document.getElementById("testSenaryolariTablosu");
    const mesaj = document.getElementById("testSonucMesaji");
    const detayAlani = document.getElementById("testDetayAlani");

    // Kayıtları güvenli şekilde oku
    function testleriOku() {
        try {
            const veri = JSON.parse(
                localStorage.getItem("testSenaryolari") || "[]"
            );

            return Array.isArray(veri) ? veri : [];
        } catch (error) {
            console.error("Test senaryoları okunamadı:", error);
            return [];
        }
    }

    let testler = testleriOku();

    // Kayıtları sakla
    function testleriKaydet() {
        localStorage.setItem(
            "testSenaryolari",
            JSON.stringify(testler)
        );
    }

    // Testleri tabloya aktar
    function tabloyuGoster() {

        tablo.innerHTML = "";

        if (testler.length === 0) {
            mesaj.style.display = "block";
            mesaj.textContent = "Henüz kayıtlı test senaryosu bulunmuyor.";

            if (detayAlani) detayAlani.style.display = "none";
            return;
        }

        mesaj.style.display = "none";

        testler.forEach(function (test) {

            const satir = document.createElement("tr");

            const idHucre = document.createElement("td");
            idHucre.textContent = test.id || "-";

            const adHucre = document.createElement("td");
            adHucre.textContent = test.ad || "-";

            const aciklamaHucre = document.createElement("td");
            aciklamaHucre.textContent = test.aciklama || "-";

            const islemHucre = document.createElement("td");

            // Detay butonu
            const detayButonu = document.createElement("button");
            detayButonu.type = "button";
            detayButonu.textContent = "Detay";
            detayButonu.className = "duzenle-butonu";

            detayButonu.addEventListener("click", function () {
                detayGoster(test.id);
            });

            // Sil butonu
            const silButonu = document.createElement("button");
            silButonu.type = "button";
            silButonu.textContent = "Sil";
            silButonu.className = "sil-butonu";

            silButonu.addEventListener("click", function () {
                testSil(test.id);
            });

            islemHucre.append(detayButonu, silButonu);

            satir.append(
                idHucre,
                adHucre,
                aciklamaHucre,
                islemHucre
            );

            tablo.appendChild(satir);
        });
    }

    // Test detaylarını göster
    function detayGoster(id) {

        const test = testler.find(function (kayit) {
            return String(kayit.id) === String(id);
        });

        if (!test) return;

        document.getElementById("detayTestAdi").textContent =
            "Test Adı: " + (test.ad || "-");

        document.getElementById("detayTestAciklamasi").textContent =
            "Açıklama: " + (test.aciklama || "-");

        document.getElementById("detayTestAdimlari").textContent =
            "Test Adımları: " + (test.adimlar || "-");

        document.getElementById("detayBeklenenSonuc").textContent =
            "Beklenen Sonuç: " + (test.beklenenSonuc || "-");

        detayAlani.style.display = "block";

        detayAlani.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }

    // Test senaryosunu sil
    function testSil(id) {

        const onay = confirm(
            "Bu test senaryosunu silmek istediğinize emin misiniz?"
        );

        if (!onay) return;

        testler = testler.filter(function (test) {
            return String(test.id) !== String(id);
        });

        testleriKaydet();
        tabloyuGoster();

        alert("Test senaryosu başarıyla silindi.");
    }

    // Yeni test senaryosu oluştur
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const ad = testAdi.value.trim();
        const aciklama = testAciklamasi.value.trim();
        const adimlar = testAdimlari.value.trim();
        const beklenen = beklenenSonuc.value.trim();

        if (!ad || !aciklama || !adimlar || !beklenen) {
            alert("Lütfen tüm alanları doldurun.");
            return;
        }

        const yeniTest = {
            id: "TS-" + Date.now(),
            ad: ad,
            aciklama: aciklama,
            adimlar: adimlar,
            beklenenSonuc: beklenen
        };

        testler.push(yeniTest);

        testleriKaydet();
        tabloyuGoster();

        form.reset();

        if (detayAlani) {
            detayAlani.style.display = "none";
        }

        alert("Test senaryosu başarıyla kaydedildi!");
    });

    // İlk açılış
    tabloyuGoster();

});
