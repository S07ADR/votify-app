package com.openpaw.votify.controller;

import com.openpaw.votify.service.PrizeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PrizeController {

    @Autowired
    private PrizeService prizeService;
}
