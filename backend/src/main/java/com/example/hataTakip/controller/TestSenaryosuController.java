package com.example.hataTakip.controller;

import com.example.hataTakip.entity.TestSenaryosu;
import com.example.hataTakip.service.TestSenaryosuService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/test-senaryolari")
public class TestSenaryosuController {

    private final TestSenaryosuService service;

    public TestSenaryosuController(TestSenaryosuService service) {
        this.service = service;
    }

    @PostMapping
    public TestSenaryosu ekle(@RequestBody TestSenaryosu senaryo) {
        return service.ekle(senaryo);
    }

    @GetMapping
    public List<TestSenaryosu> listele() {
        return service.listele();
    }

    @DeleteMapping("/{id}")
    public void sil(@PathVariable Long id) {
        service.sil(id);
    }
}
