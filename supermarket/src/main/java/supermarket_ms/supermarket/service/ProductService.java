package supermarket_ms.supermarket.service;

import supermarket_ms.supermarket.dto.ProductRequest;
import supermarket_ms.supermarket.dto.ProductResponse;

import java.util.List;

public interface ProductService {
    ProductResponse createProduct(ProductRequest request);
    ProductResponse updateProduct(Long id, ProductRequest request);
    void deleteProduct(Long id);
    ProductResponse getProductById(Long id);
    List<ProductResponse> getAllProducts();
    List<ProductResponse> searchProducts(String keyword);
    List<ProductResponse> getLowStockProducts();
    List<ProductResponse> getProductsByCategory(Long categoryId);
    List<ProductResponse> getProductsBySupplier(Long supplierId);
    ProductResponse updateStock(Long id, Integer quantity);
}
