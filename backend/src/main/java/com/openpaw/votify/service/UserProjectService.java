package com.openpaw.votify.service;

import com.openpaw.votify.entity.User;
import com.openpaw.votify.entity.UserProject;
import com.openpaw.votify.repository.UserProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class UserProjectService {

    @Autowired
    private UserProjectRepository userProjectRepository;

    @Autowired
    private UserService userService;

    public List<UUID> getAllUserProjectsByUserId(UUID id) {
        return userProjectRepository.findAllProjectIdByUserId(id);
    }

    public List<User> getProjectMembers(UUID projectId) {
        return userProjectRepository.findAllByProjectId(projectId).stream()
                .map(up -> userService.getUserById(up.getUserId()))
                .toList();
    }

    public void addMember(UUID projectId, UUID userId) {
        if (!userProjectRepository.existsByUserIdAndProjectId(userId, projectId)) {
            userProjectRepository.save(new UserProject(null, userId, projectId));
        }
    }

    @Transactional
    public void removeMember(UUID projectId, UUID userId) {
        userProjectRepository.deleteByUserIdAndProjectId(userId, projectId);
    }

    public boolean isUserProjectMember(UUID userId, UUID projectId) {
        return userProjectRepository.existsByUserIdAndProjectId(userId, projectId);
    }

    public boolean isUserMemberOfAnyProject(UUID userId, List<UUID> projectIds) {
        if (projectIds.isEmpty()) return false;
        return userProjectRepository.existsByUserIdAndProjectIdIn(userId, projectIds);
    }
}
