package com.namoragroup.repository;

import com.namoragroup.model.ArticleStock;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArticleStockRepository extends JpaRepository<ArticleStock, Long> {
}
