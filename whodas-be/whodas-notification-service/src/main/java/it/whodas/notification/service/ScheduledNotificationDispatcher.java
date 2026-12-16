package it.whodas.notification.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class ScheduledNotificationDispatcher {

    private static final Logger log = LoggerFactory.getLogger(ScheduledNotificationDispatcher.class);

    private final NotificationService service;

    public ScheduledNotificationDispatcher(NotificationService service) {
        this.service = service;
    }

    @Scheduled(fixedDelay = 30000, initialDelay = 30000)
    public void dispatchDueNotifications() {
        try {
            service.dispatchScheduledNotifications();
        } catch (Exception e) {
            log.warn("Errore durante l'invio delle notifiche programmate scadute: {}", e.getMessage());
        }
    }
}
