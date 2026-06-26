package com.openpaw.votify.factory.voteFactory;

import com.openpaw.votify.enums.StrategyType;
import com.openpaw.votify.enums.VoteType;
import com.openpaw.votify.factory.Factory;
import com.openpaw.votify.entity.voteEntity.Vote;
import org.hibernate.annotations.AnyDiscriminatorImplicitValues;

public abstract class VoteFactory implements Factory<Vote, VoteType> {

    @Override
    public abstract VoteType getType();

    @Override
    public abstract Vote create(Vote source);
}
