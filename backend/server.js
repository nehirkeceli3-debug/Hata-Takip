
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();

app.use(cors());
app.use(express.json());

const db = new Database("kalitetakip.db");

// Veritabanı tabloları
db.exec(`
    CREATE TABLE IF NOT EXISTS hatalar (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        baslik TEXT NOT NULL,
        aciklama TEXT,
        oncelik TEXT,
        durum TEXT DEFAULT 'Bekliyor',
        tarih TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS test_senaryolari (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        baslik TEXT NOT NULL,
        aciklama TEXT,
        beklenen_sonuc TEXT,
        tarih TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS test_sonuclari (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        senaryo_id INTEGER,
        sonuc TEXT NOT NULL,
        aciklama TEXT,
        tarih TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (senaryo_id) REFERENCES test_senaryolari(id)
    );
`);

// Ana sayfa
app.get("/", (req, res) => {
    res.send("KaliteTakip Backend çalışıyor!");
});

// Test adresi
app.get("/test", (req, res) => {
    res.send("Test başarılı!");
});

// Hataları listele
app.get("/api/hatalar", (req, res) => {
    res.json(
        db.prepare("SELECT * FROM hatalar ORDER BY id DESC").all()
    );
});

// Hata ekle
app.post("/api/hatalar", (req, res) => {
    const { baslik, aciklama, oncelik } = req.body;

    if (!baslik || !baslik.trim()) {
        return res.status(400).json({ mesaj: "Başlık zorunludur." });
    }

    const sonuc = db.prepare(`
        INSERT INTO hatalar (baslik, aciklama, oncelik)
        VALUES (?, ?, ?)
    `).run(baslik.trim(), aciklama || "", oncelik || "Orta");

    res.status(201).json({
        mesaj: "Hata eklendi.",
        id: sonuc.lastInsertRowid
    });
});

// Hata güncelle
app.put("/api/hatalar/:id", (req, res) => {
    const { baslik, aciklama, oncelik, durum } = req.body;

    const sonuc = db.prepare(`
        UPDATE hatalar
        SET baslik = ?, aciklama = ?, oncelik = ?, durum = ?
        WHERE id = ?
    `).run(baslik, aciklama, oncelik, durum, req.params.id);

    if (!sonuc.changes) {
        return res.status(404).json({ mesaj: "Hata bulunamadı." });
    }

    res.json({ mesaj: "Hata güncellendi." });
});

// Hata sil
app.delete("/api/hatalar/:id", (req, res) => {
    const sonuc = db.prepare(
        "DELETE FROM hatalar WHERE id = ?"
    ).run(req.params.id);

    if (!sonuc.changes) {
        return res.status(404).json({ mesaj: "Hata bulunamadı." });
    }

    res.json({ mesaj: "Hata silindi." });
});

// Testleri listele
app.get("/api/testler", (req, res) => {
    res.json(
        db.prepare("SELECT * FROM test_senaryolari ORDER BY id DESC").all()
    );
});

// Test ekle
app.post("/api/testler", (req, res) => {
    const { baslik, aciklama, beklenen_sonuc } = req.body;

    if (!baslik || !baslik.trim()) {
        return res.status(400).json({ mesaj: "Test başlığı zorunludur." });
    }

    const sonuc = db.prepare(`
        INSERT INTO test_senaryolari (baslik, aciklama, beklenen_sonuc)
        VALUES (?, ?, ?)
    `).run(baslik.trim(), aciklama || "", beklenen_sonuc || "");

    res.status(201).json({
        mesaj: "Test eklendi.",
        id: sonuc.lastInsertRowid
    });
});

// Test sonucu ekle
app.post("/api/test-sonuclari", (req, res) => {
    const { senaryo_id, sonuc, aciklama } = req.body;

    if (!sonuc) {
        return res.status(400).json({ mesaj: "Sonuç zorunludur." });
    }

    const kayit = db.prepare(`
        INSERT INTO test_sonuclari (senaryo_id, sonuc, aciklama)
        VALUES (?, ?, ?)
    `).run(senaryo_id || null, sonuc, aciklama || "");

    res.status(201).json({
        mesaj: "Test sonucu kaydedildi.",
        id: kayit.lastInsertRowid
    });
});

// Test sonuçlarını listele
app.get("/api/test-sonuclari", (req, res) => {
    res.json(
        db.prepare("SELECT * FROM test_sonuclari ORDER BY id DESC").all()
    );
});

// İstatistikler
app.get("/api/istatistikler", (req, res) => {
    const toplamHata = db.prepare(
        "SELECT COUNT(*) AS sayi FROM hatalar"
    ).get().sayi;

    const cozulenHata = db.prepare(
        "SELECT COUNT(*) AS sayi FROM hatalar WHERE durum = 'Çözüldü'"
    ).get().sayi;

    const toplamTest = db.prepare(
        "SELECT COUNT(*) AS sayi FROM test_sonuclari"
    ).get().sayi;

    const basariliTest = db.prepare(
        "SELECT COUNT(*) AS sayi FROM test_sonuclari WHERE sonuc = 'Başarılı'"
    ).get().sayi;

    const basarisizTest = db.prepare(
        "SELECT COUNT(*) AS sayi FROM test_sonuclari WHERE sonuc = 'Başarısız'"
    ).get().sayi;

    res.json({
        toplamHata,
        cozulenHata,
        bekleyenHata: toplamHata - cozulenHata,
        toplamTest,
        basariliTest,
        basarisizTest,
        basariOrani: toplamTest
            ? Math.round(basariliTest / toplamTest * 100)
            : 0
    });
});

// Sunucu
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Backend http://localhost:${PORT} adresinde çalışıyor.`);
});
