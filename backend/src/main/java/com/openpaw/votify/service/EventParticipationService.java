package com.openpaw.votify.service;

import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.openpaw.votify.dto.ProjectPayload;
import com.openpaw.votify.dto.VoteRequest;
import com.openpaw.votify.entity.CategoryProject;
import com.openpaw.votify.entity.Criterion;
import com.openpaw.votify.entity.Event;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.entity.VoteResponse;
import com.openpaw.votify.entity.VotingSession;
import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.enums.NotificationSeverity;
import com.openpaw.votify.enums.NotificationType;
import com.openpaw.votify.enums.RoleType;

@Service
public class EventParticipationService {

    @Autowired
    private EventService eventService;

    @Autowired
    private ProjectService projectService;

    @Autowired
    private UserEventService userEventService;

    @Autowired
    private UserProjectService userProjectService;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private CategoryProjectService categoryProjectService;

    @Autowired
    private VoteService voteService;

    @Autowired
    private VotingSessionService votingSessionService;

    @Autowired
    private UserService userService;

    @Autowired
    private CriterionService criterionService;

    @Autowired
    private NotificationService notificationService;

    public Event addEvent(Event event) {
        Event saved = eventService.save(event);
        UUID userId = userEventService.getCurrentUserId();
        userEventService.assignRole(userId, saved.getId(), RoleType.ADMIN);
        return saved;
    }

    public Event publishEvent(UUID eventId, UUID votingSessionId, UUID scaleId) {
        //Requisitos para publicación: la votación es correcta, el baremo es del 100% por categoría y hay almenos una categoría.
        Event event = eventService.findById(eventId);

        boolean correctVotingSession = false;
        if (votingSessionService.getVotingSessionById(votingSessionId) != null) {
            correctVotingSession = true;
        }

        boolean correctCriteria = false;
        float result = 0;
        for (Criterion c : criterionService.getCriteriaByScaleId(scaleId)) {
            result += c.getWeight();
        }
        if (result == 1) {
            correctCriteria = true;
        }

        boolean correctCategory = false;
        if (categoryService.findAllIdByEventId(event.getId()).isEmpty()) {
            correctCategory = true;
        }

        if (correctVotingSession && correctCriteria && correctCategory && event.update()) {
            return event; 
        }else {
            return null;
        }
    }

    public Project addProject(ProjectPayload payload) {
        UUID categoryId = payload.getCategoryId();
        UUID eventId = categoryId != null
                ? categoryService.getCategoryById(categoryId).getEventId()
                : null;
        UUID creatorId = userEventService.getCurrentUserId();
        boolean creatorIsAdmin = eventId != null && userEventService.isAdminInEvent(creatorId, eventId);
        if (!creatorIsAdmin && categoryId != null) {
            validateCategoryMembership(categoryId, creatorId);
        }
        Project saved = projectService.createProject(payload, eventId);
        if (!creatorIsAdmin) {
            userProjectService.addMember(saved.getId(), creatorId);
            if (eventId != null) {
                userEventService.ensureCompetitorRole(creatorId, eventId);
            }
        }
        notificationService.notifyUser(
                creatorId,
                NotificationType.PROJECT,
                NotificationSeverity.SUCCESS,
                "Your project was registered successfully."
        );
        return saved;
    }

    public List<Event> getAllUserEventDetails(UUID userId) {
        return userEventService.getAllUserEvents(userId).stream()
                .map(eventService::findById)
                .toList();
    }

    public List<Project> getCurrentUserProjectsForEvent(UUID eventId) {
        UUID userId = userEventService.getCurrentUserId();
        return userProjectService.getAllUserProjectsByUserId(userId).stream()
                .map(projectService::getProjectById)
                .filter(project -> eventId.equals(project.getEventId()))
                .toList();
    }

