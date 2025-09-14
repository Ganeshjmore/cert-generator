package com.my.cert.generator.CertGenerator.model;

import lombok.Data;

@Data
public class CertResponse {
    private String certificate;
    private String privateKey;
    private String publicKey;

    public CertResponse(String certificate, String privateKey, String publicKey) {
        this.certificate = certificate;
        this.privateKey = privateKey;
        this.publicKey = publicKey;
    }

}
