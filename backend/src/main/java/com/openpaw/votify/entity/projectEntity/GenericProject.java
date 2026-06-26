package com.openpaw.votify.entity.projectEntity;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Entity
@DiscriminatorValue("generic")
@Getter
@Setter
@NoArgsConstructor
@SuperBuilder
public class GenericProject extends Project {}
