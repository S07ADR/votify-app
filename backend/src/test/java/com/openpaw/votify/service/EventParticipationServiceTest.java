package com.openpaw.votify.service;

import com.openpaw.votify.dto.ProjectPayload;
import com.openpaw.votify.dto.VoteRequest;
import com.openpaw.votify.entity.Category;
import com.openpaw.votify.entity.Event;
import com.openpaw.votify.entity.VotingSession;
import com.openpaw.votify.entity.projectEntity.GenericProject;
import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.enums.ProjectType;
import com.openpaw.votify.enums.RoleType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class EventParticipationServiceTest {

    private EventService eventService;
    private ProjectService projectService;
    private UserEventService userEventService;
    private UserProjectService userProjectService;
    private CategoryService categoryService;
    private CategoryProjectService categoryProjectService;
    private VoteService voteService;
    private VotingSessionService votingSessionService;
    private NotificationService notificationService;
    private EventParticipationService eventParticipationService;

    @BeforeEach
    void setUp() {
        eventService = Mockito.mock(EventService.class);
        projectService = Mockito.mock(ProjectService.class);
        userEventService = Mockito.mock(UserEventService.class);
        userProjectService = Mockito.mock(UserProjectService.class);
        categoryService = Mockito.mock(CategoryService.class);
        categoryProjectService = Mockito.mock(CategoryProjectService.class);
        voteService = Mockito.mock(VoteService.class);
        votingSessionService = Mockito.mock(VotingSessionService.class);
        notificationService = Mockito.mock(NotificationService.class);
        eventParticipationService = new EventParticipationService();

        ReflectionTestUtils.setField(eventParticipationService, "eventService", eventService);
        ReflectionTestUtils.setField(eventParticipationService, "projectService", projectService);
        ReflectionTestUtils.setField(eventParticipationService, "userEventService", userEventService);
        ReflectionTestUtils.setField(eventParticipationService, "userProjectService", userProjectService);
        ReflectionTestUtils.setField(eventParticipationService, "categoryService", categoryService);
        ReflectionTestUtils.setField(eventParticipationService, "categoryProjectService", categoryProjectService);
        ReflectionTestUtils.setField(eventParticipationService, "voteService", voteService);
        ReflectionTestUtils.setField(eventParticipationService, "votingSessionService", votingSessionService);
        ReflectionTestUtils.setField(eventParticipationService, "notificationService", notificationService);
    }

    @Test
    void addEventShouldSaveEventAndMakeCurrentUserAdmin() {
        UUID eventId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        Event event = new Event();
        Event savedEvent = new Event();
        savedEvent.setId(eventId);

        when(eventService.save(event)).thenReturn(savedEvent);
        when(userEventService.getCurrentUserId()).thenReturn(userId);

        Event result = eventParticipationService.addEvent(event);

        assertSame(savedEvent, result);
        verify(eventService).save(event);
        verify(userEventService).getCurrentUserId();
        verify(userEventService).assignRole(userId, eventId, RoleType.ADMIN);
    }

    @Test
    void addProjectShouldCreateProjectAndRegisterCreatorAsCompetitor() {
        UUID categoryId = UUID.randomUUID();
        UUID eventId = UUID.randomUUID();
        UUID creatorId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();

        ProjectPayload payload = new ProjectPayload();
        payload.setTitle("Project A");
        payload.setDescription("Description");
        payload.setType(ProjectType.GENERIC);
        payload.setCategoryId(categoryId);

        Category category = new Category();
        category.setId(categoryId);
        category.setEventId(eventId);

        Project savedProject = new GenericProject();
        savedProject.setId(projectId);
        savedProject.setEventId(eventId);

        when(categoryService.getCategoryById(categoryId)).thenReturn(category);
        when(userEventService.getCurrentUserId()).thenReturn(creatorId);
        when(userEventService.isAdminInEvent(creatorId, eventId)).thenReturn(false);
        when(categoryProjectService.getProjectsByCategoryId(categoryId)).thenReturn(List.of());
        when(userProjectService.isUserMemberOfAnyProject(creatorId, List.of())).thenReturn(false);
        when(projectService.createProject(payload, eventId)).thenReturn(savedProject);

        Project result = eventParticipationService.addProject(payload);

        assertSame(savedProject, result);
        verify(categoryService).getCategoryById(categoryId);
        verify(userEventService).getCurrentUserId();
        verify(userEventService).isAdminInEvent(creatorId, eventId);
        verify(projectService).createProject(payload, eventId);
        verify(userProjectService).addMember(projectId, creatorId);
        verify(userEventService).ensureCompetitorRole(creatorId, eventId);
    }

    @Test
    void addVoteWithCriteriaShouldRejectOwnProjectWhenNotAllowed() {
        UUID votingSessionId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        VoteRequest request = new VoteRequest();
        request.setVotingSessionId(votingSessionId);
        request.setProjectId(projectId);

        VotingSession session = new VotingSession();
        session.setId(votingSessionId);
        session.setCanVoteOwnProject(false);

        when(votingSessionService.getVotingSessionById(votingSessionId)).thenReturn(session);
        when(userProjectService.isUserProjectMember(userId, projectId)).thenReturn(true);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> eventParticipationService.addVoteWithCriteria(request, userId));

        assertEquals(403, exception.getStatusCode().value());
        verify(votingSessionService).getVotingSessionById(votingSessionId);
        verify(userProjectService).isUserProjectMember(userId, projectId);
        verify(voteService, never()).saveVoteWithCriteria(request, userId);
    }
}
