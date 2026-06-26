package com.openpaw.votify.service;

import com.openpaw.votify.entity.Scale;
import com.openpaw.votify.entity.ScaleWithCriteria;
import com.openpaw.votify.entity.Criterion;
import com.openpaw.votify.repository.ScaleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

import java.util.stream.Collectors;

@Service
public class ScaleService {

    @Autowired
    private ScaleRepository scaleRepository;

    @Autowired
    private CriterionService criterionService;

    public List<Scale> getAllScales() {
        return scaleRepository.findAll();
    }

    public Scale getScaleById(UUID id) {
        return scaleRepository.findById(id).orElseThrow();
    }

    public List<Scale> getScalesByVotingSessionId(UUID votingSessionId) {
        return scaleRepository.findByVotingSessionId(votingSessionId);
    }

    public List<ScaleWithCriteria> getScalesWithCriteriaByVotingSessionId(UUID votingSessionId) {
        List<Scale> scales = scaleRepository.findByVotingSessionId(votingSessionId);
        return scales.stream().map(scale -> {
            List<Criterion> criteria = criterionService.getCriteriaByScaleId(scale.getId());
            return new ScaleWithCriteria(scale, criteria);
        }).collect(Collectors.toList());
    }

    public Scale addScale(Scale scale) {
        return scaleRepository.save(scale);
    }

    public Scale modifyScale(UUID id, Scale update) {
        Scale scale  = scaleRepository.findById(id).orElseThrow();
        Scale updatedScale = new Scale(scale.getId(), update.getVotingSessionId(), update.getDescription(), update.getCreatedAt());
        return scaleRepository.save(updatedScale);
    }

    public Scale removeScale(UUID id) {
        Scale scale = scaleRepository.findById(id).orElseThrow();
        // Delete criteria first (FK: criteria.scale_id → scales.id)
        criterionService.deleteAllByScaleId(id);
        scaleRepository.deleteById(id);
        return scale;
    }

    /** Cascade-delete all scales (and their criteria) for a voting session. */
    public void removeAllByVotingSessionId(UUID votingSessionId) {
        List<Scale> scales = scaleRepository.findByVotingSessionId(votingSessionId);
        for (Scale scale : scales) {
            criterionService.deleteAllByScaleId(scale.getId());
        }
        scales.forEach(s -> scaleRepository.deleteById(s.getId()));
    }
}
