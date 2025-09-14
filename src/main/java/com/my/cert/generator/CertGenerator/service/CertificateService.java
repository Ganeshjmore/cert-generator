package com.my.cert.generator.CertGenerator.service;

import com.my.cert.generator.CertGenerator.model.CertRequest;
import com.my.cert.generator.CertGenerator.model.CertResponse;
import org.bouncycastle.asn1.x500.X500Name;
import org.bouncycastle.cert.X509CertificateHolder;
import org.bouncycastle.cert.X509v3CertificateBuilder;
import org.bouncycastle.cert.jcajce.JcaX509CertificateConverter;
import org.bouncycastle.cert.jcajce.JcaX509v3CertificateBuilder;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.openssl.jcajce.JcaPEMWriter;
import org.bouncycastle.operator.ContentSigner;
import org.bouncycastle.operator.jcajce.JcaContentSignerBuilder;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.StringWriter;
import java.math.BigInteger;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Security;
import java.security.cert.X509Certificate;
import java.util.Date;

@Service
public class CertificateService {

    public static final String UBS = "BC";

    public CertResponse generateCertificate(CertRequest req) throws Exception {
        Security.addProvider(new BouncyCastleProvider());

        // Generate key pair
        KeyPairGenerator keyPairGen = KeyPairGenerator.getInstance("RSA", UBS);
        keyPairGen.initialize(2048);
        KeyPair keyPair = keyPairGen.generateKeyPair();

        // Build DN
        X500Name dnName = new X500Name(
                "CN=" + req.getCommonName() +
                        ", O=" + req.getOrganization() +
                        ", L=" + req.getLocality() +
                        ", ST=" + req.getState() +
                        ", C=" + req.getCountry()
        );

        BigInteger serial = BigInteger.valueOf(System.currentTimeMillis());
        Date startDate = new Date();
        Date endDate = new Date(System.currentTimeMillis() + req.getValidityDays() * 24L * 60 * 60 * 1000);

        ContentSigner signer = new JcaContentSignerBuilder("SHA256WithRSAEncryption")
                .setProvider(UBS)
                .build(keyPair.getPrivate());

        X509v3CertificateBuilder certBuilder = new JcaX509v3CertificateBuilder(
                dnName, serial, startDate, endDate, dnName, keyPair.getPublic());

        X509CertificateHolder certHolder = certBuilder.build(signer);
        X509Certificate certificate = new JcaX509CertificateConverter()
                .setProvider(UBS)
                .getCertificate(certHolder);

        // Convert to PEM format
        String certPem = convertToPem(certificate);
        String privateKeyPem = convertToPem(keyPair.getPrivate());
        String publicKeyPem = convertToPem(keyPair.getPublic());

        return new CertResponse(certPem, privateKeyPem, publicKeyPem);
    }

    private String convertToPem(Object obj) throws IOException {
        StringWriter sw = new StringWriter();
        try (JcaPEMWriter pemWriter = new JcaPEMWriter(sw)) {
            pemWriter.writeObject(obj);
        }
        return sw.toString();
    }
}
