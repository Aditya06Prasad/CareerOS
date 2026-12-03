package com.careeros.backend.util;

public final class InitialsUtil {

    private InitialsUtil() {
    }

    public static String fromName(String name) {
        if (name == null || name.isBlank()) {
            return "CO";
        }
        String[] parts = name.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(2, parts.length); i++) {
            if (!parts[i].isEmpty()) {
                sb.append(Character.toUpperCase(parts[i].charAt(0)));
            }
        }
        return sb.isEmpty() ? "CO" : sb.toString();
    }
}
