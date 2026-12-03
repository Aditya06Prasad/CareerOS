package com.careeros.backend.service;

import com.careeros.backend.exception.BadRequestException;
import com.careeros.backend.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;

/**
 * Handles local PDF resume validation, storage, retrieval, and cleanup.
 */
@Service
public class ResumeStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024;
    private final Path uploadRoot;

    public ResumeStorageService(@Value("${careeros.upload.dir:./uploads/resumes}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize resume upload directory.", ex);
        }
    }

    public StoredFile storePdf(MultipartFile file, String userId) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a PDF file to upload.");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("Resume file size must not exceed 5 MB.");
        }

        String originalName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf");
        String lowerName = originalName.toLowerCase(Locale.ROOT);
        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase(Locale.ROOT) : "";

        if (!lowerName.endsWith(".pdf") && !contentType.contains("pdf")) {
            throw new BadRequestException("Only PDF (.pdf) resume files are supported.");
        }

        if (!hasPdfMagicHeader(file)) {
            throw new BadRequestException("The uploaded file does not appear to be a valid PDF document.");
        }

        String safeStoredName = userId + "_" + UUID.randomUUID() + ".pdf";
        Path targetPath = this.uploadRoot.resolve(safeStoredName).normalize();
        if (!targetPath.startsWith(this.uploadRoot)) {
            throw new BadRequestException("Invalid resume storage path.");
        }

        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded resume.", ex);
        }

        return new StoredFile(originalName, safeStoredName, "application/pdf", file.getSize());
    }

    public Resource loadAsResource(String storedFileName) {
        if (storedFileName == null || storedFileName.isBlank()) {
            throw new ResourceNotFoundException("Resume file not found.");
        }
        Path filePath = this.uploadRoot.resolve(storedFileName).normalize();
        if (!filePath.startsWith(this.uploadRoot) || !Files.exists(filePath)) {
            throw new ResourceNotFoundException("Resume file not found on server.");
        }
        try {
            return new UrlResource(filePath.toUri());
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Unable to read resume file.");
        }
    }

    public void deleteQuietly(String storedFileName) {
        if (storedFileName == null || storedFileName.isBlank()) {
            return;
        }
        try {
            Path filePath = this.uploadRoot.resolve(storedFileName).normalize();
            if (filePath.startsWith(this.uploadRoot)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException ignored) {
            // Best-effort cleanup when replacing or deleting resumes
        }
    }

    private boolean hasPdfMagicHeader(MultipartFile file) {
        try (InputStream is = file.getInputStream()) {
            byte[] header = new byte[5];
            int read = is.read(header);
            if (read < 4) {
                return false;
            }
            String prefix = new String(header, 0, Math.min(read, 5), StandardCharsets.US_ASCII);
            return prefix.startsWith("%PDF");
        } catch (IOException ex) {
            return false;
        }
    }

    public record StoredFile(String originalName, String storedFileName, String contentType, long fileSize) {
    }
}
