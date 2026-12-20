package pizza_backend.dto;

import lombok.Data;
import pizza_backend.entity.ModeReception;

/** US7 : mode de réception choisi (LIVRAISON ou RETRAIT) + adresse si livraison. */
@Data
public class ReceptionRequest {

    private ModeReception modeReception;

    private String adresseLivraison;
}
