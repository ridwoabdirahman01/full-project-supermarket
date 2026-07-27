package supermarket_ms.supermarket.service;

import supermarket_ms.supermarket.dto.CustomerDTO;

import java.util.List;

/**
 * Service interface for managing Customer entity operations.
 */
public interface CustomerService {
    List<CustomerDTO> getAllCustomers();
    CustomerDTO getCustomerById(Long id);
    CustomerDTO createCustomer(CustomerDTO customerDTO);
    CustomerDTO updateCustomer(Long id, CustomerDTO customerDTO);
    void deleteCustomer(Long id);
}
