
document.addEventListener("DOMContentLoaded", () => {
    const acikSayfalar = [
        "giris.html",
        "uye-ol.html",
        "index.html"
    ];

    const sayfa = window.location.pathname
        .split("/")
        .pop()
        .toLowerCase();

    const oturum = sessionStorage.getItem("kaliteTakipOturum");

    if (!acikSayfalar.includes(sayfa) && !oturum) {
        window.location.replace("giris.html");
        return;
    }

    if (oturum) {
        try {
            const kullanici = JSON.parse(oturum);

            document.querySelectorAll(".kullanici-bilgisi").forEach(alan => {
                alan.innerHTML = `
                    <strong>${guvenliMetin(kullanici.adSoyad)}</strong>
                    <p>${guvenliMetin(kullanici.email)}</p>
                    <button type="button" id="cikisButonu">Çıkış Yap</button>
                `;
            });

            document.querySelectorAll("#cikisButonu").forEach(buton => {
                buton.addEventListener("click", () => {
                    sessionStorage.removeItem("kaliteTakipOturum");
                    window.location.replace("giris.html");
                });
            });
        } catch {
            sessionStorage.removeItem("kaliteTakipOturum");
            window.location.replace("giris.html");
        }
    }

    function guvenliMetin(deger) {
        return String(deger ?? "").replace(/[&<>"']/g, karakter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[karakter]);
    }
});