    public VoteResponse addVoteWithCriteria(VoteRequest request, UUID userId) {
        VotingSession session = votingSessionService.getVotingSessionById(request.getVotingSessionId());

        if (!session.isCanVoteOwnProject() && userProjectService.isUserProjectMember(userId, request.getProjectId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot vote on your own project");
        }

        // Resolve eventId — prefer session field, fall back to category
        UUID eventId = session.getEventId();
        if (eventId == null && session.getCategoryId() != null) {
            eventId = categoryService.getCategoryById(session.getCategoryId()).getEventId();
        }

        // Assign PUBLIC before checking allowedVoters so new users are never blocked by
        // the chicken-and-egg problem
        RoleType userRole = null;
        if (eventId != null) {
            userRole = userEventService.ensurePublicRole(userId, eventId);
        }

        List<String> allowedVoters = session.getAllowedVoters();
        if (allowedVoters != null && !allowedVoters.isEmpty() && eventId != null) {
            if (userRole == null || !allowedVoters.contains(userRole.name())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Role " + userRole + " not in allowedVoters: " + allowedVoters);
            }
        }

        VoteResponse voteResponse = voteService.saveVoteWithCriteria(request, userId);
        notificationService.notifyUser(
                userId,
                NotificationType.VOTING,
                NotificationSeverity.SUCCESS,
                "Your vote was registered successfully."
        );
        return voteResponse;
    }

    public void addProjectMember(UUID projectId, UUID userId) {
        validateOneProjectPerCategory(projectId, userId);
        userProjectService.addMember(projectId, userId);

        UUID eventId = resolveEventId(projectId);
        if (eventId != null) {
            userEventService.ensureCompetitorRole(userId, eventId);
        }
        notificationService.notifyUser(
                userId,
                NotificationType.PROJECT,
                NotificationSeverity.INFO,
                "You were added to a project."
        );
    }

    @org.springframework.transaction.annotation.Transactional
    public void assignUserRoleInEvent(UUID userId, UUID eventId, RoleType role) {
        userEventService.assignRole(userId, eventId, role);
        if (role == RoleType.JUROR) {
            List<UUID> userProjects = userProjectService.getAllUserProjectsByUserId(userId);
            for (UUID projectId : userProjects) {
                UUID resolvedEventId = resolveEventId(projectId);
                if (eventId.equals(resolvedEventId)) {
                    userProjectService.removeMember(projectId, userId);
                }
            }
            notificationService.notifyUser(
                    userId,
                    NotificationType.USER,
                    NotificationSeverity.INFO,
                    "You were assigned as a juror."
            );
        }
    }

    public List<User> getEligibleProjectMembers(UUID projectId) {
        UUID eventId = resolveEventId(projectId);
        List<User> allUsers = userService.getAllUsers();
        if (eventId == null) {
            return allUsers;
        }
        Set<UUID> restricted = userEventService.getRestrictedUserIds(eventId);
        return allUsers.stream()
                .filter(u -> !restricted.contains(u.getId()))
                .toList();
    }

    private void validateCategoryMembership(UUID categoryId, UUID userId) {
        List<UUID> projectsInCategory = categoryProjectService.getProjectsByCategoryId(categoryId);
        if (userProjectService.isUserMemberOfAnyProject(userId, projectsInCategory)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "El usuario ya es miembro de otro proyecto en esta categoría");
        }
    }

    private void validateOneProjectPerCategory(UUID projectId, UUID userId) {
        List<UUID> categoryIds = categoryProjectService.getCategoryProjectsByProjectId(projectId)
                .stream().map(CategoryProject::getCategoryId).toList();
        if (categoryIds.isEmpty()) {
            return;
        }
        for (UUID categoryId : categoryIds) {
            List<UUID> others = categoryProjectService.getProjectsByCategoryId(categoryId)
                    .stream().filter(pid -> !pid.equals(projectId)).toList();
            if (userProjectService.isUserMemberOfAnyProject(userId, others)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "El usuario ya es miembro de otro proyecto en esta categoría");
            }
        }
    }

    private UUID resolveEventId(UUID projectId) {
        UUID eventId = projectService.getProjectById(projectId).getEventId();
        if (eventId != null) {
            return eventId;
        }
        return categoryProjectService.getCategoryProjectsByProjectId(projectId).stream()
                .map(cp -> categoryService.getCategoryById(cp.getCategoryId()).getEventId())
                .filter(id -> id != null)
                .findFirst()
                .orElse(null);
    }
}
