
document.addEventListener("DOMContentLoaded", () => {
    const mesaj = document.getElementById("ayarMesaji");

    const oku = (anahtar, varsayilan) => {
        try {
            const veri = localStorage.getItem(anahtar);
            return veri ? JSON.parse(veri) : varsayilan;
        } catch {
            return varsayilan;
        }
    };

    const mesajGoster = (metin, hata = false) => {
        mesaj.textContent = metin;
        mesaj.style.color = hata ? "#dc3545" : "#198754";
    };

    const profil = oku("kaliteTakipProfil", {
        kullaniciAdi: "Kullanıcı",
        gorunenAd: "Standart Kullanıcı"
    });

    document.getElementById("kullaniciAdi").value = profil.kullaniciAdi;
    document.getElementById("gorunenAd").value = profil.gorunenAd;

    document.getElementById("profilFormu").addEventListener("submit", (e) => {
        e.preventDefault();

        const yeniProfil = {
            kullaniciAdi: document.getElementById("kullaniciAdi").value.trim(),
            gorunenAd: document.getElementById("gorunenAd").value.trim()
        };

        if (!yeniProfil.kullaniciAdi || !yeniProfil.gorunenAd) {
            mesajGoster("Lütfen profil alanlarını doldurun.", true);
            return;
        }

        localStorage.setItem("kaliteTakipProfil", JSON.stringify(yeniProfil));
        mesajGoster("Profil bilgileriniz kaydedildi.");
    });

    // Görünüm ayarları
    const temaSecimi = document.getElementById("temaSecimi");
    const kayitliTema = localStorage.getItem("kaliteTakipTema") || "acik";

    temaSecimi.value = kayitliTema;

    const temaUygula = (tema) => {
        document.documentElement.dataset.tema = tema;
        localStorage.setItem("kaliteTakipTema", tema);
    };

    temaUygula(kayitliTema);

    document.getElementById("gorunumFormu").addEventListener("submit", (e) => {
        e.preventDefault();
        temaUygula(temaSecimi.value);
        mesajGoster("Görünüm tercihleriniz kaydedildi.");
    });

    // Genel ayarlar
    const tarihFormati = document.getElementById("tarihFormati");
    tarihFormati.value = localStorage.getItem("kaliteTakipTarihFormati") || "tr";

    document.getElementById("genelAyarFormu").addEventListener("submit", (e) => {
        e.preventDefault();

        localStorage.setItem("kaliteTakipTarihFormati", tarihFormati.value);
        mesajGoster("Genel ayarlarınız kaydedildi.");
    });

    // Veri dışa aktarma
    document.getElementById("verileriDisaAktar").addEventListener("click", () => {
        const yedek = {
            uygulama: "KaliteTakip",
            surum: 1,
            yedekTarihi: new Date().toISOString(),
            hatalar: oku("hatalar", []),
            testSenaryolari: oku("testSenaryolari", []),
            testCalistirmalari: oku("testCalistirmalari", []),
            profil: oku("kaliteTakipProfil", {}),
            tema: localStorage.getItem("kaliteTakipTema") || "acik",
            tarihFormati: localStorage.getItem("kaliteTakipTarihFormati") || "tr"
        };

        const dosya = new Blob(
            [JSON.stringify(yedek, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(dosya);
        const baglanti = document.createElement("a");

        baglanti.href = url;
        baglanti.download = `kalitetakip-yedek-${new Date().toISOString().slice(0, 10)}.json`;
        baglanti.click();

        URL.revokeObjectURL(url);
        mesajGoster("Verileriniz yedek dosyası olarak indirildi.");
    });

    // Veri geri yükleme
    document.getElementById("verileriIceAktar").addEventListener("click", async () => {
        const dosyaInput = document.getElementById("yedekDosyasi");
        const dosya = dosyaInput.files[0];

        if (!dosya) {
            mesajGoster("Lütfen önce bir yedek dosyası seçin.", true);
            return;
        }

        try {
            const yedek = JSON.parse(await dosya.text());

            if (
                yedek.uygulama !== "KaliteTakip" ||
                !Array.isArray(yedek.hatalar) ||
                !Array.isArray(yedek.testSenaryolari) ||
                !Array.isArray(yedek.testCalistirmalari)
            ) {
                throw new Error("Geçersiz yedek dosyası.");
            }

            const onay = confirm(
                "Mevcut hata ve test kayıtları yedekteki kayıtlarla değiştirilecek. Devam edilsin mi?"
            );

            if (!onay) return;

            localStorage.setItem("hatalar", JSON.stringify(yedek.hatalar));
            localStorage.setItem("testSenaryolari", JSON.stringify(yedek.testSenaryolari));
            localStorage.setItem("testCalistirmalari", JSON.stringify(yedek.testCalistirmalari));

            if (yedek.profil) {
                localStorage.setItem("kaliteTakipProfil", JSON.stringify(yedek.profil));
            }

            if (yedek.tema === "acik" || yedek.tema === "koyu") {
                localStorage.setItem("kaliteTakipTema", yedek.tema);
            }

            if (yedek.tarihFormati === "tr" || yedek.tarihFormati === "iso") {
                localStorage.setItem("kaliteTakipTarihFormati", yedek.tarihFormati);
            }

            mesajGoster("Yedek başarıyla geri yüklendi. Sayfa yenileniyor.");
            setTimeout(() => location.reload(), 1000);

        } catch (hata) {
            mesajGoster("Yedek dosyası okunamadı veya geçersiz.", true);
        }
    });
});
