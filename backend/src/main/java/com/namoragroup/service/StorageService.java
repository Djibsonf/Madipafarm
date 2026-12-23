package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.luciad.imageio.webp.WebPWriteParam;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;

/**
 * Traitement automatique des images : validation, redimensionnement, conversion WebP,
 * optimisation et génération de miniature. L'original est conservé séparément.
 */
@Service
public class StorageService {

    private static final int MAX_DIMENSION = 1600;
    private static final int THUMB_DIMENSION = 480;
    private static final float QUALITY = 0.82f;

    private final Path root;
    private final Path originals;
    private final long maxBytes;

    public StorageService(@Value("${app.storage.local-directory:uploads}") String directory,
                          @Value("${app.upload.max-size-mb:10}") long maxSizeMb) {
        this.root = Paths.get(directory).toAbsolutePath().normalize();
        this.originals = root.resolve("originals");
        this.maxBytes = maxSizeMb * 1024 * 1024;
        try {
            Files.createDirectories(root);
            Files.createDirectories(originals);
            ImageIO.scanForPlugins();
        } catch (IOException ex) {
            throw new IllegalStateException("Répertoire de stockage inaccessible : " + root, ex);
        }
    }

    public record ImageResult(String url, String miniatureUrl, String originalUrl) {}

    public ImageResult storeWebp(MultipartFile file) {
        valider(file);
        String ext = extension(file.getOriginalFilename());
        String base = UUID.randomUUID().toString().replace("-", "");
        try {
            BufferedImage source = ImageIO.read(file.getInputStream());
            if (source == null) {
                throw new BusinessException("Le fichier n'est pas une image lisible.");
            }
            // Conservation séparée du fichier original
            Path originalPath = originals.resolve(base + "." + ext);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, originalPath, StandardCopyOption.REPLACE_EXISTING);
            }
            BufferedImage reduced = redimensionner(source, MAX_DIMENSION);
            BufferedImage thumb = redimensionner(source, THUMB_DIMENSION);
            String url = ecrireWebp(reduced, root.resolve(base + ".webp"));
            String thumbUrl = ecrireWebp(thumb, root.resolve(base + "-mini.webp"));
            return new ImageResult(url, thumbUrl, "/uploads/originals/" + originalPath.getFileName());
        } catch (IOException ex) {
            throw new BusinessException("Impossible de traiter l'image téléversée.");
        }
    }

    public String storeSimpleImage(MultipartFile file) {
        return storeWebp(file).url();
    }

    public void supprimer(String url) {
        if (url == null || !url.startsWith("/uploads/")) return;
        String relative = url.substring("/uploads/".length());
        if (relative.contains("..") || relative.contains("/")) return;
        try {
            Files.deleteIfExists(root.resolve(relative).normalize());
        } catch (IOException ignored) { /* fichier déjà absent */ }
    }

    private void valider(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Aucun fichier n'a été fourni.");
        }
        if (file.getSize() > maxBytes) {
            throw new BusinessException("Le fichier dépasse la taille maximale autorisée (" + maxBytes / 1048576 + " Mo).");
        }
        String ext = extension(file.getOriginalFilename());
        if (ext == null || !java.util.List.of("jpg", "jpeg", "png", "webp", "gif").contains(ext)) {
            throw new BusinessException("Formats acceptés : JPG, PNG, WEBP, GIF.");
        }
        String type = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        String expected = switch (ext) {
            case "jpg", "jpeg" -> "image/jpeg";
            case "png" -> "image/png";
            case "webp" -> "image/webp";
            default -> "image/gif";
        };
        if (!type.isEmpty() && !type.equals(expected)) {
            throw new BusinessException("Le type du fichier ne correspond pas à son extension.");
        }
        try {
            byte[] header = file.getInputStream().readNBytes(12);
            if (!signatureValide(ext, header)) {
                throw new BusinessException("Le contenu du fichier n'est pas une image valide.");
            }
        } catch (IOException ex) {
            throw new BusinessException("Impossible de lire le fichier téléversé.");
        }
    }

    private static boolean signatureValide(String ext, byte[] h) {
        return switch (ext) {
            case "jpg", "jpeg" -> h.length >= 3 && (h[0] & 0xff) == 0xff && (h[1] & 0xff) == 0xd8;
            case "png" -> h.length >= 8 && (h[0] & 0xff) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G';
            case "gif" -> h.length >= 6 && (h[0] == 'G' && h[1] == 'I' && h[2] == 'F');
            case "webp" -> h.length >= 12 && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                    && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P';
            default -> false;
        };
    }

    private static String extension(String filename) {
        if (filename == null) return null;
        int dot = filename.lastIndexOf('.');
        return dot < 0 || dot == filename.length() - 1 ? null
                : filename.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private static BufferedImage redimensionner(BufferedImage source, int max) {
        int w = source.getWidth(), h = source.getHeight();
        if (w <= max && h <= max) return source;
        double scale = Math.min((double) max / w, (double) max / h);
        int nw = Math.max(1, (int) Math.round(w * scale));
        int nh = Math.max(1, (int) Math.round(h * scale));
        BufferedImage out = new BufferedImage(nw, nh, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = out.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g.drawImage(source, 0, 0, nw, nh, null);
        g.dispose();
        return out;
    }

    private static String ecrireWebp(BufferedImage image, Path target) throws IOException {
        Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName("webp");
        if (!writers.hasNext()) {
            throw new BusinessException("L'encodeur WebP n'est pas disponible sur le serveur.");
        }
        ImageWriter writer = writers.next();
        try (ImageOutputStream ios = ImageIO.createImageOutputStream(target.toFile())) {
            writer.setOutput(ios);
            ImageWriteParam params = writer.getDefaultWriteParam();
            if (params instanceof WebPWriteParam) {
                params.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                params.setCompressionType("Lossy");
                params.setCompressionQuality(QUALITY);
            }
            writer.write(null, new IIOImage(image, null, null), params);
        } finally {
            writer.dispose();
        }
        return "/uploads/" + target.getFileName();
    }
}
