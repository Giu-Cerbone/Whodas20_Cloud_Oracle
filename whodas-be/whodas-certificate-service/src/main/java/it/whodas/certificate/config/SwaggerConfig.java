package it.whodas.certificate.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConditionalOnProperty(name = "springdoc.api-docs.enabled", havingValue = "true", matchIfMissing = false)
public class SwaggerConfig {

    @Bean
    public OpenAPI certificateServiceOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("WHODAS Certificate Service API")
                        .description("Certificate generation and management API for WHODAS 2.0 platform")
                        .version("1.0.0"));
    }
}