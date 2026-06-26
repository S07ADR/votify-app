package com.openpaw.votify.service;

import com.openpaw.votify.entity.CriterionValue;
import com.openpaw.votify.repository.CriterionValueRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class CriterionValueService {

    @Autowired
    private CriterionValueRepository criterionValueRepository;

    public List<CriterionValue> getAllCriterionValues() {
        return criterionValueRepository.findAll();
    }

    public List<CriterionValue> getCriterionValuesByVoteId(UUID voteId) {
        return criterionValueRepository.findAllByVoteId(voteId);
    }

    public CriterionValue getCriterionValueById(UUID id) {
        return criterionValueRepository.findById(id).orElseThrow();
    }

    public CriterionValue addCriterionValue(CriterionValue criterionValue) {
        return criterionValueRepository.save(criterionValue);
    }

    public CriterionValue removeCriterionValue(UUID id) {
        CriterionValue criterionValue = criterionValueRepository.findById(id).orElseThrow();
        criterionValueRepository.deleteById(id);
        return criterionValue;
    }

    public Double getVoteScore(UUID voteId) {
        return criterionValueRepository.calculateVoteScore(voteId);
    }
}
