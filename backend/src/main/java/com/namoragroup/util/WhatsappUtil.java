package com.namoragroup.util;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

public final class WhatsappUtil {

    private WhatsappUtil() {}

    public static String normaliser(String telephone) {
        if (telephone == null) return "";
        String digits = telephone.replaceAll("[^0-9]", "");
        if (digits.startsWith("00221")) return digits.substring(2);
        if (digits.startsWith("221") && digits.length() == 12) return digits;
        if (digits.length() == 9) return "221" + digits;
        return digits;
    }

    public static String lien(String telephone, String message) {
        String num = normaliser(telephone);
        if (num.isEmpty()) return "";
        return "https://wa.me/" + num + "?text=" + URLEncoder.encode(message, StandardCharsets.UTF_8);
    }
}
