package supermarket_ms.supermarket.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import supermarket_ms.supermarket.entity.User;
import supermarket_ms.supermarket.enums.Role;
import supermarket_ms.supermarket.repository.UserRepository;

import java.time.LocalDateTime;

@Configuration
public class DataInitializer {

    private final UserRepository userRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    public DataInitializer(UserRepository userRepository,
                          org.springframework.security.crypto.password.PasswordEncoder passwordEncoder,
                          JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Bean
    public CommandLineRunner initializeData() {
        return args -> {
            try {
                jdbcTemplate.execute("""
                    ALTER TABLE customers
                    ALTER COLUMN name TYPE VARCHAR(255)
                    USING CASE
                        WHEN pg_typeof(name) = 'bytea'::regtype THEN convert_from(name, 'UTF8')::VARCHAR(255)
                        ELSE name::VARCHAR(255)
                    END
                    """);
                System.out.println("Customer name column normalized for text search");
            } catch (Exception e) {
                System.out.println("Could not normalize customer name column: " + e.getMessage());
            }

            // Check and create ADMIN user
            if (!userRepository.existsByEmail("admin@supermarket.com")) {
                User admin = new User();
                admin.setFullName("Admin");
                admin.setEmail("admin@supermarket.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole(Role.ADMIN);
                admin.setCreatedAt(LocalDateTime.now());
                admin.setUpdatedAt(LocalDateTime.now());
                userRepository.save(admin);
                System.out.println("ADMIN user created: admin@supermarket.com");
            } else {
                System.out.println("ADMIN user already exists: admin@supermarket.com");
            }

            // Check and create CASHIER user
            if (!userRepository.existsByEmail("cashier@supermarket.com")) {
                User cashier = new User();
                cashier.setFullName("Cashier");
                cashier.setEmail("cashier@supermarket.com");
                cashier.setPassword(passwordEncoder.encode("cashier123"));
                cashier.setRole(Role.CASHIER);
                cashier.setCreatedAt(LocalDateTime.now());
                cashier.setUpdatedAt(LocalDateTime.now());
                userRepository.save(cashier);
                System.out.println("CASHIER user created: cashier@supermarket.com");
            } else {
                System.out.println("CASHIER user already exists: cashier@supermarket.com");
            }
        };
    }
}
