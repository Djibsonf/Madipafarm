package com.namoragroup.util;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.function.Predicate;

public final class ReferenceGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyyyMMdd");

    private ReferenceGenerator() {}

    public static String generate(String prefix, Predicate<String> exists) {
        String date = LocalDate.now().format(DATE);
        for (int i = 0; i < 50; i++) {
            String ref = prefix + "-" + date + "-" + (1000 + RANDOM.nextInt(9000));
            if (!exists.test(ref)) return ref;
        }
        throw new IllegalStateException("Impossible de générer une référence unique.");
    }

    /** Jeton opaque pour le lien de suivi sans connexion (non devinable à partir de la référence). */
    public static String jeton() {
        byte[] octets = new byte[24];
        RANDOM.nextBytes(octets);
        StringBuilder sb = new StringBuilder(octets.length * 2);
        for (byte b : octets) sb.append(String.format("%02x", b));
        return sb.toString();
    }
}
