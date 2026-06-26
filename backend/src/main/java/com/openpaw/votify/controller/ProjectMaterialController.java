package com.openpaw.votify.controller;

import com.openpaw.votify.service.ProjectMaterialService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ProjectMaterialController {

    @Autowired
    private ProjectMaterialService projectMaterialService;
}
