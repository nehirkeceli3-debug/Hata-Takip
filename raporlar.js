
document.addEventListener("DOMContentLoaded", function () {

    // Verileri güvenli şekilde oku
    function kayitlariOku(anahtar) {
        try {
            const veri = JSON.parse(localStorage.getItem(anahtar) || "[]");
            return Array.isArray(veri) ? veri : [];
        } catch (error) {
            console.error(anahtar + " verisi okunamadı:", error);
            return [];
        }
    }

    const hatalar = kayitlariOku("hatalar");
    const testler = kayitlariOku("testCalistirmalari");

    // Sayfadaki alanları güncelle
    function alanGuncelle(id, deger) {
        const alan = document.getElementById(id);
        if (alan) alan.textContent = deger;
    }

    // Metinleri karşılaştırmaya uygun hâle getir
    function duzenle(metin) {
        return String(metin || "")
            .trim()
            .toLocaleLowerCase("tr-TR");
    }

    // Test sonucunu belirle
    function sonucuDuzenle(test) {
        return duzenle(
            test.sonuc || test.testSonucu || test.durum
        );
    }

    // Tarihi sıralama için dönüştür
    function tarihDegeri(tarih) {
        if (!tarih) return 0;

        const deger = new Date(tarih).getTime();

        return Number.isNaN(deger) ? 0 : deger;
    }

    // HATA İSTATİSTİKLERİ
    const toplamHata = hatalar.length;

    const cozulenHata = hatalar.filter(hata => {
        const durum = duzenle(hata.durum);

        return durum.includes("çözüld") ||
               durum.includes("cozuldu");
    }).length;

    const bekleyenHata = toplamHata - cozulenHata;

    alanGuncelle("raporToplamHata", toplamHata);
    alanGuncelle("raporCozulenHata", cozulenHata);
    alanGuncelle("raporBekleyenHata", bekleyenHata);

    // TEST İSTATİSTİKLERİ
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

    alanGuncelle("raporTestOrani", "%" + testOrani);
    alanGuncelle("raporBasarili", basariliTest);
    alanGuncelle("raporBasarisiz", basarisizTest);
    alanGuncelle("raporToplamTest", toplamTest);
    alanGuncelle("raporDonutYazi", "%" + testOrani);

    // DONUT GRAFİĞİ
    const donut = document.getElementById("raporDonut");

    if (donut) {
        if (toplamTest === 0) {
            donut.style.background = "#e2e8f0";
        } else {
            donut.style.background = `
                conic-gradient(
                    #16a36a 0% ${testOrani}%,
                    #dc4545 ${testOrani}% 100%
                )
            `;
        }
    }

    // ÖNCELİK DAĞILIMI
    function oncelikSayisi(oncelik) {
        return hatalar.filter(hata =>
            duzenle(hata.oncelik) === duzenle(oncelik)
        ).length;
    }

    const yuksek = oncelikSayisi("Yüksek");
    const orta = oncelikSayisi("Orta");
    const dusuk = oncelikSayisi("Düşük");

    const enYuksek = Math.max(yuksek, orta, dusuk, 1);

    function cubukGuncelle(id, sayi) {
        const cubuk = document.getElementById(id);

        if (cubuk) {
            cubuk.style.width =
                (sayi / enYuksek * 100) + "%";
        }
    }

    alanGuncelle("yuksekSayi", yuksek);
    alanGuncelle("ortaSayi", orta);
    alanGuncelle("dusukSayi", dusuk);

    cubukGuncelle("yuksekCubuk", yuksek);
    cubukGuncelle("ortaCubuk", orta);
    cubukGuncelle("dusukCubuk", dusuk);

    // GENEL KALİTE DEĞERLENDİRMESİ
    const degerlendirme =
        document.getElementById("kaliteDegerlendirmesi");

    if (degerlendirme) {
        if (toplamHata === 0 && toplamTest === 0) {
            degerlendirme.textContent =
                "Henüz değerlendirme yapılabilecek kayıt bulunmuyor.";
        } else {
            const cozumOrani = toplamHata > 0
                ? Math.round((cozulenHata / toplamHata) * 100)
                : 0;

            let mesaj = "";

            mesaj += `Toplam ${toplamHata} hata kaydı bulunuyor. `;
            mesaj += `${cozulenHata} hata çözülmüş, `;
            mesaj += `${bekleyenHata} hata bekliyor. `;

            if (toplamHata > 0) {
                mesaj += `Hata çözüm oranı %${cozumOrani}. `;
            }

            mesaj += `Toplam ${toplamTest} test çalıştırılmış. `;

            if (toplamTest > 0) {
                mesaj += `Test başarı oranı %${testOrani}. `;
                mesaj += `${basariliTest} test başarılı, `;
                mesaj += `${basarisizTest} test başarısız.`;
            } else {
                mesaj += "Henüz test çalıştırması yapılmamış.";
            }

            degerlendirme.textContent = mesaj;
        }
    }

    // SON TEST ÇALIŞTIRMALARI
    const tablo = document.getElementById("raporTestTablosu");
    const bosMesaj = document.getElementById("raporBosMesaj");

    if (tablo) {
        tablo.innerHTML = "";

        const sonTestler = [...testler]
            .sort((a, b) =>
                tarihDegeri(b.tarih) - tarihDegeri(a.tarih)
            )
            .slice(0, 5);

        if (sonTestler.length === 0) {
            if (bosMesaj) {
                bosMesaj.style.display = "block";
                bosMesaj.textContent =
                    "Henüz test çalıştırması kaydı bulunmuyor.";
            }
        } else {
            if (bosMesaj) {
                bosMesaj.style.display = "none";
            }

            sonTestler.forEach(test => {
                const satir = document.createElement("tr");

                const hucreler = [
                    test.id,
                    test.testAdi,
                    test.sonuc || test.testSonucu || test.durum,
                    test.tarih
                ];

                hucreler.forEach((deger, index) => {
                    const hucre = document.createElement("td");

                    if (index === 2) {
                        const etiket = document.createElement("span");
                        const sonuc = sonucuDuzenle(test);

                        etiket.textContent = deger || "-";

                        if (
                            sonuc === "başarılı" ||
                            sonuc === "basarili"
                        ) {
                            etiket.style.color = "#16a36a";
                        } else if (
                            sonuc === "başarısız" ||
                            sonuc === "basarisiz"
                        ) {
                            etiket.style.color = "#dc4545";
                        } else {
                            etiket.style.color = "#64748b";
                        }

                        etiket.style.fontWeight = "600";
                        hucre.appendChild(etiket);
                    } else {
                        hucre.textContent = deger || "-";
                    }

                    satir.appendChild(hucre);
                });

                tablo.appendChild(satir);
            });
        }
    }

    console.log("Raporlar başarıyla güncellendi.", {
        toplamHata,
        cozulenHata,
        bekleyenHata,
        toplamTest,
        basariliTest,
        basarisizTest,
        testOrani
    });

});
