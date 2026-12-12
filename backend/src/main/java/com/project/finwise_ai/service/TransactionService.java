package com.project.finwise_ai.service;

import com.project.finwise_ai.dto.SummaryResponse;
import com.project.finwise_ai.entity.Transaction;
import com.project.finwise_ai.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository repository;

    public TransactionService(TransactionRepository repository) {
        this.repository = repository;
    }

    public Transaction add(Transaction transaction) {
        return repository.save(transaction);
    }

    public List<Transaction> list() {
        return repository.findAllByOrderByDateDescIdDesc();
    }

    @Transactional
    public boolean delete(Long id) {
        return repository.deleteTransactionById(id) > 0;
    }

    public SummaryResponse summarize() {
        return summarize(repository.findAll());
    }

    SummaryResponse summarize(List<Transaction> transactions) {
        BigDecimal income = BigDecimal.ZERO.setScale(2);
        BigDecimal expenses = BigDecimal.ZERO.setScale(2);

        for (Transaction transaction : transactions) {
            switch (transaction.getType()) {
                case INCOME -> income = income.add(transaction.getAmount());
                case EXPENSE -> expenses = expenses.add(transaction.getAmount());
            }
        }

        return new SummaryResponse(income.subtract(expenses), income, expenses);
    }
}
