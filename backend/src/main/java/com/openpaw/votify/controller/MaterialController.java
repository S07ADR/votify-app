package com.openpaw.votify.controller;

import com.openpaw.votify.service.MaterialService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("api/materials")
public class MaterialController {

    @Autowired
    private MaterialService materialService;

}
