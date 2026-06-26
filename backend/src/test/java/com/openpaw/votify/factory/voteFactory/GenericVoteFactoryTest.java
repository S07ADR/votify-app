package com.openpaw.votify.factory.voteFactory;

import com.openpaw.votify.entity.voteEntity.AnonymousVote;
import com.openpaw.votify.entity.voteEntity.GenericVote;
import com.openpaw.votify.entity.voteEntity.Vote;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;

class GenericVoteFactoryTest {

    @Test
    void shouldCreateGenericVoteFromSourceVote() {
        AnonymousVote source = new AnonymousVote();
        source.setId(UUID.randomUUID());
        source.setProjectId(UUID.randomUUID());
        source.setVotingSessionId(UUID.randomUUID());
        source.setComment("comment");

        GenericVoteFactory factory = new GenericVoteFactory();

        Vote result = factory.create(source);

        assertInstanceOf(GenericVote.class, result);
        assertEquals(source.getId(), result.getId());
        assertEquals(source.getProjectId(), result.getProjectId());
        assertEquals(source.getVotingSessionId(), result.getVotingSessionId());
        assertEquals(source.getComment(), result.getComment());
    }
}
