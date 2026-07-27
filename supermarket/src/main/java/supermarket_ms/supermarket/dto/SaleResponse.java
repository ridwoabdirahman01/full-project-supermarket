package supermarket_ms.supermarket.dto;

import supermarket_ms.supermarket.enums.PaymentMethod;

import java.time.LocalDateTime;
import java.util.List;

public class SaleResponse {

    private Long id;
    private String invoiceNumber;
    private Double totalAmount;
    private PaymentMethod paymentMethod;
    private LocalDateTime saleDate;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private Long userId;
    private String userName;
    private List<SaleItemResponse> items;

    public SaleResponse() {}

    public SaleResponse(Long id, String invoiceNumber, Double totalAmount, PaymentMethod paymentMethod,
                        LocalDateTime saleDate, Long customerId, String customerName, String customerPhone,
                        Long userId, String userName, List<SaleItemResponse> items) {
        this.id = id;
        this.invoiceNumber = invoiceNumber;
        this.totalAmount = totalAmount;
        this.paymentMethod = paymentMethod;
        this.saleDate = saleDate;
        this.customerId = customerId;
        this.customerName = customerName;
        this.customerPhone = customerPhone;
        this.userId = userId;
        this.userName = userName;
        this.items = items;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getInvoiceNumber() { return invoiceNumber; }
    public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; }

    public Double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public LocalDateTime getSaleDate() { return saleDate; }
    public void setSaleDate(LocalDateTime saleDate) { this.saleDate = saleDate; }

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public List<SaleItemResponse> getItems() { return items; }
    public void setItems(List<SaleItemResponse> items) { this.items = items; }
}
