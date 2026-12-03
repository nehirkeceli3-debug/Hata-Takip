package com.example.hataTakip.service;

import com.example.hataTakip.entity.Hata;
import com.example.hataTakip.repository.HataRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HataService {

    private final HataRepository hataRepository;

    public HataService(HataRepository hataRepository) {
        this.hataRepository = hataRepository;
    }

    public Hata hataEkle(Hata hata) {
        return hataRepository.save(hata);
    }

    public List<Hata> hatalariListele() {
        return hataRepository.findAll();
    }

    public void hataSil(Long id) {
        hataRepository.deleteById(id);
    }
}