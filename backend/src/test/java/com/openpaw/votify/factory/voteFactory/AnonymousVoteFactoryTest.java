package com.openpaw.votify.factory.voteFactory;

import com.openpaw.votify.entity.voteEntity.AnonymousVote;
import com.openpaw.votify.entity.voteEntity.GenericVote;
import com.openpaw.votify.entity.voteEntity.Vote;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNull;

class AnonymousVoteFactoryTest {

    @Test
    void shouldCreateAnonymousVoteAndHideTraceableData() {
        GenericVote source = new GenericVote();
        source.setId(UUID.randomUUID());
        source.setProjectId(UUID.randomUUID());
        source.setVotingSessionId(UUID.randomUUID());
        source.setComment("comment");
        source.setUserId(UUID.randomUUID());

        AnonymousVoteFactory factory = new AnonymousVoteFactory();

        Vote result = factory.create(source);

        assertInstanceOf(AnonymousVote.class, result);
        assertNull(result.getUserId());
        assertEquals(source.getId(), result.getId());
        assertEquals(source.getProjectId(), result.getProjectId());
        assertEquals(source.getVotingSessionId(), result.getVotingSessionId());
        assertEquals(source.getComment(), result.getComment());
    }
}
