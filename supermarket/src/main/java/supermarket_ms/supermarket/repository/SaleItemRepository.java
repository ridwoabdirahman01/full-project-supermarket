package supermarket_ms.supermarket.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import supermarket_ms.supermarket.entity.SaleItem;

import java.util.List;

/**
 * Spring Data JPA Repository for SaleItem entity.
 */
@Repository
public interface SaleItemRepository extends JpaRepository<SaleItem, Long> {
    List<SaleItem> findBySaleId(Long saleId);
}
