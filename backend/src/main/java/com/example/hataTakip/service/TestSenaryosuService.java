package com.example.hataTakip.service;

import com.example.hataTakip.entity.TestSenaryosu;
import com.example.hataTakip.repository.TestSenaryosuRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TestSenaryosuService {

    private final TestSenaryosuRepository repository;

    public TestSenaryosuService(TestSenaryosuRepository repository) {
        this.repository = repository;
    }

    public TestSenaryosu ekle(TestSenaryosu senaryo) {
        return repository.save(senaryo);
    }

    public List<TestSenaryosu> listele() {
        return repository.findAll();
    }

    public void sil(Long id) {
        repository.deleteById(id);
    }
}