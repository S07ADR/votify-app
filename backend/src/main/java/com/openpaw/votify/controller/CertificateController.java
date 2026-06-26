package com.openpaw.votify.controller;

import com.openpaw.votify.dto.CertificateFile;
import com.openpaw.votify.service.CertificateService;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

    @Autowired
    private CertificateService certificateService;

    @GetMapping("/projects/{projectId}")
    public ResponseEntity<byte[]> downloadProjectCertificate(@PathVariable UUID projectId) {
        CertificateFile certificate = certificateService.generateProjectCertificate(projectId, getCurrentUserId());
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).header(
                HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(certificate.fileName()).build().toString()
            ).body(certificate.content());
    }

    private UUID getCurrentUserId() {
        return (UUID) SecurityContextHolder.getContext().getAuthentication().getDetails();
    }
}
