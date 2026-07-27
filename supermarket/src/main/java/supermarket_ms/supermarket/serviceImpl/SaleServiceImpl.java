package supermarket_ms.supermarket.serviceImpl;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import supermarket_ms.supermarket.dto.*;
import supermarket_ms.supermarket.entity.*;
import supermarket_ms.supermarket.exception.ResourceNotFoundException;
import supermarket_ms.supermarket.repository.*;
import supermarket_ms.supermarket.service.SaleService;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class SaleServiceImpl implements SaleService {

    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    public SaleServiceImpl(
            SaleRepository saleRepository,
            SaleItemRepository saleItemRepository,
            ProductRepository productRepository,
            CustomerRepository customerRepository,
            UserRepository userRepository
    ) {
        this.saleRepository = saleRepository;
        this.saleItemRepository = saleItemRepository;
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SaleResponse> getAllSales(
            String search,
            Long customerId,
            LocalDate startDate,
            LocalDate endDate,
            Pageable pageable
    ) {
        LocalDateTime startDateTime = (startDate != null) ? startDate.atStartOfDay() : null;
        LocalDateTime endDateTime = (endDate != null) ? endDate.atTime(LocalTime.MAX) : null;

        String searchPattern = (search != null && !search.trim().isEmpty()) ? search.trim() : null;

        Page<Sale> salesPage = saleRepository.findAllFiltered(
                searchPattern,
                customerId,
                startDateTime,
                endDateTime,
                pageable
        );

        return salesPage.map(this::mapToSaleResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public SaleResponse getSaleById(Long id) {
        Sale sale = saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found with id: " + id));
        return mapToSaleResponse(sale);
    }

    @Override
    public SaleResponse createSale(SaleRequest request, String currentUsername) {
        // 1. Resolve User
        User user = null;
        if (request.getUserId() != null) {
            user = userRepository.findById(request.getUserId()).orElse(null);
        }
        if (user == null && currentUsername != null && !currentUsername.isEmpty()) {
            user = userRepository.findByEmail(currentUsername).orElse(null);
        }
        if (user == null) {
            user = userRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException("No valid system User found to record the sale"));
        }

        // 2. Resolve Customer
        Customer customer = null;
        if (request.getCustomerId() != null) {
            customer = customerRepository.findById(request.getCustomerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + request.getCustomerId()));
        }

        // 3. Generate Invoice Number
        String invoiceNumber = generateInvoiceNumber();

        // 4. Create Sale
        Sale sale = new Sale();
        sale.setInvoiceNumber(invoiceNumber);
        sale.setPaymentMethod(request.getPaymentMethod());
        sale.setCustomer(customer);
        sale.setUser(user);
        sale.setSaleDate(LocalDateTime.now());
        sale.setSaleItems(new ArrayList<>());
        sale.setTotalAmount(0.0);

        double grandTotal = 0.0;

        // 5. Process items
        for (SaleItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.getProductId()));

            if (product.getQuantity() < itemReq.getQuantity()) {
                throw new RuntimeException("Insufficient stock for product: " + product.getName() +
                        ". Available: " + product.getQuantity() + ", Requested: " + itemReq.getQuantity());
            }

            product.setQuantity(product.getQuantity() - itemReq.getQuantity());
            productRepository.save(product);

            double unitPrice = (itemReq.getUnitPrice() != null && itemReq.getUnitPrice() > 0)
                    ? itemReq.getUnitPrice()
                    : product.getPrice();

            double subtotal = itemReq.getQuantity() * unitPrice;
            grandTotal += subtotal;

            SaleItem saleItem = new SaleItem();
            saleItem.setProduct(product);
            saleItem.setQuantity(itemReq.getQuantity());
            saleItem.setUnitPrice(unitPrice);
            saleItem.setSubtotal(subtotal);
            saleItem.setSale(sale);

            sale.addSaleItem(saleItem);
        }

        sale.setTotalAmount(Math.round(grandTotal * 100.0) / 100.0);

        Sale savedSale = saleRepository.save(sale);
        return mapToSaleResponse(savedSale);
    }

    @Override
    public SaleResponse updateSale(Long id, SaleRequest request) {
        Sale existingSale = saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found with id: " + id));

        for (SaleItem oldItem : existingSale.getSaleItems()) {
            Product prod = oldItem.getProduct();
            if (prod != null) {
                prod.setQuantity(prod.getQuantity() + oldItem.getQuantity());
                productRepository.save(prod);
            }
        }

        existingSale.getSaleItems().clear();
        existingSale.setPaymentMethod(request.getPaymentMethod());

        if (request.getCustomerId() != null) {
            Customer customer = customerRepository.findById(request.getCustomerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + request.getCustomerId()));
            existingSale.setCustomer(customer);
        } else {
            existingSale.setCustomer(null);
        }

        double grandTotal = 0.0;

        for (SaleItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.getProductId()));

            if (product.getQuantity() < itemReq.getQuantity()) {
                throw new RuntimeException("Insufficient stock for product: " + product.getName() +
                        ". Available: " + product.getQuantity() + ", Requested: " + itemReq.getQuantity());
            }

            product.setQuantity(product.getQuantity() - itemReq.getQuantity());
            productRepository.save(product);

            double unitPrice = (itemReq.getUnitPrice() != null && itemReq.getUnitPrice() > 0)
                    ? itemReq.getUnitPrice()
                    : product.getPrice();

            double subtotal = itemReq.getQuantity() * unitPrice;
            grandTotal += subtotal;

            SaleItem saleItem = new SaleItem();
            saleItem.setProduct(product);
            saleItem.setQuantity(itemReq.getQuantity());
            saleItem.setUnitPrice(unitPrice);
            saleItem.setSubtotal(subtotal);
            saleItem.setSale(existingSale);

            existingSale.addSaleItem(saleItem);
        }

        existingSale.setTotalAmount(Math.round(grandTotal * 100.0) / 100.0);
        Sale updatedSale = saleRepository.save(existingSale);

        return mapToSaleResponse(updatedSale);
    }

    @Override
    public void deleteSale(Long id) {
        Sale sale = saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found with id: " + id));

        for (SaleItem item : sale.getSaleItems()) {
            Product product = item.getProduct();
            if (product != null) {
                product.setQuantity(product.getQuantity() + item.getQuantity());
                productRepository.save(product);
            }
        }

        saleRepository.delete(sale);
    }

    private synchronized String generateInvoiceNumber() {
        Long maxId = saleRepository.findMaxId();
        long nextId = (maxId != null) ? maxId + 1 : 1;
        return String.format("INV-%05d", nextId + 10000);
    }

    private SaleResponse mapToSaleResponse(Sale sale) {
        List<SaleItemResponse> itemResponses = new ArrayList<>();
        if (sale.getSaleItems() != null) {
            for (SaleItem item : sale.getSaleItems()) {
                SaleItemResponse itemRes = new SaleItemResponse(
                        item.getId(),
                        item.getProduct() != null ? item.getProduct().getId() : null,
                        item.getProduct() != null ? item.getProduct().getName() : "Unknown Product",
                        item.getProduct() != null ? item.getProduct().getBarcode() : "N/A",
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal()
                );
                itemResponses.add(itemRes);
            }
        }

        return new SaleResponse(
                sale.getId(),
                sale.getInvoiceNumber(),
                sale.getTotalAmount(),
                sale.getPaymentMethod(),
                sale.getSaleDate(),
                sale.getCustomer() != null ? sale.getCustomer().getId() : null,
                sale.getCustomer() != null ? sale.getCustomer().getName() : "Walk-in Customer",
                sale.getCustomer() != null ? sale.getCustomer().getPhone() : "N/A",
                sale.getUser() != null ? sale.getUser().getId() : null,
                sale.getUser() != null ? sale.getUser().getFullName() : "System Cashier",
                itemResponses
        );
    }
}
