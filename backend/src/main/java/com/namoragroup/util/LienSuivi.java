package com.namoragroup.util;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/** Construit les liens relatifs de suivi public (utilisés par le site et les e-mails). */
public final class LienSuivi {

    private LienSuivi() {}

    public static String commande(String reference, String jeton) {
        return "/suivi/commande/" + enc(reference) + "?jeton=" + enc(jeton);
    }

    public static String inscription(String reference, String jeton) {
        return "/suivi/inscription/" + enc(reference) + "?jeton=" + enc(jeton);
    }

    private static String enc(String s) {
        return URLEncoder.encode(s == null ? "" : s, StandardCharsets.UTF_8);
    }
}
