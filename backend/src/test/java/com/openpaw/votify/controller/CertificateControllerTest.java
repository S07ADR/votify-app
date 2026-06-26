package com.openpaw.votify.controller;

import com.openpaw.votify.dto.CertificateFile;
import com.openpaw.votify.service.CertificateService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CertificateControllerTest {

    private CertificateService certificateService;
    private CertificateController certificateController;

    @BeforeEach
    void setUp() {
        certificateService = Mockito.mock(CertificateService.class);
        certificateController = new CertificateController();

        ReflectionTestUtils.setField(certificateController, "certificateService", certificateService);
        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void downloadProjectCertificateShouldReturnPdfResponse() {
        UUID projectId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        byte[] pdfContent = "%PDF-test".getBytes(StandardCharsets.US_ASCII);

        UsernamePasswordAuthenticationToken authentication =
                UsernamePasswordAuthenticationToken.authenticated("test@test.com", null, List.of());
        authentication.setDetails(userId);
        SecurityContextHolder.getContext().setAuthentication(authentication);

        when(certificateService.generateProjectCertificate(projectId, userId))
                .thenReturn(new CertificateFile("certificado-test.pdf", pdfContent));

        ResponseEntity<byte[]> response = certificateController.downloadProjectCertificate(projectId);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(MediaType.APPLICATION_PDF, response.getHeaders().getContentType());
        assertArrayEquals(pdfContent, response.getBody());
        assertTrue(response.getHeaders().getFirst(HttpHeaders.CONTENT_DISPOSITION).contains("attachment"));
        assertTrue(response.getHeaders().getFirst(HttpHeaders.CONTENT_DISPOSITION).contains("certificado-test.pdf"));

        verify(certificateService).generateProjectCertificate(projectId, userId);
    }
}
