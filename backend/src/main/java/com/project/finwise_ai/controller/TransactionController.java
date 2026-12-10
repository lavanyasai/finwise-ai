package com.project.finwise_ai.controller;

import com.project.finwise_ai.dto.SummaryResponse;
import com.project.finwise_ai.entity.Transaction;
import com.project.finwise_ai.service.TransactionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class TransactionController {

    private final TransactionService service;

    public TransactionController(TransactionService service) {
        this.service = service;
    }

    @PostMapping("/transactions")
    @ResponseStatus(HttpStatus.CREATED)
    public Transaction add(@Valid @RequestBody TransactionRequest request) {
        return service.add(new Transaction(
                request.description().strip(), request.amount(), request.type(),
                request.category().strip(), request.date()));
    }

    @GetMapping("/transactions")
    public List<Transaction> list() {
        return service.list();
    }

    @DeleteMapping("/transactions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") Long id) {
        if (!service.delete(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction not found");
        }
    }

    @GetMapping("/summary")
    public SummaryResponse summary() {
        return service.summarize();
    }

    public record TransactionRequest(
            @NotBlank @Size(max = 255) String description,
            @NotNull @Positive @Digits(integer = 17, fraction = 2) BigDecimal amount,
            @NotNull Transaction.Type type,
            @NotBlank @Size(max = 255) String category,
            @NotNull LocalDate date) {
    }
}
