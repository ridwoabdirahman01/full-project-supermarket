package supermarket_ms.supermarket.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import supermarket_ms.supermarket.dto.SaleRequest;
import supermarket_ms.supermarket.dto.SaleResponse;

import java.time.LocalDate;

/**
 * Service interface for managing Sales transactions and POS business logic.
 */
public interface SaleService {

    Page<SaleResponse> getAllSales(
            String search,
            Long customerId,
            LocalDate startDate,
            LocalDate endDate,
            Pageable pageable
    );

    SaleResponse getSaleById(Long id);

    SaleResponse createSale(SaleRequest request, String currentUsername);

    SaleResponse updateSale(Long id, SaleRequest request);

    void deleteSale(Long id);
}
