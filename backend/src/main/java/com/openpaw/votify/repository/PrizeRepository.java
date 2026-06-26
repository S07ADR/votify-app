package com.openpaw.votify.repository;

import com.openpaw.votify.entity.Prize;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PrizeRepository extends JpaRepository<Prize, UUID> {
}
