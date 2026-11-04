
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector(".giris-karti form");
    const emailAlani = document.getElementById("email");
    const sifreAlani = document.getElementById("sifre");
    const sifreGosterButonu = document.getElementById("sifreGoster");

    if (sifreGosterButonu) {
        sifreGosterButonu.addEventListener("click", () => {
            const gizli = sifreAlani.type === "password";

            sifreAlani.type = gizli ? "text" : "password";
            sifreGosterButonu.textContent = gizli
                ? "Şifreyi Gizle"
                : "Şifreyi Göster";
        });
    }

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

        const email = emailAlani.value.trim().toLowerCase();
        const sifre = sifreAlani.value;

        if (!email || !sifre) {
            alert("E-posta ve şifre alanlarını doldurun.");
            return;
        }

        try {
            const kullanicilar = JSON.parse(
                localStorage.getItem("kaliteTakipKullanicilar") || "[]"
            );

            const kullanici = kullanicilar.find(
                kisi => kisi.email === email
            );

            if (!kullanici) {
                alert("E-posta veya şifre hatalı.");
                return;
            }

            const salt = new Uint8Array(kullanici.salt);

            const girilenSifreOzeti = await sifreOzetiOlustur(
                sifre,
                salt
            );

            if (girilenSifreOzeti !== kullanici.sifreOzeti) {
                alert("E-posta veya şifre hatalı.");
                return;
            }

            sessionStorage.setItem(
                "kaliteTakipOturum",
                JSON.stringify({
                    id: kullanici.id,
                    adSoyad: kullanici.adSoyad,
                    email: kullanici.email
                })
            );

            window.location.href = "ana-sayfa.html";

        } catch (error) {
            console.error("Giriş hatası:", error);
            alert("Giriş sırasında bir sorun oluştu. Tekrar deneyin.");
        }
    });
});
