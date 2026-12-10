package com.project.finwise_ai.repository;

import com.project.finwise_ai.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findAllByOrderByDateDescIdDesc();

    @Modifying
    @Query("delete from Transaction t where t.id = :id")
    int deleteTransactionById(@Param("id") Long id);
}
