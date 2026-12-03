package com.example.hataTakip.controller;

import com.example.hataTakip.entity.Hata;
import com.example.hataTakip.service.HataService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hatalar")
public class HataController {

    private final HataService hataService;

    public HataController(HataService hataService) {
        this.hataService = hataService;
    }

    @PostMapping
    public Hata hataEkle(@RequestBody Hata hata) {
        return hataService.hataEkle(hata);
    }

    @GetMapping
    public List<Hata> hatalariListele() {
        return hataService.hatalariListele();
    }

    @DeleteMapping("/{id}")
    public void hataSil(@PathVariable Long id) {
        hataService.hataSil(id);
    }
}