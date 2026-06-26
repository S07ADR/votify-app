package com.openpaw.votify.factory.voteFactory;

import com.openpaw.votify.entity.voteEntity.AnonymousVote;
import com.openpaw.votify.entity.voteEntity.GenericVote;
import com.openpaw.votify.entity.voteEntity.Vote;
import com.openpaw.votify.enums.VoteType;
import org.springframework.stereotype.Component;

import static com.openpaw.votify.enums.VoteType.ANONYMOUS;

@Component
public class AnonymousVoteFactory extends VoteFactory {

    @Override
    public VoteType getType() {
        return ANONYMOUS;
    }

    @Override
    public Vote create(Vote source) {
        return AnonymousVote.builder()
                .id(source.getId())
                .createdAt(source.getCreatedAt())
                .votingSessionId(source.getVotingSessionId())
                .projectId(source.getProjectId())
                .comment(source.getComment())
                .type(this.getType())
                .score(source.getScore())
                .strategy(source.getStrategy())
                .build();
    }
}
