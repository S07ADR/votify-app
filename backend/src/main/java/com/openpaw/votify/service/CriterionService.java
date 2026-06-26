package com.openpaw.votify.service;

import com.openpaw.votify.entity.Criterion;
import com.openpaw.votify.repository.CriterionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class CriterionService {

    @Autowired
    private CriterionRepository criterionRepository;

    public List<Criterion> getCriteria() {
        return criterionRepository.findAll();
    }

    public List<Criterion> getCriteriaByScaleId(UUID scaleId) {
        return criterionRepository.findAllByScaleId(scaleId);
    }

    public Criterion addCriterion(Criterion criterion) {
        return criterionRepository.save(criterion);
    }

    public Criterion deleteCriterion(UUID id) {
        Criterion criterion = criterionRepository.findById(id).orElseThrow();
        criterionRepository.deleteById(id);
        return criterion;
    }

    public Double findWeightById(UUID id) {
        return criterionRepository.findWeightById(id);
    }

    public void deleteAllByScaleId(UUID scaleId) {
        criterionRepository.deleteAllByScaleId(scaleId);
    }
}
