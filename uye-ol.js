
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("form");
    const adSoyad = document.getElementById("adSoyad");
    const email = document.getElementById("email");
    const sifre = document.getElementById("sifre");
    const sifreTekrar = document.getElementById("sifreTekrar");

    async function sifreOzetiOlustur(sifre, salt) {
        const anahtar = await crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(sifre),
            "PBKDF2",
            false,
            ["deriveBits"]
        );

        const sonuc = await crypto.subtle.deriveBits(
            {
                name: "PBKDF2",
                salt,
                iterations: 150000,
                hash: "SHA-256"
            },
            anahtar,
            256
        );

        return Array.from(new Uint8Array(sonuc))
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const ad = adSoyad.value.trim();
        const eposta = email.value.trim().toLowerCase();
        const parola = sifre.value;
        const tekrar = sifreTekrar.value;

        if (!ad || !eposta || !parola || !tekrar) {
            alert("Lütfen tüm alanları doldurun.");
            return;
        }

        if (parola.length < 6) {
            alert("Şifre en az 6 karakter olmalıdır.");
            return;
        }

        if (parola !== tekrar) {
            alert("Şifreler birbiriyle aynı değil!");
            return;
        }

        try {
            const kullanicilar = JSON.parse(
                localStorage.getItem("kaliteTakipKullanicilar") || "[]"
            );

            const mevcutKullanici = kullanicilar.some(
                kullanici => kullanici.email === eposta
            );

            if (mevcutKullanici) {
                alert("Bu e-posta adresiyle zaten kayıt oluşturulmuş.");
                return;
            }

            const salt = crypto.getRandomValues(new Uint8Array(16));

            const sifreOzeti = await sifreOzetiOlustur(
                parola,
                salt
            );

            const yeniKullanici = {
                id: "K-" + Date.now(),
                adSoyad: ad,
                email: eposta,
                salt: Array.from(salt),
                sifreOzeti
            };

            kullanicilar.push(yeniKullanici);

            localStorage.setItem(
                "kaliteTakipKullanicilar",
                JSON.stringify(kullanicilar)
            );

            alert("Üyeliğiniz başarıyla oluşturuldu. Giriş yapabilirsiniz.");

            window.location.href = "giris.html";

        } catch (error) {
            console.error("Üyelik hatası:", error);
            alert("Üyelik oluşturulurken bir sorun oluştu. Tekrar deneyin.");
        }
    });
});
