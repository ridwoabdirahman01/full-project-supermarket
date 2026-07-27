package supermarket_ms.supermarket.dto;

public class SaleItemResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String productBarcode;
    private Integer quantity;
    private Double unitPrice;
    private Double subtotal;

    public SaleItemResponse() {}

    public SaleItemResponse(Long id, Long productId, String productName, String productBarcode,
                            Integer quantity, Double unitPrice, Double subtotal) {
        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.productBarcode = productBarcode;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.subtotal = subtotal;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getProductBarcode() { return productBarcode; }
    public void setProductBarcode(String productBarcode) { this.productBarcode = productBarcode; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public Double getUnitPrice() { return unitPrice; }
    public void setUnitPrice(Double unitPrice) { this.unitPrice = unitPrice; }

    public Double getSubtotal() { return subtotal; }
    public void setSubtotal(Double subtotal) { this.subtotal = subtotal; }
}
