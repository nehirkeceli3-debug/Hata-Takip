package com.example.hataTakip.service;

import org.springframework.stereotype.Service;
import com.example.hataTakip.repository.KullaniciRepository;
import com.example.hataTakip.entity.Kullanici;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Service
public class KullaniciService {

    private final KullaniciRepository kullaniciRepository;

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public KullaniciService(KullaniciRepository kullaniciRepository) {
        this.kullaniciRepository = kullaniciRepository;
    }

    public Kullanici kullaniciKaydet(Kullanici kullanici) {

        if (kullaniciRepository.findByEmail(kullanici.getEmail()).isPresent()) {
            throw new RuntimeException("Bu e-posta adresi zaten kayıtlı!");
        }

        String sifreliSifre = passwordEncoder.encode(kullanici.getSifre());

        kullanici.setSifre(sifreliSifre);

        return kullaniciRepository.save(kullanici);
    }

    public Kullanici kullaniciGiris(String email, String sifre) {

        Kullanici kullanici = kullaniciRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı!"));

        if (!passwordEncoder.matches(sifre, kullanici.getSifre())) {
            throw new RuntimeException("Şifre hatalı!");
        }

        return kullanici;
    }
}