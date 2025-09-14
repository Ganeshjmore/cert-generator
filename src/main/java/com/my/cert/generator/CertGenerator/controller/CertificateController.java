package com.my.cert.generator.CertGenerator.controller;

import com.my.cert.generator.CertGenerator.model.CertRequest;
import com.my.cert.generator.CertGenerator.model.CertResponse;
import com.my.cert.generator.CertGenerator.service.CertificateService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cert")
public class CertificateController {

    private final CertificateService certificateService;

    public CertificateController(CertificateService certificateService) {
        this.certificateService = certificateService;
    }

    @PostMapping("/generate")
    public ResponseEntity<CertResponse> generateCertificate(@RequestBody CertRequest request) throws Exception {
        return ResponseEntity.ok(certificateService.generateCertificate(request));
    }
}
