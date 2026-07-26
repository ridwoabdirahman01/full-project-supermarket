package supermarket_ms.supermarket.service;

import supermarket_ms.supermarket.dto.SupplierRequest;
import supermarket_ms.supermarket.dto.SupplierResponse;

import java.util.List;

public interface SupplierService {
    SupplierResponse createSupplier(SupplierRequest request);
    SupplierResponse updateSupplier(Long id, SupplierRequest request);
    void deleteSupplier(Long id);
    SupplierResponse getSupplierById(Long id);
    List<SupplierResponse> getAllSuppliers();
}
