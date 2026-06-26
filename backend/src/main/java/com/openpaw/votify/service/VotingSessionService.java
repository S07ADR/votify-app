package com.openpaw.votify.service;

import com.openpaw.votify.entity.VotingSession;
import com.openpaw.votify.enums.NotificationSeverity;
import com.openpaw.votify.enums.NotificationType;
import com.openpaw.votify.enums.RoleType;
import com.openpaw.votify.enums.VotingSessionType;
import com.openpaw.votify.repository.VotingSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
public class VotingSessionService {

    @Autowired
    private VotingSessionRepository votingSessionRepository;

    @Autowired
    private ScaleService scaleService;

    @Autowired
    private NotificationService notificationService;

    public List<VotingSession> getAllVotingSessions() {
        return votingSessionRepository.findAll();
    }

    public List<VotingSession> getVotingSessionsByCategoryId(UUID categoryId) {
        return votingSessionRepository.findAllByCategoryId(categoryId);
    }

    public VotingSession getVotingSessionById(UUID id) {
        return votingSessionRepository.findById(id).orElseThrow();
    }

    public UUID getCategoryId(UUID id) {
        return votingSessionRepository.findCategoryIdById(id);
    }

    public List<UUID> findAllIdByCategoryId(UUID id) {
        return votingSessionRepository.findAllIdByCategoryId(id);
    }

    public VotingSession addVotingSession(VotingSession votingSession) {
        return votingSessionRepository.save(votingSession);
    }

    public VotingSession modifyVotingSession(UUID id, VotingSession update) {
        VotingSession votingSession = votingSessionRepository.findById(id).orElseThrow();
        boolean datesChanged =
                !Objects.equals(votingSession.getStartTime(), update.getStartTime()) ||
                !Objects.equals(votingSession.getEndTime(), update.getEndTime());
        VotingSession updatedVotingSession = new VotingSession(votingSession.getId(), update.getCategoryId(), update.getEventId(), update.getType(), update.isCanVoteOwnProject(), votingSession.getCreatedAt(), update.getVotingSessionType(), update.getStartTime(), update.getEndTime(), update.getAllowedVoters() != null ? update.getAllowedVoters() : new java.util.ArrayList<>());
        VotingSession saved = votingSessionRepository.save(updatedVotingSession);

        if (datesChanged && saved.getEventId() != null) {
            notificationService.notifyEventParticipants(
                    saved.getEventId(),
                    NotificationType.VOTING,
                    NotificationSeverity.INFO,
                    "Voting dates have been updated."
            );
        }

        return saved;
    }

    public VotingSession removeVotingSession(UUID id) {
        VotingSession votingSession = votingSessionRepository.findById(id).orElseThrow();
        votingSessionRepository.deleteById(id);
        return votingSession;
    }

    public boolean getCanVoteOwnProject(UUID eventId, UUID votingSessionId) {
        VotingSession votingSession = votingSessionRepository.findById(votingSessionId).orElseThrow();

        if (!votingSession.getEventId().equals(eventId)) {
            throw new IllegalArgumentException("Voting session does not belong to event");
        }

        return votingSession.isCanVoteOwnProject();
    }

    public boolean updateCanVoteOwnProject(UUID eventId, UUID votingSessionId, boolean canVoteOwnProject) {
        VotingSession votingSession = votingSessionRepository.findById(votingSessionId).orElseThrow();

        if (!votingSession.getEventId().equals(eventId)) {
            throw new IllegalArgumentException("Voting session does not belong to event");
        }

        votingSession.setCanVoteOwnProject(canVoteOwnProject);
        return votingSessionRepository.save(votingSession).isCanVoteOwnProject();
    }

    public List<String> getAllowedVoters(UUID eventId, UUID votingSessionId) {
        VotingSession votingSession = votingSessionRepository.findById(votingSessionId).orElseThrow();

        if (!votingSession.getEventId().equals(eventId)) {
            throw new IllegalArgumentException("Voting session does not belong to event");
        }

        return votingSession.getAllowedVoters();
    }

    public List<String> updateAllowedVoters(UUID eventId, UUID votingSessionId, List<String> allowedVoters) {
        VotingSession votingSession = votingSessionRepository.findById(votingSessionId).orElseThrow();

        if (!votingSession.getEventId().equals(eventId)) {
            throw new IllegalArgumentException("Voting session does not belong to event");
        }

        List<String> normalizedAllowedVoters = new ArrayList<>();

        for (String allowedVoter : allowedVoters) {
            RoleType role = RoleType.valueOf(allowedVoter.toUpperCase());
            normalizedAllowedVoters.add(role.name());
        }

        votingSession.setAllowedVoters(normalizedAllowedVoters);
        return votingSessionRepository.save(votingSession).getAllowedVoters();
    }

    public void removeAllByCategoryId(UUID categoryId) {
        List<VotingSession> votingSessions = getVotingSessionsByCategoryId(categoryId);

        for (VotingSession votingSession : votingSessions) {
            scaleService.removeAllByVotingSessionId(votingSession.getId());
            votingSessionRepository.deleteById(votingSession.getId());
        }
    }

    public UUID findEventIdByVotingSessionId(UUID id) {
        return votingSessionRepository.findEventIdById(id);
    }
}
