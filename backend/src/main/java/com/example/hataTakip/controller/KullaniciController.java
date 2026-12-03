package com.example.hataTakip.controller;

import com.example.hataTakip.service.KullaniciService;
import org.springframework.web.bind.annotation.RestController;
import com.example.hataTakip.entity.Kullanici;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
public class KullaniciController {

    private final KullaniciService kullaniciService;

    public KullaniciController(KullaniciService kullaniciService) {
        this.kullaniciService = kullaniciService;
    }
@PostMapping("/api/kullanicilar")
public Kullanici kullaniciEkle(@RequestBody Kullanici kullanici) {
    return kullaniciService.kullaniciKaydet(kullanici);
    
}
@PostMapping("/api/giris")
public Kullanici kullaniciGiris(@RequestBody Kullanici kullanici) {
    return kullaniciService.kullaniciGiris(
        kullanici.getEmail(),
        kullanici.getSifre()
    );
}
}