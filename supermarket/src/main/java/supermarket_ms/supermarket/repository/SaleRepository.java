package supermarket_ms.supermarket.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import supermarket_ms.supermarket.entity.Sale;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Spring Data JPA Repository for Sale entity with custom filtering queries.
 */
@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {

    Optional<Sale> findByInvoiceNumber(String invoiceNumber);

    @Query("SELECT s FROM Sale s LEFT JOIN s.customer c " +
           "WHERE (:search IS NULL OR LOWER(s.invoiceNumber) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "   OR (c IS NOT NULL AND LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')))) " +
           "AND (:customerId IS NULL OR (c IS NOT NULL AND c.id = :customerId)) " +
           "AND (:startDate IS NULL OR s.saleDate >= :startDate) " +
           "AND (:endDate IS NULL OR s.saleDate <= :endDate)")
    Page<Sale> findAllFiltered(
            @Param("search") String search,
            @Param("customerId") Long customerId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable
    );

    @Query("SELECT MAX(s.id) FROM Sale s")
    Long findMaxId();
}
