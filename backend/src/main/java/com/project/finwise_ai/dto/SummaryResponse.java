package com.project.finwise_ai.dto;

import java.math.BigDecimal;

public record SummaryResponse(BigDecimal balance, BigDecimal income, BigDecimal expenses) {
}
