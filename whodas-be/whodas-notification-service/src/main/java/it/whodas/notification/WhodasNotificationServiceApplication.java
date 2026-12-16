package it.whodas.notification;

import it.whodas.common.config.CommonConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@Import(CommonConfig.class)
@EnableAsync
@EnableScheduling
public class WhodasNotificationServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(WhodasNotificationServiceApplication.class, args);
    }
}
