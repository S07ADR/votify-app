package com.openpaw.votify.controller;

import com.openpaw.votify.entity.Criterion;
import com.openpaw.votify.service.CriterionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/criteria")
public class CriterionController {

    @Autowired
    private CriterionService criterionService;

    @GetMapping
    public ResponseEntity<List<Criterion>> getCriteria() {
        return ResponseEntity.ok(criterionService.getCriteria());
    }

    @GetMapping("/scale/{scaleId}")
    public ResponseEntity<List<Criterion>> getCriteriaByScaleId(@PathVariable UUID scaleId) {
        return ResponseEntity.ok(criterionService.getCriteriaByScaleId(scaleId));
    }

    @PostMapping
    public ResponseEntity<Criterion> addCriterion(@RequestBody Criterion criterion) {
        return ResponseEntity.status(201).body(criterionService.addCriterion(criterion));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Criterion> removeCriterion(@PathVariable UUID id) {
        return ResponseEntity.ok(criterionService.deleteCriterion(id));
    }
}
