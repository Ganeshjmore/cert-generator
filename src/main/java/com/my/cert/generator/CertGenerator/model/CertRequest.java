package com.my.cert.generator.CertGenerator.model;

import lombok.Data;

@Data
public class CertRequest {
    private String commonName;
    private String organization;
    private String locality;
    private String state;
    private String country;
    private int validityDays;

    // getters & setters
}
