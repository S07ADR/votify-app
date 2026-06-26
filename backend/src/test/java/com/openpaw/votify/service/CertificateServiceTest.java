package com.openpaw.votify.service;

import com.openpaw.votify.dto.CertificateFile;
import com.openpaw.votify.entity.Event;
import com.openpaw.votify.entity.RankingEntry;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.entity.projectEntity.GenericProject;
import com.openpaw.votify.entity.projectEntity.Project;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CertificateServiceTest {

    private CertificateService certificateService;
    private ProjectService projectService;
    private EventService eventService;
    private UserService userService;
    private UserProjectService userProjectService;
    private RankingService rankingService;

    @BeforeEach
    void setUp() {
        projectService = Mockito.mock(ProjectService.class);
        eventService = Mockito.mock(EventService.class);
        userService = Mockito.mock(UserService.class);
        userProjectService = Mockito.mock(UserProjectService.class);
        rankingService = Mockito.mock(RankingService.class);

        certificateService = new CertificateService();
        ReflectionTestUtils.setField(certificateService, "projectService", projectService);
        ReflectionTestUtils.setField(certificateService, "eventService", eventService);
        ReflectionTestUtils.setField(certificateService, "userService", userService);
        ReflectionTestUtils.setField(certificateService, "userProjectService", userProjectService);
        ReflectionTestUtils.setField(certificateService, "rankingService", rankingService);
    }

    @Test
    void generateProjectCertificateShouldReturnParticipationPdfWhenProjectIsNotTopThree() throws IOException {
        UUID projectId = UUID.randomUUID();
        UUID eventId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        Project project = GenericProject.builder()
                .id(projectId)
                .eventId(eventId)
                .title("Proyecto certificado test")
                .build();

        Event event = new Event();
        event.setId(eventId);
        event.setName("Evento certificado test");

        User user = new User();
        user.setId(userId);
        user.setName("Participante certificado test");

        when(userProjectService.isUserProjectMember(userId, projectId)).thenReturn(true);
        when(projectService.getProjectById(projectId)).thenReturn(project);
        when(eventService.findById(eventId)).thenReturn(event);
        when(userService.getUserById(userId)).thenReturn(user);
        when(rankingService.getGlobalRanking(eventId)).thenReturn(List.of());

        CertificateFile certificate = certificateService.generateProjectCertificate(projectId, userId);

        String pdfPrefix = new String(certificate.content(), 0, 4, StandardCharsets.US_ASCII);
        String pdfText;

        try (PDDocument document = Loader.loadPDF(certificate.content())) {
            pdfText = new PDFTextStripper().getText(document);
        }

        assertAll(
                () -> assertTrue(certificate.fileName().endsWith(".pdf")),
                () -> assertEquals("%PDF", pdfPrefix),
                () -> assertTrue(pdfText.contains("Participante certificado test")),
                () -> assertTrue(pdfText.contains("Evento certificado test")),
                () -> assertTrue(pdfText.contains("Proyecto certificado test"))
        );

        verify(userProjectService).isUserProjectMember(userId, projectId);
        verify(projectService).getProjectById(projectId);
        verify(eventService).findById(eventId);
        verify(userService).getUserById(userId);
    }

    @Test
    void generateProjectCertificateShouldThrowForbiddenWhenUserIsNotProjectMember() {
        UUID projectId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        when(userProjectService.isUserProjectMember(userId, projectId)).thenReturn(false);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> certificateService.generateProjectCertificate(projectId, userId)
        );

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verify(userProjectService).isUserProjectMember(userId, projectId);
        verify(projectService, never()).getProjectById(projectId);
    }

    @Test
    void generateProjectCertificateShouldThrowConflictWhenProjectHasNoEvent() {
        UUID projectId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        Project project = GenericProject.builder()
                .id(projectId)
                .title("Proyecto sin evento")
                .eventId(null)
                .build();

        when(userProjectService.isUserProjectMember(userId, projectId)).thenReturn(true);
        when(projectService.getProjectById(projectId)).thenReturn(project);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> certificateService.generateProjectCertificate(projectId, userId)
        );

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(userProjectService).isUserProjectMember(userId, projectId);
        verify(projectService).getProjectById(projectId);
        verify(eventService, never()).findById(Mockito.any());
        verify(userService, never()).getUserById(Mockito.any());
    }

    @Test
    void generateProjectCertificateShouldReturnPrizePdfWhenProjectIsTopThree() throws IOException {
        UUID projectId = UUID.randomUUID();
        UUID eventId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        Project project = GenericProject.builder()
                .id(projectId)
                .eventId(eventId)
                .title("Proyecto ganador")
                .build();

        Event event = new Event();
        event.setId(eventId);
        event.setName("Evento ranking");

        User user = new User();
        user.setId(userId);
        user.setName("Participante ganador");

        RankingEntry rankingEntry = RankingEntry.builder()
                .projectId(projectId)
                .title("Proyecto ganador")
                .score(9.5)
                .voteCount(3)
                .build();

        when(userProjectService.isUserProjectMember(userId, projectId)).thenReturn(true);
        when(projectService.getProjectById(projectId)).thenReturn(project);
        when(eventService.findById(eventId)).thenReturn(event);
        when(userService.getUserById(userId)).thenReturn(user);
        when(rankingService.getGlobalRanking(eventId)).thenReturn(List.of(rankingEntry));

        CertificateFile certificate = certificateService.generateProjectCertificate(projectId, userId);

        String pdfText;

        try (PDDocument document = Loader.loadPDF(certificate.content())) {
            pdfText = new PDFTextStripper().getText(document);
        }

        assertAll(
                () -> assertTrue(certificate.fileName().startsWith("certificado-premio-")),
                () -> assertTrue(pdfText.contains("Certificado de premio")),
                () -> assertTrue(pdfText.contains("Participante ganador")),
                () -> assertTrue(pdfText.contains("ha obtenido el 1er puesto con el proyecto")),
                () -> assertTrue(pdfText.contains("Proyecto ganador")),
                () -> assertTrue(pdfText.contains("Evento ranking"))
        );
    }
}