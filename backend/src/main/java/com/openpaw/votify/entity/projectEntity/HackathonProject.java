package com.openpaw.votify.entity.projectEntity;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Entity
@DiscriminatorValue("hackathon")
@Getter
@Setter
@NoArgsConstructor
@SuperBuilder
public class HackathonProject extends Project {}
