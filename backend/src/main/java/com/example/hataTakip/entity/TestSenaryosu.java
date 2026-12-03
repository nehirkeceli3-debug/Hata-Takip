package com.example.hataTakip.entity;

import jakarta.persistence.*;

@Entity
public class TestSenaryosu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String baslik;
    private String aciklama;
    private String beklenenSonuc;
    private String durum;
}