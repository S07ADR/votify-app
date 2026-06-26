package com.openpaw.votify.repository;

import com.openpaw.votify.entity.voteEntity.Vote;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;

class VoteRepositoryTest {

    @Test
    void placeholderVoterIdShouldHaveExpectedValue() {
        UUID expected = UUID.fromString("00000000-0000-0000-0000-000000000001");
        assertEquals(expected, Vote.PLACEHOLDER_VOTER_ID);
    }
}
