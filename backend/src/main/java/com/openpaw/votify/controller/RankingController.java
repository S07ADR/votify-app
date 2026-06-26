package com.openpaw.votify.controller;

import com.openpaw.votify.entity.RankingEntry;
import com.openpaw.votify.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/rankings")
public class RankingController {

    @Autowired
    private RankingService rankingService;

    /**
     * GET /api/rankings/category/{categoryId}
     * Returns all projects in the given category ranked by their average weighted score.
     */
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<RankingEntry>> getCategoryRanking(@PathVariable UUID categoryId) {
        return ResponseEntity.ok(rankingService.getCategoryRanking(categoryId));
    }

    /**
     * GET /api/rankings/global?categoryIds=uuid1,uuid2,...
     * Returns all projects across the given categories ranked by average weighted score.
     * Suitable for an event-level global leaderboard.
     */
    @GetMapping("/global/{eventId}")
    public ResponseEntity<List<RankingEntry>> getGlobalRanking(@PathVariable UUID eventId) {
        return ResponseEntity.ok(rankingService.getGlobalRanking(eventId));
    }
}
