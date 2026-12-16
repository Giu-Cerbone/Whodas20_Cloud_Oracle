package it.whodas.document.service.client;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import it.whodas.common.exception.WhodasException;

/**
 * Client verso il user service per recuperare il profilo dell'utente
 * autenticato (in particolare il codice fiscale), usato come valore
 * predefinito quando si scarica un modello vuoto senza paziente selezionato.
 */
@Component
public class UserServiceClient {

    private static final Logger log = LoggerFactory.getLogger(UserServiceClient.class);

    private final RestClient client;

    public UserServiceClient(@Qualifier("userRestClient") RestClient client) {
        this.client = client;
    }

    /**
     * Restituisce il codice fiscale dell'utente registrato identificato da ldap_uid,
     * oppure Optional vuoto se l'utente non e' trovabile o non ha un CF.
     */
    public Optional<String> getFiscalCodeByUid(String uid) {
        if (uid == null || uid.isBlank()) {
            return Optional.empty();
        }
        try {
            UserProfile profile = client.get()
                    .uri(uriBuilder -> uriBuilder.path("/api/v1/registration/me")
                            .queryParam("username", uid)
                            .build())
                    .retrieve()
                    .body(UserProfile.class);
            if (profile == null || profile.fiscalCode() == null || profile.fiscalCode().isBlank()) {
                return Optional.empty();
            }
            return Optional.of(profile.fiscalCode());
        } catch (HttpClientErrorException.NotFound ex) {
            return Optional.empty();
        } catch (RuntimeException ex) {
            log.debug("Impossibile recuperare il codice fiscale dell'utente {}: {}", uid, ex.toString());
            return Optional.empty();
        }
    }

    public record UserProfile(String username, String firstName, String lastName, String fiscalCode) {
    }
}
