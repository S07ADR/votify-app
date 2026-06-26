package com.openpaw.votify.dto;

import java.util.List;

public record AllowedVotersRequest(List<String> allowed_voters) {}
