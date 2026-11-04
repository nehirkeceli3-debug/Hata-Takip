
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("hataFormu");

    if (!form) return;

    const baslikAlani = document.getElementById("hataBasligi");
    const aciklamaAlani = document.getElementById("hataAciklamasi");
    const oncelikAlani = document.getElementById("hataOnceligi");
    const durumAlani = document.getElementById("hataDurumu");
    const tarihAlani = document.getElementById("hataTarihi");

    // Hata kayıtlarını güvenli şekilde oku
    function hatalariOku() {
        try {
            const veriler = JSON.parse(
                localStorage.getItem("hatalar") || "[]"
            );

            return Array.isArray(veriler) ? veriler : [];
        } catch (error) {
            console.error("Hata kayıtları okunamadı:", error);
            return [];
        }
    }

    // Benzersiz hata numarası oluştur
    function yeniHataID(hatalar) {
        const sayilar = hatalar
            .map(hata => {
                const eslesme = String(hata.id || "").match(/\d+/);
                return eslesme ? Number(eslesme[0]) : 0;
            });

        const enBuyuk = Math.max(0, ...sayilar);

        return "H-" + (enBuyuk + 1);
    }

    // Form gönderimi
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const baslik = baslikAlani.value.trim();
        const aciklama = aciklamaAlani.value.trim();
        const oncelik = oncelikAlani.value;
        const durum = durumAlani.value;
        const tarih = tarihAlani.value;

        // Zorunlu alan kontrolü
        if (!baslik || !aciklama || !oncelik || !durum || !tarih) {
            alert("Lütfen tüm alanları doldurun.");
            return;
        }

        const hatalar = hatalariOku();

        const yeniHata = {
            id: yeniHataID(hatalar),
            baslik: baslik,
            aciklama: aciklama,
            oncelik: oncelik,
            durum: durum,
            tarih: tarih
        };

        hatalar.push(yeniHata);

        try {
            localStorage.setItem("hatalar", JSON.stringify(hatalar));
        } catch (error) {
            console.error("Hata kaydedilemedi:", error);
            alert("Kayıt sırasında bir sorun oluştu. Tarayıcı depolama alanını kontrol edin.");
            return;
        }

        alert("Hata kaydı başarıyla oluşturuldu!");

        form.reset();

        window.location.href = "hata-listesi.html";
    });

});
