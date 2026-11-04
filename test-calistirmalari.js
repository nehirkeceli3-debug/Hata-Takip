
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("calistirmaFormu");
    const testSecimi = document.getElementById("testSecimi");
    const testSonucu = document.getElementById("testSonucu");
    const calistirmaNotu = document.getElementById("calistirmaNotu");
    const tablo = document.getElementById("calistirmaTablosu");
    const mesaj = document.getElementById("calistirmaMesaji");

    if (!form || !testSecimi || !testSonucu || !tablo || !mesaj) {
        console.error("Test çalıştırma sayfasındaki gerekli HTML alanları bulunamadı.");
        return;
    }

    // LocalStorage verilerini güvenli oku
    function kayitlariOku(anahtar) {
        try {
            const veri = JSON.parse(localStorage.getItem(anahtar) || "[]");
            return Array.isArray(veri) ? veri : [];
        } catch (error) {
            console.error(anahtar + " verisi okunamadı:", error);
            return [];
        }
    }

    let calistirmalar = kayitlariOku("testCalistirmalari");

    // Verileri kaydet
    function calistirmalariKaydet() {
        try {
            localStorage.setItem(
                "testCalistirmalari",
                JSON.stringify(calistirmalar)
            );
            return true;
        } catch (error) {
            console.error("Test sonuçları kaydedilemedi:", error);
            alert("Kayıt yapılamadı. Tarayıcı depolama alanını kontrol edin.");
            return false;
        }
    }

    // Kayıtlı test senaryolarını getir
    function testleriGetir() {
        const testler = kayitlariOku("testSenaryolari");

        testSecimi.innerHTML = "";

        const ilkSecenek = document.createElement("option");
        ilkSecenek.value = "";
        ilkSecenek.textContent = "Test senaryosu seçin";
        testSecimi.appendChild(ilkSecenek);

        if (testler.length === 0) {
            const secenek = document.createElement("option");
            secenek.value = "";
            secenek.textContent = "Henüz test senaryosu oluşturulmamış";
            secenek.disabled = true;
            testSecimi.appendChild(secenek);
            return;
        }

        testler.forEach(function (test) {
            const secenek = document.createElement("option");

            secenek.value = String(test.id);
            secenek.textContent = test.ad || "İsimsiz Test";

            testSecimi.appendChild(secenek);
        });
    }

    // Test geçmişini oluştur
    function gecmisiGoster() {
        tablo.innerHTML = "";

        if (calistirmalar.length === 0) {
            mesaj.style.display = "block";
            mesaj.textContent = "Henüz test çalıştırması bulunmuyor.";
            return;
        }

        mesaj.style.display = "none";

        calistirmalar.forEach(function (kayit) {
            const satir = document.createElement("tr");

            const degerler = [
                kayit.id,
                kayit.testAdi,
                kayit.sonuc,
                kayit.not,
                kayit.tarih
            ];

            degerler.forEach(function (deger, index) {
                const hucre = document.createElement("td");

                if (index === 2) {
                    const etiket = document.createElement("span");
                    etiket.textContent = deger || "-";
                    etiket.className =
                        deger === "Başarılı"
                            ? "test-basarili"
                            : "test-basarisiz";

                    hucre.appendChild(etiket);
                } else {
                    hucre.textContent = deger || "-";
                }

                satir.appendChild(hucre);
            });

            // Silme işlemi
            const islemHucre = document.createElement("td");
            const silButonu = document.createElement("button");

            silButonu.type = "button";
            silButonu.textContent = "Sil";
            silButonu.className = "sil-butonu";

            silButonu.addEventListener("click", function () {
                kayitSil(kayit.id);
            });

            islemHucre.appendChild(silButonu);
            satir.appendChild(islemHucre);

            tablo.appendChild(satir);
        });
    }

    // Yeni test çalıştırmasını kaydet
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const testler = kayitlariOku("testSenaryolari");

        const secilenTest = testler.find(function (test) {
            return String(test.id) === testSecimi.value;
        });

        if (!secilenTest) {
            alert("Lütfen kayıtlı bir test senaryosu seçin.");
            return;
        }

        if (
            testSonucu.value !== "Başarılı" &&
            testSonucu.value !== "Başarısız"
        ) {
            alert("Lütfen geçerli bir test sonucu seçin.");
            return;
        }

        const yeniKayit = {
            id: "TC-" + Date.now(),
            testId: secilenTest.id,
            testAdi: secilenTest.ad,
            sonuc: testSonucu.value,
            not: calistirmaNotu.value.trim() || "-",
            tarih: new Date().toLocaleString("tr-TR")
        };

        calistirmalar.unshift(yeniKayit);

        if (!calistirmalariKaydet()) {
            calistirmalar.shift();
            return;
        }

        gecmisiGoster();
        form.reset();

        alert("Test çalıştırması başarıyla kaydedildi!");
    });

    // Test çalıştırmasını sil
    function kayitSil(id) {
        const onay = confirm(
            "Bu test çalıştırma kaydını silmek istediğinize emin misiniz?"
        );

        if (!onay) return;

        const eskiKayitlar = calistirmalar;

        calistirmalar = calistirmalar.filter(function (kayit) {
            return String(kayit.id) !== String(id);
        });

        if (!calistirmalariKaydet()) {
            calistirmalar = eskiKayitlar;
            return;
        }

        gecmisiGoster();
    }

    // Sayfa ilk açıldığında
    testleriGetir();
    gecmisiGoster();

});
