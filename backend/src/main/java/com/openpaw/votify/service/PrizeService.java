package com.openpaw.votify.service;

import com.openpaw.votify.repository.PrizeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PrizeService {

    @Autowired
    private PrizeRepository prizeRepository;
}
